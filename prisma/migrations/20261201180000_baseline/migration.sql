-- Baseline for the existing database before Question.difficulty was added.
-- Mark this migration as applied; do not execute it against an existing database.
CREATE SCHEMA IF NOT EXISTS "public";

CREATE TYPE "SessionStatus" AS ENUM ('LOBBY', 'IN_PROGRESS', 'FINISHED');
CREATE TYPE "RoundStatus" AS ENUM ('WAITING_TO_START', 'ACTIVE', 'SPEAKING_BONUS', 'COMPLETED');
CREATE TYPE "GameMode" AS ENUM ('SHARED_SCREEN', 'MULTI_DEVICE');

CREATE TABLE "GameSession" (
    "id" TEXT NOT NULL,
    "roomCode" TEXT NOT NULL,
    "gameMode" "GameMode" NOT NULL DEFAULT 'MULTI_DEVICE',
    "status" "SessionStatus" NOT NULL DEFAULT 'LOBBY',
    "roundStatus" "RoundStatus" NOT NULL DEFAULT 'WAITING_TO_START',
    "timerDuration" INTEGER NOT NULL DEFAULT 20,
    "questionsPerTeam" INTEGER NOT NULL DEFAULT 3,
    "speakingBonusEnabled" BOOLEAN NOT NULL DEFAULT true,
    "currentTeamIndex" INTEGER NOT NULL DEFAULT 0,
    "currentQuestionIndex" INTEGER NOT NULL DEFAULT 0,
    "questionStartedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "GameSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "avatar" TEXT NOT NULL DEFAULT 'ðŸ¯',
    "totalScore" INTEGER NOT NULL DEFAULT 0,
    "position" INTEGER NOT NULL,
    "joinedAt" TIMESTAMP(3),

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TeamMember" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "turnOrder" INTEGER NOT NULL,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Question" (
    "id" SERIAL NOT NULL,
    "category" TEXT NOT NULL,
    "instruction" TEXT NOT NULL,
    "labels" JSONB NOT NULL,
    "sentenceTemplate" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SessionQuestion" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "questionId" INTEGER NOT NULL,
    "questionOrder" INTEGER NOT NULL,

    CONSTRAINT "SessionQuestion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TeamAnswer" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "questionId" INTEGER NOT NULL,
    "representativeId" TEXT,
    "isCorrect" BOOLEAN NOT NULL,
    "timeRemaining" INTEGER NOT NULL,
    "answerScore" INTEGER NOT NULL,
    "timeBonus" INTEGER NOT NULL,
    "speakingBonus" INTEGER NOT NULL DEFAULT 0,
    "totalScore" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamAnswer_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "GameSession_roomCode_key" ON "GameSession"("roomCode");
CREATE INDEX "Team_sessionId_idx" ON "Team"("sessionId");
CREATE INDEX "TeamMember_teamId_idx" ON "TeamMember"("teamId");
CREATE INDEX "Question_category_idx" ON "Question"("category");
CREATE INDEX "Question_isActive_idx" ON "Question"("isActive");
CREATE INDEX "SessionQuestion_sessionId_teamId_idx" ON "SessionQuestion"("sessionId", "teamId");
CREATE UNIQUE INDEX "SessionQuestion_sessionId_teamId_questionOrder_key" ON "SessionQuestion"("sessionId", "teamId", "questionOrder");
CREATE INDEX "TeamAnswer_sessionId_idx" ON "TeamAnswer"("sessionId");
CREATE INDEX "TeamAnswer_teamId_idx" ON "TeamAnswer"("teamId");
CREATE UNIQUE INDEX "TeamAnswer_sessionId_teamId_questionId_key" ON "TeamAnswer"("sessionId", "teamId", "questionId");

ALTER TABLE "Team" ADD CONSTRAINT "Team_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SessionQuestion" ADD CONSTRAINT "SessionQuestion_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SessionQuestion" ADD CONSTRAINT "SessionQuestion_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SessionQuestion" ADD CONSTRAINT "SessionQuestion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TeamAnswer" ADD CONSTRAINT "TeamAnswer_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeamAnswer" ADD CONSTRAINT "TeamAnswer_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeamAnswer" ADD CONSTRAINT "TeamAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TeamAnswer" ADD CONSTRAINT "TeamAnswer_representativeId_fkey" FOREIGN KEY ("representativeId") REFERENCES "TeamMember"("id") ON DELETE SET NULL ON UPDATE CASCADE;
