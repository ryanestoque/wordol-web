import { CheckCircle2, Clock, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionButton } from "@/components/common/ActionButton";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect, useCallback } from "react";
import { collection, addDoc, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { auth } from "@/lib/firebase";
import { db } from "@/lib/firestore";
import { toast } from "sonner";
import words from "../../../words.json";

const DAILY_LIMIT = 5;

const lowercasedWords = (words as string[]).map((w) => w.toLowerCase());

const suggestWordSchema = z.object({
  word: z
    .string()
    .transform((val) => val.toLowerCase().trim())
    .pipe(
      z
        .string()
        .min(5, "Must be exactly 5 letters")
        .max(5, "Must be exactly 5 letters")
        .regex(/^[a-z]+$/, "Letters only — no numbers or symbols")
    )
    .refine((val) => !lowercasedWords.includes(val), {
      message: "This word already exists in the word list!",
    }),
});

type SuggestWordFormValues = z.input<typeof suggestWordSchema>;

function getTimeUntilMidnight(): string {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const diffMs = midnight.getTime() - now.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function QuotaDots({ usedToday }: { usedToday: number }) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: DAILY_LIMIT }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-2 flex-1 rounded-full transition-colors duration-300",
            i < usedToday
              ? usedToday >= DAILY_LIMIT
                ? "bg-destructive"
                : "bg-foreground"
              : "bg-muted"
          )}
        />
      ))}
    </div>
  );
}

interface SuggestWordFormProps {
  mode: "inline" | "dialog";
  /** Called when the user finishes in dialog mode */
  onClose?: () => void;
}

export default function SuggestWordForm({ mode, onClose }: SuggestWordFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [usedToday, setUsedToday] = useState(0);
  const [loadingQuota, setLoadingQuota] = useState(true);
  const [quotaError, setQuotaError] = useState(false);
  const [timeUntilReset, setTimeUntilReset] = useState(getTimeUntilMidnight());

  const remaining = DAILY_LIMIT - usedToday;
  const isLimitReached = remaining <= 0;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SuggestWordFormValues>({
    resolver: zodResolver(suggestWordSchema),
    defaultValues: { word: "" },
    mode: "onChange",
  });

  // Tick the time-until-reset every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeUntilReset(getTimeUntilMidnight());
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  const fetchQuota = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) {
      setLoadingQuota(false);
      return;
    }

    setLoadingQuota(true);
    setQuotaError(false);
    try {
      const suggestionsRef = collection(db, "word_suggestions");
      const userQuery = query(suggestionsRef, where("suggestedBy", "==", user.uid));
      const snapshot = await getDocs(userQuery);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let count = 0;
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.suggestedAt && data.suggestedAt.toDate() >= today) {
          count++;
        }
      });
      setUsedToday(count);
    } catch {
      setQuotaError(true);
    } finally {
      setLoadingQuota(false);
    }
  }, []);

  // Fetch today's usage count on mount
  useEffect(() => {
    void fetchQuota();
  }, [fetchQuota]);

  function handleFormReset() {
    reset();
    setSubmitted(false);
  }

  async function onSubmit(data: SuggestWordFormValues) {
    const user = auth.currentUser;
    if (!user) {
      toast.error("You must be logged in to suggest a word.");
      return;
    }

    const word = data.word.toLowerCase().trim();
    setSubmitting(true);

    try {
      const suggestionsRef = collection(db, "word_suggestions");

      // Check if word already suggested by anyone
      const dupeQuery = query(suggestionsRef, where("word", "==", word));
      const dupeSnapshot = await getDocs(dupeQuery);
      if (!dupeSnapshot.empty) {
        toast.error("This word has already been suggested!");
        setSubmitting(false);
        return;
      }

      // Re-check daily limit server-side before writing
      const userQuery = query(suggestionsRef, where("suggestedBy", "==", user.uid));
      const userSnapshot = await getDocs(userQuery);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let suggestionsToday = 0;
      userSnapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.suggestedAt && d.suggestedAt.toDate() >= today) suggestionsToday++;
      });

      if (suggestionsToday >= DAILY_LIMIT) {
        setUsedToday(DAILY_LIMIT);
        toast.error("Daily limit reached! Come back tomorrow.");
        setSubmitting(false);
        return;
      }

      await addDoc(suggestionsRef, {
        word,
        suggestedBy: user.uid,
        suggestedByEmail: user.email ?? "unknown",
        suggestedAt: serverTimestamp(),
        status: "pending",
      });

      setUsedToday((prev) => prev + 1);
      setSubmitted(true);
      toast.success("Salamat! Word submitted for review. 🙌");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to submit suggestion.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="size-24 rounded-full bg-muted flex items-center justify-center">
          <CheckCircle2 className="size-9 text-foreground" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-4 text-center">
          <p className="font-inter-semibold text-xl">Word submitted!</p>
          <p className="font-inter-regular text-foreground text-sm">
            Our team will review your suggestion and add it to the word list if it&apos;s a valid Bisaya word. Daghang salamat sa imong tabang!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
          {!isLimitReached && (
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer rounded-2xl min-h-11 px-4"
              onClick={handleFormReset}
            >
              Suggest Another Word
            </Button>
          )}
          {mode === "dialog" && onClose && (
            <Button
              type="button"
              variant={isLimitReached ? "default" : "ghost"}
              className="cursor-pointer rounded-2xl min-h-11 px-4"
              onClick={onClose}
            >
              Done
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Daily Quota Card */}
      <div className="rounded-2xl py-4 bg-transparent">
        {loadingQuota ? (
          <div className="flex flex-col gap-2" role="status" aria-busy="true">
            <span className="sr-only">Checking your daily suggestion quota...</span>
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3.5 w-14" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
        ) : quotaError ? (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
            <p className="font-inter-regular text-xs text-muted-foreground">
              Couldn&apos;t check your daily quota.
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 px-3 cursor-pointer shrink-0"
              onClick={() => void fetchQuota()}
            >
              Try Again
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isLimitReached ? (
                  <Clock className="size-4 text-destructive" aria-hidden="true" />
                ) : (
                  <Flame className="size-4 text-foreground" aria-hidden="true" />
                )}
                <span
                  className={cn(
                    "font-inter-semibold text-sm",
                    isLimitReached ? "text-destructive" : "text-foreground"
                  )}
                >
                  {isLimitReached
                    ? "Daily limit reached"
                    : `${remaining} suggestion${remaining !== 1 ? "s" : ""} left today`}
                </span>
              </div>
              <span className="font-inter-regular text-xs text-muted-foreground">
                {usedToday}/{DAILY_LIMIT} used
              </span>
            </div>
            <QuotaDots usedToday={usedToday} />
            {isLimitReached && (
              <p className="font-inter-regular text-xs text-destructive flex items-center gap-1 mt-0.5">
                Resets in {timeUntilReset}
              </p>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {!isLimitReached && (
          <FieldGroup className="gap-3">
            {mode === "dialog" && (
              <p className="font-inter-regular text-sm text-foreground">
                Know a 5-letter Bisaya word that&apos;s not in our list? Type it below!
              </p>
            )}

            <Field data-invalid={!!errors.word || undefined}>
              <FieldLabel htmlFor="suggest-word-input" className="sr-only">
                5-letter Bisaya word
              </FieldLabel>
              <Input
                id="suggest-word-input"
                {...register("word")}
                placeholder="e.g. BABOY"
                maxLength={5}
                autoComplete="off"
                autoCapitalize="characters"
                disabled={isLimitReached}
                aria-invalid={!!errors.word}
                aria-describedby={errors.word?.message ? "suggest-word-error" : undefined}
                className="text-center font-martires-black text-2xl uppercase tracking-[0.3em] h-14 rounded-xl bg-transparent border-border"
              />
              {errors.word?.message && (
                <FieldError id="suggest-word-error" className="font-inter-medium">
                  {errors.word.message}
                </FieldError>
              )}
            </Field>
          </FieldGroup>
        )}

        <ActionButton
          type="submit"
          loading={submitting}
          loadingText="Submitting..."
          disabled={isLimitReached || loadingQuota || quotaError}
        >
          {isLimitReached ? `Come back in ${timeUntilReset}` : "Submit Suggestion"}
        </ActionButton>
      </form>
    </>
  );
}
