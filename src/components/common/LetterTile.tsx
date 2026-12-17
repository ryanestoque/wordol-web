import * as React from "react";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  HIGH_CONTRAST_BORDER_CLASSES,
  LETTER_STATUS_CLASSES,
  type LetterStatus,
} from "@/lib/letterStatus";

interface LetterTileProps {
  letter?: string;
  status?: LetterStatus;
  /** "lg" for the main puzzle Grid, "sm" for HowToPlay example cells */
  size?: "sm" | "lg";
  /** Highlights the next empty slot on the active guess row */
  isActiveCell?: boolean;
  /** Highlights the row when an invalid guess is submitted (reduced-motion fallback) */
  isInvalid?: boolean;
  /** Scales display font size when tile dimensions shrink or browser text scales */
  cellSize?: number;
  /** Enables staggered letterpress reveal on newly submitted rows */
  animateReveal?: boolean;
  /** Column index (0-4) used to stagger the reveal sequence */
  revealDelayIndex?: number;
  /** High-contrast mode flag passed from parent to avoid per-tile MobX subscriptions */
  highContrast?: boolean;
  /** Reduced-motion preference passed from parent to avoid 30 matchMedia listeners */
  prefersReducedMotion?: boolean;
  "aria-label"?: string;
  style?: React.CSSProperties;
  className?: string;
}

function StatusMark({
  status,
  size,
  highContrast,
}: {
  status: LetterStatus;
  size: "sm" | "lg";
  highContrast: boolean;
}) {
  if (status !== "correct" && status !== "present" && status !== "absent") {
    return null;
  }

  const posClass = size === "sm" ? "top-0.5 right-0.5" : "top-1 right-1";
  const iconClass =
    size === "sm"
      ? highContrast
        ? "size-2.5"
        : "size-2 opacity-80"
      : highContrast
        ? "size-3"
        : "size-2.5 opacity-80";

  if (status === "correct") {
    return (
      <Check
        aria-hidden="true"
        strokeWidth={3}
        className={cn("absolute pointer-events-none", posClass, iconClass)}
      />
    );
  }

  if (status === "present") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "absolute rounded-full border-[1.75px] border-current pointer-events-none",
          posClass,
          size === "sm"
            ? highContrast
              ? "size-2"
              : "size-1.5 opacity-85"
            : highContrast
              ? "size-2.5"
              : "size-2 opacity-85"
        )}
      />
    );
  }

  return (
    <X
      aria-hidden="true"
      strokeWidth={3}
      className={cn("absolute pointer-events-none", posClass, iconClass)}
    />
  );
}

/**
 * Square letterpress puzzle tile carrying Wordol's Heritage Tricolor feedback.
 */
export function LetterTile({
  letter,
  status = "idle",
  size = "lg",
  isActiveCell = false,
  isInvalid = false,
  cellSize,
  animateReveal = false,
  revealDelayIndex = 0,
  highContrast = false,
  prefersReducedMotion = false,
  "aria-label": ariaLabel,
  style,
  className,
}: LetterTileProps) {
  const delaySeconds = animateReveal && !prefersReducedMotion ? revealDelayIndex * 0.085 : 0;

  const responsiveTileText =
    size === "sm"
      ? "size-10 sm:size-12 aspect-square shrink-0 border text-2xl sm:text-3xl"
      : "border-2 transition-colors duration-150 leading-none";

  const computedFontSize =
    size === "lg" && cellSize !== undefined
      ? `min(${Math.round(cellSize * 0.78)}px, ${((cellSize * 0.54) / 16).toFixed(3)}rem)`
      : undefined;

  return (
    <motion.div
      initial={
        animateReveal && !prefersReducedMotion
          ? { scale: 0.92, y: 3, opacity: 0.78 }
          : false
      }
      animate={
        animateReveal && !prefersReducedMotion
          ? { scale: [0.92, 1.04, 1], y: [3, 0], opacity: 1 }
          : { scale: 1, y: 0, opacity: 1 }
      }
      transition={{
        duration: animateReveal && !prefersReducedMotion ? 0.24 : 0.15,
        delay: delaySeconds,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{
        ...style,
        fontSize: computedFontSize,
        transitionDelay: delaySeconds > 0 ? `${Math.round(delaySeconds * 1000)}ms` : undefined,
      }}
      className={cn(
        "relative font-martires-black uppercase flex items-center justify-center select-none",
        responsiveTileText,
        LETTER_STATUS_CLASSES[status],
        highContrast && HIGH_CONTRAST_BORDER_CLASSES[status],
        isActiveCell && status === "idle" && "border-foreground/75",
        isInvalid && (status === "idle" || status === "filled") && "border-destructive bg-destructive/10",
        className
      )}
    >
      <StatusMark status={status} size={size} highContrast={highContrast} />
      {ariaLabel ? (
        <>
          <span className="sr-only">{ariaLabel}</span>
          <span aria-hidden="true">{letter}</span>
        </>
      ) : (
        letter
      )}
    </motion.div>
  );
}
