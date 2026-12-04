import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { joinRoomSchema } from "@/lib/validations";
import {
  buildDifficultyBlueprint,
  pickBalancedTeamQuestions,
} from "@/lib/game-logic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = (searchParams.get("code") ?? "").trim().toUpperCase();

    if (!code) {
      return NextResponse.json(
        { error: "Room code is required" },
        { status: 400 }
      );
    }

    const session = await prisma.gameSession.findUnique({
      where: { roomCode: code },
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
        { error: "Room not found. Check your 6-letter Room Code!" },
        { status: 404 }
      );
    }

    if (session.status === "FINISHED") {
      return NextResponse.json(
        { error: "This game session has already finished." },
        { status: 409 }
      );
    }

    if (session.gameMode === "SHARED_SCREEN") {
      return NextResponse.json(
        { error: "This room is in Shared Screen mode. Play on the host screen!" },
        { status: 409 }
      );
    }

    if (session.status !== "LOBBY") {
      return NextResponse.json(
        { error: "This game has already started! Wait for the next round." },
        { status: 409 }
      );
    }
    return NextResponse.json({
      session: {
        id: session.id,
        roomCode: session.roomCode,
        gameMode: session.gameMode,
        status: session.status,
        timerDuration: session.timerDuration,
        questionsPerTeam: session.questionsPerTeam,
        speakingBonusEnabled: session.speakingBonusEnabled,
      },
      teams: session.teams,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/game/join error:", error);
    return NextResponse.json(
      { error: "Failed to look up room" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = joinRoomSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const code = parsed.data.roomCode.toUpperCase();
    const cleanTeamName = parsed.data.teamName.trim();

    const session = await prisma.gameSession.findUnique({
      where: { roomCode: code },
      include: { teams: true },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      );
    }

    if (session.gameMode !== "MULTI_DEVICE") {
      return NextResponse.json(
        { error: "This room is in Shared Screen mode" },
        { status: 409 }
      );
    }

    if (session.status === "FINISHED") {
      return NextResponse.json(
        { error: "This game has already finished" },
        { status: 409 }
      );
    }

    if (session.status !== "LOBBY") {
      return NextResponse.json(
        { error: "This game has already started" },
        { status: 409 }
      );
    }
    if (session.teams.length >= 8) {
      return NextResponse.json({ error: "This room already has 8 teams" }, { status: 409 });
    }

    const duplicateName = session.teams.some(
      (t) => t.name.trim().toLowerCase() === cleanTeamName.toLowerCase()
    );
    if (duplicateName) {
      return NextResponse.json(
        { error: `Team "${cleanTeamName}" already exists in this room! Pick another name.` },
        { status: 409 }
      );
    }

    const activeQuestions = await prisma.question.findMany({
      where: { isActive: true },
      select: { id: true, category: true, difficulty: true },
    });

    if (activeQuestions.length < session.questionsPerTeam) {
      return NextResponse.json(
        {
          error: `Not enough active questions in the Question Bank (need ${session.questionsPerTeam}, found ${activeQuestions.length}).`,
        },
        { status: 400 }
      );
    }

    const createdTeam = await prisma.$transaction(async (tx) => {
      const existingTeamsCount = await tx.team.count({
        where: { sessionId: session.id },
      });

      const usedRows = await tx.sessionQuestion.findMany({
        where: { sessionId: session.id },
        select: {
          teamId: true,
          questionId: true,
          question: { select: { difficulty: true } },
        },
      });
      const usedIds = new Set(usedRows.map((r) => r.questionId));

      // Match the exact difficulty mix of the first team in this session if one already exists
      const firstTeamId = usedRows[0]?.teamId;
      const blueprint = firstTeamId
        ? usedRows
            .filter((r) => r.teamId === firstTeamId)
            .map((r) => r.question.difficulty)
        : buildDifficultyBlueprint(session.questionsPerTeam, activeQuestions);

      const selectedQuestionIds = pickBalancedTeamQuestions(
        activeQuestions,
        blueprint,
        usedIds
      );
      if (!selectedQuestionIds) {
        return null;
      }

      const team = await tx.team.create({
        data: {
          sessionId: session.id,
          name: cleanTeamName,
          avatar: parsed.data.avatar,
          position: existingTeamsCount,
          totalScore: 0,
          joinedAt: new Date(),
          members: {
            create: parsed.data.members.map((memberName, idx) => ({
              name: memberName.trim(),
              turnOrder: idx,
            })),
          },
        },
        include: {
          members: { orderBy: { turnOrder: "asc" } },
        },
      });

      await tx.sessionQuestion.createMany({
        data: selectedQuestionIds.map((qId, orderIdx) => ({
          sessionId: session.id,
          teamId: team.id,
          questionId: qId,
          questionOrder: orderIdx,
        })),
      });

      return team;
    });

    if (!createdTeam) {
      return NextResponse.json(
        {
          error:
            "Not enough unused questions at each difficulty level for another team. Add more active questions or start a new room.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        sessionId: session.id,
        roomCode: session.roomCode,
        status: session.status,
        team: createdTeam,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/game/join error:", error);
    return NextResponse.json(
      { error: "Failed to create and join team" },
      { status: 500 }
    );
  }
}
