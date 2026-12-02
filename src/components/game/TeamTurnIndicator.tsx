"use client";

import { motion } from "motion/react";
import { Play } from "lucide-react";
import { getTeamTheme } from "@/lib/team-themes";
import { MascotBuddy } from "@/components/ui/MascotBuddy";
import { playButtonClick } from "@/lib/sound";
import { ItemVisual } from "@/components/ui/ItemVisual";

interface TeamTurnIndicatorProps {
  teamName: string;
  teamAvatar?: string;
  teamPosition: number;
  representativeName: string | null;
  questionNumber: number;
  totalQuestions: number;
  starting: boolean;
  onStartRound: () => void;
}

export function TeamTurnIndicator({
  teamName,
  teamAvatar,
  teamPosition,
  representativeName,
  questionNumber,
  totalQuestions,
  starting,
  onStartRound,
}: TeamTurnIndicatorProps) {
  const theme = getTeamTheme(teamPosition, teamName, teamAvatar);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel mx-auto max-w-3xl overflow-hidden"
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-4 border-b-[2.5px] border-ink px-6 py-5 ${theme.badge}`}
      >
        <div className="flex items-center gap-4">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper">
            <ItemVisual image={theme.image} name="" size="md" />
          </span>
          <h2 className="font-display text-4xl font-extrabold sm:text-5xl">
            Giliran {teamName}!
          </h2>
        </div>
        <p className="rounded-full border-[2.5px] border-ink bg-paper px-4 py-1 font-semibold text-ink">
          Question {questionNumber} of {totalQuestions}
        </p>
      </div>

      <div className="px-6 py-8 text-center sm:px-10">
        <p className="text-xl font-semibold">
          Siapkan satu perwakilan untuk maju!
        </p>

        {representativeName && (
          <p className="well mx-auto mt-4 inline-block px-5 py-2.5 font-display text-xl font-extrabold">
            {representativeName} steps up
          </p>
        )}

        <div className="mt-6 flex justify-center">
          <MascotBuddy
            mood="idle"
            message={`Go ${teamName}! Your teammates can cheer and call out hints.`}
          />
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={() => {
              playButtonClick();
              onStartRound();
            }}
            disabled={starting}
            className="btn btn-go btn-lg"
          >
            <Play className="h-6 w-6 fill-current" />
            {starting ? "Starting..." : "Start round"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
