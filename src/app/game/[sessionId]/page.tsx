"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  ExternalLink,
  Play,
  TimerOff,
  Users,
  Volume2,
} from "lucide-react";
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
import { TeamTurnIndicator } from "@/components/game/TeamTurnIndicator";
import { GameTimer } from "@/components/game/GameTimer";
import { PodiumDragBoard } from "@/components/game/PodiumDragBoard";
import { SpeakingBonus } from "@/components/game/SpeakingBonus";
import { LiveLeaderboard } from "@/components/game/LiveLeaderboard";
import { MascotBuddy, type MascotMood } from "@/components/ui/MascotBuddy";

interface LobbyTeam {
  id: string;
  name: string;
  avatar?: string;
  position: number;
  joinedAt: string | null;
  members: Array<{ id: string; name: string }>;
}

interface GameStateResponse {
  lobby?: boolean;
  roomCode?: string;
  gameMode?: "SHARED_SCREEN" | "MULTI_DEVICE";
  teams?: LobbyTeam[];
  question?: PublicQuestionDTO;
  activeTeam?: {
    id: string;
    name: string;
    avatar?: string;
    position: number;
    totalScore: number;
  };
  representative?: TeamMemberDTO | null;
  currentTeamIndex?: number;
  currentQuestionIndex?: number;
  questionsPerTeam: number;
  roundStatus?: "WAITING_TO_START" | "ACTIVE" | "SPEAKING_BONUS" | "COMPLETED";
  timerDuration: number;
  timeRemaining?: number;
  speakingBonusEnabled?: boolean;
  existingAnswer?: {
    isCorrect: boolean;
    answerScore: number;
    timeBonus: number;
    speakingBonus: number;
    totalScore: number;
    sentence: string | null;
  } | null;
  finished?: boolean;
}

function GameplayContent() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const sessionId = params.sessionId;

  const [gameState, setGameState] = useState<GameStateResponse | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [timeRemaining, setTimeRemaining] = useState(20);
  const [startingRound, setStartingRound] = useState(false);
  const [awardingBonus, setAwardingBonus] = useState(false);
  const [advancing, setAdvancing] = useState(false);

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
    "Drag each object onto the right podium step!"
  );
  const [copiedJoinUrl, setCopiedJoinUrl] = useState(false);

  const timeoutSubmittedRef = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 100, tolerance: 5 },
    })
  );

  const loadGameData = useCallback(async () => {
    try {
      const [qRes, lbRes] = await Promise.all([
        fetch(`/api/game/${sessionId}/question`),
        fetch(`/api/game/${sessionId}/leaderboard`),
      ]);

      const qData = await qRes.json();
      const lbData = await lbRes.json();

      if (qData.finished || lbData.status === "FINISHED") {
        router.replace(`/result/${sessionId}`);
        return;
      }

      if (!qRes.ok) {
        setError(qData.error ?? "Failed to load game state");
        setLoading(false);
        return;
      }

      setGameState(qData);
      setTimeRemaining(qData.timeRemaining);
      if (lbRes.ok) {
        setLeaderboard(lbData.leaderboard ?? []);
      }

      setPlacements([null, null, null]);
      setSelectedItemId(null);
      setMascotMood("idle");
      setMascotMessage("Drag each object onto the right podium step!");
      timeoutSubmittedRef.current = false;
      setLoading(false);
    } catch {
      setError("Connection error while loading game");
      setLoading(false);
    }
  }, [sessionId, router]);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    const run = async () => {
      if (!cancelled) {
        await loadGameData();
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [sessionId, loadGameData]);

  // Real-time sync polling for Host Lobby (teams joining) & Active Round (player device submissions)
  useEffect(() => {
    if (!gameState) return;
    if (!gameState.lobby && gameState.roundStatus !== "ACTIVE") return;

    const interval = setInterval(async () => {
      try {
        const [qRes, lbRes] = await Promise.all([
          fetch(`/api/game/${sessionId}/question`),
          fetch(`/api/game/${sessionId}/leaderboard`),
        ]);
        if (qRes.ok) {
          const qData: GameStateResponse = await qRes.json();
          if (qData.finished) {
            router.replace(`/result/${sessionId}`);
            return;
          }
          if (qData.lobby) {
            setGameState(qData);
          } else if (
            qData.roundStatus &&
            qData.roundStatus !== gameState.roundStatus
          ) {
            setGameState(qData);
            if (qData.existingAnswer?.isCorrect) {
              playSuccessChime();
              setMascotMood("celebrate");
              setMascotMessage(
                "Woohoo! Solved on team device! Now read the sentence together!"
              );
            }
          }
        }
        if (lbRes.ok) {
          const lbData = await lbRes.json();
          setLeaderboard(lbData.leaderboard ?? []);
        }
      } catch {
        // Ignore transient polling hiccup
      }
    }, 1800);

    return () => clearInterval(interval);
  }, [gameState, sessionId, router]);

  const submitFinalAnswer = useCallback(
    async (
      finalPlacements: [
        PublicQuestionItem | null,
        PublicQuestionItem | null,
        PublicQuestionItem | null,
      ],
      timedOut: boolean
    ) => {
      if (!gameState || !gameState.activeTeam || !gameState.question) return;
      try {
        const res = await fetch(`/api/game/${sessionId}/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamId: gameState.activeTeam.id,
            questionId: gameState.question.id,
            representativeId: gameState.representative?.id,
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
            setMascotMessage("Woohoo! All 3 correct! Now read the sentence!");
          } else {
            setMascotMood("oops");
            setMascotMessage("Time's up! Good try — let's cheer for the next round!");
          }
          setGameState((prev) =>
            prev
              ? {
                  ...prev,
                  roundStatus: data.roundStatus,
                  existingAnswer: {
                    isCorrect: data.isCorrect,
                    answerScore: data.answer.answerScore,
                    timeBonus: data.answer.timeBonus,
                    speakingBonus: data.answer.speakingBonus,
                    totalScore: data.answer.totalScore,
                    sentence: data.sentence,
                  },
                }
              : prev
          );

          const lbRes = await fetch(`/api/game/${sessionId}/leaderboard`);
          if (lbRes.ok) {
            const lbData = await lbRes.json();
            setLeaderboard(lbData.leaderboard ?? []);
          }
        }
      } catch {
        setError("Failed to submit answer");
      }
    },
    [gameState, sessionId]
  );

  useEffect(() => {
    if (!gameState || gameState.roundStatus !== "ACTIVE") return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!timeoutSubmittedRef.current) {
            timeoutSubmittedRef.current = true;
            submitFinalAnswer(placements, true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, placements, submitFinalAnswer]);

  const handleStartRound = async () => {
    setStartingRound(true);
    try {
      const res = await fetch(`/api/game/${sessionId}/start`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        setTimeRemaining(data.timeRemaining ?? gameState?.timerDuration ?? 20);
        setMascotMood("idle");
        setMascotMessage("You got this! Drag each object into its podium slot!");
        setGameState((prev) =>
          prev ? { ...prev, roundStatus: "ACTIVE" } : prev
        );
      }
    } finally {
      setStartingRound(false);
    }
  };

  const attemptPlaceItem = async (itemId: string, slotIndex: 0 | 1 | 2) => {
    if (
      !gameState ||
      !gameState.activeTeam ||
      !gameState.question ||
      gameState.roundStatus !== "ACTIVE" ||
      checkingSlot ||
      placements[slotIndex] !== null
    ) {
      return;
    }

    const item = gameState.question.items.find((i) => i.id === itemId);
    if (!item) return;

    setCheckingSlot(true);
    try {
      const res = await fetch(`/api/game/${sessionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "check_slot",
          teamId: gameState.activeTeam.id,
          questionId: gameState.question.id,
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
          setMascotMessage(`Nice! ${item.name} is locked in! Keep going!`);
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
        setMascotMessage("Oops! Not that slot — try another one!");
        setTimeout(() => {
          setShakingItemId(null);
          setWrongSlotIndex(null);
        }, 500);
      }
    } finally {
      setCheckingSlot(false);
    }
  };

  const handleAwardSpeakingBonus = async () => {
    if (!gameState || !gameState.activeTeam || !gameState.question) return;
    setAwardingBonus(true);
    try {
      const res = await fetch(`/api/game/${sessionId}/bonus`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: gameState.activeTeam.id,
          questionId: gameState.question.id,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        playSuccessChime();
        setGameState((prev) =>
          prev && prev.existingAnswer
            ? {
                ...prev,
                roundStatus: "COMPLETED",
                existingAnswer: {
                  ...prev.existingAnswer,
                  speakingBonus: data.bonusAwarded,
                  totalScore:
                    prev.existingAnswer.totalScore + data.bonusAwarded,
                },
              }
            : prev
        );

        const lbRes = await fetch(`/api/game/${sessionId}/leaderboard`);
        if (lbRes.ok) {
          const lbData = await lbRes.json();
          setLeaderboard(lbData.leaderboard ?? []);
        }
      }
    } finally {
      setAwardingBonus(false);
    }
  };

  const handleNextTurn = async () => {
    setAdvancing(true);
    try {
      const res = await fetch(`/api/game/${sessionId}/next`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.finished) {
        router.push(`/result/${sessionId}`);
        return;
      }
      await loadGameData();
    } finally {
      setAdvancing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
          <p className="font-display text-2xl font-extrabold">
            Loading Superlative Relay...
          </p>
        </div>
      </div>
    );
  }

  if (error || !gameState) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div role="alert" className="panel max-w-md p-8 text-center">
          <h2 className="font-display text-3xl font-extrabold text-flag">
            Something went wrong
          </h2>
          <p className="mt-2 text-ink-soft">
            {error ?? "We could not find this game session."}
          </p>
          <Link href="/" className="btn btn-primary mt-6">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  // Host Lobby View (Waiting for student devices to join via Room Code)
  if (gameState.lobby) {
    const joinUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/join?code=${gameState.roomCode ?? ""}`
        : `/join?code=${gameState.roomCode ?? ""}`;

    const handleStartFromLobby = async () => {
      playButtonClick();
      setStartingRound(true);
      try {
        const res = await fetch(`/api/game/${sessionId}/start`, {
          method: "POST",
        });
        if (res.ok) {
          await loadGameData();
        }
      } finally {
        setStartingRound(false);
      }
    };

    return (
      <div className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <div className="panel p-8 text-center">
          <p className="font-display text-2xl font-extrabold">
            On your phone or tablet, open /join and type:
          </p>
          <div className="mt-4 inline-block rounded-[22px] border-[3px] border-ink bg-whistle px-10 py-5 shadow-[0_6px_0_var(--ink)]">
            <span className="sr-only">Room code</span>
            <span className="num text-6xl font-extrabold tracking-[0.18em] sm:text-8xl">
              {gameState.roomCode}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                playButtonClick();
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard.writeText(joinUrl);
                  setCopiedJoinUrl(true);
                  setTimeout(() => setCopiedJoinUrl(false), 2000);
                }
              }}
              className="btn btn-sm"
            >
              <Copy className="h-4 w-4" />
              {copiedJoinUrl ? "Link copied" : "Copy join link"}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-extrabold">
              Teams here ({(gameState.teams ?? []).length})
            </h2>
            <span className="rounded-full border-[2.5px] border-ink bg-paper px-4 py-1 font-semibold">
              {(gameState.teams ?? []).length < 2
                ? "Waiting for at least 2 teams"
                : "Ready to start"}
            </span>
          </div>

          {(gameState.teams ?? []).length === 0 ? (
            <div className="rounded-[22px] border-[2.5px] border-dashed border-ink/40 p-10 text-center">
              <p className="font-display text-2xl font-extrabold">
                No teams yet
              </p>
              <p className="mt-1 text-ink-soft">
                Every device that joins with code{" "}
                <span className="font-semibold text-ink">
                  {gameState.roomCode}
                </span>{" "}
                creates one team here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {(gameState.teams ?? []).map((t) => {
                const tTheme = getTeamTheme(t.position, t.name, t.avatar);
                return (
                  <div
                    key={t.id}
                    className={`panel flex items-center justify-between gap-3 p-4 ${tTheme.bg}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper">
                        <ItemVisual image={tTheme.image} name="" size="sm" />
                      </span>
                      <div>
                        <h3 className="font-display text-2xl font-extrabold">
                          {t.name}
                        </h3>
                        <p className="flex items-center gap-1.5 text-ink-soft">
                          <Users className="h-4 w-4" />
                          {t.members.map((m) => m.name).join(", ")}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-field px-3 py-1 font-semibold text-white">
                      <CheckCircle2 className="h-4 w-4" />
                      Ready
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            type="button"
            onClick={handleStartFromLobby}
            disabled={startingRound || (gameState.teams ?? []).length < 2}
            className="btn btn-go btn-lg"
          >
            <Play className="h-7 w-7 fill-current" />
            {startingRound ? "Starting..." : "Start the game"}
          </button>
          {(gameState.teams ?? []).length < 2 && (
            <p className="text-ink-soft">
              Wait for at least 2 teams to join before starting.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!gameState.activeTeam || !gameState.question) {
    return null;
  }

  const theme = getTeamTheme(
    gameState.activeTeam.position,
    gameState.activeTeam.name,
    gameState.activeTeam.avatar
  );

  const placedIds = new Set(
    placements.filter(Boolean).map((p) => (p as PublicQuestionItem).id)
  );
  const trayItems = gameState.question.items.filter(
    (item) => !placedIds.has(item.id)
  );

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      {/* Top Bar */}
      <header className="panel mx-auto mb-6 flex max-w-7xl flex-wrap items-stretch justify-between overflow-hidden">
        <div className={`flex items-center gap-4 px-5 py-3 ${theme.badge}`}>
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper">
            <ItemVisual image={theme.image} name="" size="sm" />
          </span>
          <h2 className="font-display text-3xl font-extrabold">
            {gameState.activeTeam.name}
          </h2>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-between gap-4 px-5 py-3">
          <p className="text-lg font-semibold">
            Question {(gameState.currentQuestionIndex ?? 0) + 1} of{" "}
            {gameState.questionsPerTeam}
            {gameState.representative && (
              <>
                , <span className="font-extrabold">{gameState.representative.name}</span>{" "}
                is up
              </>
            )}
          </p>

          <div className="flex items-center gap-3">
            {gameState.gameMode === "MULTI_DEVICE" && gameState.roomCode && (
              <span className="rounded-full border-[2.5px] border-ink bg-lion px-4 py-1 font-display text-lg font-extrabold">
                Room {gameState.roomCode}
              </span>
            )}
            <Link
              href={`/leaderboard/${sessionId}`}
              target="_blank"
              onClick={playButtonClick}
              className="btn btn-sm"
            >
              <ExternalLink className="h-4 w-4" />
              Projector leaderboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-12">
        {/* Main Arena */}
        <section className="space-y-6 lg:col-span-8">
          {gameState.roundStatus === "WAITING_TO_START" ? (
            <TeamTurnIndicator
              teamName={gameState.activeTeam.name}
              teamAvatar={gameState.activeTeam.avatar}
              teamPosition={gameState.activeTeam.position}
              representativeName={gameState.representative?.name ?? null}
              questionNumber={(gameState.currentQuestionIndex ?? 0) + 1}
              totalQuestions={gameState.questionsPerTeam}
              starting={startingRound}
              onStartRound={handleStartRound}
            />
          ) : (
            <>
              {/* Instruction & Timer */}
              <div className="grid items-center gap-4 sm:grid-cols-12">
                <div className="panel p-5 sm:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink-soft">
                      {gameState.question.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playButtonClick();
                        speakText(gameState.question?.instruction ?? "");
                      }}
                      className="btn btn-sm"
                    >
                      <Volume2 className="h-4 w-4" />
                      Hear it
                    </button>
                  </div>
                  <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">
                    {gameState.question.instruction}
                  </h1>
                </div>

                <div className="sm:col-span-4">
                  <GameTimer
                    timeRemaining={timeRemaining}
                    timerDuration={gameState.timerDuration}
                  />
                </div>
              </div>

              {/* Mascot Reaction Bar */}
              <MascotBuddy mood={mascotMood} message={mascotMessage} />

              {/* Podium + Draggable Tray */}
              <PodiumDragBoard
                sensors={sensors}
                labels={gameState.question.labels}
                placements={placements}
                trayItems={trayItems}
                showTray={gameState.roundStatus === "ACTIVE"}
                trayHint="Drag each card to its podium slot (or tap a card, then tap a slot!)"
                checkingSlot={checkingSlot}
                shakingItemId={shakingItemId}
                wrongSlotIndex={wrongSlotIndex}
                selectedItemId={selectedItemId}
                onSelectItem={(itemId) =>
                  setSelectedItemId((prev) => (prev === itemId ? null : itemId))
                }
                onAttemptPlace={attemptPlaceItem}
              />

              {/* Speaking Bonus / Completed Feedback */}
              {(gameState.roundStatus === "SPEAKING_BONUS" ||
                gameState.roundStatus === "COMPLETED") &&
                gameState.existingAnswer && (
                  <>
                    {gameState.existingAnswer.isCorrect ? (
                      <SpeakingBonus
                        sentence={gameState.existingAnswer.sentence ?? ""}
                        answerScore={gameState.existingAnswer.answerScore}
                        timeBonus={gameState.existingAnswer.timeBonus}
                        speakingBonusAwarded={
                          gameState.existingAnswer.speakingBonus
                        }
                        speakingBonusEnabled={
                          gameState.speakingBonusEnabled ?? true
                        }
                        awarding={awardingBonus}
                        onAwardBonus={handleAwardSpeakingBonus}
                        onNext={handleNextTurn}
                      />
                    ) : (
                      <div className="panel overflow-hidden text-center">
                        <div className="flex items-center justify-center gap-3 border-b-[2.5px] border-ink bg-flag px-6 py-3 text-white">
                          <TimerOff className="h-8 w-8" />
                          <h3 className="font-display text-3xl font-extrabold">
                            Time&apos;s up!
                          </h3>
                        </div>
                        <div className="px-6 py-6">
                          <p className="text-lg">
                            No points this round. Cheer for the next turn.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              playButtonClick();
                              handleNextTurn();
                            }}
                            disabled={advancing}
                            className="btn btn-lg mt-5"
                          >
                            <span>{advancing ? "Loading..." : "Next turn"}</span>
                            <ArrowRight className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
            </>
          )}
        </section>

        {/* Sidebar Live Leaderboard */}
        <aside className="lg:col-span-4">
          <LiveLeaderboard
            entries={leaderboard}
            activeTeamId={gameState.activeTeam.id}
            questionsPerTeam={gameState.questionsPerTeam}
          />
        </aside>
      </main>
    </div>
  );
}

export default function GameplayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
        </div>
      }
    >
      <GameplayContent />
    </Suspense>
  );
}
