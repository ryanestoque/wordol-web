import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ActionButton } from "@/components/common/ActionButton";
import GameStats from "@/components/common/GameStats";
import { buildShareText, getCountdownToMidnight } from "@/lib/wordle";
import { useWordDefinition } from "@/hooks/useWordDefinition";

interface GameResultDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  won: boolean;
  word: string;
  definition?: string | null;
  guesses: string[];
  guessCount: number;
  dateString: string;
  highContrast?: boolean;
  syncError: boolean;
  onRetrySync: () => void;
}

function MidnightCountdown() {
  const [countdown, setCountdown] = useState(getCountdownToMidnight);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdownToMidnight());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <span className="text-xs font-inter-medium text-muted-foreground tabular-nums">
      Next word in {countdown}
    </span>
  );
}

export default function GameResultDialog({
  open,
  onOpenChange,
  won,
  word,
  definition: providedDefinition,
  guesses,
  guessCount,
  dateString,
  highContrast = false,
  syncError,
  onRetrySync,
}: GameResultDialogProps) {
  const [copied, setCopied] = useState(false);

  const lazyDefinition = useWordDefinition(
    word,
    open && providedDefinition === undefined
  );
  const definition = providedDefinition ?? lazyDefinition;

  async function handleShare() {
    const text = buildShareText(
      guesses,
      guessCount,
      word,
      won,
      dateString,
      highContrast
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Result copied to clipboard!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't access clipboard. Try copying manually.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black uppercase tracking-wide text-left pr-8">
            {won ? "DAOG KA!" : "SUNOD NA PUD!"}
          </DialogTitle>
          <DialogDescription className="text-base font-inter-regular text-foreground text-left">
            {won
              ? `Solved today's Bisaya word in ${guessCount}/6 ${guessCount === 1 ? "try" : "tries"}.`
              : "You used all 6 tries. Better luck tomorrow, dol."}
          </DialogDescription>
        </DialogHeader>

        {/* Broadsheet Word of the Day & Definition Card */}
        <div className="border border-border rounded-xl p-4 flex flex-col gap-3 bg-muted/40">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-inter-semibold uppercase tracking-wider text-muted-foreground">
              Today&apos;s Word
            </span>
            <MidnightCountdown />
          </div>

          <p className="text-3xl font-martires-black uppercase tracking-wider text-foreground leading-none">
            {word}
          </p>

          <Separator />

          <p className="text-sm font-inter-regular text-foreground leading-relaxed">
            {definition ?? "Definition coming soon in Diksyonaryo."}
          </p>
        </div>

        {syncError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 border border-destructive/40 bg-destructive/10 rounded-xl px-3 py-2.5"
          >
            <p className="text-xs font-inter-medium text-foreground">
              Progress hasn&apos;t synced to your account yet.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={onRetrySync}
              className="min-h-11 px-3 cursor-pointer shrink-0"
            >
              <RefreshCw className="size-3.5" data-icon="inline-start" aria-hidden="true" />
              Retry
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <ActionButton onClick={() => void handleShare()}>
            {copied ? (
              <>
                <Check data-icon="inline-start" aria-hidden="true" />
                Copied Result!
              </>
            ) : (
              <>
                <Copy data-icon="inline-start" aria-hidden="true" />
                Share Result
              </>
            )}
          </ActionButton>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
            <GameStats className="px-3" />
            <ActionButton asChild variant="outline" className="px-3">
              <Link to="/dictionary">Dictionary</Link>
            </ActionButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
