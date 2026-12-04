import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { initialQuestions } from "../../prisma/question-bank";
import {
  buildDifficultyBlueprint,
  calculatePenalizedTimeRemaining,
  pickBalancedTeamQuestions,
  type QuestionPoolCandidate,
} from "./game-logic";
import { QUESTION_IMAGE_IDS, questionImagePath } from "./question-images";
import { TEAM_LOGO_OPTIONS } from "./team-avatars";
import { getTeamTheme } from "./team-themes";
import {
  createGameSchema,
  createQuestionSchema,
  joinRoomSchema,
} from "./validations";

test("team avatars use local illustrations and legacy emoji values fall back safely", () => {
  for (const avatar of TEAM_LOGO_OPTIONS) {
    assert.ok(
      existsSync(
        join(process.cwd(), "public", questionImagePath(avatar).slice(1))
      )
    );
    assert.equal(getTeamTheme(0, "Team", avatar).image, questionImagePath(avatar));
  }

  assert.equal(getTeamTheme(0, "Team", "🐯").image, questionImagePath("cat"));

  const game = createGameSchema.parse({
    gameMode: "SHARED_SCREEN",
    teams: [
      { name: "Team One", members: ["Player 1"] },
      { name: "Team Two", members: ["Player 2"] },
    ],
  });
  assert.equal(game.teams[0].avatar, "cat");

  const joinedTeam = joinRoomSchema.parse({
    roomCode: "ABCD",
    teamName: "Team Three",
    members: ["Player 1"],
  });
  assert.equal(joinedTeam.avatar, "cat");
});

test("the seeded bank has an even difficulty mix and uses local illustrations", () => {
  const counts = { EASY: 0, MEDIUM: 0, HARD: 0 };

  for (const imageId of QUESTION_IMAGE_IDS) {
    assert.ok(
      existsSync(
        join(process.cwd(), "public", questionImagePath(imageId).slice(1))
      )
    );
  }

  for (const question of initialQuestions) {
    counts[question.difficulty]++;
    for (const item of question.items) {
      assert.equal(item.image, questionImagePath(item.id));
      assert.ok(existsSync(join(process.cwd(), "public", item.image.slice(1))));
      assert.ok(!item.image.startsWith("emoji:"));
    }
  }

  assert.equal(initialQuestions.length, 48);
  assert.deepEqual(counts, { EASY: 16, MEDIUM: 16, HARD: 16 });
});

test("the question bank rejects emoji-only item visuals", () => {
  const sample = initialQuestions[0];
  const result = createQuestionSchema.safeParse({
    ...sample,
    items: sample.items.map((item) => ({
      ...item,
      image: "emoji:cat",
    })),
  });

  assert.equal(result.success, false);
});

test("each incorrect placement removes two seconds from the active player's remaining time", () => {
  assert.equal(
    calculatePenalizedTimeRemaining(new Date("2026-12-04T00:00:00Z"), 20, 2, new Date("2026-12-04T00:00:05Z")),
    13
  );
});

test("each team gets different questions with the same difficulty mix", () => {
  const pool: QuestionPoolCandidate[] = initialQuestions.map(
    (question, index) => ({
      id: index + 1,
      category: question.category,
      difficulty: question.difficulty,
    })
  );
  const blueprint = buildDifficultyBlueprint(10, pool);
  const globallyUsedIds = new Set<number>();
  const teamQuestionIds = Array.from({ length: 4 }, () =>
    pickBalancedTeamQuestions(pool, blueprint, globallyUsedIds)
  );

  assert.ok(teamQuestionIds.every((ids) => ids !== null));
  const allocatedIds = teamQuestionIds.flatMap((ids) => ids ?? []);
  assert.equal(allocatedIds.length, 40);
  assert.equal(new Set(allocatedIds).size, 40);

  const expectedMix = { EASY: 4, MEDIUM: 3, HARD: 3 };
  for (const ids of teamQuestionIds) {
    const selected = new Set(ids ?? []);
    const actualMix = { EASY: 0, MEDIUM: 0, HARD: 0 };
    for (const question of pool) {
      if (selected.has(question.id)) actualMix[question.difficulty]++;
    }
    assert.deepEqual(actualMix, expectedMix);
  }
});

test("a team is not assigned repeated or lower-difficulty questions when stock runs out", () => {
  const pool: QuestionPoolCandidate[] = [
    { id: 1, category: "Height", difficulty: "EASY" },
    { id: 2, category: "Size", difficulty: "EASY" },
    { id: 3, category: "Age", difficulty: "MEDIUM" },
    { id: 4, category: "Length", difficulty: "HARD" },
  ];
  const globallyUsedIds = new Set([1, 2]);

  const selected = pickBalancedTeamQuestions(
    pool,
    ["EASY", "MEDIUM", "HARD"],
    globallyUsedIds
  );

  assert.equal(selected, null);
  assert.deepEqual([...globallyUsedIds], [1, 2]);
});
