import { lazy, Suspense } from "react";
import { Moon, Settings, Sun } from "lucide-react";
import { IconButton } from "@/components/common/IconButton";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "next-themes";

const AuthenticatedGameSettings = lazy(
  () => import("@/components/common/AuthenticatedGameSettings")
);

export default function GameSettings({ showThemeToggle = false }: { showThemeToggle?: boolean }) {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";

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
      <Suspense
        fallback={
          <IconButton aria-label="Open settings" disabled>
            <Settings aria-hidden="true" />
          </IconButton>
        }
      >
        <AuthenticatedGameSettings user={user} />
      </Suspense>
    </div>
  );
}
