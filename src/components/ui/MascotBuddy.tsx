"use client";

import { motion, useReducedMotion } from "motion/react";

export type MascotMood = "idle" | "happy" | "oops" | "celebrate";

interface MascotBuddyProps {
  mood: MascotMood;
  message: string;
}

const INK = "#1d1b4b";

export function MascotBuddy({ mood, message }: MascotBuddyProps) {
  const reduceMotion = useReducedMotion();

  const bubble = {
    idle: "bg-paper text-ink",
    happy: "bg-field text-white",
    oops: "bg-flag text-white",
    celebrate: "bg-whistle text-ink",
  }[mood];

  // The owl only moves when something just happened (a card locked, a miss).
  const reaction =
    reduceMotion || mood === "idle"
      ? undefined
      : mood === "oops"
        ? { x: [0, -5, 5, -3, 3, 0] }
        : { y: [0, -8, 0] };

  return (
    <div className="flex items-center gap-3">
      <motion.div
        key={`${mood}-${message}`}
        animate={reaction}
        transition={{ duration: 0.5 }}
        className="shrink-0"
      >
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M14 20L9 5L26 14Z"
            fill="#ff6a2b"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M50 20L55 5L38 14Z"
            fill="#ff6a2b"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect
            x="9"
            y="13"
            width="46"
            height="44"
            rx="21"
            fill="#ffc928"
            stroke={INK}
            strokeWidth="2.5"
          />
          <ellipse cx="32" cy="44" rx="13" ry="10" fill="#fff4bf" />
          <circle cx="23" cy="28" r="8" fill="#fff" stroke={INK} strokeWidth="2.5" />
          <circle cx="41" cy="28" r="8" fill="#fff" stroke={INK} strokeWidth="2.5" />
          {mood === "oops" ? (
            <>
              <path
                d="M20 25.5L26 31M26 25.5L20 31"
                stroke={INK}
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M38 25.5L44 31M44 25.5L38 31"
                stroke={INK}
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx="24" cy="28" r="3.4" fill={INK} />
              <circle cx="40" cy="28" r="3.4" fill={INK} />
              <circle cx="25.2" cy="26.8" r="1.1" fill="#fff" />
              <circle cx="41.2" cy="26.8" r="1.1" fill="#fff" />
            </>
          )}
          <path
            d="M28 34H36L32 40Z"
            fill="#ff6a2b"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="20" y="55" width="9" height="5" rx="2.5" fill="#ff6a2b" stroke={INK} strokeWidth="2" />
          <rect x="35" y="55" width="9" height="5" rx="2.5" fill="#ff6a2b" stroke={INK} strokeWidth="2" />
        </svg>
      </motion.div>

      <div
        className={`relative rounded-[16px] border-[2.5px] border-ink px-4 py-2.5 text-base font-semibold leading-snug ${bubble}`}
      >
        <span
          aria-hidden="true"
          className="absolute top-1/2 -left-[8px] h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-[2.5px] border-l-[2.5px] border-ink bg-inherit"
        />
        {message}
      </div>
    </div>
  );
}
