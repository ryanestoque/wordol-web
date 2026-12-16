export type LetterStatus = "idle" | "correct" | "present" | "absent";

/** Heritage Tricolor tile fill & border styles for Grid and HowToPlay */
export const LETTER_STATUS_CLASSES: Record<LetterStatus, string> = {
  idle: "bg-transparent text-foreground border-tile-border",
  correct: "bg-tile-correct text-tile-correct-foreground border-tile-border",
  present: "bg-tile-present text-tile-present-foreground border-tile-border",
  absent: "bg-tile-absent text-tile-absent-foreground border-tile-border",
};

/** Heritage Tricolor key fill & matching border styles for Keyboard */
export const KEY_STATUS_CLASSES: Record<LetterStatus, string> = {
  idle: "bg-transparent text-foreground border-tile-border hover:bg-muted",
  correct: "bg-tile-correct text-tile-correct-foreground border-tile-correct hover:bg-tile-correct",
  present: "bg-tile-present text-tile-present-foreground border-tile-present hover:bg-tile-present",
  absent: "bg-tile-absent text-tile-absent-foreground border-tile-absent hover:bg-tile-absent",
};
