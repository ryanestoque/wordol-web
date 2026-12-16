import { ChartNoAxesColumnIncreasing } from "lucide-react";
import { ActionButton } from "@/components/common/ActionButton";
import { IconButton } from "@/components/common/IconButton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import useSWR from "swr";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";

export default function GameStats({ context }: { context?: string }) {
  const { user } = useAuth();

  const { data: stats, isLoading, error, mutate } = useSWR(
    user ? `users/${user.uid}` : null,
    async (key: string) => {
      const snap = await getDoc(doc(db, "users", key.split("/")[1]));
      if (snap.exists() && snap.data().stats) {
        return snap.data().stats as {
          gamesPlayed: number;
          wins: number;
          currentStreak: number;
          maxStreak: number;
        };
      }
      return { gamesPlayed: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
    }
  );

  const safeStats = stats ?? { gamesPlayed: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
  const losses = Math.max(0, safeStats.gamesPlayed - safeStats.wins);
  const winrate =
    safeStats.gamesPlayed > 0
      ? Math.round((safeStats.wins / safeStats.gamesPlayed) * 100)
      : 0;

  return (
    <Dialog>
      {context === "header" ? (
        <DialogTrigger asChild>
          <IconButton aria-label="View statistics">
            <ChartNoAxesColumnIncreasing aria-hidden="true" />
          </IconButton>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <ActionButton variant="outline" className="px-3">
            My Stats
          </ActionButton>
        </DialogTrigger>
      )}

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black">MY STATS</DialogTitle>
          <DialogDescription className="sr-only">
            Your Wordol gameplay statistics.
          </DialogDescription>
        </DialogHeader>

        {error && !isLoading ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-4 text-center">
            <p className="text-sm font-inter-medium text-foreground">
              Couldn&apos;t load your stats right now.
            </p>
            <p className="text-xs font-inter-regular text-muted-foreground">
              Check your connection and try again.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void mutate()}
              className="rounded-xl cursor-pointer"
            >
              Try Again
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-row mt-2 justify-evenly items-center flex-wrap gap-4">
              <StatMetric label="Games" value={safeStats.gamesPlayed} isLoading={isLoading} />
              <StatMetric label="Wins" value={safeStats.wins} isLoading={isLoading} />
              <StatMetric label="Losses" value={losses} isLoading={isLoading} />
              <StatMetric label="Winrate" value={`${winrate}%`} isLoading={isLoading} skeletonWidth="w-16" />
              <div className="flex flex-row items-center justify-center w-full mt-4 gap-12">
                <StatMetric label="Current Streak" value={safeStats.currentStreak} isLoading={isLoading} />
                <StatMetric label="Max Streak" value={safeStats.maxStreak} isLoading={isLoading} />
              </div>
            </div>
            {!isLoading && safeStats.gamesPlayed === 0 && (
              <p className="text-center text-sm font-inter-regular text-muted-foreground mt-2">
                Play today&apos;s Bisaya word to start your streak.
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function StatMetric({
  label,
  value,
  isLoading,
  skeletonWidth = "w-12",
}: {
  label: string;
  value: number | string;
  isLoading: boolean;
  skeletonWidth?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      {isLoading ? (
        <Skeleton className={`h-10 ${skeletonWidth}`} />
      ) : (
        <p className="font-inter-semibold text-4xl tabular-nums">{value}</p>
      )}
      <p className="font-inter-medium text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
