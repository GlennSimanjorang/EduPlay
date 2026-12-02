"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import { playVictoryFanfare } from "@/lib/sound";

const COLORS = ["#ffc928", "#ff6a2b", "#2459f0", "#7a3ff2", "#12803f"];

export function ConfettiEffect() {
  useEffect(() => {
    playVictoryFanfare();

    const duration = 2600;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: COLORS,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: COLORS,
        disableForReducedMotion: true,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  return null;
}
