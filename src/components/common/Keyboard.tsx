import { observer } from "mobx-react-lite";
import { Button } from "@/components/ui/button";
import {
  HIGH_CONTRAST_BORDER_CLASSES,
  KEY_STATUS_CLASSES,
  type LetterStatus,
} from "@/lib/letterStatus";
import { describeLetterStatus } from "@/lib/wordle";
import { cn } from "@/lib/utils";
import { Check, CornerDownLeft, Delete, X } from "lucide-react";

interface KeyboardStore {
  keyboardStatuses: Record<string, LetterStatus>;
  highContrast: boolean;
  canSubmit: boolean;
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
              "flex justify-center items-center gap-[2px] min-[360px]:gap-[3px] sm:gap-1.5",
              rowIndex === 1 ? "w-[92%] min-[360px]:w-[90%]" : "w-full"
            )}
          >
            {keys.map((char) => {
              const isAction = char === "enter" || char === "backspace";
              const isReadyEnter = char === "enter" && store.canSubmit;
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
                    "relative min-w-0 h-11 tall:h-12 sm:tall:h-14 border-2 font-martires-bold rounded-xs flex items-center justify-center uppercase cursor-pointer touch-manipulation",
                    isAction
                      ? "flex-[1.6] px-0.5 text-xs tracking-normal sm:tracking-wide"
                      : "flex-1 px-0 text-base sm:text-xl",
                    isReadyEnter
                      ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                      : KEY_STATUS_CLASSES[status],
                    !isAction && store.highContrast && HIGH_CONTRAST_BORDER_CLASSES[status]
                  )}
                >
                  {!isAction && status === "correct" && (
                    <Check
                      aria-hidden="true"
                      strokeWidth={3}
                      className="absolute top-0.5 right-0.5 size-2 sm:size-2.5 opacity-85 pointer-events-none"
                    />
                  )}
                  {!isAction && status === "present" && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0.5 right-0.5 size-1.5 sm:size-2 rounded-full border-[1.5px] border-current opacity-85 pointer-events-none"
                    />
                  )}
                  {!isAction && status === "absent" && (
                    <X
                      aria-hidden="true"
                      strokeWidth={3}
                      className="absolute top-0.5 right-0.5 size-2 sm:size-2.5 opacity-85 pointer-events-none"
                    />
                  )}
                  {char === "backspace" ? (
                    <Delete className="size-4 sm:size-5" aria-hidden="true" />
                  ) : char === "enter" ? (
                    <>
                      <CornerDownLeft className="size-4 min-[360px]:hidden" aria-hidden="true" />
                      <span className="hidden min-[360px]:inline">enter</span>
                    </>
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
