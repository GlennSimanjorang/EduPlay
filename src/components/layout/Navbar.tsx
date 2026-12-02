"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { playButtonClick } from "@/lib/sound";

function LogoMark() {
  return (
    <svg width="38" height="32" viewBox="0 0 38 32" fill="none" aria-hidden="true">
      <rect x="1.5" y="18" width="10" height="12.5" rx="2" fill="#fff" stroke="#1d1b4b" strokeWidth="2.5" />
      <rect x="13.5" y="10" width="10" height="20.5" rx="2" fill="#ff6a2b" stroke="#1d1b4b" strokeWidth="2.5" />
      <rect x="25.5" y="1.5" width="10" height="29" rx="2" fill="#ffc928" stroke="#1d1b4b" strokeWidth="2.5" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();

  const linkClass = (active: boolean) =>
    `font-semibold text-ink underline-offset-[7px] decoration-[3px] hover:underline ${
      active ? "underline" : "decoration-ink/40"
    }`;

  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
      <Link href="/" onClick={playButtonClick} className="flex items-center gap-3">
        <LogoMark />
        <span className="font-display text-2xl font-extrabold text-ink">
          Superlative Relay
        </span>
      </Link>

      <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link
          href="/join"
          onClick={playButtonClick}
          className={linkClass(pathname.startsWith("/join"))}
        >
          Join with a code
        </Link>
        <Link
          href="/questions"
          onClick={playButtonClick}
          className={linkClass(pathname.startsWith("/questions"))}
        >
          Question bank
        </Link>
        <Link href="/setup" onClick={playButtonClick} className="btn btn-primary btn-sm">
          Host a game
        </Link>
      </nav>
    </header>
  );
}
