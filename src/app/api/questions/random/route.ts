import { NextRequest, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sanitizeQuestionForPlay, shuffleArray } from "@/lib/game-logic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const count = Math.min(
      50,
      Math.max(1, Number(searchParams.get("count") ?? "3") || 3)
    );
    const category = searchParams.get("category");
    const excludeParam = searchParams.get("excludeIds");
    const excludeIds = excludeParam
      ? excludeParam
          .split(",")
          .map((id) => Number(id.trim()))
          .filter((n) => Number.isInteger(n) && n > 0)
      : [];

    const whereBase = {
      isActive: true,
      ...(category && category !== "All" ? { category } : {}),
    };

    let candidates = await prisma.question.findMany({
      where: {
        ...whereBase,
        ...(excludeIds.length > 0 ? { id: { notIn: excludeIds } } : {}),
      },
    });

    // If not enough unique questions excluding excludeIds, top up from all matching
    if (candidates.length < count && excludeIds.length > 0) {
      const remaining = await prisma.question.findMany({
        where: {
          ...whereBase,
          id: { in: excludeIds },
        },
      });
      candidates = [...shuffleArray(candidates), ...shuffleArray(remaining)];
    } else {
      candidates = shuffleArray(candidates);
    }

    const selected = candidates.slice(0, count).map(sanitizeQuestionForPlay);

    return NextResponse.json({ questions: selected });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/questions/random error:", error);
    return NextResponse.json(
      { error: "Failed to fetch random questions" },
      { status: 500 }
    );
  }
}
