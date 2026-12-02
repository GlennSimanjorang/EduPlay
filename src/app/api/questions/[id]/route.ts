import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateQuestionSchema } from "@/lib/validations";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const questionId = Number(id);

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json(
        { error: "Invalid question ID" },
        { status: 400 }
      );
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ question });
  } catch (error) {
    console.error("GET /api/questions/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch question" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const questionId = Number(id);

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json(
        { error: "Invalid question ID" },
        { status: 400 }
      );
    }

    const existing = await prisma.question.findUnique({
      where: { id: questionId },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = updateQuestionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const question = await prisma.question.update({
      where: { id: questionId },
      data: parsed.data,
    });

    return NextResponse.json({ question });
  } catch (error) {
    console.error("PUT /api/questions/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update question" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const questionId = Number(id);

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json(
        { error: "Invalid question ID" },
        { status: 400 }
      );
    }

    const existing = await prisma.question.findUnique({
      where: { id: questionId },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    // Prevent deleting a question used in an active game session
    const activeUsage = await prisma.sessionQuestion.findFirst({
      where: {
        questionId,
        session: {
          status: { in: ["LOBBY", "IN_PROGRESS"] },
        },
      },
    });

    if (activeUsage) {
      return NextResponse.json(
        {
          error:
            "Cannot delete a question that is currently allocated to an active game session",
        },
        { status: 409 }
      );
    }

    // Check if used in finished sessions; if so, archive (soft-delete) to preserve history
    const historicalUsage = await prisma.sessionQuestion.findFirst({
      where: { questionId },
    });

    if (historicalUsage) {
      await prisma.question.update({
        where: { id: questionId },
        data: { isActive: false },
      });
      return NextResponse.json({
        deleted: true,
        archived: true,
        message: "Question archived because it is referenced in past game results",
      });
    }

    await prisma.question.delete({
      where: { id: questionId },
    });

    return NextResponse.json({ deleted: true, archived: false });
  } catch (error) {
    console.error("DELETE /api/questions/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete question" },
      { status: 500 }
    );
  }
}
