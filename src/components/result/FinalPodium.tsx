"use client";

import { motion, useReducedMotion } from "motion/react";
import type { LeaderboardEntry } from "@/lib/types";
import { getTeamTheme } from "@/lib/team-themes";
import { ItemVisual } from "@/components/ui/ItemVisual";

interface FinalPodiumProps {
  rankings: LeaderboardEntry[];
}

interface PodiumColumnProps {
  entry: LeaderboardEntry;
  place: 1 | 2 | 3;
  ordinal: string;
  block: string;
  delay: number;
  order: string;
}

function PodiumColumn({ entry, place, ordinal, block, delay, order }: PodiumColumnProps) {
  const reduceMotion = useReducedMotion();
  const theme = getTeamTheme(entry.position, entry.name, entry.avatar);
  const isFirst = place === 1;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 36 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      className={`flex flex-col items-center sm:-ml-[3px] sm:first:ml-0 ${order}`}
    >
      <div className="mb-3 px-2 text-center">
        <ItemVisual image={theme.image} name="" size={isFirst ? "lg" : "md"} />
        <h3
          className={`mt-1 font-display font-extrabold ${isFirst ? "text-3xl" : "text-2xl"}`}
        >
          {entry.name}
        </h3>
        <p className="mt-1">
          <span className="num text-3xl font-extrabold">{entry.totalScore}</span>{" "}
          <span className="font-semibold">points</span>
        </p>
      </div>
      <div
        className={`flex w-full flex-col items-center rounded-t-[16px] border-[3px] border-b-0 border-ink pt-4 ${block}`}
      >
        <span className="num text-7xl font-extrabold">{place}</span>
        <span className="font-display text-xl font-extrabold">{ordinal}</span>
      </div>
    </motion.div>
  );
}

export function FinalPodium({ rankings }: FinalPodiumProps) {
  const [first, second, third, fourth] = rankings;

  return (
    <div className="space-y-6">
      {/* Left = 2nd, center = 1st, right = 3rd. Stacked 1-2-3 on small screens. */}
      <div className="grid items-end border-b-[3px] border-ink pt-4 sm:grid-cols-3">
        {second && (
          <PodiumColumn
            entry={second}
            place={2}
            ordinal="2nd place"
            block="h-28 bg-[#d6dbe8] sm:h-40"
            delay={0.3}
            order="order-2 sm:order-1"
          />
        )}
        {first && (
          <PodiumColumn
            entry={first}
            place={1}
            ordinal="1st place"
            block="h-36 bg-whistle sm:h-56"
            delay={0.5}
            order="order-1 sm:order-2"
          />
        )}
        {third && (
          <PodiumColumn
            entry={third}
            place={3}
            ordinal="3rd place"
            block="h-24 bg-[#f0a06b] sm:h-32"
            delay={0.1}
            order="order-3"
          />
        )}
      </div>

      {fourth && (
        <div className="panel flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-4">
            <ItemVisual
              image={getTeamTheme(fourth.position, fourth.name, fourth.avatar).image}
              name=""
              size="sm"
            />
            <div>
              <p className="text-ink-soft">4th place. Great effort!</p>
              <h4 className="font-display text-xl font-extrabold">{fourth.name}</h4>
            </div>
          </div>
          <p>
            <span className="num text-3xl font-extrabold">{fourth.totalScore}</span>{" "}
            <span className="font-semibold">points</span>
          </p>
        </div>
      )}
    </div>
  );
}
