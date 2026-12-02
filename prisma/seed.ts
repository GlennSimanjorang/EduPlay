import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { initialQuestions } from "./question-bank";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function getItemIds(items: unknown): string[] {
  if (!Array.isArray(items)) return [];

  return items.flatMap((item) => {
    if (typeof item !== "object" || item === null || !("id" in item)) {
      return [];
    }
    return typeof item.id === "string" ? [item.id] : [];
  });
}

function getQuestionKey(category: string, items: unknown): string {
  return `${category}:${getItemIds(items).sort().join("|")}`;
}

async function main() {
  console.log("Syncing EduPlay English question bank...");

  const existingQuestions = await prisma.question.findMany({
    select: { id: true, category: true, items: true },
  });

  for (const question of initialQuestions) {
    const existing = existingQuestions.find(
      (candidate) =>
        getQuestionKey(candidate.category, candidate.items) ===
        getQuestionKey(question.category, question.items)
    );
    const data = {
      category: question.category,
      difficulty: question.difficulty,
      instruction: question.instruction,
      labels: question.labels,
      sentenceTemplate: question.sentenceTemplate,
      items: question.items,
      isActive: true,
    };

    if (existing) {
      await prisma.question.update({
        where: { id: existing.id },
        data,
      });
    } else {
      await prisma.question.create({ data });
    }
  }

  console.log(`Synced ${initialQuestions.length} questions successfully.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
