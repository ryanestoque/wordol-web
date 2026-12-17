import { Link } from "react-router-dom";
import GameSettings from "./GameSettings";
import GameStats from "./GameStats";
import HowToPlay from "./HowToPlay";
import SuggestWord from "./SuggestWord";

export default function GameHeader() {
  return (
    <header className="flex justify-between items-center border-b border-border pb-2 sm:pb-3">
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
        <HowToPlay context="header" />
        <GameStats context="header" />
        <SuggestWord context="header" />
        <GameSettings />
      </div>
    </header>
  );
}
