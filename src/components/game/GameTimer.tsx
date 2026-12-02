"use client";

interface GameTimerProps {
  timeRemaining: number;
  timerDuration: number;
}

export function GameTimer({ timeRemaining, timerDuration }: GameTimerProps) {
  const percentage = Math.max(
    0,
    Math.min(100, (timeRemaining / Math.max(1, timerDuration)) * 100)
  );

  const isUrgent = timeRemaining <= 5;
  const isWarning = timeRemaining > 5 && timeRemaining <= 10;

  const fill = isUrgent ? "bg-flag" : isWarning ? "bg-cone" : "bg-field";

  return (
    <div
      role="timer"
      aria-label={`${timeRemaining} seconds left`}
      className={`panel px-5 py-3 ${isUrgent ? "bg-[#ffe3e6]" : ""}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-ink-soft">Time left</span>
        <span
          className={`num text-5xl font-extrabold ${isUrgent ? "text-flag" : "text-ink"}`}
        >
          {timeRemaining}
          <span className="ml-1 text-2xl">s</span>
        </span>
      </div>
      <div className="relative mt-2 h-5 overflow-hidden rounded-full border-[2.5px] border-ink bg-paper">
        <div
          className={`h-full transition-[width] duration-500 ease-linear ${fill}`}
          style={{ width: `${percentage}%` }}
        />
        <div className="ticks pointer-events-none absolute inset-0" aria-hidden="true" />
      </div>
    </div>
  );
}
