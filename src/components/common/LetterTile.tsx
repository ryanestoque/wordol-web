import * as React from "react";
import { cn } from "@/lib/utils";
import { LETTER_STATUS_CLASSES, type LetterStatus } from "@/lib/letterStatus";

interface LetterTileProps {
  letter?: string;
  status?: LetterStatus;
  /** "lg" for the main puzzle Grid, "sm" for HowToPlay example cells */
  size?: "sm" | "lg";
  style?: React.CSSProperties;
  className?: string;
}

/**
 * Square letterpress puzzle tile carrying Wordol's Heritage Tricolor feedback.
 */
export function LetterTile({
  letter,
  status = "idle",
  size = "lg",
  style,
  className,
}: LetterTileProps) {
  return (
    <div
      style={style}
      className={cn(
        "font-martires-black uppercase flex items-center justify-center",
        size === "sm"
          ? "size-10 sm:size-12 aspect-square shrink-0 border text-2xl sm:text-3xl"
          : "border-2 text-4xl",
        LETTER_STATUS_CLASSES[status],
        className
      )}
    >
      {letter}
    </div>
  );
}
