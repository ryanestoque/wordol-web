import { lazy, Suspense } from "react";
import { Moon, Settings, Sun } from "lucide-react";
import { IconButton } from "@/components/common/IconButton";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "next-themes";

const AuthenticatedGameSettings = lazy(
  () => import("@/components/common/AuthenticatedGameSettings")
);

export default function GameSettings() {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";

  if (!user) {
    return (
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
  }

  return (
    <Suspense
      fallback={
        <IconButton aria-label="Open settings" disabled>
          <Settings aria-hidden="true" />
        </IconButton>
      }
    >
      <AuthenticatedGameSettings user={user} />
    </Suspense>
  );
}
