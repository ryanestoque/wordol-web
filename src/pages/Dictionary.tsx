import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { motion, type Variants } from "framer-motion";
import PageLayout from "@/components/common/PageLayout";
import SuggestWord from "@/components/common/SuggestWord";
import words from "../../words.json";
import definitionsData from "../../word_definitions.json";

type LangCode = "en" | "tl" | "es" | "ja" | "zh";
const LANG_NAMES: Record<LangCode, string> = {
  en: "English",
  tl: "Filipino",
  es: "Español",
  ja: "日本語",
  zh: "中文",
};

type WordDefinition = string | Record<string, string>;
const allWords = (words as string[]).map((w) => w.toLowerCase()).sort();
const definitions = definitionsData as Record<string, WordDefinition>;

/** Group a sorted word list by first letter */
function groupByLetter(wordList: string[]): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const word of wordList) {
    const letter = word[0].toUpperCase();
    if (!groups[letter]) groups[letter] = [];
    groups[letter].push(word);
  }
  return groups;
}

export default function Dictionary() {
  const [search, setSearch] = useState("");
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [lang, setLang] = useState<LangCode>("en");

  const filtered = useMemo(() => {
    if (!search.trim()) return allWords;
    const q = search.toLowerCase().trim();
    return allWords.filter((w) => w.includes(q));
  }, [search]);

  const grouped = useMemo(() => groupByLetter(filtered), [filtered]);
  const letters = Object.keys(grouped).sort();

  const containerVariants: Variants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: { staggerChildren: 0.04, delayChildren: 0.1 },
    },
  };

  const itemVariants: Variants = {
    initial: { opacity: 0, y: 12 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, type: "spring", stiffness: 120 },
    },
  };

  return (
    <PageLayout
      noScroll
      headerLeft={
        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11 rounded-xl shrink-0"
          >
            <Link to="/home" aria-label="Back to home">
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
          </Button>
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-3xl font-martires-black tracking-wide uppercase leading-none">
              Diksyonaryo
            </h1>
          </div>
        </div>
      }
      headerRight={<SuggestWord context="header" />}
    >
      {/* Full-width wrapper */}
      <div className="w-full flex-1 flex flex-col pb-4 pl-2.5 min-h-0">
        {/* MAIN COLUMN — search + word list */}
        <div className="flex flex-col gap-6 flex-1 min-h-0 mt-6 lg:mt-0">
          {/* Search bar */}
          <motion.div variants={itemVariants} initial="initial" animate="animate">
            <InputGroup className="h-12 rounded-xl bg-transparent border-border">
              <InputGroupAddon align="inline-start">
                <Search aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="text"
                placeholder={`Search ${allWords.length} words...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="font-inter-regular text-base"
              />
              {search && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    className="cursor-pointer"
                  >
                    <X aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
          </motion.div>

          {/* Search result count */}
          {search.trim() && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-inter-regular text-sm text-muted-foreground -mt-2"
            >
              {filtered.length} result{filtered.length !== 1 ? "s" : ""} for &ldquo;{search.trim()}&rdquo;
            </motion.p>
          )}

          {/* Word list — grouped by letter */}
          {letters.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="initial"
              animate="animate"
              className="flex flex-col gap-6 flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar pr-2 pb-12"
            >
              {letters.map((letter) => (
                <motion.section key={letter} variants={itemVariants}>
                  {/* Letter header */}
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl font-martires-black text-foreground leading-none">
                      {letter}
                    </span>
                    <Separator className="flex-1" />
                    <span className="text-xs font-inter-medium text-muted-foreground">
                      {grouped[letter].length}
                    </span>
                  </div>

                  {/* Words in group — more cols on wider screens */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-1.5 -mx-3">
                    {grouped[letter].map((word) => (
                      <Button
                        key={word}
                        type="button"
                        variant="ghost"
                        onClick={() => setSelectedWord(word)}
                        className="h-auto justify-start px-3 py-2.5 rounded-xl cursor-pointer font-martires-semibold text-base uppercase tracking-wider text-foreground hover:text-foreground/80"
                      >
                        {word}
                      </Button>
                    ))}
                  </div>
                </motion.section>
              ))}
            </motion.div>
          ) : (
            /* Empty state */
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-1 items-center justify-center py-12"
            >
              <Empty className="border-0">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Search aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle className="font-inter-semibold text-lg">
                    No words found
                  </EmptyTitle>
                  <EmptyDescription className="font-inter-regular text-sm">
                    Try a different search or suggest a new word above
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </motion.div>
          )}
        </div>
      </div>

      <Dialog open={!!selectedWord} onOpenChange={(open) => !open && setSelectedWord(null)}>
        <DialogContent className="sm:max-w-md bg-background border-border">
          <DialogHeader>
            <DialogTitle className="text-3xl font-martires-black tracking-wide uppercase">
              {selectedWord}
            </DialogTitle>
            <DialogDescription className="font-inter-regular text-lg text-foreground mt-2">
              {(() => {
                if (!selectedWord || !definitions[selectedWord]) return "Definition not available yet.";
                const wordDef = definitions[selectedWord];
                if (typeof wordDef === "string") return wordDef;
                return wordDef[lang] || wordDef.en || "Definition not available yet.";
              })()}
            </DialogDescription>
          </DialogHeader>

          <Field orientation="horizontal" className="w-fit items-center gap-3 mt-2">
            <FieldLabel
              htmlFor="lang-select"
              className="text-sm font-inter-medium text-muted-foreground whitespace-nowrap"
            >
              Translate to:
            </FieldLabel>
            <Select value={lang} onValueChange={(val) => setLang(val as LangCode)}>
              <SelectTrigger id="lang-select" className="w-36 rounded-lg font-inter-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {(Object.keys(LANG_NAMES) as LangCode[]).map((l) => (
                    <SelectItem key={l} value={l}>
                      {LANG_NAMES[l]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
