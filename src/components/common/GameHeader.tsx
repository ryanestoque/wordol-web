import { Link } from "react-router-dom";
import GameSettings from "./GameSettings";
import GameStats from "./GameStats";
import HowToPlay from "./HowToPlay";
import SuggestWord from "./SuggestWord";

interface GameHeaderProps {
  howToOpen?: boolean;
  onHowToOpenChange?: (open: boolean) => void;
}

export default function GameHeader({ howToOpen, onHowToOpenChange }: GameHeaderProps) {
  return (
    <header className="flex justify-between items-center border-b border-border px-2 pb-2 sm:px-4 sm:pb-3">
      <Link
        to="/home"
        aria-label="Wordol — Back to Home"
        className="flex items-center gap-2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <img
          src="/images/wordol_logo.svg"
          alt=""
          width={28}
          height={28}
          className="h-7 w-7 shrink-0"
        />
        <h1 className="text-3xl font-martires-black leading-none">Wordol</h1>
      </Link>
      <div className="flex items-center gap-1">
        <HowToPlay
          context="header"
          open={howToOpen}
          onOpenChange={onHowToOpenChange}
        />
        <GameStats context="header" />
        <SuggestWord context="header" />
        <GameSettings />
      </div>
    </header>
  );
}
