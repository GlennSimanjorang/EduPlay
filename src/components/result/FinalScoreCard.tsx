"use client";

import type { LeaderboardEntry } from "@/lib/types";
import { getTeamTheme } from "@/lib/team-themes";
import { ItemVisual } from "@/components/ui/ItemVisual";

interface FinalScoreCardProps {
  rankings: LeaderboardEntry[];
  questionsPerTeam: number;
}

export function FinalScoreCard({
  rankings,
  questionsPerTeam,
}: FinalScoreCardProps) {
  return (
    <section className="panel p-6">
      <h2 className="text-2xl font-extrabold">Final scores</h2>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left">
          <thead>
            <tr className="border-b-[2.5px] border-ink text-ink-soft">
              <th scope="col" className="py-2 pr-3 font-semibold">
                Team
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Correct
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Time bonus
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Speaking bonus
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-semibold">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {rankings.map((entry) => {
              const theme = getTeamTheme(entry.position, entry.name, entry.avatar);
              return (
                <tr
                  key={entry.teamId}
                  className="border-b-2 border-dashed border-ink/25 last:border-b-0"
                >
                  <th scope="row" className="py-3 pr-3 font-normal">
                    <div className="flex items-center gap-3">
                      <span className="num w-6 text-center text-2xl font-extrabold">
                        {entry.rank}
                      </span>
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink ${theme.badge}`}
                      >
                        <ItemVisual image={theme.image} name="" size="xs" />
                      </span>
                      <span className="font-display text-lg font-extrabold">
                        {entry.name}
                      </span>
                    </div>
                  </th>
                  <td className="num px-3 py-3 text-right text-xl font-bold">
                    {entry.correctAnswers}/{questionsPerTeam}
                  </td>
                  <td className="num px-3 py-3 text-right text-xl font-bold">
                    +{entry.totalTimeBonus}
                  </td>
                  <td className="num px-3 py-3 text-right text-xl font-bold">
                    +{entry.totalSpeakingBonus}
                  </td>
                  <td className="num py-3 pl-3 text-right text-3xl font-extrabold">
                    {entry.totalScore}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
