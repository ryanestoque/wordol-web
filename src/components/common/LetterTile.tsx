import * as React from "react";
import { cn } from "@/lib/utils";
import { LETTER_STATUS_CLASSES, type LetterStatus } from "@/lib/letterStatus";

interface LetterTileProps {
  letter?: string;
  status?: LetterStatus;
  /** "lg" for the main puzzle Grid, "sm" for HowToPlay example cells */
  size?: "sm" | "lg";
  /** Highlights the next empty slot on the active guess row */
  isActiveCell?: boolean;
  /** Scales display font size when tile dimensions shrink on compact viewports */
  cellSize?: number;
  role?: React.AriaRole;
  "aria-label"?: string;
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
  isActiveCell = false,
  cellSize,
  role,
  "aria-label": ariaLabel,
  style,
  className,
}: LetterTileProps) {
  const responsiveTileText =
    size === "sm"
      ? "size-10 sm:size-12 aspect-square shrink-0 border text-2xl sm:text-3xl"
      : cn(
          "border-2 transition-colors duration-150",
          cellSize !== undefined && cellSize < 48
            ? "text-2xl"
            : cellSize !== undefined && cellSize < 58
              ? "text-3xl"
              : "text-4xl"
        );

  return (
    <div
      role={role}
      aria-label={ariaLabel}
      style={style}
      className={cn(
        "font-martires-black uppercase flex items-center justify-center select-none",
        responsiveTileText,
        LETTER_STATUS_CLASSES[status],
        isActiveCell && status === "idle" && "border-foreground/55",
        className
      )}
    >
      {letter}
    </div>
  );
}
