"use client";

import { useDraggable } from "@dnd-kit/core";
import { motion } from "motion/react";
import { GripHorizontal } from "lucide-react";
import type { PublicQuestionItem } from "@/lib/types";
import { ItemVisual } from "@/components/ui/ItemVisual";

interface DraggableCardVisualProps {
  item: PublicQuestionItem;
  isOverlay?: boolean;
  isShaking?: boolean;
  isSelected?: boolean;
  disabled?: boolean;
}

// Cards are raised (hard shadow) because they can be picked up.
export function DraggableCardVisual({
  item,
  isOverlay = false,
  isShaking = false,
  isSelected = false,
  disabled = false,
}: DraggableCardVisualProps) {
  const state = isOverlay
    ? "scale-105 rotate-2 cursor-grabbing bg-paper shadow-[0_12px_0_var(--ink)]"
    : isShaking
      ? "animate-shake cursor-grab bg-[#ffe3e6] shadow-[0_5px_0_var(--ink)]"
      : isSelected
        ? "-translate-y-1 cursor-grab bg-whistle shadow-[0_9px_0_var(--ink)]"
        : "cursor-grab bg-paper shadow-[0_5px_0_var(--ink)] transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-[0_9px_0_var(--ink)] active:cursor-grabbing";

  return (
    <div
      className={`group relative flex flex-col items-center justify-center rounded-[18px] border-[3px] border-ink px-4 pt-2 pb-4 select-none touch-none ${state} ${
        disabled ? "cursor-not-allowed opacity-60" : ""
      }`}
    >
      <GripHorizontal className="mb-1 h-4 w-4 text-ink/40" />
      <ItemVisual image={item.image} name={item.name} size="lg" />
      <span className="mt-2 font-display text-xl font-extrabold sm:text-2xl">
        {item.name}
      </span>
    </div>
  );
}

interface DraggableItemProps {
  item: PublicQuestionItem;
  disabled?: boolean;
  isShaking?: boolean;
  isSelected?: boolean;
  onSelect?: () => void;
}

export function DraggableItem({
  item,
  disabled = false,
  isShaking = false,
  isSelected = false,
  onSelect,
}: DraggableItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onSelect}
      className={`touch-none select-none ${
        isDragging ? "cursor-grabbing" : disabled ? "cursor-not-allowed" : "cursor-grab"
      }`}
    >
      {isDragging ? (
        <div className="flex flex-col items-center justify-center rounded-[18px] border-[3px] border-dashed border-ink/40 bg-chalk px-4 pt-2 pb-4 opacity-60">
          <GripHorizontal className="mb-1 h-4 w-4 text-ink/30" />
          <ItemVisual image={item.image} name={item.name} size="lg" />
          <span className="mt-2 font-display text-xl font-extrabold text-ink/50 sm:text-2xl">
            {item.name}
          </span>
        </div>
      ) : (
        <motion.div
          layoutId={`podium-card-${item.id}`}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
        >
          <DraggableCardVisual
            item={item}
            isShaking={isShaking}
            isSelected={isSelected}
            disabled={disabled}
          />
        </motion.div>
      )}
    </div>
  );
}
