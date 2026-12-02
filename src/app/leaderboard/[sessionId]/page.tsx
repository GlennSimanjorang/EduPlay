"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { LeaderboardEntry } from "@/lib/types";
import { getTeamTheme } from "@/lib/team-themes";
import { Navbar } from "@/components/layout/Navbar";
import { ItemVisual } from "@/components/ui/ItemVisual";

function LeaderboardContent() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params.sessionId;

  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [questionsPerTeam, setQuestionsPerTeam] = useState(3);
  const [status, setStatus] = useState<string>("IN_PROGRESS");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function fetchLeaderboard() {
      try {
        const res = await fetch(`/api/game/${sessionId}/leaderboard`);
        const data = await res.json();
        if (active && res.ok) {
          setEntries(data.leaderboard ?? []);
          setQuestionsPerTeam(data.questionsPerTeam ?? 3);
          setStatus(data.status ?? "IN_PROGRESS");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchLeaderboard();
    const timer = setInterval(fetchLeaderboard, 3000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [sessionId]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold sm:text-5xl">Leaderboard</h1>
            <p className="mt-2 text-ink-soft">Updates every 3 seconds.</p>
          </div>

          {status === "FINISHED" ? (
            <Link href={`/result/${sessionId}`} className="btn btn-primary">
              See the final podium
            </Link>
          ) : (
            <Link href={`/game/${sessionId}`} className="btn btn-sm">
              <ArrowLeft className="h-4 w-4" />
              Back to the game
            </Link>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="panel h-24 animate-pulse" />
            ))}
          </div>
        ) : (
          <ol className="space-y-4">
            {entries.map((entry) => {
              const theme = getTeamTheme(entry.position, entry.name, entry.avatar);
              return (
                <li
                  key={entry.teamId}
                  className="panel flex items-stretch overflow-hidden"
                >
                  <div
                    className={`flex w-20 shrink-0 items-center justify-center border-r-[2.5px] border-ink ${theme.badge}`}
                  >
                    <span className="num text-5xl font-extrabold">{entry.rank}</span>
                  </div>
                  <div className="flex flex-1 flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
                    <div className="flex items-center gap-4">
                      <ItemVisual image={theme.image} name="" size="md" />
                      <div>
                        <h2 className="font-display text-2xl font-extrabold">
                          {entry.name}
                        </h2>
                        <p className="text-ink-soft">
                          {entry.questionsCompleted} of {questionsPerTeam} played,{" "}
                          {entry.correctAnswers} correct
                        </p>
                      </div>
                    </div>
                    <p className="text-right">
                      <span className="num block text-5xl font-extrabold">
                        {entry.totalScore}
                      </span>
                      <span className="text-ink-soft">points</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </main>
    </div>
  );
}

export default function LeaderboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
        </div>
      }
    >
      <LeaderboardContent />
    </Suspense>
  );
}
