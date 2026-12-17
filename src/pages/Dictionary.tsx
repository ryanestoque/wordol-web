import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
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
import { motion } from "framer-motion";
import { ActionButton } from "@/components/common/ActionButton";
import PageLayout from "@/components/common/PageLayout";
import SuggestWord from "@/components/common/SuggestWord";
import { IconButton } from "@/components/common/IconButton";
import { cn } from "@/lib/utils";
import words from "../../words.json";
import definitionsData from "../../word_definitions.json";

type LangCode = "en" | "tl" | "es" | "ja" | "zh";

const LANG_STORAGE_KEY = "wordol:dictionary-lang";

const LANG_NAMES: Record<LangCode, string> = {
  en: "English",
  tl: "Filipino",
  es: "Español",
  ja: "日本語",
  zh: "中文",
};

const LANG_CODES = Object.keys(LANG_NAMES) as LangCode[];

type WordDefinition = string | Record<string, string>;
const allWords = (words as string[]).map((w) => w.toLowerCase()).sort();
const definitions = definitionsData as Record<string, WordDefinition>;

/** Read persisted dictionary language from localStorage safely */
function getInitialLang(): LangCode {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && (LANG_CODES as string[]).includes(saved)) {
      return saved as LangCode;
    }
  } catch {
    // Ignore storage access errors
  }
  return "en";
}

/** Resolve definition for a word in the target language with English fallback */
function getWordDefinition(
  word: string,
  lang: LangCode
): { text: string; isFallback: boolean; isMissing: boolean } {
  const wordDef = definitions[word];
  if (!wordDef) {
    return { text: "Definition not available yet.", isFallback: false, isMissing: true };
  }
  if (typeof wordDef === "string") {
    return { text: wordDef, isFallback: lang !== "en", isMissing: false };
  }
  const localized = wordDef[lang]?.trim();
  if (localized) {
    return { text: localized, isFallback: false, isMissing: false };
  }
  const english = wordDef.en?.trim();
  if (english) {
    return { text: english, isFallback: lang !== "en", isMissing: false };
  }
  return { text: "Definition not available yet.", isFallback: false, isMissing: true };
}

/** Resolve exact translation for a single language without fallback */
function getExactTranslation(word: string, lang: LangCode): string | null {
  const wordDef = definitions[word];
  if (!wordDef) return null;
  if (typeof wordDef === "string") {
    return lang === "en" ? wordDef : null;
  }
  const value = wordDef[lang]?.trim();
  return value || null;
}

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

const allGrouped = groupByLetter(allWords);
const allLetters = Object.keys(allGrouped).sort();

interface DictionaryEntryCardProps {
  word: string;
  lang: LangCode;
  onSelect: (word: string) => void;
}

function DictionaryEntryCard({ word, lang, onSelect }: DictionaryEntryCardProps) {
  const def = getWordDefinition(word, lang);

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => onSelect(word)}
      className="h-auto w-full flex-col items-start justify-start gap-1.5 rounded-xl border-border/25 bg-transparent px-4 py-3 text-left whitespace-normal hover:border-foreground/50 hover:bg-muted/50 dark:hover:bg-muted/40 cursor-pointer"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="font-martires-black text-xl uppercase tracking-wider text-foreground leading-none">
          {word}
        </span>
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover/button:translate-x-0.5 group-hover/button:text-foreground"
          aria-hidden="true"
        />
      </div>
      <p
        className={cn(
          "font-inter-regular text-sm leading-snug line-clamp-2",
          def.isMissing ? "italic text-muted-foreground/75" : "text-muted-foreground"
        )}
      >
        {def.text}
        {def.isFallback && (
          <span className="ml-1.5 text-xs font-inter-medium uppercase tracking-wider text-muted-foreground/75">
            (EN)
          </span>
        )}
      </p>
    </Button>
  );
}

export default function Dictionary() {
  const [search, setSearch] = useState("");
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [lang, setLang] = useState<LangCode>(getInitialLang);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleLangChange = useCallback((nextLang: string) => {
    const valid = nextLang as LangCode;
    setLang(valid);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, valid);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const trimmedQuery = search.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const isOverFiveLetterWordMiss = !/\s/.test(normalizedQuery) && normalizedQuery.length > 5;

  const filtered = useMemo(() => {
    if (!normalizedQuery) return allWords;

    const scored: Array<{ word: string; rank: number }> = [];
    for (const word of allWords) {
      if (word === normalizedQuery) {
        scored.push({ word, rank: 0 });
      } else if (word.startsWith(normalizedQuery)) {
        scored.push({ word, rank: 1 });
      } else if (word.includes(normalizedQuery)) {
        scored.push({ word, rank: 2 });
      } else {
        const def = getWordDefinition(word, lang);
        if (!def.isMissing && def.text.toLowerCase().includes(normalizedQuery)) {
          scored.push({ word, rank: 3 });
        }
      }
    }

    scored.sort((a, b) => a.rank - b.rank || a.word.localeCompare(b.word));
    return scored.map((entry) => entry.word);
  }, [normalizedQuery, lang]);

  const selectedIndex = selectedWord ? filtered.indexOf(selectedWord) : -1;
  const hasPrev = selectedIndex > 0;
  const hasNext = selectedIndex >= 0 && selectedIndex < filtered.length - 1;

  // Bind "/" to focus search when browsing and ArrowLeft/ArrowRight to step inside the detail dialog
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (selectedWord) {
        if (e.key === "ArrowLeft" && hasPrev) {
          e.preventDefault();
          setSelectedWord(filtered[selectedIndex - 1]);
        } else if (e.key === "ArrowRight" && hasNext) {
          e.preventDefault();
          setSelectedWord(filtered[selectedIndex + 1]);
        }
        return;
      }

      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const active = document.activeElement as HTMLElement | null;
        const isTyping =
          active?.tagName === "INPUT" ||
          active?.tagName === "TEXTAREA" ||
          active?.tagName === "SELECT" ||
          active?.isContentEditable;
        const dialogOpen = !!document.querySelector('[role="dialog"]');
        if (!isTyping && !dialogOpen) {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedWord, selectedIndex, hasPrev, hasNext, filtered]);

  function jumpToLetter(letter: string) {
    const target = document.getElementById(`letter-${letter}`);
    if (!target) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <PageLayout
      noScroll
      headerLeft={
        <div className="flex items-center gap-2 min-w-0">
          <IconButton asChild className="shrink-0">
            <Link to="/home" aria-label="Back to home" title="Back to home">
              <ArrowLeft aria-hidden="true" />
            </Link>
          </IconButton>
          <h1 className="text-2xl min-[360px]:text-3xl font-martires-black tracking-wide uppercase leading-none truncate">
            Diksyonaryo
          </h1>
        </div>
      }
      headerRight={<SuggestWord context="header" />}
    >
      <div className="w-full flex-1 flex flex-col pb-4 min-h-0">
        <div className="flex flex-col gap-4 flex-1 min-h-0">
          {/* Search & Language toolbar */}
          <div className="flex flex-col sm:flex-row gap-2.5">
              <InputGroup className="h-12 flex-1 rounded-xl bg-transparent border-border">
                <InputGroupAddon align="inline-start" className="pl-3">
                  <Search aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  ref={searchInputRef}
                  type="search"
                  aria-label="Search Bisaya dictionary"
                  placeholder={`Search ${allWords.length} Bisaya words or ${LANG_NAMES[lang]} meanings...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && search) {
                      e.preventDefault();
                      setSearch("");
                    }
                  }}
                  className="font-inter-regular text-base [&::-webkit-search-cancel-button]:appearance-none"
                />
                {search && (
                  <InputGroupAddon align="inline-end" className="pr-1">
                    <InputGroupButton
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label="Clear search"
                      title="Clear search"
                      onClick={() => {
                        setSearch("");
                        searchInputRef.current?.focus();
                      }}
                      className="min-h-11 min-w-11 rounded-xl cursor-pointer"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>

              <Select value={lang} onValueChange={handleLangChange}>
                <SelectTrigger
                  aria-label="Dictionary language"
                  className="data-[size=default]:h-12 w-full sm:w-44 rounded-xl bg-transparent border-border font-inter-medium text-sm cursor-pointer"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" align="end">
                  <SelectGroup>
                    {LANG_CODES.map((l) => (
                      <SelectItem key={l} value={l}>
                        {LANG_NAMES[l]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
          </div>

          {/* A-Z quick-jump strip when browsing all words */}
          {!trimmedQuery && (
            <nav
              aria-label="Jump to letter"
              className="flex items-center gap-1 overflow-x-auto custom-scrollbar pb-1 sm:flex-wrap"
            >
              {allLetters.map((letter) => (
                <Button
                  key={letter}
                  type="button"
                  variant="ghost"
                  onClick={() => jumpToLetter(letter)}
                  className="min-h-11 min-w-10 px-2.5 rounded-xl font-martires-bold text-sm uppercase cursor-pointer"
                >
                  {letter}
                </Button>
              ))}
            </nav>
          )}

          {/* Live search result count */}
          {trimmedQuery && (
            <p
              role="status"
              aria-live="polite"
              className="font-inter-regular text-sm text-muted-foreground"
            >
              {filtered.length} result{filtered.length !== 1 ? "s" : ""} for &ldquo;{trimmedQuery}&rdquo; in Bisaya or {LANG_NAMES[lang]}
            </p>
          )}

          {/* Word list: A-Z grouped when browsing, relevance-ranked grid when searching */}
          {filtered.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="flex flex-col gap-6 flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar px-1 pb-12"
            >
              {trimmedQuery ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2.5 pt-1">
                  {filtered.map((word) => (
                    <DictionaryEntryCard
                      key={word}
                      word={word}
                      lang={lang}
                      onSelect={setSelectedWord}
                    />
                  ))}
                </div>
              ) : (
                allLetters.map((letter) => (
                  <section key={letter} id={`letter-${letter}`} className="scroll-mt-1">
                    <div className="sticky top-0 z-10 flex items-center gap-3 bg-background py-2 mb-2">
                      <h2 className="text-2xl font-martires-black text-foreground leading-none">
                        {letter}
                      </h2>
                      <Separator className="flex-1" />
                      <span className="text-xs font-inter-medium text-muted-foreground">
                        {allGrouped[letter].length}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2.5">
                      {allGrouped[letter].map((word) => (
                        <DictionaryEntryCard
                          key={word}
                          word={word}
                          lang={lang}
                          onSelect={setSelectedWord}
                        />
                      ))}
                    </div>
                  </section>
                ))
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="flex flex-1 items-center justify-center py-8"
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
                    {isOverFiveLetterWordMiss
                      ? "Wordol's dictionary only includes 5-letter Bisaya words. Try a 5-letter word, search by meaning, or suggest one."
                      : `No Bisaya words or ${LANG_NAMES[lang]} meanings matched "${trimmedQuery}".`}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-md">
                  <ActionButton
                    variant="default"
                    onClick={() => {
                      setSearch("");
                      searchInputRef.current?.focus();
                    }}
                  >
                    Clear Search
                  </ActionButton>
                  <SuggestWord />
                </EmptyContent>
              </Empty>
            </motion.div>
          )}
        </div>
      </div>

      {/* All-5-languages comparison modal with Previous/Next stepping */}
      <Dialog open={!!selectedWord} onOpenChange={(open) => !open && setSelectedWord(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-3xl font-martires-black tracking-wide uppercase pr-12">
              {selectedWord}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Translations for {selectedWord}
            </DialogDescription>
          </DialogHeader>

          {selectedWord && (
            <div className="flex flex-col gap-2">
              {LANG_CODES.map((code) => {
                const translation = getExactTranslation(selectedWord, code);
                const isActive = code === lang;
                return (
                  <div
                    key={code}
                    className={cn(
                      "flex flex-col gap-0.5 rounded-xl border px-3.5 py-2.5",
                      isActive
                        ? "border-foreground/50 bg-muted/60"
                        : "border-border/20 bg-transparent"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-inter-semibold uppercase tracking-wider text-muted-foreground">
                        {LANG_NAMES[code]}
                      </span>
                      {isActive && (
                        <span className="text-xs font-inter-medium text-foreground">
                          Active
                        </span>
                      )}
                    </div>
                    <p
                      className={cn(
                        "font-inter-regular text-base leading-snug",
                        translation ? "text-foreground" : "italic text-muted-foreground/75"
                      )}
                    >
                      {translation ?? "Translation not available yet."}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <DialogFooter className="flex-row items-center justify-between gap-2 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={!hasPrev}
              onClick={() => hasPrev && setSelectedWord(filtered[selectedIndex - 1])}
              className="min-h-11 rounded-xl px-4 cursor-pointer"
            >
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!hasNext}
              onClick={() => hasNext && setSelectedWord(filtered[selectedIndex + 1])}
              className="min-h-11 rounded-xl px-4 cursor-pointer"
            >
              Next
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
