"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CheckCircle2, Clock, Mic, TimerOff, Volume2 } from "lucide-react";
import type {
  LeaderboardEntry,
  PublicQuestionDTO,
  PublicQuestionItem,
  TeamMemberDTO,
} from "@/lib/types";
import { getTeamTheme } from "@/lib/team-themes";
import { ItemVisual } from "@/components/ui/ItemVisual";
import {
  playBoingSound,
  playButtonClick,
  playPopSound,
  playSuccessChime,
  speakText,
} from "@/lib/sound";
import { GameTimer } from "@/components/game/GameTimer";
import { PodiumDragBoard } from "@/components/game/PodiumDragBoard";
import { LiveLeaderboard } from "@/components/game/LiveLeaderboard";
import { MascotBuddy, type MascotMood } from "@/components/ui/MascotBuddy";

interface PlayerPollResponse {
  lobby?: boolean;
  finished?: boolean;
  status?: string;
  roomCode?: string;
  teams?: Array<{
    id: string;
    name: string;
    avatar?: string;
    position: number;
  }>;
  question?: PublicQuestionDTO;
  activeTeam?: {
    id: string;
    name: string;
    avatar?: string;
    position: number;
    totalScore: number;
  };
  representative?: TeamMemberDTO | null;
  currentQuestionIndex?: number;
  questionsPerTeam?: number;
  roundStatus?: "WAITING_TO_START" | "ACTIVE" | "SPEAKING_BONUS" | "COMPLETED";
  timerDuration?: number;
  timeRemaining?: number;
  existingAnswer?: {
    isCorrect: boolean;
    answerScore: number;
    timeBonus: number;
    speakingBonus: number;
    totalScore: number;
    sentence: string | null;
  } | null;
}

function PlayerContent() {
  const params = useParams<{ sessionId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = params.sessionId;

  const [myTeamId, setMyTeamId] = useState<string | null>(
    searchParams.get("teamId")
  );
  const [state, setState] = useState<PlayerPollResponse | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(20);
  const [error, setError] = useState<string | null>(null);

  const [placements, setPlacements] = useState<
    [
      PublicQuestionItem | null,
      PublicQuestionItem | null,
      PublicQuestionItem | null,
    ]
  >([null, null, null]);
  const [shakingItemId, setShakingItemId] = useState<string | null>(null);
  const [wrongSlotIndex, setWrongSlotIndex] = useState<number | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [checkingSlot, setCheckingSlot] = useState(false);

  const [mascotMood, setMascotMood] = useState<MascotMood>("idle");
  const [mascotMessage, setMascotMessage] = useState(
    "Drag each card into the right podium slot!"
  );

  const lastQuestionKeyRef = useRef<string>("");
  const timeoutSubmittedRef = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 80, tolerance: 5 },
    })
  );

  useEffect(() => {
    if (!myTeamId && typeof window !== "undefined" && sessionId) {
      const stored = sessionStorage.getItem(`eduplay_team_${sessionId}`);
      if (stored) {
        queueMicrotask(() => setMyTeamId(stored));
      }
    }
  }, [myTeamId, sessionId]);

  const pollGame = useCallback(async () => {
    try {
      const [qRes, lbRes] = await Promise.all([
        fetch(`/api/game/${sessionId}/question`),
        fetch(`/api/game/${sessionId}/leaderboard`),
      ]);

      const qData: PlayerPollResponse = await qRes.json();
      const lbData = await lbRes.json();

      if (qData.finished || lbData.status === "FINISHED") {
        router.replace(`/result/${sessionId}`);
        return;
      }

      if (!qRes.ok && !qData.lobby) {
        setError("Room not found or ended");
        return;
      }

      setState(qData);
      if (typeof qData.timeRemaining === "number") {
        setTimeRemaining(qData.timeRemaining);
      }
      if (lbRes.ok) {
        setLeaderboard(lbData.leaderboard ?? []);
      }

      // Reset board only when question or activeTeam changes
      const nextKey = `${qData.activeTeam?.id ?? ""}-${qData.question?.id ?? ""}-${qData.currentQuestionIndex ?? 0}`;
      if (nextKey !== lastQuestionKeyRef.current && qData.question) {
        lastQuestionKeyRef.current = nextKey;
        setPlacements([null, null, null]);
        setSelectedItemId(null);
        setMascotMood("idle");
        setMascotMessage("Drag each card into the right podium slot!");
        timeoutSubmittedRef.current = false;
      }
    } catch {
      // Transient network hiccup during polling; keep trying
    }
  }, [sessionId, router]);

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    const run = async () => {
      if (active) await pollGame();
    };
    void run();
    const interval = setInterval(() => {
      if (active) void pollGame();
    }, 1500);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [sessionId, pollGame]);

  const submitFinalAnswer = useCallback(
    async (
      finalPlacements: [
        PublicQuestionItem | null,
        PublicQuestionItem | null,
        PublicQuestionItem | null,
      ],
      timedOut: boolean
    ) => {
      if (!state?.activeTeam || !state.question) return;
      try {
        const res = await fetch(`/api/game/${sessionId}/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamId: state.activeTeam.id,
            questionId: state.question.id,
            representativeId: state.representative?.id,
            placements: [
              finalPlacements[0]?.id ?? null,
              finalPlacements[1]?.id ?? null,
              finalPlacements[2]?.id ?? null,
            ],
            timedOut,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          if (data.isCorrect) {
            playSuccessChime();
            setMascotMood("celebrate");
            setMascotMessage("Woohoo! Read the sentence aloud with your team!");
          } else {
            setMascotMood("oops");
            setMascotMessage("Time's up! Good try!");
          }
          await pollGame();
        }
      } catch {
        setError("Failed to submit answer");
      }
    },
    [state, sessionId, pollGame]
  );

  // Local 1-second tick synced by server polling
  useEffect(() => {
    if (!state || state.roundStatus !== "ACTIVE") return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (
            state.activeTeam?.id === myTeamId &&
            !timeoutSubmittedRef.current
          ) {
            timeoutSubmittedRef.current = true;
            void submitFinalAnswer(placements, true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [state, myTeamId, placements, submitFinalAnswer]);

  const attemptPlaceItem = async (itemId: string, slotIndex: 0 | 1 | 2) => {
    if (
      !state?.question ||
      !state.activeTeam ||
      state.roundStatus !== "ACTIVE" ||
      state.activeTeam.id !== myTeamId ||
      checkingSlot ||
      placements[slotIndex] !== null
    ) {
      return;
    }

    const item = state.question.items.find((i) => i.id === itemId);
    if (!item) return;

    setCheckingSlot(true);
    try {
      const res = await fetch(`/api/game/${sessionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "check_slot",
          teamId: state.activeTeam.id,
          questionId: state.question.id,
          itemId,
          slotIndex,
        }),
      });

      const data = await res.json();
      if (typeof data.timeRemaining === "number") setTimeRemaining(data.timeRemaining);
      if (data.timedOut) {
        if (!timeoutSubmittedRef.current) {
          timeoutSubmittedRef.current = true;
          await submitFinalAnswer(placements, true);
        }
        return;
      }

      if (res.ok && data.isCorrectSlot) {
        playPopSound();
        const nextPlacements: [
          PublicQuestionItem | null,
          PublicQuestionItem | null,
          PublicQuestionItem | null,
        ] = [...placements] as [
          PublicQuestionItem | null,
          PublicQuestionItem | null,
          PublicQuestionItem | null,
        ];
        nextPlacements[slotIndex] = item;
        setPlacements(nextPlacements);
        setSelectedItemId(null);

        const lockedCount = nextPlacements.filter(Boolean).length;
        if (lockedCount < 3) {
          setMascotMood("happy");
          setMascotMessage(`Awesome! ${item.name} is locked in!`);
        }

        if (nextPlacements.every((p) => p !== null)) {
          await submitFinalAnswer(nextPlacements, false);
        }
      } else {
        playBoingSound();
        setShakingItemId(itemId);
        setWrongSlotIndex(slotIndex);
        setSelectedItemId(null);
        setMascotMood("oops");
        setMascotMessage("Oops! Try another slot!");
        setTimeout(() => {
          setShakingItemId(null);
          setWrongSlotIndex(null);
        }, 500);
      }
    } finally {
      setCheckingSlot(false);
    }
  };

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div role="alert" className="panel max-w-md p-8 text-center">
          <h2 className="font-display text-3xl font-extrabold text-flag">
            Something went wrong
          </h2>
          <p className="mt-2 text-ink-soft">{error}</p>
          <Link href="/join" className="btn btn-primary mt-5">
            Back to join
          </Link>
        </div>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
      </div>
    );
  }

  if (!myTeamId) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="panel max-w-md p-8 text-center">
          <h2 className="font-display text-3xl font-extrabold">
            Pick your team first
          </h2>
          <p className="mt-2 text-ink-soft">
            Join through the join page so we know which team you&apos;re on.
          </p>
          <Link href="/join" className="btn btn-go mt-5">
            Go to the join page
          </Link>
        </div>
      </div>
    );
  }

  // Lobby waiting screen
  if (state.lobby) {
    const myTeam = state.teams?.find((t) => t.id === myTeamId);
    const myTheme = getTeamTheme(
      myTeam?.position ?? 0,
      myTeam?.name,
      myTeam?.avatar
    );

    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="panel w-full max-w-lg overflow-hidden text-center">
          <div
            className={`flex flex-col items-center gap-3 border-b-[2.5px] border-ink px-6 py-6 ${myTheme.badge}`}
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper">
              <ItemVisual image={myTheme.image} name="" size="md" />
            </span>
            <h1 className="font-display text-3xl font-extrabold">
              You&apos;re on {myTeam?.name ?? "your team"}!
            </h1>
          </div>
          <div className="px-6 py-6">
            <p className="font-semibold text-ink-soft">
              Connected to room {state.roomCode}
            </p>
            <p className="mt-2 text-lg">
              Look at your teacher&apos;s screen. The game starts soon.
            </p>
            <div className="mt-6 flex justify-center">
              <MascotBuddy
                mood="happy"
                message="Get ready to race! Cheer for your teammates!"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isMyTurn = state.activeTeam?.id === myTeamId;
  const activeTheme = getTeamTheme(
    state.activeTeam?.position ?? 0,
    state.activeTeam?.name,
    state.activeTeam?.avatar
  );

  // Another team's turn -> Spectator view
  if (!isMyTurn) {
    return (
      <div className="mx-auto min-h-screen max-w-2xl space-y-6 px-4 py-6">
        <div className={`panel p-6 text-center ${activeTheme.bg}`}>
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper">
            <ItemVisual
              image={activeTheme.image}
              name=""
              size="md"
            />
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold">
            {state.activeTeam?.name}&apos;s turn
          </h2>
          <p className="mt-1 text-lg text-ink-soft">
            Watch the projector. Your team is up soon.
          </p>
        </div>

        <LiveLeaderboard
          entries={leaderboard}
          activeTeamId={state.activeTeam?.id}
          questionsPerTeam={state.questionsPerTeam ?? 3}
        />
      </div>
    );
  }

  // My team's turn!
  const placedIds = new Set(
    placements.filter(Boolean).map((p) => (p as PublicQuestionItem).id)
  );
  const trayItems = (state.question?.items ?? []).filter(
    (item) => !placedIds.has(item.id)
  );

  return (
    <div className="mx-auto min-h-screen max-w-3xl space-y-5 px-4 py-5">
      {/* Team Header */}
      <header className="panel flex items-stretch overflow-hidden">
        <div className={`flex items-center gap-3 px-4 py-3 ${activeTheme.badge}`}>
          <span className="flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper">
            <ItemVisual
              image={activeTheme.image}
              name=""
              size="sm"
            />
          </span>
          <div>
            <p className="font-display text-xl font-extrabold leading-tight">
              Your turn!
            </p>
            <p className="text-sm font-semibold">{state.activeTeam?.name}</p>
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-center px-4 py-3">
          <p className="font-semibold">
            Question {(state.currentQuestionIndex ?? 0) + 1} of{" "}
            {state.questionsPerTeam ?? 3}
          </p>
          {state.representative && (
            <p className="text-ink-soft">{state.representative.name} is up</p>
          )}
        </div>
      </header>

      {state.roundStatus === "WAITING_TO_START" && (
        <div className="panel p-8 text-center">
          <Clock className="mx-auto h-12 w-12" />
          <h1 className="mt-3 text-3xl font-extrabold">
            Get ready, {state.representative?.name ?? state.activeTeam?.name}!
          </h1>
          <p className="mt-2 text-lg text-ink-soft">
            Waiting for your teacher to press <strong>Start round</strong>.
          </p>
        </div>
      )}

      {state.roundStatus === "ACTIVE" && state.question && (
        <>
          <div className="grid gap-4 sm:grid-cols-12 items-center">
            <div className="panel p-4 sm:col-span-8">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink-soft">
                  {state.question.category}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playButtonClick();
                    speakText(state.question!.instruction);
                  }}
                  className="btn btn-sm"
                >
                  <Volume2 className="h-4 w-4" />
                  Hear it
                </button>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                {state.question.instruction}
              </h1>
            </div>
            <div className="sm:col-span-4">
              <GameTimer
                timeRemaining={timeRemaining}
                timerDuration={state.timerDuration ?? 20}
              />
            </div>
          </div>

          <MascotBuddy mood={mascotMood} message={mascotMessage} />

          <PodiumDragBoard
            sensors={sensors}
            labels={state.question.labels}
            placements={placements}
            trayItems={trayItems}
            showTray={true}
            trayHint="Drag or tap a card, then tap its podium slot!"
            checkingSlot={checkingSlot}
            shakingItemId={shakingItemId}
            wrongSlotIndex={wrongSlotIndex}
            selectedItemId={selectedItemId}
            onSelectItem={(itemId) =>
              setSelectedItemId((prev) => (prev === itemId ? null : itemId))
            }
            onAttemptPlace={attemptPlaceItem}
            compact
          />
        </>
      )}

      {(state.roundStatus === "SPEAKING_BONUS" ||
        state.roundStatus === "COMPLETED") &&
        state.existingAnswer && (
          <div className="panel p-6 text-center">
            {state.existingAnswer.isCorrect ? (
              <>
                <CheckCircle2 className="mx-auto h-12 w-12 text-field" />
                <h2 className="mt-2 text-3xl font-extrabold">
                  Great job! +{state.existingAnswer.totalScore} points
                </h2>
                {state.existingAnswer.sentence && (
                  <div className="well mt-4 p-5">
                    <p className="flex items-center justify-center gap-1.5 font-semibold text-ink-soft">
                      <Mic className="h-4 w-4" />
                      Read it out loud with your team
                    </p>
                    <p className="mt-2 font-display text-2xl font-extrabold">
                      &ldquo;{state.existingAnswer.sentence}&rdquo;
                    </p>
                  </div>
                )}
                <p className="mt-4 text-ink-soft">
                  Waiting for your teacher to continue.
                </p>
              </>
            ) : (
              <>
                <TimerOff className="mx-auto h-12 w-12 text-flag" />
                <h2 className="mt-2 text-3xl font-extrabold text-flag">
                  Time&apos;s up!
                </h2>
                <p className="mt-2 text-ink-soft">
                  Waiting for your teacher to start the next turn.
                </p>
              </>
            )}
          </div>
        )}
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
        </div>
      }
    >
      <PlayerContent />
    </Suspense>
  );
}
