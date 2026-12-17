import { Eye, LogOut, Moon } from "lucide-react";
import { observer } from "mobx-react-lite";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { auth } from "@/lib/firebase";
import { signOut, type User } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useRef, useState, type RefObject } from "react";
import { useTheme } from "next-themes";
import puzzleStore from "@/stores/PuzzleStore";

interface AuthenticatedGameSettingsProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const AuthenticatedGameSettings = observer(function AuthenticatedGameSettings({
  user,
  open,
  onOpenChange,
  triggerRef,
}: AuthenticatedGameSettingsProps) {
  const navigate = useNavigate();
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const openingLogoutRef = useRef(false);
  const { resolvedTheme, setTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";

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

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="sm:max-w-sm"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (!openingLogoutRef.current) {
              triggerRef.current?.focus();
            }
          }}
        >
          <DialogHeader className="mb-2">
            <DialogTitle className="text-3xl font-martires-black tracking-wide text-left pr-8">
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
                  {(user.displayName?.[0] ?? user.email?.[0] ?? "U").toUpperCase()}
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
            <div className="flex items-center justify-between py-1.5 px-1">
              <div className="flex items-center gap-3">
                <Moon className="size-4 text-muted-foreground" aria-hidden="true" />
                <Label htmlFor="dark-mode" className="font-inter-medium text-sm cursor-pointer min-h-11 flex items-center">
                  Dark Mode
                </Label>
              </div>
              <Switch
                id="dark-mode"
                checked={darkMode}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
              />
            </div>

            {/* High Contrast Mode row */}
            <div className="flex items-center justify-between gap-3 py-1.5 px-1">
              <div className="flex items-center gap-3 min-w-0">
                <Eye className="size-4 text-muted-foreground shrink-0" aria-hidden="true" />
                <div className="flex flex-col">
                  <Label htmlFor="high-contrast" className="font-inter-medium text-sm cursor-pointer">
                    High Contrast
                  </Label>
                  <span className="font-inter-regular text-xs text-muted-foreground">
                    Sharper colors and tile patterns
                  </span>
                </div>
              </div>
              <Switch
                id="high-contrast"
                checked={puzzleStore.highContrast}
                onCheckedChange={puzzleStore.setHighContrast}
              />
            </div>

            {/* Logout */}
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                openingLogoutRef.current = true;
                onOpenChange(false);
                setShowLogoutAlert(true);
              }}
              className="w-full justify-start gap-3 py-3 px-2 h-auto min-h-11 rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer mt-1 font-inter-medium text-sm"
            >
              <LogOut data-icon="inline-start" aria-hidden="true" />
              Log Out
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={showLogoutAlert}
        onOpenChange={(nextOpen) => {
          setShowLogoutAlert(nextOpen);
          if (!nextOpen) {
            openingLogoutRef.current = false;
          }
        }}
      >
        <AlertDialogContent
          className="sm:max-w-[25rem]"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            openingLogoutRef.current = false;
            triggerRef.current?.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-martires-black text-3xl tracking-wide">
              LOG OUT?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-inter-regular text-foreground text-base mt-2">
              Are you sure you want to log out of your account?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11 font-inter-medium cursor-pointer rounded-xl">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleLogout} className="min-h-11 font-inter-medium cursor-pointer rounded-xl">
              Log Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
});

export default AuthenticatedGameSettings;
