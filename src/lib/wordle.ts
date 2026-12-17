import definitionsData from "../../word_definitions.json";
import type { LetterStatus } from "@/lib/letterStatus";

export type DefinitionEntry = string | Record<string, string>;

const definitions = definitionsData as Record<string, DefinitionEntry>;

const STATUS_PRIORITY: Record<LetterStatus, number> = {
  idle: 0,
  filled: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

/**
 * Evaluates a 5-letter guess against the target word using standard two-pass
 * Wordle rules so duplicate letters never over-report Sun Gold ("present").
 */
export function evaluateGuess(guess: string, target: string): LetterStatus[] {
  const normalizedGuess = guess.toLowerCase();
  const normalizedTarget = target.toLowerCase();
  const result: LetterStatus[] = new Array(5).fill("absent");
  const remainingCounts: Record<string, number> = {};

  for (let i = 0; i < 5; i++) {
    const targetChar = normalizedTarget[i];
    if (normalizedGuess[i] === targetChar) {
      result[i] = "correct";
    } else if (targetChar) {
      remainingCounts[targetChar] = (remainingCounts[targetChar] ?? 0) + 1;
    }
  }

  for (let i = 0; i < 5; i++) {
    if (result[i] === "correct") continue;
    const guessChar = normalizedGuess[i];
    if (guessChar && (remainingCounts[guessChar] ?? 0) > 0) {
      result[i] = "present";
      remainingCounts[guessChar] -= 1;
    }
  }

  return result;
}

/**
 * Aggregates the highest-priority status seen for every guessed letter across
 * submitted rows (`correct` > `present` > `absent`).
 */
export function getKeyboardStatuses(
  guesses: string[],
  submittedCount: number,
  target: string
): Record<string, LetterStatus> {
  const statuses: Record<string, LetterStatus> = {};

  for (let row = 0; row < submittedCount; row++) {
    const guess = guesses[row]?.toLowerCase() ?? "";
    if (!guess) continue;
    const rowEval = evaluateGuess(guess, target);

    for (let col = 0; col < 5; col++) {
      const char = guess[col];
      if (!char) continue;
      const nextStatus = rowEval[col];
      const prevStatus = statuses[char] ?? "idle";
      if (STATUS_PRIORITY[nextStatus] > STATUS_PRIORITY[prevStatus]) {
        statuses[char] = nextStatus;
      }
    }
  }

  return statuses;
}

/** Human-readable status text for screen readers */
export function describeLetterStatus(status: LetterStatus): string {
  switch (status) {
    case "correct":
      return "correct spot";
    case "present":
      return "in word, wrong spot";
    case "absent":
      return "not in word";
    case "filled":
      return "entered";
    default:
      return "empty";
  }
}

/**
 * Looks up the Cebuano word definition from `word_definitions.json`.
 */
export function getWordDefinition(word: string, lang = "en"): string | null {
  const entry = definitions[word.toLowerCase()];
  if (!entry) return null;
  if (typeof entry === "string") return entry;
  return entry[lang] || entry.en || null;
}

/**
 * Formats a shareable Heritage Tricolor Wordol summary grid.
 */
export function buildShareText(
  guesses: string[],
  submittedCount: number,
  target: string,
  won: boolean,
  dateString: string
): string {
  const score = won ? `${submittedCount}/6` : "X/6";
  const rows = guesses.slice(0, submittedCount).map((guess) =>
    evaluateGuess(guess, target)
      .map((status) => {
        if (status === "correct") return "🟦";
        if (status === "present") return "🟨";
        return "🟥";
      })
      .join("")
  );

  return [`Wordol ${dateString} ${score}`, "", ...rows].join("\n");
}

/**
 * Returns a `HH:MM:SS` countdown string until the next local midnight puzzle.
 */
export function getCountdownToMidnight(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const totalSeconds = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}
