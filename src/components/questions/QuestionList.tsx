"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Edit2, Lock, Plus, Trash2, Unlock } from "lucide-react";
import type { QuestionDTO } from "@/lib/types";
import { CategoryFilter } from "./CategoryFilter";
import { DeleteQuestionDialog } from "./DeleteQuestionDialog";
import { ItemVisual } from "@/components/ui/ItemVisual";
import { playButtonClick } from "@/lib/sound";

export function QuestionList() {
  const [questions, setQuestions] = useState<QuestionDTO[]>([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [teacherUnlocked, setTeacherUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<QuestionDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const unlocked = sessionStorage.getItem("teacherUnlocked") === "true";
    if (unlocked) {
      queueMicrotask(() => setTeacherUnlocked(true));
    }
  }, []);

  const fetchQuestions = useCallback(async (selectedCategory: string) => {
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (selectedCategory !== "All") params.set("category", selectedCategory);
      const res = await fetch(`/api/questions?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load questions");
      } else {
        setQuestions(data.questions ?? []);
      }
    } catch {
      setError("Could not connect to the server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!cancelled) {
        await fetchQuestions(category);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [category, fetchQuestions]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    playButtonClick();
    const expectedPin = process.env.NEXT_PUBLIC_TEACHER_PIN ?? "1234";
    if (pinInput.trim() === expectedPin) {
      setTeacherUnlocked(true);
      setPinError(null);
      setPinInput("");
      sessionStorage.setItem("teacherUnlocked", "true");
    } else {
      setPinError("Incorrect PIN (default: 1234)");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/questions/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error ?? "Failed to delete question");
        setDeleting(false);
        return;
      }
      setDeleteTarget(null);
      setDeleting(false);
      setLoading(true);
      fetchQuestions(category);
    } catch {
      setDeleteError("Network error while deleting");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">Question bank</h1>
          <p className="mt-2 max-w-xl text-lg text-ink-soft">
            The comparative and superlative puzzles your class plays.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          {!teacherUnlocked ? (
            <form onSubmit={handleUnlock} className="flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="teacher-pin" className="label flex items-center gap-1.5">
                  <Lock className="h-4 w-4" />
                  Teacher PIN
                </label>
                <input
                  id="teacher-pin"
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="1234"
                  className="field w-32"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Unlock editing
              </button>
              {pinError && (
                <span role="alert" className="w-full font-semibold text-flag">
                  {pinError}
                </span>
              )}
            </form>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-field px-3 py-1 font-semibold text-white">
                <Unlock className="h-4 w-4" />
                Teacher mode
              </span>
              <Link
                href="/questions/create"
                onClick={playButtonClick}
                className="btn btn-go btn-sm"
              >
                <Plus className="h-4 w-4" />
                Add a question
              </Link>
            </>
          )}
        </div>
      </div>

      <CategoryFilter
        selected={category}
        onSelect={(nextCat) => {
          setLoading(true);
          setError(null);
          setCategory(nextCat);
        }}
      />

      {error && (
        <p
          role="alert"
          className="rounded-[14px] border-[2.5px] border-flag bg-[#ffe3e6] p-4 font-semibold text-flag"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="panel h-44 animate-pulse" />
          ))}
        </div>
      ) : questions.length === 0 ? (
        <div className="rounded-[22px] border-[2.5px] border-dashed border-ink/40 p-12 text-center">
          <p className="font-display text-2xl font-extrabold">
            No questions in this category
          </p>
          <p className="mt-1 text-ink-soft">
            Pick another category, or unlock teacher mode to add one.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {questions.map((q) => (
            <article key={q.id} className="panel flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-ink-soft">{q.category}</p>

                {teacherUnlocked && (
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/questions/${q.id}/edit`}
                      onClick={playButtonClick}
                      className="rounded-[10px] p-2 text-ink-soft hover:bg-lion-tint hover:text-ink"
                      aria-label={`Edit: ${q.instruction}`}
                    >
                      <Edit2 className="h-5 w-5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        playButtonClick();
                        setDeleteError(null);
                        setDeleteTarget(q);
                      }}
                      className="rounded-[10px] p-2 text-ink-soft hover:bg-[#ffe3e6] hover:text-flag"
                      aria-label={`Delete: ${q.instruction}`}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>

              <h2 className="mt-2 text-2xl font-extrabold">{q.instruction}</h2>

              <ol className="mt-4 grid grid-cols-3 gap-2">
                {q.items
                  .slice()
                  .sort((a, b) => a.correctSlot - b.correctSlot)
                  .map((item, idx) => (
                    <li
                      key={item.id}
                      className="well flex flex-col items-center p-2.5 text-center"
                    >
                      <span className="text-sm text-ink-soft">{q.labels[idx]}</span>
                      <span className="my-1">
                        <ItemVisual image={item.image} name="" size="sm" />
                      </span>
                      <span className="w-full truncate font-semibold">
                        {item.name}
                      </span>
                    </li>
                  ))}
              </ol>
            </article>
          ))}
        </div>
      )}

      <DeleteQuestionDialog
        open={Boolean(deleteTarget)}
        questionInstruction={deleteTarget?.instruction ?? ""}
        loading={deleting}
        error={deleteError}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
