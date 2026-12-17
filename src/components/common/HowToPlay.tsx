import { observer } from "mobx-react-lite";
import {
  Dialog,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ActionButton } from "@/components/common/ActionButton";
import { IconButton } from "@/components/common/IconButton";
import { LetterTile } from "@/components/common/LetterTile";
import { Separator } from "@/components/ui/separator";
import { HelpCircle } from "lucide-react";
import puzzleStore from "@/stores/PuzzleStore";

interface HowToPlayProps {
  context?: "header" | "secondary";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const HowToPlay = observer(function HowToPlay({
  context,
  open,
  onOpenChange,
}: HowToPlayProps) {
  const highContrast = puzzleStore.highContrast;
  const correctAriaLabel = highContrast
    ? "Example word B U K O G: U is highlighted blue with a check mark, meaning it is in the word and in the correct spot"
    : "Example word B U K O G: U is highlighted blue, meaning it is in the word and in the correct spot";
  const presentAriaLabel = highContrast
    ? "Example word K A L A G: L is highlighted gold with a dashed border and circle mark, meaning it is in the word but in the wrong spot"
    : "Example word K A L A G: L is highlighted gold, meaning it is in the word but in the wrong spot";
  const absentColorName = highContrast ? "Gray" : "Red";
  const absentAriaLabel = highContrast
    ? "Example word A D U N A: N is highlighted gray with a dotted border and X mark, meaning it is not in the word in any spot"
    : "Example word A D U N A: N is highlighted red, meaning it is not in the word in any spot";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {context === "header" ? (
        <DialogTrigger asChild>
          <IconButton aria-label="How to play">
            <HelpCircle aria-hidden="true" />
          </IconButton>
        </DialogTrigger>
      ) : context === "secondary" ? (
        <DialogTrigger asChild>
          <ActionButton variant="outline" className="font-inter-medium">
            How to Play
          </ActionButton>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <ActionButton variant="outline">
            How to Play
          </ActionButton>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black uppercase tracking-wide text-left pr-8">
            HOW TO PLAY
          </DialogTitle>
          <DialogDescription className="text-2xl font-martires-semibold uppercase text-left text-foreground">
            Guess the Bisaya word in 6 tries.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 text-base font-inter-regular">
          <ul className="list-disc pl-5 flex flex-col gap-3">
            <li>Each guess must be a valid 5-letter Bisaya word.</li>
            <li>The cell colors will change to display how close you are to the secret Bisaya word.</li>
          </ul>

          <h3 className="font-inter-bold text-lg">Examples</h3>

          {/* Example 1 */}
          <div className="flex flex-col gap-2">
            <div
              role="img"
              aria-label={correctAriaLabel}
              className="flex gap-1.5"
            >
              <div className="contents" aria-hidden="true">
                <LetterTile size="sm" letter="b" highContrast={highContrast} />
                <LetterTile size="sm" letter="u" status="correct" highContrast={highContrast} />
                <LetterTile size="sm" letter="k" highContrast={highContrast} />
                <LetterTile size="sm" letter="o" highContrast={highContrast} />
                <LetterTile size="sm" letter="g" highContrast={highContrast} />
              </div>
            </div>
            <p>
              <strong>U</strong> (Blue) is in the word and in the correct spot.
            </p>
          </div>

          {/* Example 2 */}
          <div className="flex flex-col gap-2">
            <div
              role="img"
              aria-label={presentAriaLabel}
              className="flex gap-1.5"
            >
              <div className="contents" aria-hidden="true">
                <LetterTile size="sm" letter="k" highContrast={highContrast} />
                <LetterTile size="sm" letter="a" highContrast={highContrast} />
                <LetterTile size="sm" letter="l" status="present" highContrast={highContrast} />
                <LetterTile size="sm" letter="a" highContrast={highContrast} />
                <LetterTile size="sm" letter="g" highContrast={highContrast} />
              </div>
            </div>
            <p>
              <strong>L</strong> (Gold) is in the word, but in the wrong spot.
            </p>
          </div>

          {/* Example 3 */}
          <div className="flex flex-col gap-2">
            <div
              role="img"
              aria-label={absentAriaLabel}
              className="flex gap-1.5"
            >
              <div className="contents" aria-hidden="true">
                <LetterTile size="sm" letter="a" highContrast={highContrast} />
                <LetterTile size="sm" letter="d" highContrast={highContrast} />
                <LetterTile size="sm" letter="u" highContrast={highContrast} />
                <LetterTile size="sm" letter="n" status="absent" highContrast={highContrast} />
                <LetterTile size="sm" letter="a" highContrast={highContrast} />
              </div>
            </div>
            <p>
              <strong>N</strong> ({absentColorName}) is not in the word in any spot.
            </p>
          </div>

          <Separator />

          <p>
            A new Bisaya word is released daily at midnight (local time). You can only play the game once a day. Kayahon ba nimo, dol?
          </p>

          <DialogClose asChild>
            <ActionButton className="w-full font-inter-medium">
              Got It — Start Playing
            </ActionButton>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
});

export default HowToPlay;
