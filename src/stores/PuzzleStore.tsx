import words from "../../words.json";
import { toast } from "sonner";
import { mutate } from "swr";
import { auth } from "@/lib/firebase";
import { db } from "@/lib/firestore";
import { doc, runTransaction, setDoc } from "firebase/firestore";
import { makeAutoObservable, runInAction } from "mobx";
import type { LetterStatus } from "@/lib/letterStatus";
import {
  createEmptyGuessDistribution,
  describeLetterStatus,
  evaluateGuess,
  getKeyboardStatuses,
  type UserStats,
} from "@/lib/wordle";
import {
  getPreviousDateString,
  getTodayString,
  type SavedGame,
} from "@/hooks/usePuzzleData";

const LOWERCASED_WORDS = new Set((words as string[]).map((w) => w.toLowerCase()));
const REVEAL_DURATION_MS = 620;

interface LocalBackup extends SavedGame {
  pendingSync: boolean;
}

function getBackupKey(uid: string, dateString: string): string {
  return `wordol_backup_${uid}_${dateString}`;
}

function readLocalBackup(uid: string, dateString: string): LocalBackup | null {
  try {
    const raw = localStorage.getItem(getBackupKey(uid, dateString));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalBackup>;
    if (!Array.isArray(parsed.guesses)) return null;
    return {
      guesses: parsed.guesses,
      won: Boolean(parsed.won),
      completed: Boolean(parsed.completed),
      pendingSync: Boolean(parsed.pendingSync),
    };
  } catch {
    return null;
  }
}

function writeLocalBackup(uid: string, dateString: string, backup: LocalBackup): void {
  try {
    localStorage.setItem(getBackupKey(uid, dateString), JSON.stringify(backup));
  } catch {
    // Ignore storage quota or private-browsing failures
  }
}

function isEditableOrModalTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (
    target.isContentEditable ||
    Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
  ) {
    return true;
  }
  return Boolean(target.closest("[role='dialog'], [role='alertdialog']"));
}

const HIGH_CONTRAST_STORAGE_KEY = "wordol_high_contrast";

function readHighContrastPreference(): boolean {
  try {
    const enabled = localStorage.getItem(HIGH_CONTRAST_STORAGE_KEY) === "true";
    if (typeof document !== "undefined") {
      document.documentElement.dataset.highContrast = enabled ? "true" : "false";
    }
    return enabled;
  } catch {
    return false;
  }
}

function writeHighContrastPreference(enabled: boolean): void {
  try {
    localStorage.setItem(HIGH_CONTRAST_STORAGE_KEY, String(enabled));
    if (typeof document !== "undefined") {
      document.documentElement.dataset.highContrast = enabled ? "true" : "false";
    }
  } catch {
    // Ignore storage quota or private-browsing failures
  }
}

class PuzzleStore {
  word = "";
  dateString = getTodayString();
  guesses: string[] = new Array(6).fill("");
  currentGuess = 0;
  loading = true;
  syncError = false;
  lastAnnouncement = "";
  invalidShakeNonce = 0;
  lastSubmittedRow: number | null = null;
  justCompletedSession = false;
  isRevealing = false;
  highContrast = readHighContrastPreference();

  private initializedSessionKey: string | null = null;
  private revealTimer: number | null = null;
  private activeSyncPromise: Promise<void> | null = null;
  private pendingSyncRequested = false;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  get canSubmit(): boolean {
    return (
      !this.loading &&
      !this.isCompleted &&
      (this.guesses[this.currentGuess]?.length ?? 0) === 5
    );
  }

  setHighContrast(enabled: boolean) {
    this.highContrast = enabled;
    writeHighContrastPreference(enabled);
  }

  get won(): boolean {
    return (
      this.currentGuess > 0 &&
      this.guesses[this.currentGuess - 1]?.toLowerCase() === this.word.toLowerCase()
    );
  }

  get lost(): boolean {
    return this.currentGuess === 6 && !this.won;
  }

  get isCompleted(): boolean {
    return this.won || this.lost;
  }

  get keyboardStatuses(): Record<string, LetterStatus> {
    const visibleSubmittedCount = this.isRevealing
      ? Math.max(0, this.currentGuess - 1)
      : this.currentGuess;
    return getKeyboardStatuses(this.guesses, visibleSubmittedCount, this.word);
  }

  get exactGuesses(): string[] {
    return Object.entries(this.keyboardStatuses)
      .filter(([, status]) => status === "correct")
      .map(([char]) => char);
  }

  get inexactGuesses(): string[] {
    return Object.entries(this.keyboardStatuses)
      .filter(([, status]) => status === "present")
      .map(([char]) => char);
  }

  get allGuesses(): string[] {
    return Object.keys(this.keyboardStatuses);
  }

  private clearRevealTimer() {
    if (this.revealTimer !== null) {
      window.clearTimeout(this.revealTimer);
      this.revealTimer = null;
    }
  }

  clearSessionAnimationFlags() {
    this.clearRevealTimer();
    runInAction(() => {
      this.lastSubmittedRow = null;
      this.justCompletedSession = false;
      this.isRevealing = false;
    });
  }

  init(word: string, savedGame: SavedGame | null, dateString = getTodayString()) {
    const uid = auth.currentUser?.uid;
    const normalizedWord = word.toLowerCase();
    const sessionKey = `${uid ?? "anon"}:${dateString}:${normalizedWord}`;
    const backup = uid ? readLocalBackup(uid, dateString) : null;
    const remoteGuesses = savedGame?.guesses ?? [];
    const shouldRecoverBackup =
      Boolean(backup?.pendingSync) &&
      (backup?.guesses.length ?? 0) > remoteGuesses.length;

    const effectiveGuesses = shouldRecoverBackup
      ? backup!.guesses.slice(0, 6)
      : remoteGuesses.slice(0, 6);

    // Keep active local typing and reveal animations intact when SWR re-emits
    // the same session (such as immediately after our own mutate() call).
    if (this.initializedSessionKey === sessionKey && !this.loading) {
      if (effectiveGuesses.length > this.currentGuess) {
        this.clearRevealTimer();
        runInAction(() => {
          for (let i = 0; i < effectiveGuesses.length; i++) {
            this.guesses[i] = effectiveGuesses[i].toLowerCase();
          }
          this.currentGuess = effectiveGuesses.length;
          this.isRevealing = false;
        });
      }
      return;
    }

    this.clearRevealTimer();
    this.initializedSessionKey = sessionKey;

    runInAction(() => {
      this.loading = true;
      this.guesses = new Array(6).fill("");
      this.currentGuess = 0;
      this.word = normalizedWord;
      this.dateString = dateString;
      this.syncError = Boolean(shouldRecoverBackup);
      this.lastAnnouncement = "";
      this.lastSubmittedRow = null;
      this.justCompletedSession = false;
      this.isRevealing = false;

      for (let i = 0; i < effectiveGuesses.length; i++) {
        this.guesses[i] = effectiveGuesses[i].toLowerCase();
      }
      this.currentGuess = effectiveGuesses.length;
      this.loading = false;
    });

    if (shouldRecoverBackup) {
      void this.syncProgress();
    }
  }

  async syncProgress() {
    if (this.activeSyncPromise) {
      this.pendingSyncRequested = true;
      await this.activeSyncPromise;
      return;
    }

    this.activeSyncPromise = (async () => {
      do {
        this.pendingSyncRequested = false;
        await this.performSync();
      } while (this.pendingSyncRequested);
    })();

    try {
      await this.activeSyncPromise;
    } finally {
      this.activeSyncPromise = null;
    }
  }

  private async performSync() {
    const user = auth.currentUser;
    if (!user) return;

    const uid = user.uid;
    const dateString = this.dateString || getTodayString();
    const gameDocRef = doc(db, `users/${uid}/games`, dateString);
    const currentGuesses = this.guesses.slice(0, this.currentGuess);
    const won = this.won;
    const completed = this.isCompleted;

    writeLocalBackup(uid, dateString, {
      guesses: currentGuesses,
      won,
      completed,
      pendingSync: true,
    });

    try {
      await setDoc(
        gameDocRef,
        {
          guesses: currentGuesses,
          won,
          completed,
          lastPlayed: new Date(),
        },
        { merge: true }
      );

      void mutate(
        `users/${uid}/games/${dateString}`,
        { guesses: currentGuesses, won, completed },
        { revalidate: false }
      );

      if (completed) {
        await this.updateUserStats(uid, won, dateString, currentGuesses.length);
      }

      const isLatestLocalSnapshot =
        this.dateString === dateString && this.currentGuess === currentGuesses.length;

      writeLocalBackup(uid, dateString, {
        guesses: currentGuesses,
        won,
        completed,
        pendingSync: !isLatestLocalSnapshot,
      });

      runInAction(() => {
        this.syncError = false;
      });
    } catch {
      runInAction(() => {
        this.syncError = true;
      });
      toast.error("Couldn't save your progress. Check your connection.", {
        action: {
          label: "Retry",
          onClick: () => {
            void this.syncProgress();
          },
        },
      });
    }
  }

  async updateUserStats(
    uid: string,
    won: boolean,
    dateString = this.dateString || getTodayString(),
    guessCount = this.currentGuess
  ) {
    const userDocRef = doc(db, "users", uid);
    const yesterday = getPreviousDateString(dateString);
    const yesterdayGameRef = doc(db, `users/${uid}/games`, yesterday);

    const updatedStats = await runTransaction(db, async (tx) => {
      const userSnap = await tx.get(userDocRef);
      const existingData = userSnap.exists() ? userSnap.data() : undefined;
      const rawStats = (existingData?.stats ?? {}) as Partial<UserStats>;

      // Idempotent guard: never count the same daily puzzle twice
      if (rawStats.lastCompletedDate === dateString) {
        return rawStats as UserStats;
      }

      const shouldCheckLegacyYesterday =
        won && !rawStats.lastWonDate && (rawStats.currentStreak ?? 0) > 0;
      const yesterdaySnap = shouldCheckLegacyYesterday
        ? await tx.get(yesterdayGameRef)
        : null;

      const distribution = {
        ...createEmptyGuessDistribution(),
        ...(rawStats.guessDistribution ?? {}),
      };

      let nextStreak = 0;
      if (won) {
        if (rawStats.lastWonDate) {
          nextStreak =
            rawStats.lastWonDate === yesterday ? (rawStats.currentStreak ?? 0) + 1 : 1;
        } else if (shouldCheckLegacyYesterday) {
          const wonYesterday =
            Boolean(yesterdaySnap?.exists()) && yesterdaySnap?.data()?.won === true;
          nextStreak = wonYesterday ? (rawStats.currentStreak ?? 0) + 1 : 1;
        } else {
          nextStreak = 1;
        }

        if (guessCount >= 1 && guessCount <= 6) {
          const key = String(guessCount);
          distribution[key] = (distribution[key] ?? 0) + 1;
        }
      }

      const nextStats: UserStats = {
        gamesPlayed: (rawStats.gamesPlayed ?? 0) + 1,
        wins: (rawStats.wins ?? 0) + (won ? 1 : 0),
        currentStreak: nextStreak,
        maxStreak: Math.max(rawStats.maxStreak ?? 0, nextStreak),
        lastCompletedDate: dateString,
        lastWonDate: won ? dateString : rawStats.lastWonDate,
        guessDistribution: distribution,
      };

      if (userSnap.exists()) {
        tx.update(userDocRef, { stats: nextStats });
      } else {
        tx.set(userDocRef, { stats: nextStats }, { merge: true });
      }

      return nextStats;
    });

    void mutate(`users/${uid}`, updatedStats, { revalidate: false });
  }

  private triggerInvalidShake(message: string) {
    runInAction(() => {
      this.invalidShakeNonce += 1;
      this.lastAnnouncement = message;
    });
  }

  async submitGuess() {
    if (this.loading || this.isCompleted) return;
    const currentAttempt = this.guesses[this.currentGuess] ?? "";

    if (currentAttempt.length < 5) {
      const msg = "Kulangan pa — 5 letters needed!";
      toast.error(msg);
      this.triggerInvalidShake(msg);
      return;
    }

    const normalizedAttempt = currentAttempt.toLowerCase();
    if (!LOWERCASED_WORDS.has(normalizedAttempt) && normalizedAttempt !== this.word) {
      const msg = "Wala sa listahan — not in the Bisaya word list!";
      toast.error(msg);
      this.triggerInvalidShake(msg);
      return;
    }

    const rowNumber = this.currentGuess + 1;
    const rowEval = evaluateGuess(currentAttempt, this.word);
    const evalSummary = currentAttempt
      .toUpperCase()
      .split("")
      .map((letter, idx) => `${letter} ${describeLetterStatus(rowEval[idx])}`)
      .join(", ");

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    this.clearRevealTimer();

    runInAction(() => {
      this.lastSubmittedRow = this.currentGuess;
      this.currentGuess += 1;
      this.isRevealing = !prefersReducedMotion;
      if (this.isCompleted) {
        this.justCompletedSession = true;
      }
      if (this.won) {
        this.lastAnnouncement = `Row ${rowNumber}: ${evalSummary}. Daog ka! You solved today's word in ${this.currentGuess} of 6 tries.`;
      } else if (this.lost) {
        this.lastAnnouncement = `Row ${rowNumber}: ${evalSummary}. Game over. Today's word was ${this.word.toUpperCase()}.`;
      } else {
        this.lastAnnouncement = `Row ${rowNumber} submitted: ${evalSummary}.`;
      }
    });

    if (!prefersReducedMotion) {
      this.revealTimer = window.setTimeout(() => {
        this.revealTimer = null;
        runInAction(() => {
          this.isRevealing = false;
        });
      }, REVEAL_DURATION_MS);
    }

    if (this.won) {
      toast.success(`Daog ka! Solved in ${this.currentGuess}/6`);
    } else if (this.lost) {
      toast(`Sunod na pud! The word was ${this.word.toUpperCase()}`);
    }

    await this.syncProgress();
  }

  handleKeydown = (e: KeyboardEvent) => {
    if (this.isCompleted || this.loading) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.repeat && e.key !== "Backspace") return;
    if (isEditableOrModalTarget(e.target)) return;
    if (document.querySelector("[role='dialog'], [role='alertdialog']")) return;

    const targetEl = e.target instanceof HTMLElement ? e.target : null;
    if (e.key === "Enter" && targetEl?.closest("button, a, [role='button']")) {
      return;
    }

    if (e.key === "Enter") {
      void this.submitGuess();
      return;
    }

    if (e.key === "Backspace") {
      this.removeLastLetter();
      return;
    }

    if (/^[a-zA-Z]$/.test(e.key)) {
      this.appendLetter(e.key);
    }
  };

  handleKeyPress = (key: string) => {
    if (this.isCompleted || this.loading) return;

    if (key === "enter") {
      void this.submitGuess();
      return;
    }

    if (key === "backspace") {
      this.removeLastLetter();
      return;
    }

    if (/^[a-zA-Z]$/.test(key)) {
      this.appendLetter(key);
    }
  };

  private appendLetter(letter: string) {
    if (this.guesses[this.currentGuess].length >= 5) return;
    runInAction(() => {
      this.guesses[this.currentGuess] += letter.toLowerCase();
    });
  }

  private removeLastLetter() {
    if (this.guesses[this.currentGuess].length === 0) return;
    runInAction(() => {
      this.guesses[this.currentGuess] = this.guesses[this.currentGuess].slice(0, -1);
    });
  }
}

const puzzleStore = new PuzzleStore();
export default puzzleStore;
