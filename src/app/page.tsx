import type { CSSProperties } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ItemVisual } from "@/components/ui/ItemVisual";
import { questionImagePath } from "@/lib/question-images";

// The three words are the lesson: tall, taller, tallest. Each step is taller than the last.
const PODIUM_STEPS = [
  {
    word: "Tall.",
    animal: "deer",
    name: "Deer",
    block: "h-28 bg-paper text-[0.95rem] sm:text-3xl",
  },
  {
    word: "Taller.",
    animal: "ostrich",
    name: "Ostrich",
    block: "h-44 bg-cone text-[1.15rem] sm:text-4xl",
  },
  {
    word: "Tallest.",
    animal: "giraffe",
    name: "Giraffe",
    block: "h-60 bg-whistle text-[1.35rem] sm:text-5xl",
  },
];

const ROUND_STEPS = [
  "The teacher starts the round. The clock runs for one team at a time.",
  "One student drags three cards onto the steps, in the order the instruction asks for. Teammates can call out hints.",
  "If all three are right, the team reads the sentence aloud together.",
  "The next team steps up. When every team has played, the final podium shows who won.",
];

function LedgerRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t-2 border-dashed border-ink/25 py-3 first:border-t-0">
      <dt>{label}</dt>
      <dd className="num text-3xl font-extrabold">{value}</dd>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 sm:px-6">
        <section className="grid items-end gap-10 pt-6 lg:grid-cols-12 lg:gap-12 lg:pt-12">
          <div className="lg:col-span-5 lg:pb-6">
            <h1 className="text-4xl font-extrabold leading-[1.08] sm:text-5xl">
              Put the animals in order. Say the sentence out loud. Beat the
              clock.
            </h1>
            <p className="mt-5 max-w-md text-lg text-ink-soft">
              A classroom game for learning tall, taller, tallest. Teams take
              turns, and a different student steps up for every puzzle.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/setup" className="btn btn-primary btn-lg">
                Host a game
              </Link>
              <Link href="/join" className="btn">
                Join with a code
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              role="img"
              aria-label="A podium with a deer, an ostrich and a giraffe standing on steps that get taller from left to right"
              className="flex items-stretch overflow-hidden border-b-[3px] border-ink"
            >
              <div className="ruler hidden shrink-0 sm:block" aria-hidden="true" />
              <div className="flex flex-1 items-end px-2 sm:px-8">
                {PODIUM_STEPS.map((step, i) => (
                  <div
                    key={step.animal}
                    className="hero-step -ml-[3px] flex flex-1 flex-col items-center first:ml-0"
                    style={{ "--i": i } as CSSProperties}
                  >
                    <ItemVisual
                      image={questionImagePath(step.animal)}
                      name={step.name}
                      size="xl"
                    />
                    <div
                      className={`w-full rounded-t-[14px] border-[3px] border-b-0 border-ink px-1 pt-3 text-center font-display font-extrabold ${step.block}`}
                    >
                      {step.word}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-20 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              How a round works
            </h2>
            <ol className="mt-6">
              {ROUND_STEPS.map((text, i) => (
                <li
                  key={text}
                  className="flex gap-5 border-t-2 border-ink/20 py-4 first:border-t-0"
                >
                  <span className="num w-8 shrink-0 text-4xl font-extrabold">
                    {i + 1}
                  </span>
                  <p className="pt-1 text-lg">{text}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="panel p-6 sm:p-8 lg:col-span-6">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              What a round is worth
            </h2>
            <dl className="mt-5 text-lg">
              <LedgerRow label="All three cards correct" value="+100" />
              <LedgerRow label="Each second left on the clock" value="+5" />
              <LedgerRow
                label="Sentence read aloud (the teacher awards it)"
                value="+50"
              />
              <LedgerRow label="Wrong, or out of time" value="0" />
            </dl>
            <p className="well mt-5 p-4">
              With 10 seconds left and a good reading, a round scores 100 + 50
              + 50 = <strong className="font-extrabold">200 points</strong>.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
