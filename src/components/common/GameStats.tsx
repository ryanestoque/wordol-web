import { useState } from "react";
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
import { cn } from "@/lib/utils";
import { db } from "@/lib/firestore";

export default function GameStats({ context, className }: { context?: string; className?: string }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const { data: stats, isLoading, error, mutate } = useSWR(
    open && user ? `users/${user.uid}` : null,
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
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  );

  const safeStats = stats ?? { gamesPlayed: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
  const losses = Math.max(0, safeStats.gamesPlayed - safeStats.wins);
  const winrate =
    safeStats.gamesPlayed > 0
      ? Math.round((safeStats.wins / safeStats.gamesPlayed) * 100)
      : 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {context === "header" ? (
        <DialogTrigger asChild>
          <IconButton aria-label="View statistics">
            <ChartNoAxesColumnIncreasing aria-hidden="true" />
          </IconButton>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <ActionButton variant="outline" className={className}>
            My Stats
          </ActionButton>
        </DialogTrigger>
      )}

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black text-left pr-8">MY STATS</DialogTitle>
          <DialogDescription className="sr-only">
            Your Wordol gameplay statistics.
          </DialogDescription>
        </DialogHeader>

        <div role="status" aria-live="polite" className="sr-only">
          {isLoading ? "Loading your statistics..." : ""}
        </div>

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
              onClick={() => void mutate()}
              className="min-h-11 px-4 rounded-xl cursor-pointer"
            >
              Try Again
            </Button>
          </div>
        ) : (
          <dl
            aria-busy={isLoading || undefined}
            className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-6 mt-2 justify-items-center"
          >
            <StatMetric label="Games" value={safeStats.gamesPlayed} isLoading={isLoading} />
            <StatMetric label="Wins" value={safeStats.wins} isLoading={isLoading} />
            <StatMetric label="Losses" value={losses} isLoading={isLoading} />
            <StatMetric label="Winrate" value={`${winrate}%`} isLoading={isLoading} skeletonWidth="w-16" />
            <StatMetric
              label="Current Streak"
              value={safeStats.currentStreak}
              isLoading={isLoading}
              className="sm:col-span-2"
            />
            <StatMetric
              label="Max Streak"
              value={safeStats.maxStreak}
              isLoading={isLoading}
              className="sm:col-span-2"
            />
          </dl>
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
  className,
}: {
  label: string;
  value: number | string;
  isLoading: boolean;
  skeletonWidth?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col-reverse items-center gap-1 text-center min-w-0", className)}>
      <dt className="font-inter-medium text-sm text-muted-foreground">{label}</dt>
      <dd className="m-0">
        {isLoading ? (
          <Skeleton aria-hidden="true" className={`h-10 ${skeletonWidth}`} />
        ) : (
          <span className="font-inter-semibold text-4xl tabular-nums">{value}</span>
        )}
      </dd>
    </div>
  );
}
