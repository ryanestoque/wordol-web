import GameSettings from "@/components/common/GameSettings";
import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageLayoutProps {
  children: ReactNode;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  footer?: ReactNode;
  noScroll?: boolean;
}

const containerVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const headerVariants: Variants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
};

export default function PageLayout({ children, headerLeft, headerRight, footer, noScroll }: PageLayoutProps) {
  return (
    <motion.div 
      className={cn("flex flex-col p-4 gap-4", noScroll ? "min-h-dvh tall:h-dvh tall:overflow-hidden pb-0" : "min-h-dvh")}
      variants={containerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-inter-medium focus:text-foreground focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>
      <motion.header className="flex justify-between items-center gap-4 w-full" variants={headerVariants}>
        <div className="flex items-center min-w-0">
          {headerLeft}
        </div>
        <div className="flex shrink-0 items-center gap-0 md:gap-1">
          {headerRight}
          <GameSettings />
        </div>
      </motion.header>
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col items-center w-full min-h-0 outline-none">
        {children}
      </main>
      {footer}
    </motion.div>
  );
}
