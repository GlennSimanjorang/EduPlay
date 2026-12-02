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

    const rankings = rankTeams(session.teams);
    const winner = rankings[0] ?? null;

    return NextResponse.json({
      session: {
        id: session.id,
        status: session.status,
        timerDuration: session.timerDuration,
        questionsPerTeam: session.questionsPerTeam,
        speakingBonusEnabled: session.speakingBonusEnabled,
        createdAt: session.createdAt,
        finishedAt: session.finishedAt,
      },
      winner,
      rankings,
    });
  } catch (error) {
    console.error("GET /api/game/[sessionId]/result error:", error);
    return NextResponse.json(
      { error: "Failed to fetch game results" },
      { status: 500 }
    );
  }
}
