import { motion, type Variants } from "framer-motion";

const itemVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export default function Hero() {
  return (
    <motion.div variants={itemVariants} className="flex flex-col justify-center items-center text-center">
      <img
        src="/images/wordol_logo.svg"
        alt=""
        width={80}
        height={80}
        fetchPriority="high"
        decoding="sync"
        className="h-20 w-20 mb-4 rounded-[10px] dark:ring-1 dark:ring-border"
      />
      <h1 className="text-5xl md:text-6xl font-martires-black tracking-tight mb-3">
        Wordol
      </h1>
      <p className="font-martires-semibold text-2xl sm:text-3xl text-foreground max-w-sm sm:max-w-md mb-6 text-balance tracking-wide">
        You have 6 tries to guess a <span className="whitespace-nowrap">5-letter</span> Bisaya word.
      </p>
    </motion.div>
  );
}