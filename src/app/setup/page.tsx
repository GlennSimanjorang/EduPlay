import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GameLobby } from "@/components/game/GameLobby";

export default function SetupPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold sm:text-5xl">Set up a game</h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            Pick how teams will play, then choose the rules for the round.
          </p>
        </div>
        <GameLobby />
      </main>
      <Footer />
    </div>
  );
}
