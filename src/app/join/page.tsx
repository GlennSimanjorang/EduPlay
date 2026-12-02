"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MascotBuddy } from "@/components/ui/MascotBuddy";
import { ItemVisual } from "@/components/ui/ItemVisual";
import { TEAM_LOGO_OPTIONS, teamAvatarImage } from "@/lib/team-avatars";
import { getTeamTheme } from "@/lib/team-themes";
import { playButtonClick, playPopSound } from "@/lib/sound";

interface RoomTeam {
  id: string;
  name: string;
  avatar?: string;
  position: number;
}

interface RoomLookup {
  session: {
    id: string;
    roomCode: string;
    status: string;
    timerDuration: number;
    questionsPerTeam: number;
  };
  teams: RoomTeam[];
}

function JoinContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get("code") ?? "").toUpperCase();

  const [code, setCode] = useState(initialCode);
  const [room, setRoom] = useState<RoomLookup | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [teamName, setTeamName] = useState("");
  const [avatar, setAvatar] = useState<string>(TEAM_LOGO_OPTIONS[0]);
  const [members, setMembers] = useState<string[]>(["Player 1"]);

  const lookupRoom = async (roomCode: string) => {
    const cleaned = roomCode.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError("Enter the 6-character Room Code from your teacher's screen!");
      return;
    }

    setError(null);
    setLookingUp(true);
    try {
      const res = await fetch(`/api/game/join?code=${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Room not found");
        setRoom(null);
      } else {
        playPopSound();
        setRoom(data);
        setTeamName((prev) => prev || `Team ${data.teams.length + 1}`);
        setAvatar(TEAM_LOGO_OPTIONS[data.teams.length % TEAM_LOGO_OPTIONS.length]);
      }
    } catch {
      setError("Network error while looking up room");
    } finally {
      setLookingUp(false);
    }
  };

  useEffect(() => {
    if (initialCode.length < 4) return;
    let cancelled = false;
    const run = async () => {
      try {
        const res = await fetch(
          `/api/game/join?code=${encodeURIComponent(initialCode)}`
        );
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error ?? "Room not found");
          setRoom(null);
        } else {
          setRoom(data);
          setTeamName((prev) => prev || `Team ${data.teams.length + 1}`);
          setAvatar(
            TEAM_LOGO_OPTIONS[data.teams.length % TEAM_LOGO_OPTIONS.length]
          );
        }
      } catch {
        if (!cancelled) setError("Network error while looking up room");
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [initialCode]);

  const handleFindRoom = (e: React.FormEvent) => {
    e.preventDefault();
    playButtonClick();
    void lookupRoom(code);
  };

  const handleMemberChange = (idx: number, value: string) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? value : m)));
  };

  const handleAddMember = () => {
    if (members.length >= 6) return;
    playButtonClick();
    setMembers((prev) => [...prev, `Player ${prev.length + 1}`]);
  };

  const handleRemoveMember = (idx: number) => {
    if (members.length <= 1) return;
    playButtonClick();
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateAndJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room) return;

    const cleanName = teamName.trim();
    const cleanMembers = members.map((m) => m.trim()).filter(Boolean);

    if (!cleanName) {
      setError("Please enter your Team Name!");
      return;
    }
    if (cleanMembers.length === 0) {
      setError("Please enter at least 1 player name!");
      return;
    }

    playButtonClick();
    setJoining(true);
    setError(null);

    try {
      const res = await fetch("/api/game/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomCode: room.session.roomCode,
          teamName: cleanName,
          avatar,
          members: cleanMembers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to join room");
        setJoining(false);
        return;
      }

      if (typeof window !== "undefined") {
        sessionStorage.setItem(`eduplay_team_${data.sessionId}`, data.team.id);
      }
      router.push(
        `/play/${data.sessionId}?teamId=${encodeURIComponent(data.team.id)}`
      );
    } catch {
      setError("Network error while creating team");
      setJoining(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <section className="panel p-6 sm:p-8">
        <h1 className="text-4xl font-extrabold">Join a classroom game</h1>
        <p className="mt-2 text-lg text-ink-soft">
          Type the room code shown on your teacher&apos;s projector.
        </p>

        <form onSubmit={handleFindRoom} className="mt-6">
          <label htmlFor="room-code" className="label">
            Room code
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="room-code"
              type="text"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="7K4M9P"
              autoComplete="off"
              className="field num flex-1 py-3 text-3xl font-extrabold tracking-[0.2em] uppercase"
            />
            <button type="submit" disabled={lookingUp} className="btn btn-primary btn-lg">
              {lookingUp ? "Finding..." : "Find room"}
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </form>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-[14px] border-[2.5px] border-flag bg-[#ffe3e6] p-3.5 font-semibold text-flag"
          >
            {error}
          </p>
        )}
      </section>

      {!room && (
        <div className="flex justify-center">
          <MascotBuddy
            mood="idle"
            message="Ask your teacher for the room code, then create your team on this device."
          />
        </div>
      )}

      {room && (
        <form onSubmit={handleCreateAndJoin} className="panel space-y-7 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-3xl font-extrabold">Create your team</h2>
              <p className="mt-1 text-ink-soft">
                One device is one team. {room.session.questionsPerTeam} questions,{" "}
                {room.session.timerDuration} seconds each.
              </p>
            </div>
            <p className="rounded-full border-[2.5px] border-ink bg-lion px-4 py-1 font-display text-lg font-extrabold">
              Room {room.session.roomCode}
            </p>
          </div>

          {room.teams.length > 0 && (
            <div className="well p-3">
              <p className="mb-2 font-semibold text-ink-soft">
                Already here ({room.teams.length})
              </p>
              <ul className="flex flex-wrap gap-2">
                {room.teams.map((t) => (
                  <li
                    key={t.id}
                    className="inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-paper py-1 pr-3 pl-1.5 font-semibold"
                  >
                    <ItemVisual
                      image={getTeamTheme(t.position, t.name, t.avatar).image}
                      name=""
                      size="xs"
                    />
                    {t.name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <fieldset>
            <legend className="label">Pick a team logo</legend>
            <div className="flex flex-wrap gap-2">
              {TEAM_LOGO_OPTIONS.map((logo) => (
                <button
                  key={logo}
                  type="button"
                  onClick={() => {
                    playButtonClick();
                    setAvatar(logo);
                  }}
                  aria-label={`Use the ${logo} logo`}
                  aria-pressed={avatar === logo}
                  className={`flex h-14 w-14 items-center justify-center rounded-[14px] border-[2.5px] ${
                    avatar === logo
                      ? "border-ink bg-whistle shadow-[0_3px_0_var(--ink)]"
                      : "border-ink/30 bg-chalk hover:border-ink"
                  }`}
                >
                  <ItemVisual image={teamAvatarImage(logo)} name="" size="sm" />
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="team-name" className="label">
              Team name
            </label>
            <input
              id="team-name"
              type="text"
              maxLength={40}
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Team Tiger"
              className="field font-display text-xl font-extrabold"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label mb-0">Players ({members.length} of 6)</span>
              {members.length < 6 && (
                <button type="button" onClick={handleAddMember} className="btn btn-sm">
                  <Plus className="h-4 w-4" />
                  Add player
                </button>
              )}
            </div>

            <div className="space-y-2">
              {members.map((member, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={40}
                    required
                    aria-label={`Player ${idx + 1} name`}
                    value={member}
                    onChange={(e) => handleMemberChange(idx, e.target.value)}
                    placeholder={`Player ${idx + 1} name`}
                    className="field"
                  />
                  {members.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(idx)}
                      className="rounded-[10px] p-2.5 text-ink-soft hover:bg-[#ffe3e6] hover:text-flag"
                      aria-label={`Remove player ${idx + 1}`}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={joining}
            className="btn btn-go btn-lg w-full"
          >
            {joining ? "Joining room..." : "Join as this team"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function JoinPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Suspense fallback={<div className="panel mx-auto h-64 max-w-2xl animate-pulse" />}>
          <JoinContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
