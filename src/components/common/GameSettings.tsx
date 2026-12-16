import { Settings, LogOut, Moon, Sun } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";

export default function GameSettings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [showClearStatsAlert, setShowClearStatsAlert] = useState(false);
  // Dark mode state — persisted in localStorage
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  async function handleLogout() {
    try {
      await signOut(auth);
      toast.success("Logged out successfully!");
      navigate("/login");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to log out";
      toast.error(message);
    }
  }

  async function handleClearStats() {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        stats: {
          gamesPlayed: 0,
          wins: 0,
          currentStreak: 0,
          maxStreak: 0,
        },
      });
      toast.success("Statistics cleared!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to clear statistics";
      toast.error(message);
    }
  }

  if (!user) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        aria-pressed={darkMode}
        onClick={() => setDarkMode((prev) => !prev)}
        className="cursor-pointer min-h-11 min-w-11"
      >
        {darkMode ? (
          <Sun className="size-5 md:size-6" aria-hidden="true" />
        ) : (
          <Moon className="size-5 md:size-6" aria-hidden="true" />
        )}
      </Button>
    );
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open settings"
            className="cursor-pointer min-h-11 min-w-11"
          >
            <Settings className="size-5 md:size-6" aria-hidden="true" />
          </Button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-sm w-[90vw] rounded-2xl p-6">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-3xl font-martires-black tracking-wide">
              SETTINGS
            </DialogTitle>
            <DialogDescription className="sr-only">
              Manage your appearance and account settings.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-1">
            {/* User profile card */}
            <div className="flex items-center gap-3 mb-6">
              <Avatar className="size-12 shrink-0 border border-border">
                <AvatarImage
                  src={user.photoURL ?? undefined}
                  alt={user.displayName ?? "User"}
                />
                <AvatarFallback className="bg-primary text-primary-foreground font-inter-bold text-xl">
                  {user.displayName?.[0] ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <p className="font-inter-semibold text-sm truncate leading-tight">
                  {user.displayName ?? "User"}
                </p>
                <p className="font-inter-regular text-xs text-muted-foreground truncate leading-tight">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Dark Mode row */}
            <div className="flex items-center justify-between py-3 px-1">
              <div className="flex items-center gap-3">
                <Moon className="size-4 text-muted-foreground" aria-hidden="true" />
                <Label htmlFor="dark-mode" className="font-inter-medium text-sm cursor-pointer">
                  Dark Mode
                </Label>
              </div>
              <Switch
                id="dark-mode"
                checked={darkMode}
                onCheckedChange={setDarkMode}
              />
            </div>

            {/* Logout */}
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setOpen(false);
                setShowLogoutAlert(true);
              }}
              className="w-full justify-start gap-3 py-3 px-2 h-auto rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer mt-1 font-inter-medium text-sm"
            >
              <LogOut data-icon="inline-start" aria-hidden="true" />
              Log Out
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showClearStatsAlert} onOpenChange={setShowClearStatsAlert}>
        <AlertDialogContent className="rounded-2xl w-[90vw] sm:max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-martires-black text-3xl tracking-wide">
              CLEAR STATISTICS?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-inter-regular text-foreground text-base mt-2">
              Are you sure you want to clear your statistics? This action will reset your games played, wins, and streaks to zero.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-inter-medium cursor-pointer rounded-xl">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleClearStats} className="font-inter-medium cursor-pointer rounded-xl">
              Clear Statistics
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showLogoutAlert} onOpenChange={setShowLogoutAlert}>
        <AlertDialogContent className="rounded-2xl w-[90vw] sm:max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-martires-black text-3xl tracking-wide">
              LOG OUT?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-inter-regular text-foreground text-base mt-2">
              Are you sure you want to log out of your account?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-inter-medium cursor-pointer rounded-xl">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout} className="font-inter-medium cursor-pointer rounded-xl">
              Log Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
