import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { speakingBonusSchema } from "@/lib/validations";

type RouteContext = {
  params: Promise<{ sessionId: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { sessionId } = await context.params;
    const body = await request.json();
    const parsed = speakingBonusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { teamId, questionId } = parsed.data;

    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Game session not found" },
        { status: 404 }
      );
    }

    if (!session.speakingBonusEnabled) {
      return NextResponse.json(
        { error: "Speaking bonus is disabled for this session" },
        { status: 400 }
      );
    }

    const answer = await prisma.teamAnswer.findUnique({
      where: {
        sessionId_teamId_questionId: {
          sessionId,
          teamId,
          questionId,
        },
      },
    });

    if (!answer) {
      return NextResponse.json(
        { error: "Answer record not found" },
        { status: 404 }
      );
    }

    if (!answer.isCorrect) {
      return NextResponse.json(
        { error: "Speaking bonus can only be awarded for a correct answer" },
        { status: 400 }
      );
    }

    if (answer.speakingBonus > 0) {
      return NextResponse.json(
        { error: "Speaking bonus has already been awarded for this question" },
        { status: 409 }
      );
    }

    const BONUS_POINTS = 50;

    const updated = await prisma.$transaction(async (tx) => {
      const updatedAnswer = await tx.teamAnswer.update({
        where: { id: answer.id },
        data: {
          speakingBonus: BONUS_POINTS,
          totalScore: { increment: BONUS_POINTS },
        },
      });

      const updatedTeam = await tx.team.update({
        where: { id: teamId },
        data: {
          totalScore: { increment: BONUS_POINTS },
        },
      });

      await tx.gameSession.update({
        where: { id: sessionId },
        data: {
          roundStatus: "COMPLETED",
        },
      });

      return { updatedAnswer, updatedTeam };
    });

    return NextResponse.json({
      answer: updated.updatedAnswer,
      teamTotalScore: updated.updatedTeam.totalScore,
      bonusAwarded: BONUS_POINTS,
    });
  } catch (error) {
    console.error("POST /api/game/[sessionId]/bonus error:", error);
    return NextResponse.json(
      { error: "Failed to award speaking bonus" },
      { status: 500 }
    );
  }
}
