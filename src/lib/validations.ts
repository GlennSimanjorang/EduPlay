import { z } from "zod";

export const questionItemSchema = z.object({
  id: z.string().min(1, "Item ID is required"),
  name: z.string().min(1, "Item name is required").max(50, "Item name too long"),
  image: z
    .string()
    .min(1, "Item image is required")
    .refine((image) => !image.startsWith("emoji:"), {
      message: "Choose an illustration image instead of an emoji",
    }),
  correctSlot: z.union([z.literal(0), z.literal(1), z.literal(2)]),
});

export const baseQuestionSchema = z.object({
  category: z.string().min(1, "Category is required").max(30),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional().default("MEDIUM"),
  instruction: z
    .string()
    .min(5, "Instruction must be at least 5 characters")
    .max(200),
  labels: z.tuple([
    z.string().min(1, "Slot 1 label is required").max(40),
    z.string().min(1, "Slot 2 label is required").max(40),
    z.string().min(1, "Slot 3 label is required").max(40),
  ]),
  sentenceTemplate: z
    .string()
    .min(5, "Sentence template is required")
    .max(300),
  items: z.array(questionItemSchema).length(3, "Exactly 3 items are required"),
  isActive: z.boolean().optional().default(true),
});

export const createQuestionSchema = baseQuestionSchema
  .refine(
    (data) => {
      const slots = new Set(data.items.map((item) => item.correctSlot));
      return slots.size === 3 && slots.has(0) && slots.has(1) && slots.has(2);
    },
    {
      message: "Each item must have a unique correctSlot (0, 1, and 2)",
      path: ["items"],
    }
  )
  .refine(
    (data) => {
      const ids = new Set(data.items.map((item) => item.id));
      return ids.size === 3;
    },
    {
      message: "Each item must have a unique id",
      path: ["items"],
    }
  );

export const updateQuestionSchema = baseQuestionSchema.partial().refine(
  (data) => {
    if (!data.items) return true;
    const slots = new Set(data.items.map((item) => item.correctSlot));
    return (
      data.items.length === 3 &&
      slots.size === 3 &&
      slots.has(0) &&
      slots.has(1) &&
      slots.has(2)
    );
  },
  {
    message: "If updating items, must provide 3 items with unique correctSlot (0, 1, 2)",
    path: ["items"],
  }
);

const teamInputSchema = z.object({
  name: z.string().trim().min(1, "Team name is required").max(40),
  avatar: z.string().min(1).max(16).default("cat"),
  members: z
    .array(z.string().trim().min(1, "Member name is required").max(40))
    .min(1, "At least 1 member is required")
    .max(6, "Maximum 6 members per team"),
});

export const createGameSchema = z
  .object({
    gameMode: z.enum(["SHARED_SCREEN", "MULTI_DEVICE"]).default("MULTI_DEVICE"),
    timerDuration: z.number().int().min(10).max(120).default(20),
    questionsPerTeam: z.number().int().min(1).max(10).default(3),
    speakingBonusEnabled: z.boolean().default(true),
    teams: z.array(teamInputSchema).max(4, "Maximum 4 teams are allowed").optional().default([]),
  })
  .superRefine((data, ctx) => {
    if (data.gameMode === "SHARED_SCREEN") {
      if (data.teams.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "At least 2 teams are required for Shared Screen mode",
          path: ["teams"],
        });
      }
    }
  });

export const submitAnswerSchema = z.object({
  teamId: z.string().min(1),
  questionId: z.number().int().positive(),
  representativeId: z.string().min(1).optional(),
  placements: z.tuple([
    z.string().nullable(),
    z.string().nullable(),
    z.string().nullable(),
  ]),
  timedOut: z.boolean().optional().default(false),
});

export const speakingBonusSchema = z.object({
  teamId: z.string().min(1),
  questionId: z.number().int().positive(),
});

export const validatePlacementSchema = z.object({
  teamId: z.string().min(1),
  questionId: z.number().int().positive(),
  itemId: z.string().min(1),
  slotIndex: z.union([z.literal(0), z.literal(1), z.literal(2)]),
});

export const joinRoomSchema = z.object({
  roomCode: z.string().trim().min(4, "Room code is required").max(10),
  teamName: z.string().trim().min(1, "Team name is required").max(40),
  avatar: z.string().min(1).max(16).default("cat"),
  members: z
    .array(z.string().trim().min(1, "Member name is required").max(40))
    .min(1, "At least 1 member is required")
    .max(6, "Maximum 6 members per team"),
});
