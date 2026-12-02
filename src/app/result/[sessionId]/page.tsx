"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { LeaderboardEntry } from "@/lib/types";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ConfettiEffect } from "@/components/result/ConfettiEffect";
import { WinnerAnnouncement } from "@/components/result/WinnerAnnouncement";
import { FinalPodium } from "@/components/result/FinalPodium";
import { FinalScoreCard } from "@/components/result/FinalScoreCard";
import { ReplayButton } from "@/components/result/ReplayButton";

interface ResultResponse {
  session: {
    id: string;
    questionsPerTeam: number;
  };
  winner: LeaderboardEntry | null;
  rankings: LeaderboardEntry[];
}

function ResultContent() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params.sessionId;

  const [data, setData] = useState<ResultResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadResult() {
      try {
        const res = await fetch(`/api/game/${sessionId}/result`);
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Failed to load game results");
        } else {
          setData(json);
        }
      } catch {
        setError("Network error while loading results");
      } finally {
        setLoading(false);
      }
    }
    if (sessionId) loadResult();
  }, [sessionId]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 space-y-8">
        {loading && (
          <div className="panel h-80 animate-pulse" />
        )}

        {error && (
          <div role="alert" className="panel p-8 text-center">
            <p className="font-display text-xl font-extrabold text-flag">
              {error}
            </p>
            <Link href="/" className="btn btn-primary mt-4">
              Back to home
            </Link>
          </div>
        )}

        {!loading && data && data.winner && (
          <>
            <ConfettiEffect />
            <WinnerAnnouncement winner={data.winner} />
            <FinalPodium rankings={data.rankings} />
            <FinalScoreCard
              rankings={data.rankings}
              questionsPerTeam={data.session.questionsPerTeam}
            />
            <ReplayButton />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
        </div>
      }
    >
      <ResultContent />
    </Suspense>
  );
}
