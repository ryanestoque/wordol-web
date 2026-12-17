import { useEffect } from "react";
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
}

export default function Grid({
  rowIndex,
  isCurrentRow,
  isGuessed,
  guess,
  word,
  cellSize,
  invalidShakeNonce = 0,
  animateReveal = false,
}: GridProps) {
  const controls = useAnimationControls();

  useEffect(() => {
    if (!isCurrentRow || invalidShakeNonce === 0) return;
    void controls.start({
      x: [0, -6, 6, -4, 4, 0],
      transition: { duration: 0.28, ease: "easeOut" },
    });
  }, [isCurrentRow, invalidShakeNonce, controls]);

  const rowStatuses: LetterStatus[] = isGuessed
    ? evaluateGuess(guess, word)
    : Array.from({ length: 5 }, (_, i) => (guess[i] ? "filled" : "idle"));

  return (
    <motion.div
      role="row"
      aria-rowindex={rowIndex + 1}
      animate={controls}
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
            role="gridcell"
            aria-label={label}
            letter={letter}
            status={status}
            isActiveCell={isActiveCell}
            cellSize={cellSize}
            animateReveal={animateReveal}
            revealDelayIndex={colIndex}
            style={{ width: cellSize, height: cellSize }}
          />
        );
      })}
    </motion.div>
  );
}
