import { BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import { ActionButton } from "@/components/common/ActionButton";
import Hero from "@/components/common/Hero";
import HowToPlay from "@/components/common/HowToPlay";
import GameStats from "@/components/common/GameStats";
import PageLayout from "@/components/common/PageLayout";
import Footer from "@/components/common/Footer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { usePuzzleData } from "@/hooks/usePuzzleData";

const itemVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function Home() {
  const { user } = useAuth();
  const { savedGame } = usePuzzleData();

  const guessesCount = savedGame?.guesses?.length ?? 0;
  const isCompleted = Boolean(savedGame?.completed || guessesCount >= 6);
  const isInProgress = !isCompleted && guessesCount > 0;

  let playLabel = "Play";
  let statusText: string | null = null;

  if (isCompleted) {
    playLabel = "View Today's Result";
    statusText = savedGame?.won
      ? `Solved today in ${guessesCount}/6`
      : "Today's puzzle completed (6/6)";
  } else if (isInProgress) {
    playLabel = `Continue (${guessesCount}/6)`;
    statusText = `In progress · ${guessesCount} of 6 tries used`;
  }

  return (
    <PageLayout
      headerLeft={
        user ? (
          <div className="flex items-center gap-2 min-w-0">
            <Avatar className="size-7 shrink-0 border border-border">
              <AvatarImage
                src={user.photoURL ?? undefined}
                alt={user.displayName ?? "Signed in user"}
              />
              <AvatarFallback className="bg-primary text-primary-foreground font-inter-semibold text-xs">
                {(user.displayName?.[0] ?? user.email?.[0] ?? "U").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs font-inter-medium text-muted-foreground truncate max-w-[160px] sm:max-w-[240px]">
              {user.displayName ?? user.email ?? "Signed in"}
            </span>
          </div>
        ) : undefined
      }
      footer={<Footer />}
    >
      <div className="flex-1 flex flex-col items-center justify-center w-full mb-8">
        <Hero />
        <motion.div variants={itemVariants} className="flex flex-col gap-3 w-full max-w-[300px]">
          <p
            role="status"
            aria-live="polite"
            className="min-h-5 text-center text-sm font-inter-medium text-foreground/90"
          >
            {statusText ?? ""}
          </p>

          <ActionButton asChild>
            <Link to="/game">
              {playLabel}
            </Link>
          </ActionButton>

          <ActionButton asChild variant="outline">
            <Link to="/dictionary">
              <BookOpen data-icon="inline-start" aria-hidden="true" />
              <span>Dictionary</span>
            </Link>
          </ActionButton>

          <div className="grid grid-cols-2 gap-3 pt-3 mt-1 border-t border-border/50">
            <GameStats />
            <HowToPlay />
          </div>
        </motion.div>
      </div>
    </PageLayout>
  );
}