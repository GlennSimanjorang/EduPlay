import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import type { Difficulty } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createQuestionSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const difficulty = searchParams.get("difficulty");
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit") ?? "20") || 20)
    );
    const includeInactive = searchParams.get("includeInactive") === "true";

    const validDifficulty: Difficulty | undefined =
      difficulty === "EASY" ||
      difficulty === "MEDIUM" ||
      difficulty === "HARD"
        ? difficulty
        : undefined;

    const where = {
      ...(includeInactive ? {} : { isActive: true }),
      ...(category && category !== "All" ? { category } : {}),
      ...(validDifficulty ? { difficulty: validDifficulty } : {}),
    };

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where,
        orderBy: { id: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.question.count({ where }),
    ]);

    return NextResponse.json({
      questions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/questions error:", error);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development" && error instanceof Error
            ? error.message
            : "Failed to fetch questions from database",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createQuestionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const question = await prisma.question.create({
      data: {
        category: parsed.data.category,
        difficulty: parsed.data.difficulty,
        instruction: parsed.data.instruction,
        labels: parsed.data.labels,
        sentenceTemplate: parsed.data.sentenceTemplate,
        items: parsed.data.items,
        isActive: parsed.data.isActive ?? true,
      },
    });

    return NextResponse.json({ question }, { status: 201 });
  } catch (error) {
    console.error("POST /api/questions error:", error);
    return NextResponse.json(
      { error: "Failed to create question" },
      { status: 500 }
    );
  }
}
