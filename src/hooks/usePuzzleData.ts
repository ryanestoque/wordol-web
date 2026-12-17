import { useCallback } from "react";
import useSWR from "swr";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { useAuth } from "@/hooks/useAuth";
import words from "../../words.json";

export function getTodayString(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/** Deterministic daily fallback if Firestore lacks today's document */
function getFallbackWord(dateString: string): string {
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash = (hash * 31 + dateString.charCodeAt(i)) >>> 0;
  }
  return words[hash % words.length];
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
  const dateString = getTodayString();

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
