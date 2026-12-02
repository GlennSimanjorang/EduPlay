export type QuestionCategory = "Height" | "Size" | "Age" | "Length" | "Price";

export const QUESTION_CATEGORIES: QuestionCategory[] = [
  "Height",
  "Size",
  "Age",
  "Length",
  "Price",
];

export type QuestionDifficulty = "EASY" | "MEDIUM" | "HARD";

export const QUESTION_DIFFICULTIES: QuestionDifficulty[] = [
  "EASY",
  "MEDIUM",
  "HARD",
];

export interface QuestionItem {
  id: string;
  name: string;
  image: string;
  correctSlot: 0 | 1 | 2;
}

export type PublicQuestionItem = Omit<QuestionItem, "correctSlot">;

export interface QuestionDTO {
  id: number;
  category: string;
  difficulty: QuestionDifficulty;
  instruction: string;
  labels: [string, string, string];
  sentenceTemplate: string;
  items: QuestionItem[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicQuestionDTO {
  id: number;
  category: string;
  difficulty?: QuestionDifficulty;
  instruction: string;
  labels: [string, string, string];
  items: PublicQuestionItem[];
}

export interface TeamMemberDTO {
  id: string;
  teamId: string;
  name: string;
  turnOrder: number;
}

export interface TeamDTO {
  id: string;
  sessionId: string;
  name: string;
  totalScore: number;
  position: number;
  members: TeamMemberDTO[];
}

export interface LeaderboardEntry {
  teamId: string;
  name: string;
  avatar?: string;
  position: number;
  totalScore: number;
  questionsCompleted: number;
  correctAnswers: number;
  totalSpeakingBonus: number;
  totalTimeBonus: number;
  totalTimeRemaining: number;
  rank: number;
}
