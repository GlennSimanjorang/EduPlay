import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ sessionId: string }>;
};

export async function POST(_request: NextRequest, context: RouteContext) {
  try {
    const { sessionId } = await context.params;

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

    if (session.status === "FINISHED") {
      return NextResponse.json({
        session,
        finished: true,
      });
    }

    let nextTeamIndex = session.currentTeamIndex;
    let nextQuestionIndex = session.currentQuestionIndex + 1;
    let teamChanged = false;

    if (nextQuestionIndex >= session.questionsPerTeam) {
      nextQuestionIndex = 0;
      nextTeamIndex += 1;
      teamChanged = true;
    }

    if (nextTeamIndex >= session.teams.length) {
      const finishedSession = await prisma.gameSession.update({
        where: { id: sessionId },
        data: {
          status: "FINISHED",
          roundStatus: "COMPLETED",
          questionStartedAt: null,
          finishedAt: new Date(),
        },
      });

      return NextResponse.json({
        session: finishedSession,
        finished: true,
        teamChanged: true,
      });
    }

    const updated = await prisma.gameSession.update({
      where: { id: sessionId },
      data: {
        currentTeamIndex: nextTeamIndex,
        currentQuestionIndex: nextQuestionIndex,
        roundStatus: "WAITING_TO_START",
        questionStartedAt: null,
        timePenaltySeconds: 0,
      },
    });

    return NextResponse.json({
      session: updated,
      finished: false,
      teamChanged,
      nextTeam: session.teams[nextTeamIndex],
    });
  } catch (error) {
    console.error("POST /api/game/[sessionId]/next error:", error);
    return NextResponse.json(
      { error: "Failed to advance to next turn" },
      { status: 500 }
    );
  }
}
