# Dictionary Multi-Language Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Support multiple language translations for word definitions in the Dictionary Dialog.

**Architecture:** A Node.js script to automate translation and update `word_definitions.json` structure, plus UI updates in `Dictionary.tsx` to switch languages via pill buttons.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Node.js (fetch)

## Global Constraints
- Language codes used: `en`, `tl`, `es`, `ja`, `zh`.
- Fallbacks: If requested translation is missing, fallback to English (`en`). If English is missing, fallback to "Definition not available yet."
- The `translateDefinitions.cjs` script must support a `--mock` flag to bypass the actual API for safe local testing.

---

### Task 1: Translation Data Migration Script

**Files:**
- Create: `scripts/translateDefinitions.cjs`
- Modify: `word_definitions.json` (indirectly via script)

**Interfaces:**
- Consumes: Existing `word_definitions.json` (flat key-value)
- Produces: Updated `word_definitions.json` (nested by language code)

- [ ] **Step 1: Write the migration/translation script**

Create `scripts/translateDefinitions.cjs` that reads the JSON, translates via Gemini API, and writes it back. It implements a `--mock` flag to quickly mock translations without an API key.

```javascript
const fs = require("fs");
const path = require("path");

const DATA_PATH = path.join(__dirname, "../word_definitions.json");
const MOCK = process.argv.includes("--mock");
const API_KEY = process.env.GEMINI_API_KEY;

async function translate(word, enDef) {
  if (MOCK) {
    return {
      en: enDef,
      tl: `[MOCK Tagalog] ${enDef}`,
      es: `[MOCK Spanish] ${enDef}`,
      ja: `[MOCK Japanese] ${enDef}`,
      zh: `[MOCK Chinese] ${enDef}`,
    };
  }

  if (!API_KEY) throw new Error("GEMINI_API_KEY not set in environment");

  const prompt = `Translate the following English definition of the Cebuano word "${word}" into Tagalog, Spanish, Japanese, and Chinese.
English definition: "${enDef}"
Return ONLY a JSON object with keys: "tl", "es", "ja", "zh" and string values.`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  
  const data = await res.json();
  if (!data.candidates) throw new Error("Invalid API response: " + JSON.stringify(data));
  
  const text = data.candidates[0].content.parts[0].text.replace(/```json/g, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(text);
  return { en: enDef, ...parsed };
}

async function main() {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
  const keys = Object.keys(data);
  const result = {};

  for (const word of keys) {
    const val = data[word];
    if (typeof val === "string") {
      console.log(`Translating ${word}...`);
      try {
        result[word] = await translate(word, val);
      } catch (e) {
        console.error(`Failed ${word}: ${e.message}`);
        result[word] = { en: val };
      }
    } else {
      result[word] = val; // Already nested
    }
    // Rate limit real API
    if (!MOCK) await new Promise(r => setTimeout(r, 1000));
  }

  fs.writeFileSync(DATA_PATH, JSON.stringify(result, null, 2));
  console.log("Done.");
}

main();
```

- [ ] **Step 2: Run script in mock mode to test data structure transformation**

Run: `node scripts/translateDefinitions.cjs --mock`
Expected: `Translating...` logs. Check `word_definitions.json` to verify the structure changed from `"word": "def"` to `"word": {"en": "def", "tl": "[MOCK Tagalog] def", ...}`.

- [ ] **Step 3: Commit**

```bash
git add scripts/translateDefinitions.cjs word_definitions.json
git commit -m "feat: add translation script and migrate definition data"
```

---

### Task 2: Dictionary Multi-Language UI

**Files:**
- Modify: `src/pages/Dictionary.tsx`

**Interfaces:**
- Consumes: Nested `word_definitions.json`
- Produces: UI with language pills in dialog

- [ ] **Step 1: Update the Dictionary component**

Modify `src/pages/Dictionary.tsx` to handle the nested JSON, define the language options, state, and render the pill-shaped tabs in the dialog.

```tsx
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { motion, type Variants } from "framer-motion";
import PageLayout from "@/components/common/PageLayout";
import SuggestWord from "@/components/common/SuggestWord";
import words from "../../words.json";
import definitionsData from "../../word_definitions.json";

// --- Added for Multi-Language ---
type LangCode = "en" | "tl" | "es" | "ja" | "zh";
const LANG_NAMES: Record<LangCode, string> = {
  en: "English",
  tl: "Tagalog",
  es: "Español",
  ja: "日本語",
  zh: "中文"
};

type WordDefinition = string | Record<string, string>;
const allWords = (words as string[]).map((w) => w.toLowerCase()).sort();
const definitions = definitionsData as Record<string, WordDefinition>;
// --------------------------------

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
  const [lang, setLang] = useState<LangCode>("en"); // Added language state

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
          <Link
            to="/home"
            className="flex items-center justify-center w-10 h-10 rounded-xl hover:bg-muted transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-3xl font-martires-black tracking-wide uppercase leading-none">
              Diksyonaryo
            </h1>
          </div>
        </div>
      }
      headerRight={<SuggestWord context="header" />}
    >
      <div className="w-full flex-1 flex flex-col pb-4 pl-2.5 min-h-0">
        <div className="flex flex-col gap-6 flex-1 min-h-0 mt-6 lg:mt-0">
          <motion.div variants={itemVariants} initial="initial" animate="animate" className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder={`Search ${allWords.length} words...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 pr-10 h-12 rounded-xl font-inter-regular text-base bg-transparent border-border"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-muted transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </motion.div>

          {search.trim() && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-inter-regular text-sm text-muted-foreground -mt-2"
            >
              {filtered.length} result{filtered.length !== 1 ? "s" : ""} for &ldquo;{search.trim()}&rdquo;
            </motion.p>
          )}

          {letters.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="initial"
              animate="animate"
              className="flex flex-col gap-6 flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar pr-2 pb-12"
            >
              {letters.map((letter) => (
                <motion.section key={letter} variants={itemVariants}>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl font-martires-black text-foreground leading-none">
                      {letter}
                    </span>
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs font-inter-medium text-muted-foreground">
                      {grouped[letter].length}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-1.5 -mx-3">
                    {grouped[letter].map((word) => (
                      <button
                        key={word}
                        onClick={() => setSelectedWord(word)}
                        className="px-3 py-2.5 rounded-xl hover:bg-muted transition-colors cursor-pointer group text-left"
                      >
                        <span className="font-martires-semibold text-base uppercase tracking-wider text-foreground group-hover:text-foreground/80 transition-colors">
                          {word}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.section>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-16 gap-3 flex-1 overflow-y-auto custom-scrollbar pb-12"
            >
              <Search className="w-10 h-10 text-muted-foreground/40" />
              <p className="font-inter-semibold text-lg text-muted-foreground">
                No words found
              </p>
              <p className="font-inter-regular text-sm text-muted-foreground/70">
                Try a different search or suggest a new word above
              </p>
            </motion.div>
          )}
        </div>
      </div>

      <Dialog open={!!selectedWord} onOpenChange={(open) => !open && setSelectedWord(null)}>
        <DialogContent className="sm:max-w-md bg-background border-border">
          <DialogHeader>
            <DialogTitle className="text-2xl font-martires-black tracking-wide uppercase">
              {selectedWord}
            </DialogTitle>
          </DialogHeader>

          {/* Added Language Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mt-2 custom-scrollbar">
            {(Object.keys(LANG_NAMES) as LangCode[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1.5 text-sm rounded-full whitespace-nowrap transition-colors border cursor-pointer ${
                  lang === l
                    ? "bg-foreground text-background border-foreground font-inter-semibold shadow-sm"
                    : "bg-transparent text-muted-foreground border-border hover:bg-muted font-inter-medium"
                }`}
              >
                {LANG_NAMES[l]}
              </button>
            ))}
          </div>

          <DialogDescription className="font-inter-regular text-lg text-foreground mt-2">
            {(() => {
              if (!selectedWord || !definitions[selectedWord]) return "Definition not available yet.";
              const wordDef = definitions[selectedWord];
              if (typeof wordDef === "string") return wordDef; // Backwards compatible check
              return wordDef[lang] || wordDef.en || "Definition not available yet.";
            })()}
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
```

- [ ] **Step 2: Verify compiling**

Run: `npx tsc --noEmit`
Expected: PASS with no errors

- [ ] **Step 3: Commit**

```bash
git add src/pages/Dictionary.tsx
git commit -m "feat: add multi-language tabs to dictionary dialog"
```
