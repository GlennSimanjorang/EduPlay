import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createGameSchema } from "@/lib/validations";
import {
  buildDifficultyBlueprint,
  generateRoomCode,
  pickBalancedTeamQuestions,
  shuffleArray,
} from "@/lib/game-logic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createGameSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const {
      gameMode,
      timerDuration,
      questionsPerTeam,
      speakingBonusEnabled,
      teams,
    } = parsed.data;

    // Fetch all active questions with category & difficulty for balanced allocation
    const activeQuestions = await prisma.question.findMany({
      where: { isActive: true },
      select: { id: true, category: true, difficulty: true },
    });

    if (activeQuestions.length < questionsPerTeam) {
      return NextResponse.json(
        {
          error: `Not enough active questions in the Question Bank. Need at least ${questionsPerTeam}, found ${activeQuestions.length}.`,
        },
        { status: 400 }
      );
    }

    // In MULTI_DEVICE mode, teams are created dynamically as each device joins
    if (gameMode === "MULTI_DEVICE") {
      const session = await prisma.$transaction(async (tx) => {
        let roomCode = generateRoomCode(6);
        for (let attempt = 0; attempt < 5; attempt++) {
          const collision = await tx.gameSession.findUnique({
            where: { roomCode },
            select: { id: true },
          });
          if (!collision) break;
          roomCode = generateRoomCode(6);
        }

        const createdSession = await tx.gameSession.create({
          data: {
            roomCode,
            gameMode,
            status: "LOBBY",
            roundStatus: "WAITING_TO_START",
            timerDuration,
            questionsPerTeam,
            speakingBonusEnabled,
            currentTeamIndex: 0,
            currentQuestionIndex: 0,
          },
        });

        return {
          ...createdSession,
          teams: [],
        };
      });

      return NextResponse.json({ session }, { status: 201 });
    }

    // SHARED_SCREEN mode: pre-create teams and allocate balanced random questions upfront
    const positions = shuffleArray(teams.map((_, i) => i));
    const difficultyBlueprint = buildDifficultyBlueprint(
      questionsPerTeam,
      activeQuestions
    );
    const globallyUsedIds = new Set<number>();
    const questionIdsByPosition = new Map<number, number[]>();

    for (const position of positions) {
      const questionIds = pickBalancedTeamQuestions(
        activeQuestions,
        difficultyBlueprint,
        globallyUsedIds
      );
      if (!questionIds) {
        return NextResponse.json(
          {
            error:
              "Not enough active questions at each difficulty level for all teams. Add more questions or reduce the number of questions per team.",
          },
          { status: 400 }
        );
      }
      questionIdsByPosition.set(position, questionIds);
    }

    const session = await prisma.$transaction(async (tx) => {
      let roomCode = generateRoomCode(6);
      for (let attempt = 0; attempt < 5; attempt++) {
        const collision = await tx.gameSession.findUnique({
          where: { roomCode },
          select: { id: true },
        });
        if (!collision) break;
        roomCode = generateRoomCode(6);
      }

      const createdSession = await tx.gameSession.create({
        data: {
          roomCode,
          gameMode,
          status: "LOBBY",
          roundStatus: "WAITING_TO_START",
          timerDuration,
          questionsPerTeam,
          speakingBonusEnabled,
          currentTeamIndex: 0,
          currentQuestionIndex: 0,
          teams: {
            create: teams.map((teamInput, tIdx) => ({
              name: teamInput.name.trim(),
              avatar: teamInput.avatar,
              position: positions[tIdx],
              totalScore: 0,
              members: {
                create: teamInput.members.map((memberName, mIdx) => ({
                  name: memberName.trim(),
                  turnOrder: mIdx,
                })),
              },
            })),
          },
        },
        include: {
          teams: {
            include: {
              members: { orderBy: { turnOrder: "asc" } },
            },
          },
        },
      });

      const createdTeams = createdSession.teams.sort(
        (a, b) => a.position - b.position
      );
      const sessionQuestionRows = createdTeams.flatMap((team) => {
        const teamQuestionIds = questionIdsByPosition.get(team.position);
        if (!teamQuestionIds) {
          throw new Error(`Missing question assignment for team ${team.id}`);
        }

        return teamQuestionIds.map((questionId, questionOrder) => ({
          sessionId: createdSession.id,
          teamId: team.id,
          questionId,
          questionOrder,
        }));
      });

      await tx.sessionQuestion.createMany({
        data: sessionQuestionRows,
      });

      return {
        ...createdSession,
        teams: createdTeams,
      };
    }, { maxWait: 10_000, timeout: 15_000 });

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error("POST /api/game/create error:", error);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development" && error instanceof Error
            ? error.message
            : "Failed to create game session",
      },
      { status: 500 }
    );
  }
}
