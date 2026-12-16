import { CheckCircle2, Clock, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { collection, addDoc, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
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

interface SuggestWordFormProps {
  mode: "inline" | "dialog";
  /** Called after the dialog should close (only relevant for dialog mode) */
  onReset?: () => void;
}

export default function SuggestWordForm({ mode, onReset }: SuggestWordFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [usedToday, setUsedToday] = useState(0);
  const [loadingQuota, setLoadingQuota] = useState(true);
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

  // Fetch today's usage count on mount
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setLoadingQuota(false);
      return;
    }

    setLoadingQuota(true);
    const suggestionsRef = collection(db, "word_suggestions");
    const userQuery = query(suggestionsRef, where("suggestedBy", "==", user.uid));

    getDocs(userQuery).then((snapshot) => {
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
      setLoadingQuota(false);
    });
  }, []);

  function handleFormReset() {
    reset();
    setSubmitted(false);
    onReset?.();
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

  // Dot indicators for the quota bar
  function QuotaDots() {
    return (
      <div className="flex gap-1.5">
        {Array.from({ length: DAILY_LIMIT }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-2 flex-1 rounded-full transition-all duration-300",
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
        {!isLimitReached && (
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer mt-1 rounded-2xl"
            onClick={handleFormReset}
          >
            Suggest Another Word
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Daily Quota Card */}
      <div className="rounded-2xl py-4 bg-transparent">
        {loadingQuota ? (
          <div className="flex flex-col gap-2" aria-label="Checking your quota">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3.5 w-14" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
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
            <QuotaDots />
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
                className="text-center font-martires-black text-2xl uppercase tracking-[0.3em] h-14 rounded-xl bg-transparent border-border"
              />
              {errors.word?.message && (
                <FieldError className="font-inter-medium">
                  {errors.word.message}
                </FieldError>
              )}
            </Field>
          </FieldGroup>
        )}

        <Button
          type="submit"
          variant="default"
          disabled={submitting || isLimitReached || loadingQuota}
          aria-busy={submitting}
          className="cursor-pointer w-full h-12 rounded-2xl text-base"
        >
          {submitting ? (
            <>
              <Spinner data-icon="inline-start" />
              Submitting...
            </>
          ) : isLimitReached ? (
            `Come back in ${timeUntilReset}`
          ) : (
            "Submit Suggestion"
          )}
        </Button>
      </form>
    </>
  );
}
