"use client";

import type { LeaderboardEntry } from "@/lib/types";
import { getTeamTheme } from "@/lib/team-themes";
import { ItemVisual } from "@/components/ui/ItemVisual";

interface LiveLeaderboardProps {
  entries: LeaderboardEntry[];
  activeTeamId?: string;
  questionsPerTeam: number;
}

export function LiveLeaderboard({
  entries,
  activeTeamId,
  questionsPerTeam,
}: LiveLeaderboardProps) {
  return (
    <div className="panel p-5">
      <h2 className="text-2xl font-extrabold">Scoreboard</h2>

      <ol className="mt-4 space-y-2.5">
        {entries.map((entry) => {
          const theme = getTeamTheme(entry.position, entry.name, entry.avatar);
          const isActive = entry.teamId === activeTeamId;

          return (
            <li
              key={entry.teamId}
              className={`flex items-center gap-3 rounded-[14px] border-[2.5px] border-ink px-3 py-2.5 ${
                isActive ? theme.badge : "bg-chalk text-ink"
              }`}
            >
              <span className="num w-6 shrink-0 text-center text-2xl font-extrabold">
                {entry.rank}
              </span>
              <ItemVisual image={theme.image} name="" size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-extrabold leading-tight">
                  {entry.name}
                </p>
                <p className="text-sm opacity-80">
                  {entry.questionsCompleted} of {questionsPerTeam} played,{" "}
                  {entry.correctAnswers} correct
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span className="num text-3xl font-extrabold">
                  {entry.totalScore}
                </span>
                <span className="block text-sm opacity-80">points</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
