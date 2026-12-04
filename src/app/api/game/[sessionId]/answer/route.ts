import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buildSuperlativeSentence,
  calculateAnswerScore,
  calculatePenalizedTimeRemaining,
} from "@/lib/game-logic";
import {
  submitAnswerSchema,
  validatePlacementSchema,
} from "@/lib/validations";
import type { QuestionItem } from "@/lib/types";

type RouteContext = {
  params: Promise<{ sessionId: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { sessionId } = await context.params;
    const body = await request.json();

    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        teams: { orderBy: { position: "asc" } },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Game session not found" },
        { status: 404 }
      );
    }

    if (session.status !== "IN_PROGRESS") {
      return NextResponse.json(
        { error: "Game session is not in progress" },
        { status: 409 }
      );
    }

    const activeTeam = session.teams[session.currentTeamIndex];
    if (!activeTeam) {
      return NextResponse.json(
        { error: "Active team not found" },
        { status: 404 }
      );
    }

    // Mode 1: Instant per-item slot check during Drag & Drop (never exposes correctSlot)
    if (body?.mode === "check_slot") {
      const parsedCheck = validatePlacementSchema.safeParse(body);
      if (!parsedCheck.success) {
        return NextResponse.json(
          { error: "Invalid placement payload", details: parsedCheck.error.flatten() },
          { status: 400 }
        );
      }

      if (parsedCheck.data.teamId !== activeTeam.id) {
        return NextResponse.json(
          { error: "It is not this team's turn" },
          { status: 403 }
        );
      }

      if (session.roundStatus !== "ACTIVE") {
        return NextResponse.json(
          { error: "Round is not active" },
          { status: 409 }
        );
      }

      const timeRemaining = calculatePenalizedTimeRemaining(
        session.questionStartedAt,
        session.timerDuration,
        session.timePenaltySeconds
      );
      if (timeRemaining <= 0) {
        return NextResponse.json(
          { error: "Time is up!", timedOut: true },
          { status: 409 }
        );
      }

      const question = await prisma.question.findUnique({
        where: { id: parsedCheck.data.questionId },
      });
      if (!question) {
        return NextResponse.json(
          { error: "Question not found" },
          { status: 404 }
        );
      }

      const items = question.items as unknown as QuestionItem[];
      const targetItem = items.find((i) => i.id === parsedCheck.data.itemId);
      if (!targetItem) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
      }

      const isCorrectSlot = targetItem.correctSlot === parsedCheck.data.slotIndex;
      if (!isCorrectSlot) {
        await prisma.gameSession.updateMany({
          where: { id: sessionId, status: "IN_PROGRESS", roundStatus: "ACTIVE", currentQuestionIndex: session.currentQuestionIndex },
          data: { timePenaltySeconds: { increment: 2 } },
        });
      }
      const latest = await prisma.gameSession.findUnique({ where: { id: sessionId }, select: { timePenaltySeconds: true } });
      const remaining = calculatePenalizedTimeRemaining(session.questionStartedAt, session.timerDuration, latest?.timePenaltySeconds ?? session.timePenaltySeconds);
      return NextResponse.json({ isCorrectSlot, timeRemaining: remaining, timedOut: remaining <= 0 });
    }

    // Mode 2: Full answer submission or timeout
    const parsed = submitAnswerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { teamId, questionId, representativeId, placements, timedOut } =
      parsed.data;

    if (teamId !== activeTeam.id) {
      return NextResponse.json(
        { error: "Only the active team can submit an answer" },
        { status: 403 }
      );
    }

    // Verify this question is allocated to the active team & current turn
    const allocated = await prisma.sessionQuestion.findUnique({
      where: {
        sessionId_teamId_questionOrder: {
          sessionId,
          teamId: activeTeam.id,
          questionOrder: session.currentQuestionIndex,
        },
      },
      include: { question: true },
    });

    if (!allocated || allocated.questionId !== questionId) {
      return NextResponse.json(
        { error: "Question does not match current turn" },
        { status: 400 }
      );
    }

    // Prevent duplicate submission
    const existing = await prisma.teamAnswer.findUnique({
      where: {
        sessionId_teamId_questionId: {
          sessionId,
          teamId: activeTeam.id,
          questionId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Answer has already been submitted for this question" },
        { status: 409 }
      );
    }

    const timeRemaining = calculatePenalizedTimeRemaining(
      session.questionStartedAt,
      session.timerDuration,
      session.timePenaltySeconds
    );

    const items = allocated.question.items as unknown as QuestionItem[];
    const allPlacedCorrectly =
      !timedOut &&
      timeRemaining > 0 &&
      placements.every((itemId, slotIdx) => {
        if (!itemId) return false;
        const item = items.find((i) => i.id === itemId);
        return item?.correctSlot === slotIdx;
      });

    const isCorrect = allPlacedCorrectly;
    const { answerScore, timeBonus, totalScore } = calculateAnswerScore(
      isCorrect,
      timeRemaining
    );

    const nextRoundStatus =
      isCorrect && session.speakingBonusEnabled
        ? "SPEAKING_BONUS"
        : "COMPLETED";

    const result = await prisma.$transaction(async (tx) => {
      const answer = await tx.teamAnswer.create({
        data: {
          sessionId,
          teamId: activeTeam.id,
          questionId,
          representativeId: representativeId ?? null,
          isCorrect,
          timeRemaining: isCorrect ? timeRemaining : 0,
          answerScore,
          timeBonus,
          speakingBonus: 0,
          totalScore,
        },
      });

      if (totalScore > 0) {
        await tx.team.update({
          where: { id: activeTeam.id },
          data: {
            totalScore: { increment: totalScore },
          },
        });
      }

      await tx.gameSession.update({
        where: { id: sessionId },
        data: {
          roundStatus: nextRoundStatus,
        },
      });

      return answer;
    });

    const sentence = buildSuperlativeSentence(
      allocated.question.sentenceTemplate,
      items
    );

    return NextResponse.json({
      answer: result,
      isCorrect,
      sentence,
      roundStatus: nextRoundStatus,
    });
  } catch (error) {
    console.error("POST /api/game/[sessionId]/answer error:", error);
    return NextResponse.json(
      { error: "Failed to submit answer" },
      { status: 500 }
    );
  }
}
