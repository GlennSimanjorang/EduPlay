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
    });

    if (!session) {
      return NextResponse.json(
        { error: "Game session not found" },
        { status: 404 }
      );
    }

    if (session.status === "FINISHED") {
      return NextResponse.json({ session });
    }

    const updated = await prisma.gameSession.update({
      where: { id: sessionId },
      data: {
        status: "FINISHED",
        roundStatus: "COMPLETED",
        questionStartedAt: null,
        finishedAt: new Date(),
      },
    });

    return NextResponse.json({ session: updated });
  } catch (error) {
    console.error("POST /api/game/[sessionId]/finish error:", error);
    return NextResponse.json(
      { error: "Failed to finish game session" },
      { status: 500 }
    );
  }
}
