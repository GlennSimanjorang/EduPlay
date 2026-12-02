"use client";

import { motion, useReducedMotion } from "motion/react";
import type { LeaderboardEntry } from "@/lib/types";
import { getTeamTheme } from "@/lib/team-themes";
import { MascotBuddy } from "@/components/ui/MascotBuddy";
import { ItemVisual } from "@/components/ui/ItemVisual";

interface WinnerAnnouncementProps {
  winner: LeaderboardEntry;
}

export function WinnerAnnouncement({ winner }: WinnerAnnouncementProps) {
  const reduceMotion = useReducedMotion();
  const theme = getTeamTheme(winner.position, winner.name, winner.avatar);

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45 }}
      className={`panel px-6 py-10 text-center sm:px-10 ${theme.badge}`}
    >
      <p className="font-display text-2xl font-extrabold sm:text-3xl">
        Congratulations! The winner is...
      </p>

      <h1 className="mt-4 flex flex-wrap items-center justify-center gap-4 text-5xl font-extrabold sm:text-7xl">
        <span className="flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-ink bg-paper sm:h-28 sm:w-28">
          <ItemVisual image={theme.image} name="" size="lg" />
        </span>
        <span>{winner.name}!</span>
      </h1>

      <p className="mt-5 inline-block rounded-full border-[2.5px] border-ink bg-paper px-6 py-2 text-ink">
        <span className="num text-4xl font-extrabold">{winner.totalScore}</span>{" "}
        <span className="text-lg font-semibold">points</span>
      </p>

      <div className="mt-6 flex justify-center text-left text-ink">
        <MascotBuddy
          mood="celebrate"
          message={`Amazing teamwork, ${winner.name}! Every team did well today.`}
        />
      </div>
    </motion.section>
  );
}
