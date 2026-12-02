"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import {
  QUESTION_CATEGORIES,
  QUESTION_DIFFICULTIES,
  type QuestionDTO,
  type QuestionItem,
} from "@/lib/types";
import { QUESTION_IMAGE_IDS, questionImagePath } from "@/lib/question-images";
import { ItemVisual } from "@/components/ui/ItemVisual";

interface QuestionFormProps {
  mode: "create" | "edit";
  initialData?: QuestionDTO;
}

const EMOJI_PRESETS = [
  "🐱", "🦌", "🦒", "🐘", "🐜", "🐰", "🐋", "🐬", "🐠",
  "🌴", "🌻", "🍄", "👶", "🧒", "👴", "👵", "👩", "✏️",
  "📏", "🧽", "🚲", "🚌", "🚆", "🍬", "🎒", "💻", "🚗",
  "🍉", "🍎", "🍇", "☀️", "🌍", "🌙", "⛺", "🏠", "🏙️",
];

function createDefaultItems(): QuestionItem[] {
  return [
    { id: "item-1", name: "", image: "emoji:🐱", correctSlot: 0 },
    { id: "item-2", name: "", image: "emoji:🦌", correctSlot: 1 },
    { id: "item-3", name: "", image: "emoji:🦒", correctSlot: 2 },
  ];
}

export function QuestionForm({ mode, initialData }: QuestionFormProps) {
  const router = useRouter();
  const [category, setCategory] = useState(initialData?.category ?? "Height");
  const [difficulty, setDifficulty] = useState(
    initialData?.difficulty ?? "MEDIUM"
  );
  const [instruction, setInstruction] = useState(
    initialData?.instruction ?? "Arrange from the shortest to the tallest!"
  );
  const [labels, setLabels] = useState<[string, string, string]>(
    initialData?.labels ?? ["The Shortest", "Middle", "The Tallest"]
  );
  const [sentenceTemplate, setSentenceTemplate] = useState(
    initialData?.sentenceTemplate ??
      "The {slot3} is the tallest, and the {slot1} is the shortest."
  );
  const [items, setItems] = useState<QuestionItem[]>(
    (initialData?.items ?? createDefaultItems()).map((item, index) => {
      const legacyEmoji = item.image.startsWith("emoji:")
        ? item.image.slice("emoji:".length)
        : "";
      if (!EMOJI_PRESETS.includes(legacyEmoji)) return item;

      const fallbackImageIds = ["cat", "deer", "giraffe"] as const;
      const imageId =
        QUESTION_IMAGE_IDS.find((candidate) => candidate === item.id) ??
        fallbackImageIds[index] ??
        "cat";
      return { ...item, image: questionImagePath(imageId) };
    })
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateLabel = (index: 0 | 1 | 2, value: string) => {
    const next: [string, string, string] = [...labels] as [string, string, string];
    next[index] = value;
    setLabels(next);
  };

  const updateItem = (
    index: number,
    patch: Partial<QuestionItem>
  ) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const updated = { ...item, ...patch };
        if (patch.name !== undefined && mode === "create") {
          const slug = patch.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
          updated.id = slug || `item-${idx + 1}`;
        }
        return updated;
      })
    );
  };

  const previewSentence = (() => {
    const bySlot = new Map<number, string>();
    items.forEach((it) => {
      bySlot.set(it.correctSlot, it.name || `[Slot ${it.correctSlot + 1}]`);
    });
    return sentenceTemplate
      .replaceAll("{slot1}", bySlot.get(0) ?? "[Slot 1]")
      .replaceAll("{slot2}", bySlot.get(1) ?? "[Slot 2]")
      .replaceAll("{slot3}", bySlot.get(2) ?? "[Slot 3]");
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const slots = new Set(items.map((i) => i.correctSlot));
    if (slots.size !== 3) {
      setError("Each of the 3 items must be assigned to a different podium slot (Slot 1, 2, and 3).");
      return;
    }

    setSaving(true);
    try {
      const url =
        mode === "create"
          ? "/api/questions"
          : `/api/questions/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          difficulty,
          instruction,
          labels,
          sentenceTemplate,
          items,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to save question");
        setSaving(false);
        return;
      }

      router.push("/questions");
      router.refresh();
    } catch {
      setError("Network error while saving question");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Link href="/questions" className="btn btn-sm">
        <ArrowLeft className="h-4 w-4" />
        Back to the question bank
      </Link>

      {error && (
        <p
          role="alert"
          className="rounded-[14px] border-[2.5px] border-flag bg-[#ffe3e6] p-4 font-semibold text-flag"
        >
          {error}
        </p>
      )}

      <section className="panel space-y-5 p-6">
        <h2 className="text-2xl font-extrabold">Question details</h2>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="q-category" className="label">
              Category
            </label>
            <select
              id="q-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="field"
            >
              {QUESTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="q-difficulty" className="label">
              Difficulty
            </label>
            <select
              id="q-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
              className="field"
            >
              {QUESTION_DIFFICULTIES.map((level) => (
                <option key={level} value={level}>
                  {level.charAt(0) + level.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="q-instruction" className="label">
              Instruction
            </label>
            <input
              id="q-instruction"
              type="text"
              required
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Arrange from the shortest to the tallest!"
              className="field"
            />
          </div>
        </div>

        <fieldset>
          <legend className="label">Podium slot labels, left to right</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {([0, 1, 2] as const).map((slotIdx) => (
              <div key={slotIdx}>
                <label
                  htmlFor={`q-label-${slotIdx}`}
                  className="text-sm text-ink-soft"
                >
                  Slot {slotIdx + 1}
                </label>
                <input
                  id={`q-label-${slotIdx}`}
                  type="text"
                  required
                  value={labels[slotIdx]}
                  onChange={(e) => updateLabel(slotIdx, e.target.value)}
                  className="field mt-1"
                />
              </div>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="q-sentence" className="label">
            Speaking bonus sentence
          </label>
          <input
            id="q-sentence"
            type="text"
            required
            value={sentenceTemplate}
            onChange={(e) => setSentenceTemplate(e.target.value)}
            placeholder="The {slot3} is the tallest, and the {slot1} is the shortest."
            className="field"
          />
          <p className="well mt-3 px-4 py-3">
            <span className="text-ink-soft">Students will read: </span>
            <span className="font-semibold">{previewSentence}</span>
          </p>
        </div>
      </section>

      <section className="panel space-y-5 p-6">
        <h2 className="text-2xl font-extrabold">The three cards</h2>

        <div className="grid gap-5 md:grid-cols-3">
          {items.map((item, idx) => (
            <div key={idx} className="well space-y-3 p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-extrabold">
                  Card {idx + 1}
                </span>
                <ItemVisual image={item.image} name="" size="sm" />
              </div>

              <div>
                <label htmlFor={`q-item-name-${idx}`} className="label">
                  Name
                </label>
                <input
                  id={`q-item-name-${idx}`}
                  type="text"
                  required
                  value={item.name}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                  placeholder="Giraffe"
                  className="field"
                />
              </div>

              <div>
                <label htmlFor={`q-item-slot-${idx}`} className="label">
                  Correct slot
                </label>
                <select
                  id={`q-item-slot-${idx}`}
                  value={item.correctSlot}
                  onChange={(e) =>
                    updateItem(idx, {
                      correctSlot: Number(e.target.value) as 0 | 1 | 2,
                    })
                  }
                  className="field"
                >
                  <option value={0}>Slot 1 ({labels[0] || "Slot 1"})</option>
                  <option value={1}>Slot 2 ({labels[1] || "Slot 2"})</option>
                  <option value={2}>Slot 3 ({labels[2] || "Slot 3"})</option>
                </select>
              </div>

              <div>
                <label htmlFor={`q-item-picture-${idx}`} className="label">
                  Picture
                </label>
                <select
                  id={`q-item-picture-${idx}`}
                  value={
                    QUESTION_IMAGE_IDS.some(
                      (imageId) => questionImagePath(imageId) === item.image
                    )
                      ? item.image
                      : ""
                  }
                  onChange={(e) => updateItem(idx, { image: e.target.value })}
                  className="field"
                >
                  <option value="">Choose a classroom-friendly picture</option>
                  {QUESTION_IMAGE_IDS.map((imageId) => (
                    <option key={imageId} value={questionImagePath(imageId)}>
                      {imageId
                        .split("-")
                        .map((word) => word[0].toUpperCase() + word.slice(1))
                        .join(" ")}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  aria-label={`Picture address for card ${idx + 1}`}
                  value={item.image}
                  onChange={(e) => updateItem(idx, { image: e.target.value })}
                  placeholder="Or paste an image URL"
                  className="field mt-2 text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn btn-go btn-lg">
          <Save className="h-5 w-5" />
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Create question"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}
