"use client";

interface ItemVisualProps {
  image: string;
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

export function ItemVisual({ image, name, size = "md" }: ItemVisualProps) {
  const isEmoji = image.startsWith("emoji:");
  const emojiChar = isEmoji ? image.replace("emoji:", "") : null;

  const sizeClasses = {
    xs: "text-2xl h-6 w-6",
    sm: "text-3xl h-11 w-11",
    md: "text-5xl h-16 w-16",
    lg: "text-6xl h-24 w-24",
    xl: "text-7xl h-24 w-24 sm:h-36 sm:w-36",
  }[size];

  if (emojiChar) {
    return (
      <span
        role="img"
        aria-label={name}
        className={`inline-flex items-center justify-center select-none leading-none ${sizeClasses}`}
      >
        {emojiChar}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image}
      alt={name}
      draggable={false}
      className={`object-contain select-none ${sizeClasses}`}
    />
  );
}
