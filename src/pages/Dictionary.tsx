import { useState, useMemo, useRef, useEffect, useCallback, useDeferredValue, memo } from "react";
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

/** Reject blank values and unfinished [MOCK ...] translation markers */
function cleanDefinitionText(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed || /^\[MOCK\b/i.test(trimmed)) {
    return null;
  }
  return trimmed;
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
    const clean = cleanDefinitionText(wordDef);
    if (!clean) {
      return { text: "Definition not available yet.", isFallback: false, isMissing: true };
    }
    return { text: clean, isFallback: lang !== "en", isMissing: false };
  }
  const localized = cleanDefinitionText(wordDef[lang]);
  if (localized) {
    return { text: localized, isFallback: false, isMissing: false };
  }
  const english = cleanDefinitionText(wordDef.en);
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
    return lang === "en" ? cleanDefinitionText(wordDef) : null;
  }
  return cleanDefinitionText(wordDef[lang]);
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

const DictionaryEntryCard = memo(function DictionaryEntryCard({
  word,
  lang,
  onSelect,
}: DictionaryEntryCardProps) {
  const def = getWordDefinition(word, lang);
  const definitionLang = def.isMissing || def.isFallback ? "en" : lang;

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => onSelect(word)}
      className="h-auto w-full flex-col items-start justify-start gap-1.5 rounded-xl border-tile-border bg-transparent px-4 py-3 text-left whitespace-normal hover:border-foreground hover:bg-muted/50 dark:hover:bg-muted/50 cursor-pointer"
    >
      <span className="flex w-full items-center justify-between gap-2">
        <span
          lang="ceb"
          className="font-martires-black text-xl uppercase tracking-wider text-foreground leading-none"
        >
          {word}
        </span>
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/button:translate-x-0.5 group-hover/button:text-foreground"
          aria-hidden="true"
        />
      </span>
      <span
        lang={definitionLang}
        className={cn(
          "block font-inter-regular text-sm leading-snug line-clamp-2 text-muted-foreground break-words",
          def.isMissing && "italic"
        )}
      >
        {def.text}
        {def.isFallback && (
          <span className="ml-1.5 text-xs font-inter-medium uppercase tracking-wider text-muted-foreground">
            (EN)
          </span>
        )}
      </span>
    </Button>
  );
});

export default function Dictionary() {
  const [search, setSearch] = useState("");
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [lang, setLang] = useState<LangCode>(getInitialLang);
  const [showAlphaRightFade, setShowAlphaRightFade] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const alphaNavRef = useRef<HTMLElement>(null);
  const prevButtonRef = useRef<HTMLButtonElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Diksyonaryo — Wordol";
    return () => {
      document.title = previousTitle;
    };
  }, []);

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
  const deferredQuery = useDeferredValue(trimmedQuery);
  const normalizedQuery = deferredQuery.toLowerCase();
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

  const stepToPrevWord = useCallback(() => {
    if (!hasPrev) return;
    const nextIndex = selectedIndex - 1;
    const movedFromPrevButton = document.activeElement === prevButtonRef.current;
    setSelectedWord(filtered[nextIndex]);
    if (movedFromPrevButton && nextIndex === 0) {
      window.requestAnimationFrame(() => {
        nextButtonRef.current?.focus();
      });
    }
  }, [hasPrev, selectedIndex, filtered]);

  const stepToNextWord = useCallback(() => {
    if (!hasNext) return;
    const nextIndex = selectedIndex + 1;
    const movedFromNextButton = document.activeElement === nextButtonRef.current;
    setSelectedWord(filtered[nextIndex]);
    if (movedFromNextButton && nextIndex === filtered.length - 1) {
      window.requestAnimationFrame(() => {
        prevButtonRef.current?.focus();
      });
    }
  }, [hasNext, selectedIndex, filtered]);

  // Bind "/" once to focus the search field when browsing outside dialogs and form controls
  useEffect(() => {
    function handleFocusSearchKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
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

    window.addEventListener("keydown", handleFocusSearchKey);
    return () => window.removeEventListener("keydown", handleFocusSearchKey);
  }, []);

  // Bind ArrowLeft/ArrowRight only while the word detail dialog is open
  useEffect(() => {
    if (!selectedWord) return;

    function handleModalStepKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const active = document.activeElement as HTMLElement | null;
      if (
        active?.tagName === "INPUT" ||
        active?.tagName === "TEXTAREA" ||
        active?.tagName === "SELECT" ||
        active?.isContentEditable
      ) {
        return;
      }
      if (e.key === "ArrowLeft" && hasPrev) {
        e.preventDefault();
        stepToPrevWord();
      } else if (e.key === "ArrowRight" && hasNext) {
        e.preventDefault();
        stepToNextWord();
      }
    }

    window.addEventListener("keydown", handleModalStepKey);
    return () => window.removeEventListener("keydown", handleModalStepKey);
  }, [selectedWord, hasPrev, hasNext, stepToPrevWord, stepToNextWord]);

  // Show a soft right-edge fade on mobile while the A-Z strip has more letters off-screen
  const updateAlphaScrollFade = useCallback(() => {
    const nav = alphaNavRef.current;
    if (!nav) {
      setShowAlphaRightFade(false);
      return;
    }
    const remaining = nav.scrollWidth - nav.clientWidth - nav.scrollLeft;
    setShowAlphaRightFade(remaining > 4);
  }, []);

  useEffect(() => {
    const nav = alphaNavRef.current;
    if (deferredQuery || !nav) return;

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => {
        updateAlphaScrollFade();
      });
      observer.observe(nav);
      return () => observer.disconnect();
    }

    const frame = window.requestAnimationFrame(updateAlphaScrollFade);
    window.addEventListener("resize", updateAlphaScrollFade);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateAlphaScrollFade);
    };
  }, [deferredQuery, updateAlphaScrollFade]);

  function jumpToLetter(letter: string) {
    const target = document.getElementById(`letter-${letter}`);
    if (!target) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    target.focus({ preventScroll: true });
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
      <div className="w-full flex-1 flex flex-col min-h-0">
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
                  <InputGroupAddon align="inline-end" className="py-0 pr-1">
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
                      <SelectItem key={l} value={l} lang={l} className="min-h-11">
                        {LANG_NAMES[l]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
          </div>

          {/* A-Z quick-jump strip when browsing all words */}
          {!deferredQuery && (
            <nav
              ref={alphaNavRef}
              aria-label="Jump to letter"
              onScroll={updateAlphaScrollFade}
              style={
                showAlphaRightFade && !deferredQuery
                  ? {
                      maskImage: "linear-gradient(to right, black calc(100% - 28px), transparent)",
                      WebkitMaskImage:
                        "linear-gradient(to right, black calc(100% - 28px), transparent)",
                    }
                  : undefined
              }
              className="flex items-center gap-1 overflow-x-auto sm:overflow-visible overscroll-x-contain touch-pan-x custom-scrollbar p-1 pb-1.5 -mx-1 -mt-1 sm:flex-wrap"
            >
              {allLetters.map((letter) => (
                <Button
                  key={letter}
                  type="button"
                  variant="ghost"
                  onClick={() => jumpToLetter(letter)}
                  className="min-h-11 min-w-11 px-2.5 rounded-xl font-martires-bold text-sm uppercase cursor-pointer"
                >
                  {letter}
                </Button>
              ))}
            </nav>
          )}

          {/* Persistent live region for search result counts */}
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className={
              deferredQuery
                ? "font-inter-regular text-sm text-muted-foreground break-words"
                : "sr-only"
            }
          >
            {deferredQuery
              ? `${filtered.length} result${filtered.length !== 1 ? "s" : ""} for "${deferredQuery}" in Bisaya or ${LANG_NAMES[lang]}`
              : `Showing all ${allWords.length} Bisaya words.`}
          </p>

          {/* Word list: A-Z grouped when browsing, relevance-ranked grid when searching */}
          {filtered.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="flex flex-col gap-6 tall:flex-1 tall:overflow-y-auto tall:overflow-x-hidden custom-scrollbar px-1 pb-12"
            >
              {deferredQuery ? (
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
                  <section
                    key={letter}
                    id={`letter-${letter}`}
                    tabIndex={-1}
                    aria-labelledby={`letter-heading-${letter}`}
                    className="scroll-mt-2 outline-none"
                  >
                    <div className="sticky top-0 z-10 flex items-center gap-3 bg-background py-2 mb-2">
                      <h2
                        id={`letter-heading-${letter}`}
                        className="text-2xl font-martires-black text-foreground leading-none"
                      >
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
                  <EmptyDescription className="font-inter-regular text-sm break-words">
                    {isOverFiveLetterWordMiss
                      ? "Wordol's dictionary only includes 5-letter Bisaya words. Try a 5-letter word, search by meaning, or suggest one."
                      : `No Bisaya words or ${LANG_NAMES[lang]} meanings matched "${deferredQuery}".`}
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
          <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
            {selectedWord && selectedIndex >= 0
              ? `${selectedWord}, ${selectedIndex + 1} of ${filtered.length}`
              : ""}
          </p>
          <DialogHeader>
            <DialogTitle
              lang="ceb"
              className="text-3xl font-martires-black tracking-wide uppercase pr-12"
            >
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
                        ? "border-foreground bg-muted/60"
                        : "border-tile-border bg-transparent"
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
                      lang={translation ? code : "en"}
                      className={cn(
                        "font-inter-regular text-base leading-snug break-words",
                        translation ? "text-foreground" : "italic text-muted-foreground"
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
              ref={prevButtonRef}
              type="button"
              variant="outline"
              disabled={!hasPrev}
              onClick={stepToPrevWord}
              className="min-h-11 rounded-xl px-4 cursor-pointer"
            >
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Previous
            </Button>
            <Button
              ref={nextButtonRef}
              type="button"
              variant="outline"
              disabled={!hasNext}
              onClick={stepToNextWord}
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
