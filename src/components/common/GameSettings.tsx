import { lazy, Suspense, useRef, useState } from "react";
import { Moon, Settings, Sun } from "lucide-react";
import { IconButton } from "@/components/common/IconButton";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "next-themes";

const loadAuthenticatedGameSettings = () =>
  import("@/components/common/AuthenticatedGameSettings");

const AuthenticatedGameSettings = lazy(loadAuthenticatedGameSettings);

export default function GameSettings({ showThemeToggle = false }: { showThemeToggle?: boolean }) {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasOpenedSettings, setHasOpenedSettings] = useState(false);
  const settingsTriggerRef = useRef<HTMLButtonElement>(null);

  const preloadSettings = () => {
    void loadAuthenticatedGameSettings();
  };

  const themeToggleButton = (
    <IconButton
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(darkMode ? "light" : "dark")}
    >
      {darkMode ? (
        <Sun aria-hidden="true" />
      ) : (
        <Moon aria-hidden="true" />
      )}
    </IconButton>
  );

  if (!user) {
    return themeToggleButton;
  }

  return (
    <div className="flex items-center gap-0 md:gap-1">
      {showThemeToggle && themeToggleButton}
      <IconButton
        ref={settingsTriggerRef}
        aria-label="Open settings"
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
        <Suspense fallback={null}>
          <AuthenticatedGameSettings
            user={user}
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
            triggerRef={settingsTriggerRef}
          />
        </Suspense>
      )}
    </div>
  );
}
