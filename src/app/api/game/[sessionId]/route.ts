import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculatePenalizedTimeRemaining } from "@/lib/game-logic";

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
            teamAnswers: true,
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

    const timeRemaining =
      session.roundStatus === "ACTIVE"
        ? calculatePenalizedTimeRemaining(session.questionStartedAt, session.timerDuration, session.timePenaltySeconds)
        : session.timerDuration;

    return NextResponse.json({
      session: {
        ...session,
        timeRemaining,
      },
    });
  } catch (error) {
    console.error("GET /api/game/[sessionId] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch game session" },
      { status: 500 }
    );
  }
}
