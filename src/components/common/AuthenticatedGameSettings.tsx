import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { Eye, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useReducedMotion } from "framer-motion";
import { signOut, type User } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { LetterTile } from "@/components/common/LetterTile";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import puzzleStore from "@/stores/PuzzleStore";

interface AuthenticatedGameSettingsProps {
  user: User;
  onRequestLogout: () => void;
}

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

const PREVIEW_TILES = [
  { letter: "d", status: "correct", label: "Correct" },
  { letter: "o", status: "present", label: "Present" },
  { letter: "l", status: "absent", label: "Absent" },
] as const;

const AuthenticatedGameSettings = observer(function AuthenticatedGameSettings({
  user,
  onRequestLogout,
}: AuthenticatedGameSettingsProps) {
  const { theme, setTheme } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const activeTheme = theme ?? "system";
  const selectedThemeIndex = Math.max(
    0,
    THEME_OPTIONS.findIndex((option) => option.value === activeTheme)
  );
  const themeButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const highContrast = puzzleStore.highContrast;

  function handleThemeKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (index + 1) % THEME_OPTIONS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (index - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = THEME_OPTIONS.length - 1;
    }

    if (nextIndex === null) return;
    e.preventDefault();
    setTheme(THEME_OPTIONS[nextIndex].value);
    themeButtonRefs.current[nextIndex]?.focus();
  }

  const displayName =
    user.displayName?.trim() || user.email?.split("@")[0] || "Player";
  const avatarInitial = (displayName[0] ?? "P").toUpperCase();

  return (
    <div className="flex flex-col gap-4">
      {/* Account identity card */}
      <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
        <Avatar className="size-12 shrink-0">
          <AvatarImage src={user.photoURL ?? undefined} alt="" />
          <AvatarFallback
            aria-hidden="true"
            className="bg-primary text-primary-foreground font-inter-bold text-xl"
          >
            {avatarInitial}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col min-w-0 gap-0.5">
          <p className="font-inter-semibold text-sm truncate leading-tight">
            {displayName}
          </p>
          {user.email && (
            <p
              title={user.email}
              className="font-inter-regular text-xs text-muted-foreground truncate leading-tight"
            >
              {user.email}
            </p>
          )}
        </div>
      </div>

      {/* Display preferences */}
      <div className="flex flex-col gap-4">
        {/* Theme selector */}
        <div className="flex flex-col gap-2 px-2">
          <span id="theme-group-label" className="font-inter-medium text-sm">
            Theme
          </span>
          <div
            role="radiogroup"
            aria-labelledby="theme-group-label"
            className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
          >
            {THEME_OPTIONS.map(({ value, label, icon: Icon }, index) => {
              const isSelected = activeTheme === value;
              return (
                <Button
                  key={value}
                  ref={(el) => {
                    themeButtonRefs.current[index] = el;
                  }}
                  type="button"
                  variant="ghost"
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={index === selectedThemeIndex ? 0 : -1}
                  onKeyDown={(e) => handleThemeKeyDown(e, index)}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "min-h-11 h-auto min-w-0 flex-col gap-1 min-[360px]:flex-row min-[360px]:gap-1.5 rounded-lg px-1.5 min-[360px]:px-2 has-data-[icon=inline-start]:pl-1.5 min-[360px]:has-data-[icon=inline-start]:pl-2 py-2 font-inter-medium text-xs whitespace-normal text-center leading-tight cursor-pointer transition-colors",
                    isSelected
                      ? "bg-background text-foreground border border-border/60 hover:bg-background"
                      : "text-muted-foreground hover:text-foreground hover:bg-transparent"
                  )}
                >
                  <Icon
                    className="size-3.5 shrink-0"
                    data-icon="inline-start"
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </Button>
              );
            })}
          </div>
        </div>

        {/* High Contrast toggle + live tile preview */}
        <div className="flex flex-col gap-3 px-2">
          <div className="flex items-center justify-between gap-3">
            <Label
              htmlFor="high-contrast"
              className="flex items-center gap-3 min-h-11 min-w-0 flex-1 cursor-pointer"
            >
              <Eye
                className="size-4 text-muted-foreground shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-inter-medium text-sm leading-tight">
                  High Contrast
                </span>
                <span
                  id="high-contrast-description"
                  className="font-inter-regular text-xs text-muted-foreground leading-snug"
                >
                  {highContrast
                    ? "Distinct borders, patterns, and slate absent tiles"
                    : "Sharper colors and tile patterns"}
                </span>
              </div>
            </Label>
            <Switch
              id="high-contrast"
              aria-describedby="high-contrast-description"
              checked={highContrast}
              onCheckedChange={puzzleStore.setHighContrast}
            />
          </div>

          <div
            role="img"
            aria-label={
              highContrast
                ? "High contrast tile preview: D blue with check mark for correct, O gold with dashed border and circle for present, L slate gray with dotted border and X mark for absent"
                : "Standard tile preview: D blue for correct, O gold for present, L red for absent"
            }
            className="flex items-center justify-around gap-2 rounded-xl bg-muted/50 px-3 py-2.5"
          >
            {PREVIEW_TILES.map(({ letter, status, label }) => (
              <div
                key={status}
                className="flex flex-col items-center gap-1"
                aria-hidden="true"
              >
                <LetterTile
                  size="sm"
                  letter={letter}
                  status={status}
                  highContrast={highContrast}
                  prefersReducedMotion={prefersReducedMotion}
                />
                <span className="font-inter-medium text-xs text-muted-foreground">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Separator />

      {/* Destructive account action */}
      <Button
        type="button"
        variant="ghost"
        onClick={onRequestLogout}
        className="w-full justify-start gap-3 py-2.5 px-2 h-auto min-h-11 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer font-inter-medium text-sm"
      >
        <LogOut className="size-4 shrink-0" data-icon="inline-start" aria-hidden="true" />
        <span>Log Out</span>
      </Button>
    </div>
  );
});

interface LogoutAlertDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReturnToSettings: () => void;
}

export const LogoutAlertDialog = observer(function LogoutAlertDialog({
  user,
  open,
  onOpenChange,
  onReturnToSettings,
}: LogoutAlertDialogProps) {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const didLogoutRef = useRef(false);

  async function handleLogout(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await signOut(auth);
      didLogoutRef.current = true;
      onOpenChange(false);
      toast.success("Logged out successfully!");
      navigate("/login");
    } catch (err: unknown) {
      console.error("Failed to sign out:", err);
      setLogoutError(
        "Couldn't log you out. Check your connection and try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  const accountLabel = user.email ?? "your account";
  const hasSyncError = puzzleStore.syncError;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isLoggingOut) return;
        if (nextOpen) {
          didLogoutRef.current = false;
          setLogoutError(null);
        } else if (!didLogoutRef.current) {
          setLogoutError(null);
          onReturnToSettings();
          return;
        }
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogContent
        className="data-[size=default]:max-w-[calc(100%-2rem)] data-[size=default]:sm:max-w-sm"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
      >
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle className="font-martires-black text-3xl uppercase tracking-wide">
            Log out?
          </AlertDialogTitle>
          <AlertDialogDescription className="font-inter-regular text-foreground text-base mt-2 text-pretty">
            {hasSyncError
              ? `Some of today's guesses haven't synced to ${accountLabel} yet. Stay signed in until you're back online so your progress isn't left behind.`
              : `Your streak and today's progress are saved to ${accountLabel}. You can sign back in anytime.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {logoutError && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm font-inter-medium text-destructive text-pretty"
          >
            {logoutError}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isLoggingOut}
            className="min-h-11 font-inter-medium cursor-pointer rounded-2xl"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="min-h-11 font-inter-medium cursor-pointer rounded-2xl"
          >
            {isLoggingOut ? (
              <>
                <Spinner data-icon="inline-start" aria-hidden="true" />
                <span>Logging out...</span>
              </>
            ) : (
              "Log Out"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
});

export default AuthenticatedGameSettings;
