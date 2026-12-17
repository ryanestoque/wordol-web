import { useCallback, useEffect, useState } from "react";
import useSWR from "swr";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { useAuth } from "@/hooks/useAuth";
import words from "../../words.json";

const VALID_FIVE_LETTER_WORDS = (words as string[]).filter((w) =>
  /^[a-zA-Z]{5}$/.test(w)
);

export function formatLocalDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function getTodayString(): string {
  return formatLocalDate(new Date());
}

export function getPreviousDateString(dateString: string): string {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 1);
  return formatLocalDate(date);
}

/** Reactive local date string that rolls over at local midnight or tab wake */
export function useTodayString(): string {
  const [today, setToday] = useState(getTodayString);

  useEffect(() => {
    const syncDate = () => {
      const next = getTodayString();
      setToday((prev) => (prev === next ? prev : next));
    };

    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 250);
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());

    const timer = window.setTimeout(syncDate, msUntilMidnight);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncDate();
      }
    };

    window.addEventListener("focus", syncDate);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", syncDate);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [today]);

  return today;
}

/** Deterministic daily fallback if Firestore lacks today's document */
function getFallbackWord(dateString: string): string {
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash = (hash * 31 + dateString.charCodeAt(i)) >>> 0;
  }
  return VALID_FIVE_LETTER_WORDS[hash % VALID_FIVE_LETTER_WORDS.length];
}

export interface SavedGame {
  guesses: string[];
  won: boolean;
  completed: boolean;
}

export interface PuzzleData {
  word: string | undefined;
  savedGame: SavedGame | null | undefined;
  dateString: string;
  isLoading: boolean;
  error: unknown;
  retry: () => void;
}

const SWR_PUZZLE_OPTIONS = {
  revalidateOnFocus: false,
  dedupingInterval: 30000,
} as const;

export function usePuzzleData({ fetchWord = true }: { fetchWord?: boolean } = {}): PuzzleData {
  const { user } = useAuth();
  const dateString = useTodayString();

  const {
    data: word,
    isLoading: wordLoading,
    error: wordError,
    mutate: mutateWord,
  } = useSWR(
    fetchWord ? `daily_words/${dateString}` : null,
    async (key: string) => {
      const [collection, id] = key.split("/");
      const snap = await getDoc(doc(db, collection, id));
      return snap.exists() ? (snap.data().word as string) : getFallbackWord(dateString);
    },
    SWR_PUZZLE_OPTIONS
  );

  const {
    data: savedGame,
    isLoading: gameLoading,
    error: gameError,
    mutate: mutateGame,
  } = useSWR(
    user ? `users/${user.uid}/games/${dateString}` : null,
    async (key: string) => {
      // key format: users/{uid}/games/{date}
      const parts = key.split("/");
      const snap = await getDoc(doc(db, parts[0], parts[1], parts[2], parts[3]));
      return snap.exists() ? (snap.data() as SavedGame) : null;
    },
    SWR_PUZZLE_OPTIONS
  );

  const retry = useCallback(() => {
    if (fetchWord) {
      void mutateWord();
    }
    if (user) {
      void mutateGame();
    }
  }, [fetchWord, mutateWord, mutateGame, user]);

  return {
    word,
    savedGame,
    dateString,
    isLoading: (fetchWord ? wordLoading : false) || gameLoading,
    error: (fetchWord ? wordError : undefined) ?? gameError,
    retry,
  };
}
