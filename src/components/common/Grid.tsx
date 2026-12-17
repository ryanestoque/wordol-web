import { memo, useEffect, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { LetterTile } from "@/components/common/LetterTile";
import type { LetterStatus } from "@/lib/letterStatus";
import { describeLetterStatus, evaluateGuess } from "@/lib/wordle";

interface GridProps {
  rowIndex: number;
  isCurrentRow: boolean;
  isGuessed: boolean;
  guess: string;
  word: string;
  cellSize: number;
  invalidShakeNonce?: number;
  animateReveal?: boolean;
  isWinningRow?: boolean;
  highContrast?: boolean;
  prefersReducedMotion?: boolean;
}

const Grid = memo(function Grid({
  rowIndex,
  isCurrentRow,
  isGuessed,
  guess,
  word,
  cellSize,
  invalidShakeNonce = 0,
  animateReveal = false,
  isWinningRow = false,
  highContrast = false,
  prefersReducedMotion = false,
}: GridProps) {
  const controls = useAnimationControls();
  const [clearedNonce, setClearedNonce] = useState(0);

  const invalidFlash =
    prefersReducedMotion &&
    isCurrentRow &&
    invalidShakeNonce > 0 &&
    clearedNonce !== invalidShakeNonce;

  useEffect(() => {
    if (!isCurrentRow || invalidShakeNonce === 0) return;

    if (prefersReducedMotion) {
      const timer = window.setTimeout(() => setClearedNonce(invalidShakeNonce), 450);
      return () => window.clearTimeout(timer);
    }

    void controls.start({
      x: [0, -6, 6, -4, 4, 0],
      transition: { duration: 0.28, ease: "easeOut" },
    });
  }, [isCurrentRow, invalidShakeNonce, prefersReducedMotion, controls]);

  const rowStatuses: LetterStatus[] = isGuessed
    ? evaluateGuess(guess, word)
    : Array.from({ length: 5 }, (_, i) => (guess[i] ? "filled" : "idle"));

  return (
    <motion.div
      role="group"
      aria-label={`Row ${rowIndex + 1}`}
      animate={controls}
      style={{ perspective: 800 }}
      className="flex gap-1"
    >
      {rowStatuses.map((status, colIndex) => {
        const letter = guess[colIndex] ?? "";
        const isActiveCell = isCurrentRow && !isGuessed && colIndex === guess.length;
        const label = letter
          ? `Row ${rowIndex + 1}, Column ${colIndex + 1}: ${letter.toUpperCase()}, ${describeLetterStatus(status)}`
          : isActiveCell
            ? `Row ${rowIndex + 1}, Column ${colIndex + 1}: empty, current`
            : `Row ${rowIndex + 1}, Column ${colIndex + 1}: empty`;

        return (
          <LetterTile
            key={colIndex}
            aria-label={label}
            letter={letter}
            status={status}
            isActiveCell={isActiveCell}
            isInvalid={invalidFlash}
            cellSize={cellSize}
            animateReveal={animateReveal}
            isWinningRow={isWinningRow}
            revealDelayIndex={colIndex}
            highContrast={highContrast}
            prefersReducedMotion={prefersReducedMotion}
            style={{ width: cellSize, height: cellSize }}
          />
        );
      })}
    </motion.div>
  );
});

export default Grid;
