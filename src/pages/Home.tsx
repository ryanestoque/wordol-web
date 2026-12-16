import { observer } from "mobx-react-lite";
import { ActionButton } from "@/components/common/ActionButton";
import Hero from "@/components/common/Hero";
import { Link } from "react-router-dom";

import HowToPlay from "@/components/common/HowToPlay";
import GameStats from "@/components/common/GameStats";
import PageLayout from "@/components/common/PageLayout";
import { motion, type Variants } from "framer-motion";
import Footer from "@/components/common/Footer";

const Home = observer(function Home() {
  const itemVariants: Variants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, type: "spring", stiffness: 100 } }
  };

  return(
    <PageLayout footer={<Footer />}>
      <div className="flex-1 flex flex-col items-center justify-center w-full mb-8">
        <Hero />
        <motion.div variants={itemVariants} className="flex flex-col gap-3 w-full max-w-[280px]">
          <ActionButton asChild>
            <Link to={"/game"}>
              Play
            </Link>
          </ActionButton>
          <GameStats />
          <HowToPlay />
          <ActionButton asChild variant="outline">
            <Link to={"/dictionary"}>
              Dictionary
            </Link>
          </ActionButton>
        </motion.div>
      </div>
    </PageLayout>
  );
});

export default Home;