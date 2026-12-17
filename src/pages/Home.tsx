import { Link } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import { ActionButton } from "@/components/common/ActionButton";
import Hero from "@/components/common/Hero";
import HowToPlay from "@/components/common/HowToPlay";
import GameStats from "@/components/common/GameStats";
import PageLayout from "@/components/common/PageLayout";
import Footer from "@/components/common/Footer";
import { usePuzzleData } from "@/hooks/usePuzzleData";

const itemVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function Home() {
  const { savedGame, isLoading, error } = usePuzzleData({ fetchWord: false });

  const isInitialLoading = isLoading && savedGame === undefined;
  const hasLoadError = Boolean(error) && savedGame === undefined;
  const guessesCount = savedGame?.guesses?.length ?? 0;
  const isCompleted = Boolean(savedGame?.completed || guessesCount >= 6);
  const isInProgress = !isCompleted && guessesCount > 0;

  let playLabel = "Play";
  let statusText: string | null = null;

  if (!isInitialLoading) {
    if (hasLoadError) {
      statusText = "Couldn't load today's progress. Tap Play to continue.";
    } else if (isCompleted) {
      playLabel = "View Today's Result";
      statusText = savedGame?.won
        ? `Solved today in ${guessesCount}/6`
        : "Today's puzzle completed (6/6)";
    } else if (isInProgress) {
      playLabel = `Continue (${guessesCount}/6)`;
      statusText = `In progress · ${guessesCount} of 6 tries used`;
    }
  }

  return (
    <PageLayout footer={<Footer />}>
      <div className="flex-1 flex flex-col items-center justify-center w-full mb-4">
        <Hero />
        <motion.div variants={itemVariants} className="flex flex-col gap-3 w-full max-w-[18.75rem]">
          <p
            role="status"
            aria-live="polite"
            className="min-h-5 text-center text-sm font-inter-medium text-foreground/90"
          >
            {statusText ?? ""}
          </p>

          {isInitialLoading ? (
            <ActionButton loading loadingText="Checking progress...">
              Play
            </ActionButton>
          ) : (
            <ActionButton asChild>
              <Link to="/game">
                {playLabel}
              </Link>
            </ActionButton>
          )}

          <GameStats />
          <HowToPlay />

          <ActionButton asChild variant="outline">
            <Link to="/dictionary">
              Dictionary
            </Link>
          </ActionButton>
        </motion.div>
      </div>
    </PageLayout>
  );
}