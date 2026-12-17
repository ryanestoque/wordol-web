import type { LetterStatus } from "@/lib/letterStatus";

export type DefinitionEntry = string | Record<string, string>;

export type GuessDistribution = Record<"1" | "2" | "3" | "4" | "5" | "6", number>;

export interface UserStats {
  gamesPlayed: number;
  wins: number;
  currentStreak: number;
  maxStreak: number;
  lastCompletedDate?: string;
  lastWonDate?: string;
  guessDistribution?: Partial<Record<string, number>>;
}

export function createEmptyGuessDistribution(): GuessDistribution {
  return { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0, "6": 0 };
}

let definitionsCache: Record<string, DefinitionEntry> | null = null;
let definitionsPromise: Promise<Record<string, DefinitionEntry>> | null = null;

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

function cleanDefinitionValue(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed || /^\[MOCK\b/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function lookupDefinition(
  definitions: Record<string, DefinitionEntry>,
  word: string,
  lang = "en"
): string | null {
  const entry = definitions[word.toLowerCase()];
  if (!entry) return null;
  if (typeof entry === "string") return cleanDefinitionValue(entry);
  return cleanDefinitionValue(entry[lang]) || cleanDefinitionValue(entry.en) || null;
}

/**
 * Returns a cached Cebuano word definition if `word_definitions.json` has already loaded.
 */
export function getCachedWordDefinition(word: string, lang = "en"): string | null {
  if (!definitionsCache || !word) return null;
  return lookupDefinition(definitionsCache, word, lang);
}

/**
 * Lazily loads `word_definitions.json` on demand and resolves the Cebuano word definition.
 */
export async function loadWordDefinition(word: string, lang = "en"): Promise<string | null> {
  if (!word) return null;
  if (definitionsCache) {
    return lookupDefinition(definitionsCache, word, lang);
  }
  if (!definitionsPromise) {
    definitionsPromise = import("../../word_definitions.json").then((mod) => {
      definitionsCache = (mod.default ?? mod) as Record<string, DefinitionEntry>;
      return definitionsCache;
    });
  }
  const definitions = await definitionsPromise;
  return lookupDefinition(definitions, word, lang);
}

/**
 * Formats a shareable Heritage Tricolor Wordol summary grid.
 */
export function buildShareText(
  guesses: string[],
  submittedCount: number,
  target: string,
  won: boolean,
  dateString: string,
  highContrast = false
): string {
  const score = won ? `${submittedCount}/6` : "X/6";
  const absentSquare = highContrast ? "⬛" : "🟥";
  const rows = guesses.slice(0, submittedCount).map((guess) =>
    evaluateGuess(guess, target)
      .map((status) => {
        if (status === "correct") return "🟦";
        if (status === "present") return "🟨";
        return absentSquare;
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
