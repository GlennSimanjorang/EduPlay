"use client";

import { QUESTION_CATEGORIES } from "@/lib/types";
import { playButtonClick } from "@/lib/sound";

interface CategoryFilterProps {
  selected: string;
  onSelect: (category: string) => void;
}

const ALL_CATEGORIES = ["All", ...QUESTION_CATEGORIES];

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-3">
      {ALL_CATEGORIES.map((cat) => {
        const isActive = selected === cat;
        return (
          <button
            key={cat}
            type="button"
            aria-pressed={isActive}
            onClick={() => {
              playButtonClick();
              onSelect(cat);
            }}
            className={`btn btn-sm ${isActive ? "btn-primary" : ""}`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
