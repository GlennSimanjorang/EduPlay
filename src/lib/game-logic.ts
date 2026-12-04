import type {
  LeaderboardEntry,
  PublicQuestionDTO,
  QuestionDifficulty,
  QuestionItem,
} from "./types";

export function sanitizeQuestionForPlay(question: {
  id: number;
  category: string;
  difficulty?: QuestionDifficulty;
  instruction: string;
  labels: unknown;
  items: unknown;
}): PublicQuestionDTO {
  const rawItems = (question.items as QuestionItem[]) ?? [];
  // Shuffle items deterministically or randomly when serving?
  // We keep order or shuffle in API, and always strip correctSlot!
  const publicItems = rawItems.map(({ id, name, image }) => ({
    id,
    name,
    image,
  }));

  const rawLabels = (question.labels as string[]) ?? [
    "Slot 1",
    "Slot 2",
    "Slot 3",
  ];

  return {
    id: question.id,
    category: question.category,
    ...(question.difficulty ? { difficulty: question.difficulty } : {}),
    instruction: question.instruction,
    labels: [
      rawLabels[0] ?? "Slot 1",
      rawLabels[1] ?? "Slot 2",
      rawLabels[2] ?? "Slot 3",
    ],
    items: publicItems,
  };
}

export function buildSuperlativeSentence(
  template: string,
  items: QuestionItem[]
): string {
  const bySlot = new Map<number, QuestionItem>();
  for (const item of items) {
    bySlot.set(item.correctSlot, item);
  }

  return template
    .replaceAll("{slot1}", bySlot.get(0)?.name ?? "")
    .replaceAll("{slot2}", bySlot.get(1)?.name ?? "")
    .replaceAll("{slot3}", bySlot.get(2)?.name ?? "");
}

export function calculateTimeRemaining(
  questionStartedAt: Date | null,
  timerDuration: number,
  now: Date = new Date()
): number {
  if (!questionStartedAt) {
    return timerDuration;
  }
  const elapsedSeconds = Math.floor(
    (now.getTime() - questionStartedAt.getTime()) / 1000
  );
  return Math.max(0, timerDuration - Math.max(0, elapsedSeconds));
}

export function calculatePenalizedTimeRemaining(
  questionStartedAt: Date | null,
  timerDuration: number,
  penaltySeconds: number,
  now: Date = new Date()
): number {
  return Math.max(0, calculateTimeRemaining(questionStartedAt, timerDuration, now) - penaltySeconds);
}

export function calculateAnswerScore(
  isCorrect: boolean,
  timeRemaining: number
): { answerScore: number; timeBonus: number; totalScore: number } {
  if (!isCorrect) {
    return { answerScore: 0, timeBonus: 0, totalScore: 0 };
  }
  const answerScore = 100;
  const timeBonus = Math.max(0, timeRemaining) * 5;
  return {
    answerScore,
    timeBonus,
    totalScore: answerScore + timeBonus,
  };
}

export function rankTeams(
  teams: Array<{
    id: string;
    name: string;
    avatar?: string;
    position: number;
    totalScore: number;
    teamAnswers: Array<{
      isCorrect: boolean;
      speakingBonus: number;
      timeBonus: number;
      timeRemaining: number;
    }>;
  }>
): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = teams.map((team) => {
    const questionsCompleted = team.teamAnswers.length;
    const correctAnswers = team.teamAnswers.filter((a) => a.isCorrect).length;
    const totalSpeakingBonus = team.teamAnswers.reduce(
      (sum, a) => sum + a.speakingBonus,
      0
    );
    const totalTimeBonus = team.teamAnswers.reduce(
      (sum, a) => sum + a.timeBonus,
      0
    );
    const totalTimeRemaining = team.teamAnswers.reduce(
      (sum, a) => sum + (a.isCorrect ? a.timeRemaining : 0),
      0
    );

    return {
      teamId: team.id,
      name: team.name,
      avatar: team.avatar,
      position: team.position,
      totalScore: team.totalScore,
      questionsCompleted,
      correctAnswers,
      totalSpeakingBonus,
      totalTimeBonus,
      totalTimeRemaining,
      rank: 1,
    };
  });

  // Sort by: 1. totalScore desc, 2. correctAnswers desc, 3. totalTimeRemaining desc (fastest)
  entries.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.correctAnswers !== a.correctAnswers) {
      return b.correctAnswers - a.correctAnswers;
    }
    if (b.totalTimeRemaining !== a.totalTimeRemaining) {
      return b.totalTimeRemaining - a.totalTimeRemaining;
    }
    return a.position - b.position;
  });

  return entries.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export function shuffleArray<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ROOM_CODE_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateRoomCode(length: number = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
  }
  return code;
}

export interface QuestionPoolCandidate {
  id: number;
  category: string;
  difficulty: QuestionDifficulty;
}

const DIFFICULTY_CYCLE: QuestionDifficulty[] = ["EASY", "MEDIUM", "HARD"];

/**
 * Builds a balanced difficulty blueprint of length `questionsPerTeam`
 * so every team in a session receives the same mix of EASY / MEDIUM / HARD.
 */
export function buildDifficultyBlueprint(
  questionsPerTeam: number,
  pool: QuestionPoolCandidate[]
): QuestionDifficulty[] {
  const counts: Record<QuestionDifficulty, number> = {
    EASY: 0,
    MEDIUM: 0,
    HARD: 0,
  };
  for (const q of pool) {
    counts[q.difficulty] = (counts[q.difficulty] ?? 0) + 1;
  }

  const availableOrder = DIFFICULTY_CYCLE.filter((d) => counts[d] > 0);
  if (availableOrder.length === 0) {
    return Array.from({ length: questionsPerTeam }, () => "MEDIUM");
  }

  const blueprint: QuestionDifficulty[] = [];
  for (let i = 0; i < questionsPerTeam; i++) {
    const preferred = DIFFICULTY_CYCLE[i % DIFFICULTY_CYCLE.length];
    if (counts[preferred] > 0) {
      blueprint.push(preferred);
    } else {
      blueprint.push(availableOrder[i % availableOrder.length]);
    }
  }
  return blueprint;
}

/**
 * Picks `blueprint.length` random questions for one team:
 * - Matches the session's difficulty blueprint (shuffled order per team)
 * - Avoids questions already assigned to other teams (`globallyUsedIds`)
 * - Diversifies categories within the team whenever possible
 */
export function pickBalancedTeamQuestions(
  pool: QuestionPoolCandidate[],
  blueprint: QuestionDifficulty[],
  globallyUsedIds: Set<number>
): number[] | null {
  const teamUsedIds = new Set<number>();
  const teamUsedCategories = new Set<string>();
  const selectedQuestions: QuestionPoolCandidate[] = [];

  for (const targetDiff of shuffleArray(blueprint)) {
    const availableQuestions = shuffleArray(
      pool.filter(
        (question) =>
          question.difficulty === targetDiff &&
          !globallyUsedIds.has(question.id) &&
          !teamUsedIds.has(question.id)
      )
    );
    const differentCategoryQuestions = availableQuestions.filter(
      (question) => !teamUsedCategories.has(question.category)
    );
    const pick = (differentCategoryQuestions.length > 0
      ? differentCategoryQuestions
      : availableQuestions)[0];

    if (!pick) return null;

    selectedQuestions.push(pick);
    teamUsedIds.add(pick.id);
    teamUsedCategories.add(pick.category);
  }

  for (const question of selectedQuestions) {
    globallyUsedIds.add(question.id);
  }

  return selectedQuestions.map((question) => question.id);
}
