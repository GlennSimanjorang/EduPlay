"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Monitor, Play, Smartphone } from "lucide-react";
import { TeamSetup, type TeamConfig } from "./TeamSetup";
import { playButtonClick } from "@/lib/sound";

const DEFAULT_TEAMS: TeamConfig[] = [
  {
    name: "Team Cat",
    avatar: "cat",
    members: ["Student 1", "Student 2", "Student 3", "Student 4"],
  },
  {
    name: "Team Bear",
    avatar: "bear",
    members: ["Student 1", "Student 2", "Student 3", "Student 4"],
  },
  {
    name: "Team Dolphin",
    avatar: "dolphin",
    members: ["Student 1", "Student 2", "Student 3", "Student 4"],
  },
  {
    name: "Team Eagle",
    avatar: "eagle",
    members: ["Student 1", "Student 2", "Student 3", "Student 4"],
  },
  { name: "Team Alligator", avatar: "alligator", members: ["Student 1", "Student 2", "Student 3", "Student 4"] },
  { name: "Team Alpaca", avatar: "alpaca", members: ["Student 1", "Student 2", "Student 3", "Student 4"] },
  { name: "Team Fox", avatar: "fox", members: ["Student 1", "Student 2", "Student 3", "Student 4"] },
  { name: "Team Penguin", avatar: "penguin", members: ["Student 1", "Student 2", "Student 3", "Student 4"] },
];

const TIMER_OPTIONS = [15, 20, 30, 45];
const QUESTION_OPTIONS = [1, 2, 3, 4, 5, 6, 7];
const TEAM_COUNT_OPTIONS = [2, 3, 4, 5, 6, 7, 8];

interface SegmentedProps<T extends number> {
  label: string;
  value: T;
  options: readonly T[];
  format?: (option: T) => string;
  onChange: (option: T) => void;
}

function Segmented<T extends number>({
  label,
  value,
  options,
  format,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div>
      <span className="label">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="flex overflow-hidden rounded-[14px] border-[2.5px] border-ink bg-paper"
      >
        {options.map((option, idx) => {
          const selected = option === value;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                playButtonClick();
                onChange(option);
              }}
              className={`flex-1 px-2 py-2.5 font-display text-lg font-extrabold transition-colors ${
                idx > 0 ? "border-l-[2.5px] border-ink" : ""
              } ${selected ? "bg-whistle" : "hover:bg-chalk"}`}
            >
              {format ? format(option) : option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface ModeCardProps {
  selected: boolean;
  icon: React.ReactNode;
  title: string;
  description: string;
  onSelect: () => void;
}

function ModeCard({ selected, icon, title, description, onSelect }: ModeCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`relative flex items-start gap-4 rounded-[22px] border-[2.5px] border-ink p-5 text-left transition-[transform,box-shadow,background-color] ${
        selected
          ? "bg-lion-tint shadow-[0_5px_0_var(--ink)]"
          : "bg-paper hover:-translate-y-0.5 hover:shadow-[0_4px_0_var(--ink)]"
      }`}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border-[2.5px] border-ink bg-lion">
        {icon}
      </span>
      <span>
        <span className="block font-display text-xl font-extrabold">{title}</span>
        <span className="mt-1 block text-ink-soft">{description}</span>
      </span>
      {selected && (
        <span className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full border-[2.5px] border-ink bg-field text-white">
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

export function GameLobby() {
  const router = useRouter();
  const [gameMode, setGameMode] = useState<"MULTI_DEVICE" | "SHARED_SCREEN">(
    "MULTI_DEVICE"
  );
  const [teamCount, setTeamCount] = useState(4);
  const [teams, setTeams] = useState<TeamConfig[]>(DEFAULT_TEAMS);
  const [timerDuration, setTimerDuration] = useState(20);
  const [questionsPerTeam, setQuestionsPerTeam] = useState(7);
  const [speakingBonusEnabled, setSpeakingBonusEnabled] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeTeams = teams.slice(0, teamCount);

  const handleTeamsChange = (updatedActive: TeamConfig[]) => {
    setTeams((prev) => [
      ...updatedActive,
      ...prev.slice(updatedActive.length),
    ]);
  };

  const handleStartGame = async (e: React.FormEvent) => {
    e.preventDefault();
    playButtonClick();
    setError(null);
    setStarting(true);

    try {
      const createRes = await fetch("/api/game/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameMode,
          timerDuration,
          questionsPerTeam,
          speakingBonusEnabled,
          teams: gameMode === "SHARED_SCREEN" ? activeTeams : [],
        }),
      });

      const createData = await createRes.json();
      if (!createRes.ok) {
        setError(createData.error ?? "Failed to create game session");
        setStarting(false);
        return;
      }

      const sessionId = createData.session.id;

      // In Shared Screen mode, start immediately onto the 1-screen relay
      if (gameMode === "SHARED_SCREEN") {
        const startRes = await fetch(`/api/game/${sessionId}/start`, {
          method: "POST",
        });
        if (!startRes.ok) {
          setError("Session created, but failed to start game");
          setStarting(false);
          return;
        }
      }

      router.push(`/game/${sessionId}`);
    } catch {
      setError("Network error while creating game session");
      setStarting(false);
    }
  };

  return (
    <form onSubmit={handleStartGame} className="space-y-10">
      {error && (
        <div
          role="alert"
          className="rounded-[14px] border-[2.5px] border-flag bg-[#ffe3e6] p-4 font-semibold text-flag"
        >
          {error}
        </div>
      )}

      <section>
        <h2 className="text-3xl font-extrabold">How will teams play?</h2>
        <div role="radiogroup" aria-label="Play mode" className="mt-4 grid gap-4 md:grid-cols-2">
          <ModeCard
            selected={gameMode === "MULTI_DEVICE"}
            icon={<Smartphone className="h-6 w-6" />}
            title="One device per team"
            description="The room gets a code. Each team joins on its own phone or tablet and creates its team there."
            onSelect={() => {
              playButtonClick();
              setGameMode("MULTI_DEVICE");
            }}
          />
          <ModeCard
            selected={gameMode === "SHARED_SCREEN"}
            icon={<Monitor className="h-6 w-6" />}
            title="One shared screen"
            description="All teams take turns on this projector or laptop, like a classic classroom relay."
            onSelect={() => {
              playButtonClick();
              setGameMode("SHARED_SCREEN");
            }}
          />
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="text-3xl font-extrabold">Rules</h2>
        <div
          className={`mt-5 grid gap-6 sm:grid-cols-2 ${
            gameMode === "SHARED_SCREEN" ? "lg:grid-cols-4" : "lg:grid-cols-3"
          }`}
        >
          {gameMode === "SHARED_SCREEN" && (
            <Segmented
              label="Number of teams"
              value={teamCount}
              options={TEAM_COUNT_OPTIONS}
              onChange={setTeamCount}
            />
          )}

          <Segmented
            label="Time per question"
            value={timerDuration}
            options={TIMER_OPTIONS}
            format={(sec) => `${sec}s`}
            onChange={setTimerDuration}
          />

          <Segmented
            label="Questions per team"
            value={questionsPerTeam}
            options={QUESTION_OPTIONS}
            onChange={setQuestionsPerTeam}
          />

          <div>
            <span className="label">Speaking bonus</span>
            <button
              type="button"
              role="switch"
              aria-checked={speakingBonusEnabled}
              onClick={() => {
                playButtonClick();
                setSpeakingBonusEnabled((v) => !v);
              }}
              className="flex w-full items-center justify-between rounded-[14px] border-[2.5px] border-ink bg-paper px-4 py-2.5 font-display text-lg font-extrabold"
            >
              <span>{speakingBonusEnabled ? "On, +50 points" : "Off"}</span>
              <span
                aria-hidden="true"
                className={`relative h-7 w-12 rounded-full border-[2.5px] border-ink transition-colors ${
                  speakingBonusEnabled ? "bg-field" : "bg-chalk"
                }`}
              >
                <span
                  className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-ink bg-paper transition-all ${
                    speakingBonusEnabled ? "left-[24px]" : "left-[3px]"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </section>

      {gameMode === "SHARED_SCREEN" ? (
        <section>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-3xl font-extrabold">Teams, logos and players</h2>
            <p className="text-ink-soft">The turn order is shuffled for you.</p>
          </div>
          <TeamSetup teams={activeTeams} onChange={handleTeamsChange} />
        </section>
      ) : (
        <section className="rounded-[22px] border-[2.5px] border-dashed border-ink/40 p-6">
          <h2 className="text-2xl font-extrabold">Teams create themselves</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            You don&apos;t need to type team names here. After you create the
            room, each team opens{" "}
            <span className="font-semibold text-ink">/join</span> on its
            device, enters the room code and makes one team. Four devices make
            four teams.
          </p>
        </section>
      )}

      <div className="flex justify-center">
        <button type="submit" disabled={starting} className="btn btn-go btn-lg">
          <Play className="h-6 w-6 fill-current" />
          {starting
            ? "Creating room..."
            : gameMode === "MULTI_DEVICE"
              ? "Create room and get the code"
              : "Start the game"}
        </button>
      </div>
    </form>
  );
}
