import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { shuffleArray } from "@/lib/game-logic";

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
      return NextResponse.json(
        { error: "Game session has already finished" },
        { status: 409 }
      );
    }

    // Transition from LOBBY -> IN_PROGRESS (waiting for teacher to press START ROUND)
    if (session.status === "LOBBY") {
      if (session.teams.length < 2) {
        return NextResponse.json(
          { error: "Need at least 2 teams to start the game!" },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        // Shuffle team turn order when starting from lobby in MULTI_DEVICE mode
        if (session.gameMode === "MULTI_DEVICE") {
          const shuffledPositions = shuffleArray(
            session.teams.map((_, idx) => idx)
          );
          for (let i = 0; i < session.teams.length; i++) {
            await tx.team.update({
              where: { id: session.teams[i].id },
              data: { position: shuffledPositions[i] },
            });
          }
        }

        return tx.gameSession.update({
          where: { id: sessionId },
          data: {
            status: "IN_PROGRESS",
            roundStatus: "WAITING_TO_START",
            questionStartedAt: null,
          },
        });
      });

      return NextResponse.json({ session: updated });
    }

    // Start the current round timer
    if (session.roundStatus === "WAITING_TO_START") {
      const now = new Date();
      const updated = await prisma.gameSession.update({
        where: { id: sessionId },
        data: {
          roundStatus: "ACTIVE",
          questionStartedAt: now,
          timePenaltySeconds: 0,
        },
      });
      return NextResponse.json({
        session: updated,
        timeRemaining: updated.timerDuration,
      });
    }

    return NextResponse.json({ session });
  } catch (error) {
    console.error("POST /api/game/[sessionId]/start error:", error);
    return NextResponse.json(
      { error: "Failed to start game or round" },
      { status: 500 }
    );
  }
}
