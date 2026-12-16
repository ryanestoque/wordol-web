import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { HelpCircle } from "lucide-react";

export default function HowToPlay({ context }: { context?: "header" | "secondary" | string }) {
  return (
    <Dialog>
      {context === "header" ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="How to play"
            className="cursor-pointer min-h-11 min-w-11"
          >
            <HelpCircle className="size-5 md:size-6" aria-hidden="true" />
          </Button>
        </DialogTrigger>
      ) : context === "secondary" ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer h-12 px-6 rounded-2xl text-base font-inter-medium w-full"
          >
            How to Play
          </Button>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="cursor-pointer w-full py-6 text-base rounded-2xl"
          >
            How to Play?
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-4xl font-martires-black uppercase tracking-wider text-left">
            HOW TO PLAY?
          </DialogTitle>
          <DialogDescription className="text-2xl font-martires-regular uppercase text-left text-foreground">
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
            <div className="flex gap-1.5">
              <Cell letter="b" />
              <Cell letter="u" status="correct" />
              <Cell letter="k" />
              <Cell letter="o" />
              <Cell letter="g" />
            </div>
            <p>
              <strong>U</strong> is in the word and in the correct spot.
            </p>
          </div>

          {/* Example 2 */}
          <div className="flex flex-col gap-2">
            <div className="flex gap-1.5">
              <Cell letter="k" />
              <Cell letter="a" />
              <Cell letter="l" status="present" />
              <Cell letter="a" />
              <Cell letter="g" />
            </div>
            <p>
              <strong>L</strong> is in the word but in the wrong spot.
            </p>
          </div>

          {/* Example 3 */}
          <div className="flex flex-col gap-2">
            <div className="flex gap-1.5">
              <Cell letter="a" />
              <Cell letter="d" />
              <Cell letter="u" />
              <Cell letter="n" status="absent" />
              <Cell letter="a" />
            </div>
            <p>
              <strong>N</strong> is not in the word in any spot.
            </p>
          </div>

          <Separator />

          <p>
            A new Bisaya word is released daily at midnight. You can only play the game once a day. Kayahon ba nimo, dol?
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Cell({
  letter,
  status,
}: {
  letter: string;
  status?: "correct" | "present" | "absent";
}) {
  return (
    <div
      className={cn(
        "size-12 border border-border font-martires-black uppercase flex items-center justify-center text-3xl",
        status === "correct"
          ? "bg-blue-600 text-white"
          : status === "present"
            ? "bg-yellow-500 text-white"
            : status === "absent"
              ? "bg-red-600 text-white"
              : "bg-background text-foreground"
      )}
    >
      {letter}
    </div>
  );
}
