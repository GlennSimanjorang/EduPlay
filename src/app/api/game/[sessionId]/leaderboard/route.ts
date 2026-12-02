import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rankTeams } from "@/lib/game-logic";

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

    const leaderboard = rankTeams(session.teams);

    return NextResponse.json({
      sessionId: session.id,
      status: session.status,
      questionsPerTeam: session.questionsPerTeam,
      currentTeamIndex: session.currentTeamIndex,
      currentQuestionIndex: session.currentQuestionIndex,
      leaderboard,
    });
  } catch (error) {
    console.error("GET /api/game/[sessionId]/leaderboard error:", error);
    return NextResponse.json(
      { error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}
