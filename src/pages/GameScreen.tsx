import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { motion } from "framer-motion";
import { RotateCw } from "lucide-react";
import GameHeader from "@/components/common/GameHeader";
import GameResultDialog from "@/components/common/GameResultDialog";
import Grid from "@/components/common/Grid";
import Keyboard from "@/components/common/Keyboard";
import { ActionButton } from "@/components/common/ActionButton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePuzzleData } from "@/hooks/usePuzzleData";
import useWindowDimensions from "@/hooks/useWindowDimensions";
import { getWordDefinition } from "@/lib/wordle";
import puzzleStore from "@/stores/PuzzleStore";

const GameScreen = observer(function GameScreen() {
  const { word, savedGame, dateString, isLoading, error, retry } = usePuzzleData();
  const { width, height } = useWindowDimensions();
  const [resultOpen, setResultOpen] = useState(false);

  const isStoreLoading = puzzleStore.loading;
  const isCompleted = puzzleStore.isCompleted;

  // Hydrate the store once SWR has fetched both the word and saved game without error
  useEffect(() => {
    if (!isLoading && !error && word) {
      puzzleStore.init(word, savedGame ?? null, dateString);
    }
  }, [isLoading, error, word, savedGame, dateString]);

  useEffect(() => {
    window.addEventListener("keyup", puzzleStore.handleKeyup);
    return () => {
      window.removeEventListener("keyup", puzzleStore.handleKeyup);
    };
  }, []);

  // Automatically present the post-game reveal card on win/loss or when reopening a finished puzzle
  useEffect(() => {
    if (isStoreLoading || !isCompleted) return;
    const timer = window.setTimeout(() => setResultOpen(true), 220);
    return () => window.clearTimeout(timer);
  }, [isStoreLoading, isCompleted]);

  const isCompactHeight = height <= 680;
  const baseReservedHeight =
    width >= 640 ? 310 : isCompactHeight ? 256 : 274;
  const reservedHeight =
    baseReservedHeight + (puzzleStore.isCompleted ? 52 : 0);

  const availGridHeight = Math.max(210, height - reservedHeight);
  const maxByHeight = Math.floor((availGridHeight - 20) / 6);
  const maxByWidth = Math.floor((Math.min(width, 440) - 24 - 16) / 5);
  const cellSize = Math.max(36, Math.min(maxByWidth, maxByHeight, 68));

  const showError = Boolean(error);
  const showLoading = !showError && (isLoading || puzzleStore.loading);
  const wordDefinition = puzzleStore.word ? getWordDefinition(puzzleStore.word) : null;

  return (
    <motion.div
      className="flex flex-col h-dvh overflow-hidden px-2 py-2.5 sm:p-4 gap-2 sm:gap-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.16, ease: "easeOut" } }}
      exit={{ opacity: 0, transition: { duration: 0.14 } }}
    >
      <GameHeader />

      <div role="status" aria-live="polite" className="sr-only">
        {showLoading ? "Loading today's Wordol puzzle..." : puzzleStore.lastAnnouncement}
      </div>

      <main className="flex-1 min-h-0 flex flex-col justify-between items-center py-1 sm:py-2 gap-2">
        {showError ? (
          <div
            role="alert"
            className="flex-1 flex flex-col items-center justify-center text-center gap-4 max-w-xs px-4"
          >
            <div className="flex flex-col gap-1.5">
              <h2 className="text-2xl font-martires-black uppercase tracking-wide text-foreground">
                Couldn&apos;t Load Puzzle
              </h2>
              <p className="text-sm font-inter-regular text-muted-foreground">
                Check your internet connection and try again to load today&apos;s Bisaya word.
              </p>
            </div>
            <ActionButton onClick={retry}>
              <RotateCw data-icon="inline-start" aria-hidden="true" />
              Try Again
            </ActionButton>
          </div>
        ) : showLoading ? (
          <>
            <div
              aria-busy="true"
              aria-label="Loading puzzle board"
              className="flex-1 min-h-0 flex flex-col gap-1 justify-center items-center"
            >
              {Array.from({ length: 6 }).map((_, rowIdx) => (
                <div key={rowIdx} className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, colIdx) => (
                    <Skeleton
                      key={colIdx}
                      aria-hidden="true"
                      style={{ width: cellSize, height: cellSize }}
                      className="rounded-none"
                    />
                  ))}
                </div>
              ))}
            </div>
            <Keyboard store={puzzleStore} disabled />
          </>
        ) : (
          <>
            <div className="flex-1 min-h-0 flex flex-col justify-center items-center gap-2">
              <div
                role="grid"
                aria-label="Wordol puzzle board"
                aria-rowcount={6}
                aria-colcount={5}
                className="flex flex-col gap-1 justify-center items-center"
              >
                {puzzleStore.guesses.map((guess, i) => (
                  <Grid
                    key={i}
                    rowIndex={i}
                    isCurrentRow={i === puzzleStore.currentGuess}
                    isGuessed={i < puzzleStore.currentGuess}
                    guess={guess}
                    word={puzzleStore.word}
                    cellSize={cellSize}
                    invalidShakeNonce={puzzleStore.invalidShakeNonce}
                  />
                ))}
              </div>

              {puzzleStore.isCompleted && (
                <div className="flex items-center justify-between gap-3 w-full max-w-[420px] border border-border rounded-xl px-3 py-1.5 bg-muted/40">
                  <div className="min-w-0 flex items-baseline gap-2">
                    <span className="font-martires-black text-base uppercase tracking-wider shrink-0">
                      {puzzleStore.word}
                    </span>
                    {wordDefinition && (
                      <span className="text-xs font-inter-regular text-muted-foreground truncate">
                        {wordDefinition}
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setResultOpen(true)}
                    className="cursor-pointer shrink-0 font-inter-medium"
                  >
                    View Result
                  </Button>
                </div>
              )}
            </div>

            <Keyboard
              store={puzzleStore}
              disabled={puzzleStore.isCompleted || puzzleStore.loading}
            />
          </>
        )}
      </main>

      {puzzleStore.isCompleted && puzzleStore.word && (
        <GameResultDialog
          open={resultOpen}
          onOpenChange={setResultOpen}
          won={puzzleStore.won}
          word={puzzleStore.word}
          guesses={puzzleStore.guesses}
          guessCount={puzzleStore.currentGuess}
          dateString={puzzleStore.dateString}
          syncError={puzzleStore.syncError}
          onRetrySync={() => void puzzleStore.syncProgress()}
        />
      )}
    </motion.div>
  );
});

export default GameScreen;
