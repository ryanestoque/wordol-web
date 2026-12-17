import { lazy, Suspense, useRef, useState } from "react";
import { Moon, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { IconButton } from "@/components/common/IconButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";

const loadSettingsModule = () =>
  import("@/components/common/AuthenticatedGameSettings");

const AuthenticatedGameSettings = lazy(loadSettingsModule);
const LogoutAlertDialog = lazy(() =>
  loadSettingsModule().then((mod) => ({ default: mod.LogoutAlertDialog }))
);

function SettingsLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-busy="true">
      <span className="sr-only">Loading settings...</span>
      {/* Profile skeleton */}
      <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
        <Skeleton className="size-12 rounded-full shrink-0" />
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3.5 w-44" />
        </div>
      </div>

      {/* Display controls skeleton */}
      <div className="flex flex-col gap-3">
        <Skeleton className="h-11 w-full rounded-xl" />
        <div className="flex items-center justify-between gap-3 py-1">
          <div className="flex flex-col gap-1.5 flex-1">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-44" />
          </div>
          <Skeleton className="h-6 w-11 rounded-full shrink-0" />
        </div>
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>

      {/* Logout button skeleton */}
      <Skeleton className="h-11 w-full rounded-xl" />
    </div>
  );
}

export default function GameSettings() {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasOpenedSettings, setHasOpenedSettings] = useState(false);
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [hasOpenedLogout, setHasOpenedLogout] = useState(false);
  const openingLogoutRef = useRef(false);
  const settingsTriggerRef = useRef<HTMLButtonElement>(null);

  const preloadSettings = () => {
    void loadSettingsModule();
  };

  if (!user) {
    const label = darkMode ? "Switch to light mode" : "Switch to dark mode";
    return (
      <IconButton
        aria-label={label}
        title={label}
        onClick={() => setTheme(darkMode ? "light" : "dark")}
      >
        {darkMode ? (
          <Sun aria-hidden="true" />
        ) : (
          <Moon aria-hidden="true" />
        )}
      </IconButton>
    );
  }

  return (
    <>
      <IconButton
        ref={settingsTriggerRef}
        aria-label="Open settings"
        title="Settings"
        aria-haspopup="dialog"
        aria-expanded={settingsOpen}
        onPointerEnter={preloadSettings}
        onFocus={preloadSettings}
        onClick={() => {
          setHasOpenedSettings(true);
          setSettingsOpen(true);
        }}
      >
        <Settings aria-hidden="true" />
      </IconButton>

      {hasOpenedSettings && (
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogContent
            className="sm:max-w-sm"
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              if (!openingLogoutRef.current) {
                settingsTriggerRef.current?.focus();
              }
            }}
          >
            <DialogHeader>
              <DialogTitle className="text-3xl font-martires-black tracking-wide text-left pr-12">
                SETTINGS
              </DialogTitle>
              <DialogDescription className="sr-only">
                Manage your appearance and account settings.
              </DialogDescription>
            </DialogHeader>

            <Suspense fallback={<SettingsLoadingSkeleton />}>
              <AuthenticatedGameSettings
                user={user}
                onRequestLogout={() => {
                  openingLogoutRef.current = true;
                  setHasOpenedLogout(true);
                  setSettingsOpen(false);
                  setShowLogoutAlert(true);
                }}
              />
            </Suspense>
          </DialogContent>
        </Dialog>
      )}

      {hasOpenedLogout && (
        <Suspense fallback={null}>
          <LogoutAlertDialog
            user={user}
            open={showLogoutAlert}
            onOpenChange={(nextOpen) => {
              setShowLogoutAlert(nextOpen);
              if (!nextOpen) {
                openingLogoutRef.current = false;
              }
            }}
            onReturnToSettings={() => {
              openingLogoutRef.current = false;
              setShowLogoutAlert(false);
              setSettingsOpen(true);
            }}
          />
        </Suspense>
      )}
    </>
  );
}
