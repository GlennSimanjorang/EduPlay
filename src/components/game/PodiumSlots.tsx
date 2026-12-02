"use client";

import { useDroppable } from "@dnd-kit/core";
import { motion } from "motion/react";
import { ArrowDown, Lock } from "lucide-react";
import type { PublicQuestionItem } from "@/lib/types";
import { ItemVisual } from "@/components/ui/ItemVisual";

interface PodiumSlotProps {
  slotIndex: 0 | 1 | 2;
  label: string;
  placedItem: PublicQuestionItem | null;
  pendingItem?: PublicQuestionItem | null;
  isWrongFlash: boolean;
  onSlotClick?: () => void;
}

function PodiumSlot({
  slotIndex,
  label,
  placedItem,
  pendingItem,
  isWrongFlash,
  onSlotClick,
}: PodiumSlotProps) {
  const activeItem = placedItem ?? pendingItem ?? null;
  const isLocked = Boolean(placedItem);
  const isPending = !placedItem && Boolean(pendingItem);

  const { isOver, setNodeRef } = useDroppable({
    id: `slot-${slotIndex}`,
    disabled: Boolean(activeItem),
  });

  const zone = isLocked
    ? "border-solid border-ink bg-field text-white"
    : isPending
      ? "border-solid border-shark bg-shark-tint text-ink"
      : isWrongFlash
        ? "animate-shake border-solid border-flag bg-[#ffe3e6] text-ink"
        : isOver
          ? "border-solid border-ink bg-lion-tint text-ink"
          : "border-dashed border-ink/50 bg-chalk text-ink";

  return (
    <div ref={setNodeRef} onClick={onSlotClick} className="flex flex-col">
      <div
        className={`relative flex min-h-[210px] flex-1 flex-col items-center justify-center rounded-t-[18px] border-[2.5px] border-b-0 px-3 py-5 text-center transition-colors ${zone}`}
      >
        {isLocked && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-ink px-2 py-0.5 text-sm font-semibold text-white">
            <Lock className="h-3.5 w-3.5" />
            Locked
          </span>
        )}

        {activeItem ? (
          <motion.div
            layoutId={`podium-card-${activeItem.id}`}
            animate={isLocked ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={{
              layout: { type: "spring", stiffness: 420, damping: 28 },
              scale: { type: "tween", duration: 0.35, ease: "easeOut" },
            }}
            className="flex flex-col items-center"
          >
            <ItemVisual image={activeItem.image} name={activeItem.name} size="lg" />
            <span className="mt-2 font-display text-2xl font-extrabold">
              {activeItem.name}
            </span>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-1 text-ink-soft">
            <ArrowDown className="h-7 w-7" />
            <span className="font-semibold">Drop a card here</span>
          </div>
        )}
      </div>

      <div
        className={`flex items-center justify-center gap-3 rounded-b-[10px] border-[2.5px] border-ink px-3 py-3 ${
          isLocked ? "bg-ink text-white" : "bg-paper text-ink"
        }`}
      >
        <span className="num text-4xl font-extrabold">{slotIndex + 1}</span>
        <span className="font-display text-xl font-extrabold leading-tight">
          {label}
        </span>
      </div>
    </div>
  );
}

interface PodiumSlotsProps {
  labels: [string, string, string];
  placements: [
    PublicQuestionItem | null,
    PublicQuestionItem | null,
    PublicQuestionItem | null,
  ];
  pendingPlacement?: {
    item: PublicQuestionItem;
    slotIndex: 0 | 1 | 2;
  } | null;
  wrongSlotIndex: number | null;
  onSlotClick?: (slotIndex: 0 | 1 | 2) => void;
}

export function PodiumSlots({
  labels,
  placements,
  pendingPlacement = null,
  wrongSlotIndex,
  onSlotClick,
}: PodiumSlotsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {([0, 1, 2] as const).map((idx) => (
        <PodiumSlot
          key={idx}
          slotIndex={idx}
          label={labels[idx]}
          placedItem={placements[idx]}
          pendingItem={
            pendingPlacement?.slotIndex === idx ? pendingPlacement.item : null
          }
          isWrongFlash={wrongSlotIndex === idx}
          onSlotClick={onSlotClick ? () => onSlotClick(idx) : undefined}
        />
      ))}
    </div>
  );
}
