"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { getTeamTheme } from "@/lib/team-themes";
import { playButtonClick } from "@/lib/sound";
import { ItemVisual } from "@/components/ui/ItemVisual";
import { TEAM_LOGO_OPTIONS, teamAvatarImage } from "@/lib/team-avatars";

export interface TeamConfig {
  name: string;
  avatar: string;
  members: string[];
}

interface TeamSetupProps {
  teams: TeamConfig[];
  onChange: (teams: TeamConfig[]) => void;
}

export function TeamSetup({ teams, onChange }: TeamSetupProps) {
  const [openPickerIdx, setOpenPickerIdx] = useState<number | null>(null);

  const updateTeamName = (teamIdx: number, name: string) => {
    onChange(teams.map((t, idx) => (idx === teamIdx ? { ...t, name } : t)));
  };

  const updateTeamAvatar = (teamIdx: number, avatar: string) => {
    playButtonClick();
    onChange(teams.map((t, idx) => (idx === teamIdx ? { ...t, avatar } : t)));
    setOpenPickerIdx(null);
  };

  const updateMemberName = (
    teamIdx: number,
    memberIdx: number,
    value: string
  ) => {
    onChange(
      teams.map((t, idx) => {
        if (idx !== teamIdx) return t;
        const nextMembers = [...t.members];
        nextMembers[memberIdx] = value;
        return { ...t, members: nextMembers };
      })
    );
  };

  const addMember = (teamIdx: number) => {
    playButtonClick();
    onChange(
      teams.map((t, idx) => {
        if (idx !== teamIdx || t.members.length >= 5) return t;
        return {
          ...t,
          members: [...t.members, `Student ${t.members.length + 1}`],
        };
      })
    );
  };

  const removeMember = (teamIdx: number, memberIdx: number) => {
    playButtonClick();
    onChange(
      teams.map((t, idx) => {
        if (idx !== teamIdx || t.members.length <= 1) return t;
        return {
          ...t,
          members: t.members.filter((_, mIdx) => mIdx !== memberIdx),
        };
      })
    );
  };

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {teams.map((team, teamIdx) => {
        const theme = getTeamTheme(teamIdx, team.name, team.avatar);
        const isPickerOpen = openPickerIdx === teamIdx;

        return (
          <div key={teamIdx} className="panel overflow-hidden">
            <div
              className={`border-b-[2.5px] border-ink px-4 py-3 ${theme.badge}`}
            >
              <div className="flex items-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playButtonClick();
                    setOpenPickerIdx(isPickerOpen ? null : teamIdx);
                  }}
                  aria-expanded={isPickerOpen}
                  aria-label={`Change the logo for ${team.name}`}
                  className="btn btn-sm h-14 w-14 shrink-0 p-0"
                >
                  <ItemVisual image={theme.image} name="" size="sm" />
                </button>
                <div className="flex-1">
                  <label
                    htmlFor={`team-name-${teamIdx}`}
                    className="mb-1 block text-sm font-semibold"
                  >
                    Team name
                  </label>
                  <input
                    id={`team-name-${teamIdx}`}
                    type="text"
                    required
                    value={team.name}
                    onChange={(e) => updateTeamName(teamIdx, e.target.value)}
                    className="field font-display text-xl font-extrabold"
                  />
                </div>
              </div>

              {isPickerOpen && (
                <div className="mt-3 flex flex-wrap gap-1.5 rounded-[14px] border-[2.5px] border-ink bg-paper p-2 text-ink">
                  {TEAM_LOGO_OPTIONS.map((logo) => (
                    <button
                      key={logo}
                      type="button"
                      onClick={() => updateTeamAvatar(teamIdx, logo)}
                      aria-label={`Use the ${logo} logo`}
                      aria-pressed={team.avatar === logo}
                      className={`flex h-12 w-12 items-center justify-center rounded-[10px] ${
                        team.avatar === logo
                          ? "bg-whistle outline outline-[2.5px] outline-ink"
                          : "hover:bg-chalk"
                      }`}
                    >
                      <ItemVisual image={teamAvatarImage(logo)} name="" size="sm" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-semibold">
                  Players ({team.members.length} of 5)
                </span>
                {team.members.length < 5 && (
                  <button
                    type="button"
                    onClick={() => addMember(teamIdx)}
                    className="btn btn-sm"
                  >
                    <Plus className="h-4 w-4" />
                    Add player
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {team.members.map((member, mIdx) => (
                  <div key={mIdx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      aria-label={`Player ${mIdx + 1} on ${team.name}`}
                      value={member}
                      onChange={(e) =>
                        updateMemberName(teamIdx, mIdx, e.target.value)
                      }
                      placeholder={`Student ${mIdx + 1}`}
                      className="field"
                    />
                    {team.members.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMember(teamIdx, mIdx)}
                        className="rounded-[10px] p-2.5 text-ink-soft hover:bg-[#ffe3e6] hover:text-flag"
                        aria-label={`Remove ${member || `player ${mIdx + 1}`}`}
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
