import { motion, type Variants } from "framer-motion";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});

const footerVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
};

export default function Footer() {
  const formattedDate = DATE_FORMATTER.format(new Date());

  return (
    <motion.footer 
      className="text-center mt-auto mb-8" 
      variants={footerVariants}
    >
      <p className="font-inter-bold">{formattedDate}</p>
      <p className="text-sm">Created by Ryan Estoque</p>
    </motion.footer>
  );
}
