import words from "../../words.json";
import { toast } from "sonner";
import { mutate } from "swr";
import { auth } from "@/lib/firebase";
import { db } from "@/lib/firestore";
import { doc, setDoc, updateDoc, getDoc } from "firebase/firestore";
import { makeAutoObservable, runInAction } from "mobx";
import type { LetterStatus } from "@/lib/letterStatus";
import {
  describeLetterStatus,
  evaluateGuess,
  getKeyboardStatuses,
} from "@/lib/wordle";
import { getTodayString, type SavedGame } from "@/hooks/usePuzzleData";

const LOWERCASED_WORDS = new Set((words as string[]).map((w) => w.toLowerCase()));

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
  highContrast = readHighContrastPreference();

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
    return getKeyboardStatuses(this.guesses, this.currentGuess, this.word);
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

  init(word: string, savedGame: SavedGame | null, dateString = getTodayString()) {
    const uid = auth.currentUser?.uid;
    const backup = uid ? readLocalBackup(uid, dateString) : null;
    const remoteGuesses = savedGame?.guesses ?? [];
    const shouldRecoverBackup =
      Boolean(backup?.pendingSync) &&
      (backup?.guesses.length ?? 0) > remoteGuesses.length;

    const effectiveGuesses = shouldRecoverBackup
      ? backup!.guesses.slice(0, 6)
      : remoteGuesses.slice(0, 6);

    runInAction(() => {
      this.loading = true;
      this.guesses = new Array(6).fill("");
      this.currentGuess = 0;
      this.word = word.toLowerCase();
      this.dateString = dateString;
      this.syncError = Boolean(shouldRecoverBackup);
      this.lastAnnouncement = "";
      this.lastSubmittedRow = null;
      this.justCompletedSession = false;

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
    const user = auth.currentUser;
    if (!user) return;

    const dateString = this.dateString || getTodayString();
    const gameDocRef = doc(db, `users/${user.uid}/games`, dateString);
    const currentGuesses = this.guesses.slice(0, this.currentGuess);
    const won = this.won;
    const completed = this.isCompleted;

    writeLocalBackup(user.uid, dateString, {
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
        `users/${user.uid}/games/${dateString}`,
        { guesses: currentGuesses, won, completed },
        { revalidate: false }
      );

      if (completed) {
        await this.updateUserStats(user.uid, won);
      }

      writeLocalBackup(user.uid, dateString, {
        guesses: currentGuesses,
        won,
        completed,
        pendingSync: false,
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

  async updateUserStats(uid: string, won: boolean) {
    const userDocRef = doc(db, "users", uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      const data = userDoc.data();
      const stats = data.stats
        ? { ...data.stats }
        : { gamesPlayed: 0, wins: 0, currentStreak: 0, maxStreak: 0 };

      stats.gamesPlayed += 1;
      if (won) {
        stats.wins += 1;
        stats.currentStreak += 1;
        if (stats.currentStreak > stats.maxStreak) {
          stats.maxStreak = stats.currentStreak;
        }
      } else {
        stats.currentStreak = 0;
      }

      await updateDoc(userDocRef, { stats });
      void mutate(`users/${uid}`, stats, { revalidate: false });
    }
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

    if (!LOWERCASED_WORDS.has(currentAttempt.toLowerCase())) {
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

    runInAction(() => {
      this.lastSubmittedRow = this.currentGuess;
      this.currentGuess += 1;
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
