"use client";

import { motion } from "motion/react";
import { ArrowRight, Volume2 } from "lucide-react";
import { playButtonClick, speakText } from "@/lib/sound";

interface SpeakingBonusProps {
  sentence: string;
  answerScore: number;
  timeBonus: number;
  speakingBonusAwarded: number;
  speakingBonusEnabled: boolean;
  awarding: boolean;
  onAwardBonus: () => void;
  onNext: () => void;
}

export function SpeakingBonus({
  sentence,
  answerScore,
  timeBonus,
  speakingBonusAwarded,
  speakingBonusEnabled,
  awarding,
  onAwardBonus,
  onNext,
}: SpeakingBonusProps) {
  const bonusDone = speakingBonusAwarded > 0 || !speakingBonusEnabled;
  const total = answerScore + timeBonus + speakingBonusAwarded;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel overflow-hidden"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-[2.5px] border-ink bg-field px-6 py-3 text-white">
        <p className="font-display text-2xl font-extrabold">
          All three are right! <span className="num">+{total}</span> points
        </p>
        <p className="text-base">
          Answer +{answerScore}, time +{timeBonus}
          {speakingBonusAwarded > 0 && `, speaking +${speakingBonusAwarded}`}
        </p>
      </div>

      <div className="px-6 py-8 text-center sm:px-10">
        <p className="font-semibold text-ink-soft">Read it together, out loud:</p>
        <p className="mx-auto mt-3 max-w-3xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">
          &ldquo;{sentence}&rdquo;
        </p>

        <button
          type="button"
          onClick={() => {
            playButtonClick();
            speakText(sentence);
          }}
          className="btn btn-sm mt-5"
        >
          <Volume2 className="h-4 w-4" />
          Hear it
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 border-t-[2.5px] border-dashed border-ink/25 px-6 py-5">
        {speakingBonusEnabled && speakingBonusAwarded === 0 && (
          <button
            type="button"
            onClick={() => {
              playButtonClick();
              onAwardBonus();
            }}
            disabled={awarding}
            className="btn btn-primary btn-lg"
          >
            {awarding ? "Giving bonus..." : "Give +50 speaking bonus"}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            playButtonClick();
            onNext();
          }}
          className={`btn btn-lg ${bonusDone ? "btn-go" : ""}`}
        >
          {bonusDone ? "Next turn" : "Skip the bonus"}
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
}
