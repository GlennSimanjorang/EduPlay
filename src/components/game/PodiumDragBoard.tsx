"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  DragOverlay,
  defaultDropAnimationSideEffects,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
  type SensorDescriptor,
  type SensorOptions,
} from "@dnd-kit/core";
import { LayoutGroup } from "motion/react";
import type { PublicQuestionItem } from "@/lib/types";
import { playButtonClick, playPickupSound } from "@/lib/sound";
import { DraggableCardVisual, DraggableItem } from "./DraggableItem";
import { PodiumSlots } from "./PodiumSlots";

const SMOOTH_RETURN_DROP_ANIMATION: DropAnimation = {
  duration: 320,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: "0.45",
      },
    },
  }),
};

interface PodiumDragBoardProps {
  sensors: SensorDescriptor<SensorOptions>[];
  labels: [string, string, string];
  placements: [
    PublicQuestionItem | null,
    PublicQuestionItem | null,
    PublicQuestionItem | null,
  ];
  trayItems: PublicQuestionItem[];
  showTray: boolean;
  trayHint: string;
  checkingSlot: boolean;
  shakingItemId: string | null;
  wrongSlotIndex: number | null;
  selectedItemId: string | null;
  onSelectItem: (itemId: string) => void;
  onAttemptPlace: (itemId: string, slotIndex: 0 | 1 | 2) => Promise<void>;
  compact?: boolean;
}

export function PodiumDragBoard({
  sensors,
  labels,
  placements,
  trayItems,
  showTray,
  trayHint,
  checkingSlot,
  shakingItemId,
  wrongSlotIndex,
  selectedItemId,
  onSelectItem,
  onAttemptPlace,
  compact = false,
}: PodiumDragBoardProps) {
  const [activeDragItem, setActiveDragItem] =
    useState<PublicQuestionItem | null>(null);
  const [pendingPlacement, setPendingPlacement] = useState<{
    item: PublicQuestionItem;
    slotIndex: 0 | 1 | 2;
  } | null>(null);
  const [skipDropReturnAnimation, setSkipDropReturnAnimation] = useState(false);

  // Ensure grabbing cursor is always cleaned up if component unmounts mid-drag
  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.cursor = "";
      }
    };
  }, []);

  const setGrabbingCursor = (grabbing: boolean) => {
    if (typeof document !== "undefined") {
      document.body.style.cursor = grabbing ? "grabbing" : "";
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const item = trayItems.find((i) => i.id === String(event.active.id)) ?? null;
    if (item) {
      playPickupSound();
    }
    setSkipDropReturnAnimation(false);
    setActiveDragItem(item);
    setGrabbingCursor(true);
  };

  const handleDragCancel = () => {
    setSkipDropReturnAnimation(false);
    setActiveDragItem(null);
    setGrabbingCursor(false);
  };

  const placeItemWithMotion = async (
    item: PublicQuestionItem,
    slotIndex: 0 | 1 | 2
  ) => {
    setPendingPlacement({ item, slotIndex });
    try {
      await onAttemptPlace(item.id, slotIndex);
    } finally {
      setPendingPlacement(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setGrabbingCursor(false);
    const { active, over } = event;

    if (!over) {
      setSkipDropReturnAnimation(false);
      setActiveDragItem(null);
      return;
    }

    const overId = String(over.id);
    if (!overId.startsWith("slot-")) {
      setSkipDropReturnAnimation(false);
      setActiveDragItem(null);
      return;
    }

    const slotIndex = Number(overId.replace("slot-", "")) as 0 | 1 | 2;
    const item = trayItems.find((i) => i.id === String(active.id));

    if (!item || placements[slotIndex] !== null || checkingSlot) {
      setSkipDropReturnAnimation(false);
      setActiveDragItem(null);
      return;
    }

    // Hand off seamlessly to the slot's pending card (no DragOverlay snap-back)
    setSkipDropReturnAnimation(true);
    setActiveDragItem(null);
    void placeItemWithMotion(item, slotIndex);
  };

  const visibleTrayItems = trayItems.filter(
    (item) => item.id !== pendingPlacement?.item.id
  );

  return (
    <LayoutGroup>
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div
          className={`panel ${compact ? "space-y-5 p-4" : "space-y-6 p-6"}`}
        >
          <PodiumSlots
            labels={labels}
            placements={placements}
            pendingPlacement={pendingPlacement}
            wrongSlotIndex={wrongSlotIndex}
            onSlotClick={(slotIdx) => {
              if (!selectedItemId || checkingSlot || placements[slotIdx] !== null) {
                return;
              }
              const item = trayItems.find((i) => i.id === selectedItemId);
              if (!item) return;
              void placeItemWithMotion(item, slotIdx);
            }}
          />

          {showTray && (
            <div
              className={`border-t-[2.5px] border-dashed border-ink/25 ${
                compact ? "pt-4" : "pt-5"
              }`}
            >
              <p className="mb-4 text-center font-semibold text-ink-soft">
                {trayHint}
              </p>
              <div
                className={`grid grid-cols-3 ${compact ? "gap-3" : "gap-4"}`}
              >
                {visibleTrayItems.map((item) => (
                  <DraggableItem
                    key={item.id}
                    item={item}
                    disabled={checkingSlot}
                    isShaking={shakingItemId === item.id}
                    isSelected={selectedItemId === item.id}
                    onSelect={() => {
                      playButtonClick();
                      onSelectItem(item.id);
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <DragOverlay
          dropAnimation={
            skipDropReturnAnimation ? null : SMOOTH_RETURN_DROP_ANIMATION
          }
        >
          {activeDragItem ? (
            <DraggableCardVisual item={activeDragItem} isOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>
    </LayoutGroup>
  );
}
