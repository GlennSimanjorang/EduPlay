"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { playButtonClick } from "@/lib/sound";

export function ReplayButton() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
      <Link
        href="/setup"
        onClick={playButtonClick}
        className="btn btn-go btn-lg"
      >
        <RotateCcw className="h-5 w-5" />
        Play again
      </Link>

      <Link href="/" onClick={playButtonClick} className="btn btn-lg">
        Back to home
      </Link>
    </div>
  );
}
