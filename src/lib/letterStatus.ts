export type LetterStatus = "idle" | "filled" | "correct" | "present" | "absent";

/** Heritage Tricolor tile fill & border styles for Grid and HowToPlay */
export const LETTER_STATUS_CLASSES: Record<LetterStatus, string> = {
  idle: "bg-transparent text-foreground border-tile-border",
  filled: "bg-transparent text-foreground border-foreground",
  correct: "bg-tile-correct text-tile-correct-foreground border-tile-correct",
  present: "bg-tile-present text-tile-present-foreground border-tile-present",
  absent: "bg-tile-absent text-tile-absent-foreground border-tile-absent",
};

/** Heritage Tricolor key fill & matching border styles for Keyboard */
export const KEY_STATUS_CLASSES: Record<LetterStatus, string> = {
  idle: "bg-transparent text-foreground border-tile-border hover:bg-muted",
  filled: "bg-transparent text-foreground border-tile-border hover:bg-muted",
  correct: "bg-tile-correct text-tile-correct-foreground border-tile-correct hover:bg-tile-correct/90",
  present: "bg-tile-present text-tile-present-foreground border-tile-present hover:bg-tile-present/90",
  absent: "bg-tile-absent text-tile-absent-foreground border-tile-absent hover:bg-tile-absent/90",
};

/** Distinct border styles and contrasting strokes used in High Contrast mode for non-color parity */
export const HIGH_CONTRAST_BORDER_CLASSES: Partial<Record<LetterStatus, string>> = {
  correct: "border-2",
  present: "border-2 border-dashed border-tile-present-foreground",
  absent: "border-2 border-dotted border-tile-absent-foreground",
};
