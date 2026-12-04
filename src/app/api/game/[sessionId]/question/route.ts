import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buildSuperlativeSentence,
  calculatePenalizedTimeRemaining,
  sanitizeQuestionForPlay,
  shuffleArray,
} from "@/lib/game-logic";
import type { QuestionItem } from "@/lib/types";

type RouteContext = {
  params: Promise<{ sessionId: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { sessionId } = await context.params;

    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        teams: {
          orderBy: { position: "asc" },
          include: {
            members: { orderBy: { turnOrder: "asc" } },
          },
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Game session not found" },
        { status: 404 }
      );
    }

    if (session.status === "FINISHED") {
      return NextResponse.json(
        { error: "Game session is already finished", finished: true },
        { status: 409 }
      );
    }

    if (session.status === "LOBBY") {
      return NextResponse.json({
        lobby: true,
        status: "LOBBY",
        roomCode: session.roomCode,
        gameMode: session.gameMode,
        timerDuration: session.timerDuration,
        questionsPerTeam: session.questionsPerTeam,
        teams: session.teams.map((t) => ({
          id: t.id,
          name: t.name,
          avatar: t.avatar,
          position: t.position,
          joinedAt: t.joinedAt,
          members: t.members,
        })),
      });
    }

    const activeTeam = session.teams[session.currentTeamIndex];
    if (!activeTeam) {
      return NextResponse.json(
        { error: "Active team not found" },
        { status: 404 }
      );
    }

    const sessionQuestion = await prisma.sessionQuestion.findUnique({
      where: {
        sessionId_teamId_questionOrder: {
          sessionId,
          teamId: activeTeam.id,
          questionOrder: session.currentQuestionIndex,
        },
      },
      include: {
        question: true,
      },
    });

    if (!sessionQuestion) {
      return NextResponse.json(
        { error: "Question not found for this turn" },
        { status: 404 }
      );
    }

    const representative =
      activeTeam.members.length > 0
        ? activeTeam.members[
            session.currentQuestionIndex % activeTeam.members.length
          ]
        : null;

    const existingAnswer = await prisma.teamAnswer.findUnique({
      where: {
        sessionId_teamId_questionId: {
          sessionId,
          teamId: activeTeam.id,
          questionId: sessionQuestion.questionId,
        },
      },
    });

    const sanitized = sanitizeQuestionForPlay(sessionQuestion.question);
    // Shuffle tray items when round is active/waiting so they aren't in correctSlot order
    const shuffledItems = shuffleArray(sanitized.items);

    const timeRemaining =
      session.roundStatus === "ACTIVE"
        ? calculatePenalizedTimeRemaining(session.questionStartedAt, session.timerDuration, session.timePenaltySeconds)
        : session.timerDuration;

    const sentence = existingAnswer?.isCorrect
      ? buildSuperlativeSentence(
          sessionQuestion.question.sentenceTemplate,
          sessionQuestion.question.items as unknown as QuestionItem[]
        )
      : null;

    return NextResponse.json({
      roomCode: session.roomCode,
      gameMode: session.gameMode,
      question: {
        ...sanitized,
        items: shuffledItems,
      },
      activeTeam: {
        id: activeTeam.id,
        name: activeTeam.name,
        avatar: activeTeam.avatar,
        position: activeTeam.position,
        totalScore: activeTeam.totalScore,
      },
      representative,
      currentTeamIndex: session.currentTeamIndex,
      currentQuestionIndex: session.currentQuestionIndex,
      questionsPerTeam: session.questionsPerTeam,
      roundStatus: session.roundStatus,
      timerDuration: session.timerDuration,
      timeRemaining,
      speakingBonusEnabled: session.speakingBonusEnabled,
      existingAnswer: existingAnswer
        ? {
            ...existingAnswer,
            sentence,
          }
        : null,
    });
  } catch (error) {
    console.error("GET /api/game/[sessionId]/question error:", error);
    return NextResponse.json(
      { error: "Failed to fetch active question" },
      { status: 500 }
    );
  }
}
