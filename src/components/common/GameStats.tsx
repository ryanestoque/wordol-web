import { ChartNoAxesColumnIncreasing } from "lucide-react";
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
import { db } from "@/lib/firebase";

export default function GameStats({ context }: { context?: string }) {
  const { user } = useAuth();

  const { data: stats, isLoading } = useSWR(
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
  const losses = safeStats.gamesPlayed - safeStats.wins;
  const winrate =
    safeStats.gamesPlayed > 0
      ? Math.round((safeStats.wins / safeStats.gamesPlayed) * 100)
      : 0;

  return (
    <Dialog>
      {context === "header" ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="View statistics"
            className="cursor-pointer min-h-11 min-w-11"
          >
            <ChartNoAxesColumnIncreasing className="size-5 md:size-6" aria-hidden="true" />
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
            My Stats
          </Button>
        </DialogTrigger>
      )}

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black">MY STATS</DialogTitle>
          <DialogDescription className="sr-only">
            Your Wordol gameplay statistics.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-row mt-2 justify-evenly items-center flex-wrap gap-4">
          <div className="flex flex-col items-center gap-1">
            {isLoading ? (
              <Skeleton className="h-10 w-12" />
            ) : (
              <p className="font-inter-semibold text-4xl">{safeStats.gamesPlayed}</p>
            )}
            <p className="font-inter-medium text-sm text-muted-foreground">Games</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            {isLoading ? (
              <Skeleton className="h-10 w-12" />
            ) : (
              <p className="font-inter-semibold text-4xl">{safeStats.wins}</p>
            )}
            <p className="font-inter-medium text-sm text-muted-foreground">Win/s</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            {isLoading ? (
              <Skeleton className="h-10 w-12" />
            ) : (
              <p className="font-inter-semibold text-4xl">{losses}</p>
            )}
            <p className="font-inter-medium text-sm text-muted-foreground">Loss/es</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            {isLoading ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              <p className="font-inter-semibold text-4xl">{`${winrate}%`}</p>
            )}
            <p className="font-inter-medium text-sm text-muted-foreground">Winrate</p>
          </div>
          <div className="flex flex-row items-center justify-center w-full mt-4 gap-12">
            <div className="flex flex-col items-center gap-1">
              {isLoading ? (
                <Skeleton className="h-10 w-12" />
              ) : (
                <p className="font-inter-semibold text-4xl">{safeStats.currentStreak}</p>
              )}
              <p className="font-inter-medium text-sm text-muted-foreground">Current Streak</p>
            </div>
            <div className="flex flex-col items-center gap-1">
              {isLoading ? (
                <Skeleton className="h-10 w-12" />
              ) : (
                <p className="font-inter-semibold text-4xl">{safeStats.maxStreak}</p>
              )}
              <p className="font-inter-medium text-sm text-muted-foreground">Max Streak</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
