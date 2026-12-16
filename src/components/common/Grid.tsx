import useWindowDimensions from "@/hooks/useWindowDimensions";
import { LetterTile } from "@/components/common/LetterTile";
import type { LetterStatus } from "@/lib/letterStatus";

interface GridProps {
  isGuessed: boolean;
  guess: string;
  word: string;
}

export default function Grid({ isGuessed, guess, word }: GridProps) {
  const { width } = useWindowDimensions();
  const cellSize = Math.min(Math.round(width / 6.8), 72);

  return (
    <div className="flex gap-1">
      {new Array(5).fill(0).map((_, i) => {
        const status: LetterStatus = !isGuessed
          ? "idle"
          : guess[i] === word[i]
            ? "correct"
            : word.includes(guess[i])
              ? "present"
              : "absent";

        return (
          <LetterTile
            key={i}
            letter={guess[i]}
            status={status}
            style={{ width: cellSize, height: cellSize }}
          />
        );
      })}
    </div>
  );
}
