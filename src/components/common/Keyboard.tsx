import useWindowDimensions from "@/hooks/useWindowDimensions";
import { observer } from "mobx-react-lite";
import { Button } from "@/components/ui/button";
import { KEY_STATUS_CLASSES, type LetterStatus } from "@/lib/letterStatus";
import { describeLetterStatus } from "@/lib/wordle";
import { cn } from "@/lib/utils";
import { Delete } from "lucide-react";

interface KeyboardStore {
  keyboardStatuses: Record<string, LetterStatus>;
  handleKeyPress: (char: string) => void;
}

const QWERTY_ROWS: (string | string[])[] = [
  "qwertyuiop",
  "asdfghjkl",
  ["enter", ..."zxcvbnm", "backspace"],
];

function getKeyAriaLabel(char: string, status: LetterStatus): string {
  if (char === "enter") return "Submit guess";
  if (char === "backspace") return "Backspace";
  if (status === "idle" || status === "filled") return char.toUpperCase();
  return `${char.toUpperCase()}, ${describeLetterStatus(status)}`;
}

const Keyboard = observer(function Keyboard({
  store,
  disabled = false,
}: {
  store: KeyboardStore;
  disabled?: boolean;
}) {
  const { height } = useWindowDimensions();
  const keyHeightClass = height <= 680 ? "h-11" : "h-12 sm:h-14";

  return (
    <div
      role="group"
      aria-label="On-screen keyboard"
      className="w-full max-w-[500px] flex flex-col items-center gap-1 sm:gap-1.5 select-none"
    >
      {QWERTY_ROWS.map((row, rowIndex) => {
        const keys = typeof row === "string" ? row.split("") : row;

        return (
          <div
            key={rowIndex}
            className={cn(
              "flex justify-center items-center gap-1 sm:gap-1.5",
              rowIndex === 1 ? "w-[90%]" : "w-full"
            )}
          >
            {keys.map((char) => {
              const isAction = char === "enter" || char === "backspace";
              const status: LetterStatus = isAction
                ? "idle"
                : (store.keyboardStatuses[char] ?? "idle");

              return (
                <Button
                  key={char}
                  type="button"
                  disabled={disabled}
                  aria-label={getKeyAriaLabel(char, status)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => store.handleKeyPress(char)}
                  className={cn(
                    "min-w-0 border-2 font-martires-bold rounded-xs flex items-center justify-center uppercase cursor-pointer",
                    keyHeightClass,
                    isAction
                      ? "flex-[1.5] px-0.5 text-xs tracking-wide"
                      : "flex-1 px-0 text-base sm:text-xl",
                    KEY_STATUS_CLASSES[status]
                  )}
                >
                  {char === "backspace" ? (
                    <Delete className="size-4 sm:size-5" aria-hidden="true" />
                  ) : (
                    char
                  )}
                </Button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
});

export default Keyboard;
