import useWindowDimensions from "@/hooks/useWindowDimensions";
import { observer } from "mobx-react-lite";
import { Button } from "@/components/ui/button";
import { KEY_STATUS_CLASSES, type LetterStatus } from "@/lib/letterStatus";
import { cn } from "@/lib/utils";
import { Delete } from "lucide-react";

interface KeyboardStore {
  exactGuesses: string[];
  inexactGuesses: string[];
  allGuesses: string[];
  handleKeyPress: (char: string) => void;
}

export default observer(function Keyboard({ store }: { store: KeyboardStore }) {
  const { width } = useWindowDimensions();
  const keySize1 = Math.min(width / 11.2, 44);
  const keySize2 = Math.min(width / 7.5, 65);

  const qwerty = [
    "qwertyuiop",
    "asdfghjkl",
    ["enter", ..."zxcvbnm", "backspace"],
  ];

  return (
    <div className="flex flex-col justify-center items-center gap-0.5">
      {qwerty.map((row, rowIndex) => (
        <div key={rowIndex} className="flex justify-center items-center gap-0.5">
          {(typeof row === "string" ? row.split("") : row).map((char) => {
            const status: LetterStatus = store.exactGuesses.includes(char)
              ? "correct"
              : store.inexactGuesses.includes(char)
                ? "present"
                : store.allGuesses.includes(char)
                  ? "absent"
                  : "idle";

            return (
              <Button
                key={char}
                type="button"
                aria-label={char === "backspace" ? "Backspace" : undefined}
                onClick={() => store.handleKeyPress(char)}
                style={{
                  width: char === "enter" || char === "backspace" ? keySize2 : keySize1,
                  fontSize: char === "enter" || char === "backspace" ? 16 : 24,
                  height: 56,
                  maxWidth: char === "enter" || char === "backspace" ? 75 : 50,
                }}
                className={cn(
                  "cursor-pointer border-2 font-martires-bold rounded-xs m-px flex items-center justify-center uppercase",
                  KEY_STATUS_CLASSES[status]
                )}
              >
                {char === "backspace" ? <Delete className="scale-135" aria-hidden="true" /> : char}
              </Button>
            );
          })}
        </div>
      ))}
    </div>
  );
});