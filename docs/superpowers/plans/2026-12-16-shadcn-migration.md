# shadcn/ui Chrome Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate all non-gameplay UI chrome across `src/pages/` and `src/components/common/` to modern shadcn/ui (`radix-rhea`) primitives while preserving Wordol's "Bisaya Broadsheet" visual identity (`DESIGN.md`).

**Architecture:** Install 7 modern shadcn/ui primitives via CLI (`select`, `avatar`, `field`, `input-group`, `empty`, `skeleton`, `spinner`), activate already-installed `label` and `separator`, remove unused legacy `form.tsx`, and refactor 8 source files in isolated feature batches without touching existing `src/components/ui/*` files or bespoke gameplay components (`Grid`, `Keyboard`).

**Tech Stack:** React 19, TypeScript ~5.9, Vite 7, Tailwind CSS v4, shadcn/ui (`radix-rhea` + `radix-ui` + `lucide-react`), React Hook Form + Zod, Framer Motion, MobX, SWR, Sonner.

## Global Constraints

- Follow `DESIGN.md` ("The Bisaya Broadsheet"): monochrome ink-on-paper chrome (`--background`, `--foreground`, `--muted`, `--border`, `--popover`), Martires display headings + Inter body/labels, flat page surfaces (no drop shadows outside modals), and chrome radii (`rounded-2xl` CTAs, `rounded-xl` search/chips, `rounded-3xl` modals).
- Never modify existing generated files in `src/components/ui/*` (except removing unused `src/components/ui/form.tsx`), preserving custom Framer Motion in `dialog.tsx` and `alert-dialog.tsx`.
- Keep gameplay/layout components untouched: `Grid.tsx`, `Keyboard.tsx`, `Hero.tsx`, `Footer.tsx`, `PageLayout.tsx`, `GameHeader.tsx`.
- Use `@/` path alias for all internal imports.
- Follow shadcn v4 rules: semantic colors only (no manual `dark:` overrides), `flex flex-col gap-*` (no `space-y-*`), `size-*` for equal width/height, `cn()` for conditional classes, `data-icon="inline-start"` on icons inside `Button`, `SelectGroup` inside `SelectContent`, `AvatarFallback` inside `Avatar`, `DialogTitle` + `DialogDescription` in every `Dialog`, `min-h-11 min-w-11` (`44×44px`) + `aria-label` on every icon-only header `Button`.
- Zero changes to Firebase Auth, Firestore queries, SWR hooks, MobX `PuzzleStore`, or Zod schemas.
- After every task, run `npm run lint` and `npm run build` and confirm exit code 0 before committing.

---

## File Structure

- **Create (via shadcn CLI):**
  - `src/components/ui/select.tsx`
  - `src/components/ui/avatar.tsx`
  - `src/components/ui/field.tsx`
  - `src/components/ui/input-group.tsx`
  - `src/components/ui/empty.tsx`
  - `src/components/ui/skeleton.tsx`
  - `src/components/ui/spinner.tsx`
- **Delete:**
  - `src/components/ui/form.tsx` (unused legacy RHF wrapper)
- **Modify:**
  - `src/pages/Dictionary.tsx`
  - `src/components/common/GameSettings.tsx`
  - `src/components/common/SuggestWordForm.tsx`
  - `src/components/common/SuggestWord.tsx`
  - `src/components/common/GameStats.tsx`
  - `src/components/common/HowToPlay.tsx`
  - `src/pages/Login.tsx`
  - `src/components/common/ProtectedRoute.tsx`

---

### Task 1: Install New shadcn/ui Primitives and Remove Unused `form.tsx`

**Files:**
- Create: `src/components/ui/select.tsx`, `src/components/ui/avatar.tsx`, `src/components/ui/field.tsx`, `src/components/ui/input-group.tsx`, `src/components/ui/empty.tsx`, `src/components/ui/skeleton.tsx`, `src/components/ui/spinner.tsx`
- Delete: `src/components/ui/form.tsx`

**Interfaces:**
- Consumes: `components.json` (`style: "radix-rhea"`, `iconLibrary: "lucide"`, `aliases.ui: "@/components/ui"`)
- Produces: Generated shadcn/ui exports consumed by Tasks 2–6:
  - `@/components/ui/select`: `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectItem`
  - `@/components/ui/avatar`: `Avatar`, `AvatarImage`, `AvatarFallback`
  - `@/components/ui/field`: `FieldGroup`, `Field`, `FieldLabel`, `FieldError`
  - `@/components/ui/input-group`: `InputGroup`, `InputGroupAddon`, `InputGroupInput`, `InputGroupButton`
  - `@/components/ui/empty`: `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`
  - `@/components/ui/skeleton`: `Skeleton`
  - `@/components/ui/spinner`: `Spinner`

- [ ] **Step 1: Add the 7 shadcn/ui primitives via CLI**

Run:
```powershell
npx shadcn@latest add select avatar field input-group empty skeleton spinner --yes
```
Expected: All 7 files created in `src/components/ui/` with no overwrite of existing `dialog.tsx`, `alert-dialog.tsx`, `button.tsx`, `input.tsx`, `label.tsx`, `separator.tsx`, `sonner.tsx`, or `switch.tsx`.

- [ ] **Step 2: Review generated files for `lucide-react` and `@/` aliases**

Inspect each newly generated file in `src/components/ui/` (`select.tsx`, `avatar.tsx`, `field.tsx`, `input-group.tsx`, `empty.tsx`, `skeleton.tsx`, `spinner.tsx`) to verify:
1. All internal imports use `@/lib/utils` and `@/components/ui/...`.
2. Icons are imported from `lucide-react`.
3. `git diff src/components/ui/` shows no unintended modifications to existing `ui/` files.

- [ ] **Step 3: Remove unused `src/components/ui/form.tsx`**

Run:
```powershell
Remove-Item src/components/ui/form.tsx
```
Verify nothing imports it:
```powershell
Select-String -Path src/**/* -Pattern "components/ui/form" -ErrorAction SilentlyContinue
```
Expected: No matches.

- [ ] **Step 4: Run lint and production build**

Run:
```powershell
npm run lint; if ($?) { npm run build }
```
Expected: Both commands exit with code 0.

- [ ] **Step 5: Commit**

```powershell
git add src/components/ui/ package.json package-lock.json
git commit -m "chore: add shadcn/ui primitives and remove unused form.tsx"
```

---

### Task 2: Migrate `Dictionary.tsx` to shadcn/ui

**Files:**
- Modify: `src/pages/Dictionary.tsx:1-223`

**Interfaces:**
- Consumes: `Button` (`@/components/ui/button`), `InputGroup`, `InputGroupAddon`, `InputGroupInput`, `InputGroupButton` (`@/components/ui/input-group`), `Separator` (`@/components/ui/separator`), `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription` (`@/components/ui/empty`), `Field`, `FieldLabel` (`@/components/ui/field`), `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectItem` (`@/components/ui/select`), `Dialog` (`@/components/ui/dialog`)
- Produces: Default export `Dictionary` page component with identical routing, search, letter-grouping, and multi-language definition modal behavior.

- [ ] **Step 1: Update `src/pages/Dictionary.tsx`**

Replace the contents of `src/pages/Dictionary.tsx` with:

```tsx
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
```

- [ ] **Step 2: Run lint and production build**

Run:
```powershell
npm run lint; if ($?) { npm run build }
```
Expected: Both exit with code 0.

- [ ] **Step 3: Commit**

```powershell
git add src/pages/Dictionary.tsx
git commit -m "refactor(dictionary): migrate chrome to shadcn/ui primitives"
```

---

### Task 3: Migrate `GameSettings.tsx` to shadcn/ui

**Files:**
- Modify: `src/components/common/GameSettings.tsx:1-237`

**Interfaces:**
- Consumes: `Avatar`, `AvatarImage`, `AvatarFallback` (`@/components/ui/avatar`), `Label` (`@/components/ui/label`), `Button` (`@/components/ui/button`), `Switch` (`@/components/ui/switch`), `Dialog` (`@/components/ui/dialog`), `AlertDialog` (`@/components/ui/alert-dialog`)
- Produces: Default export `GameSettings` component (no props) with identical auth-aware behavior (direct theme toggle when logged out, settings modal with profile + dark mode + logout confirmation when logged in).

- [ ] **Step 1: Update `src/components/common/GameSettings.tsx`**

Replace `src/components/common/GameSettings.tsx` with:

```tsx
import { Settings, LogOut, Moon, Sun } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";

export default function GameSettings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [showClearStatsAlert, setShowClearStatsAlert] = useState(false);
  // Dark mode state — persisted in localStorage
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  async function handleLogout() {
    try {
      await signOut(auth);
      toast.success("Logged out successfully!");
      navigate("/login");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to log out";
      toast.error(message);
    }
  }

  async function handleClearStats() {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        stats: {
          gamesPlayed: 0,
          wins: 0,
          currentStreak: 0,
          maxStreak: 0,
        },
      });
      toast.success("Statistics cleared!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to clear statistics";
      toast.error(message);
    }
  }

  if (!user) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        aria-pressed={darkMode}
        onClick={() => setDarkMode((prev) => !prev)}
        className="cursor-pointer min-h-11 min-w-11"
      >
        {darkMode ? (
          <Sun className="size-5 md:size-6" aria-hidden="true" />
        ) : (
          <Moon className="size-5 md:size-6" aria-hidden="true" />
        )}
      </Button>
    );
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open settings"
            className="cursor-pointer min-h-11 min-w-11"
          >
            <Settings className="size-5 md:size-6" aria-hidden="true" />
          </Button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-sm w-[90vw] rounded-2xl p-6">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-3xl font-martires-black tracking-wide">
              SETTINGS
            </DialogTitle>
            <DialogDescription className="sr-only">
              Manage your appearance and account settings.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-1">
            {/* User profile card */}
            <div className="flex items-center gap-3 mb-6">
              <Avatar className="size-12 shrink-0 border border-border">
                <AvatarImage
                  src={user.photoURL ?? undefined}
                  alt={user.displayName ?? "User"}
                />
                <AvatarFallback className="bg-primary text-primary-foreground font-inter-bold text-xl">
                  {user.displayName?.[0] ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <p className="font-inter-semibold text-sm truncate leading-tight">
                  {user.displayName ?? "User"}
                </p>
                <p className="font-inter-regular text-xs text-muted-foreground truncate leading-tight">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Dark Mode row */}
            <div className="flex items-center justify-between py-3 px-1">
              <div className="flex items-center gap-3">
                <Moon className="size-4 text-muted-foreground" aria-hidden="true" />
                <Label htmlFor="dark-mode" className="font-inter-medium text-sm cursor-pointer">
                  Dark Mode
                </Label>
              </div>
              <Switch
                id="dark-mode"
                checked={darkMode}
                onCheckedChange={setDarkMode}
              />
            </div>

            {/* Logout */}
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setOpen(false);
                setShowLogoutAlert(true);
              }}
              className="w-full justify-start gap-3 py-3 px-2 h-auto rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer mt-1 font-inter-medium text-sm"
            >
              <LogOut data-icon="inline-start" aria-hidden="true" />
              Log Out
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showClearStatsAlert} onOpenChange={setShowClearStatsAlert}>
        <AlertDialogContent className="rounded-2xl w-[90vw] sm:max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-martires-black text-3xl tracking-wide">
              CLEAR STATISTICS?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-inter-regular text-foreground text-base mt-2">
              Are you sure you want to clear your statistics? This action will reset your games played, wins, and streaks to zero.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-inter-medium cursor-pointer rounded-xl">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleClearStats} className="font-inter-medium cursor-pointer rounded-xl">
              Clear Statistics
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showLogoutAlert} onOpenChange={setShowLogoutAlert}>
        <AlertDialogContent className="rounded-2xl w-[90vw] sm:max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-martires-black text-3xl tracking-wide">
              LOG OUT?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-inter-regular text-foreground text-base mt-2">
              Are you sure you want to log out of your account?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-inter-medium cursor-pointer rounded-xl">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout} className="font-inter-medium cursor-pointer rounded-xl">
              Log Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
```

- [ ] **Step 2: Run lint and production build**

Run:
```powershell
npm run lint; if ($?) { npm run build }
```
Expected: Both exit with code 0.

- [ ] **Step 3: Commit**

```powershell
git add src/components/common/GameSettings.tsx
git commit -m "refactor(settings): migrate avatar, label, and logout button to shadcn/ui"
```

---

### Task 4: Migrate `SuggestWordForm.tsx` and `SuggestWord.tsx`

**Files:**
- Modify: `src/components/common/SuggestWordForm.tsx:1-317`
- Modify: `src/components/common/SuggestWord.tsx:1-58`

**Interfaces:**
- Consumes: `FieldGroup`, `Field`, `FieldLabel`, `FieldError` (`@/components/ui/field`), `Skeleton` (`@/components/ui/skeleton`), `Spinner` (`@/components/ui/spinner`), `Button` (`@/components/ui/button`), `Input` (`@/components/ui/input`), `Dialog` (`@/components/ui/dialog`), `cn` (`@/lib/utils`)
- Produces: Default exports `SuggestWordForm` (`{ mode: "inline" | "dialog"; onReset?: () => void }`) and `SuggestWord` (`{ context?: string }`).

- [ ] **Step 1: Update `src/components/common/SuggestWordForm.tsx`**

Replace `src/components/common/SuggestWordForm.tsx` with:

```tsx
import { CheckCircle2, Clock, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { collection, addDoc, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { toast } from "sonner";
import words from "../../../words.json";

const DAILY_LIMIT = 5;

const lowercasedWords = (words as string[]).map((w) => w.toLowerCase());

const suggestWordSchema = z.object({
  word: z
    .string()
    .transform((val) => val.toLowerCase().trim())
    .pipe(
      z
        .string()
        .min(5, "Must be exactly 5 letters")
        .max(5, "Must be exactly 5 letters")
        .regex(/^[a-z]+$/, "Letters only — no numbers or symbols")
    )
    .refine((val) => !lowercasedWords.includes(val), {
      message: "This word already exists in the word list!",
    }),
});

type SuggestWordFormValues = z.input<typeof suggestWordSchema>;

function getTimeUntilMidnight(): string {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const diffMs = midnight.getTime() - now.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

interface SuggestWordFormProps {
  mode: "inline" | "dialog";
  /** Called after the dialog should close (only relevant for dialog mode) */
  onReset?: () => void;
}

export default function SuggestWordForm({ mode, onReset }: SuggestWordFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [usedToday, setUsedToday] = useState(0);
  const [loadingQuota, setLoadingQuota] = useState(true);
  const [timeUntilReset, setTimeUntilReset] = useState(getTimeUntilMidnight());

  const remaining = DAILY_LIMIT - usedToday;
  const isLimitReached = remaining <= 0;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SuggestWordFormValues>({
    resolver: zodResolver(suggestWordSchema),
    defaultValues: { word: "" },
    mode: "onChange",
  });

  // Tick the time-until-reset every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeUntilReset(getTimeUntilMidnight());
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Fetch today's usage count on mount
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setLoadingQuota(false);
      return;
    }

    setLoadingQuota(true);
    const suggestionsRef = collection(db, "word_suggestions");
    const userQuery = query(suggestionsRef, where("suggestedBy", "==", user.uid));

    getDocs(userQuery).then((snapshot) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let count = 0;
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.suggestedAt && data.suggestedAt.toDate() >= today) {
          count++;
        }
      });
      setUsedToday(count);
      setLoadingQuota(false);
    });
  }, []);

  function handleFormReset() {
    reset();
    setSubmitted(false);
    onReset?.();
  }

  async function onSubmit(data: SuggestWordFormValues) {
    const user = auth.currentUser;
    if (!user) {
      toast.error("You must be logged in to suggest a word.");
      return;
    }

    const word = data.word.toLowerCase().trim();
    setSubmitting(true);

    try {
      const suggestionsRef = collection(db, "word_suggestions");

      // Check if word already suggested by anyone
      const dupeQuery = query(suggestionsRef, where("word", "==", word));
      const dupeSnapshot = await getDocs(dupeQuery);
      if (!dupeSnapshot.empty) {
        toast.error("This word has already been suggested!");
        setSubmitting(false);
        return;
      }

      // Re-check daily limit server-side before writing
      const userQuery = query(suggestionsRef, where("suggestedBy", "==", user.uid));
      const userSnapshot = await getDocs(userQuery);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let suggestionsToday = 0;
      userSnapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.suggestedAt && d.suggestedAt.toDate() >= today) suggestionsToday++;
      });

      if (suggestionsToday >= DAILY_LIMIT) {
        setUsedToday(DAILY_LIMIT);
        toast.error("Daily limit reached! Come back tomorrow.");
        setSubmitting(false);
        return;
      }

      await addDoc(suggestionsRef, {
        word,
        suggestedBy: user.uid,
        suggestedByEmail: user.email ?? "unknown",
        suggestedAt: serverTimestamp(),
        status: "pending",
      });

      setUsedToday((prev) => prev + 1);
      setSubmitted(true);
      toast.success("Salamat! Word submitted for review. 🙌");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to submit suggestion.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  // Dot indicators for the quota bar
  function QuotaDots() {
    return (
      <div className="flex gap-1.5">
        {Array.from({ length: DAILY_LIMIT }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-2 flex-1 rounded-full transition-all duration-300",
              i < usedToday
                ? usedToday >= DAILY_LIMIT
                  ? "bg-destructive"
                  : "bg-foreground"
                : "bg-muted"
            )}
          />
        ))}
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="size-24 rounded-full bg-muted flex items-center justify-center">
          <CheckCircle2 className="size-9 text-foreground" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-4 text-center">
          <p className="font-inter-semibold text-xl">Word submitted!</p>
          <p className="font-inter-regular text-foreground text-sm">
            Our team will review your suggestion and add it to the word list if it&apos;s a valid Bisaya word. Daghang salamat sa imong tabang!
          </p>
        </div>
        {!isLimitReached && (
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer mt-1 rounded-2xl"
            onClick={handleFormReset}
          >
            Suggest Another Word
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Daily Quota Card */}
      <div className="rounded-2xl py-4 bg-transparent">
        {loadingQuota ? (
          <div className="flex flex-col gap-2" aria-label="Checking your quota">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3.5 w-14" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isLimitReached ? (
                  <Clock className="size-4 text-destructive" aria-hidden="true" />
                ) : (
                  <Flame className="size-4 text-foreground" aria-hidden="true" />
                )}
                <span
                  className={cn(
                    "font-inter-semibold text-sm",
                    isLimitReached ? "text-destructive" : "text-foreground"
                  )}
                >
                  {isLimitReached
                    ? "Daily limit reached"
                    : `${remaining} suggestion${remaining !== 1 ? "s" : ""} left today`}
                </span>
              </div>
              <span className="font-inter-regular text-xs text-muted-foreground">
                {usedToday}/{DAILY_LIMIT} used
              </span>
            </div>
            <QuotaDots />
            {isLimitReached && (
              <p className="font-inter-regular text-xs text-destructive flex items-center gap-1 mt-0.5">
                Resets in {timeUntilReset}
              </p>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {!isLimitReached && (
          <FieldGroup className="gap-3">
            {mode === "dialog" && (
              <p className="font-inter-regular text-sm text-foreground">
                Know a 5-letter Bisaya word that&apos;s not in our list? Type it below!
              </p>
            )}

            <Field data-invalid={!!errors.word || undefined}>
              <FieldLabel htmlFor="suggest-word-input" className="sr-only">
                5-letter Bisaya word
              </FieldLabel>
              <Input
                id="suggest-word-input"
                {...register("word")}
                placeholder="e.g. BABOY"
                maxLength={5}
                autoComplete="off"
                autoCapitalize="characters"
                disabled={isLimitReached}
                aria-invalid={!!errors.word}
                className="text-center font-martires-black text-2xl uppercase tracking-[0.3em] h-14 rounded-xl bg-transparent border-border"
              />
              {errors.word?.message && (
                <FieldError className="font-inter-medium">
                  {errors.word.message}
                </FieldError>
              )}
            </Field>
          </FieldGroup>
        )}

        <Button
          type="submit"
          variant="default"
          disabled={submitting || isLimitReached || loadingQuota}
          aria-busy={submitting}
          className="cursor-pointer w-full h-12 rounded-2xl text-base"
        >
          {submitting ? (
            <>
              <Spinner data-icon="inline-start" />
              Submitting...
            </>
          ) : isLimitReached ? (
            `Come back in ${timeUntilReset}`
          ) : (
            "Submit Suggestion"
          )}
        </Button>
      </form>
    </>
  );
}
```

- [ ] **Step 2: Update `src/components/common/SuggestWord.tsx`**

Replace `src/components/common/SuggestWord.tsx` with:

```tsx
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import SuggestWordForm from "./SuggestWordForm";

export default function SuggestWord({ context }: { context?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {context === "header" ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Suggest a word"
            className="cursor-pointer min-h-11 min-w-11"
          >
            <MessageSquarePlus className="size-5 md:size-6" aria-hidden="true" />
          </Button>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="cursor-pointer w-full py-6 text-base rounded-2xl"
          >
            Suggest a Word
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black uppercase tracking-wide text-left">
            SUGGEST A WORD
          </DialogTitle>
          <DialogDescription className="text-base text-foreground font-inter-regular text-left">
            Help grow the Bisaya word list
          </DialogDescription>
        </DialogHeader>

        <SuggestWordForm mode="dialog" onReset={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 3: Run lint and production build**

Run:
```powershell
npm run lint; if ($?) { npm run build }
```
Expected: Both exit with code 0.

- [ ] **Step 4: Commit**

```powershell
git add src/components/common/SuggestWordForm.tsx src/components/common/SuggestWord.tsx
git commit -m "refactor(suggest-word): migrate form to shadcn Field, Skeleton, and Spinner"
```

---

### Task 5: Migrate `GameStats.tsx` and `HowToPlay.tsx`

**Files:**
- Modify: `src/components/common/GameStats.tsx:1-82`
- Modify: `src/components/common/HowToPlay.tsx:1-121`

**Interfaces:**
- Consumes: `Skeleton` (`@/components/ui/skeleton`), `Separator` (`@/components/ui/separator`), `Button` (`@/components/ui/button`), `Dialog`, `DialogContent`, `DialogDescription`, `DialogHeader`, `DialogTitle`, `DialogTrigger` (`@/components/ui/dialog`), `cn` (`@/lib/utils`)
- Produces: Default exports `GameStats` (`{ context?: string }`) and `HowToPlay` (`{ context?: "header" | "secondary" | string }`).

- [ ] **Step 1: Update `src/components/common/GameStats.tsx`**

Replace `src/components/common/GameStats.tsx` with:

```tsx
import { ChartNoAxesColumnIncreasing } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import useSWR from "swr";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function GameStats({ context }: { context?: string }) {
  const { user } = useAuth();

  const { data: stats, isLoading } = useSWR(
    user ? `users/${user.uid}` : null,
    async (key: string) => {
      const snap = await getDoc(doc(db, "users", key.split("/")[1]));
      if (snap.exists() && snap.data().stats) {
        return snap.data().stats as {
          gamesPlayed: number;
          wins: number;
          currentStreak: number;
          maxStreak: number;
        };
      }
      return { gamesPlayed: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
    }
  );

  const safeStats = stats ?? { gamesPlayed: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
  const losses = safeStats.gamesPlayed - safeStats.wins;
  const winrate =
    safeStats.gamesPlayed > 0
      ? Math.round((safeStats.wins / safeStats.gamesPlayed) * 100)
      : 0;

  return (
    <Dialog>
      {context === "header" ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="View statistics"
            className="cursor-pointer min-h-11 min-w-11"
          >
            <ChartNoAxesColumnIncreasing className="size-5 md:size-6" aria-hidden="true" />
          </Button>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="cursor-pointer w-full py-6 text-base rounded-2xl"
          >
            My Stats
          </Button>
        </DialogTrigger>
      )}

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-3xl font-martires-black">MY STATS</DialogTitle>
          <DialogDescription className="sr-only">
            Your Wordol gameplay statistics.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-row mt-2 justify-evenly items-center flex-wrap gap-4">
          <div className="flex flex-col items-center gap-1">
            {isLoading ? (
              <Skeleton className="h-10 w-12" />
            ) : (
              <p className="font-inter-semibold text-4xl">{safeStats.gamesPlayed}</p>
            )}
            <p className="font-inter-medium text-sm text-muted-foreground">Games</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            {isLoading ? (
              <Skeleton className="h-10 w-12" />
            ) : (
              <p className="font-inter-semibold text-4xl">{safeStats.wins}</p>
            )}
            <p className="font-inter-medium text-sm text-muted-foreground">Win/s</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            {isLoading ? (
              <Skeleton className="h-10 w-12" />
            ) : (
              <p className="font-inter-semibold text-4xl">{losses}</p>
            )}
            <p className="font-inter-medium text-sm text-muted-foreground">Loss/es</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            {isLoading ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              <p className="font-inter-semibold text-4xl">{`${winrate}%`}</p>
            )}
            <p className="font-inter-medium text-sm text-muted-foreground">Winrate</p>
          </div>
          <div className="flex flex-row items-center justify-center w-full mt-4 gap-12">
            <div className="flex flex-col items-center gap-1">
              {isLoading ? (
                <Skeleton className="h-10 w-12" />
              ) : (
                <p className="font-inter-semibold text-4xl">{safeStats.currentStreak}</p>
              )}
              <p className="font-inter-medium text-sm text-muted-foreground">Current Streak</p>
            </div>
            <div className="flex flex-col items-center gap-1">
              {isLoading ? (
                <Skeleton className="h-10 w-12" />
              ) : (
                <p className="font-inter-semibold text-4xl">{safeStats.maxStreak}</p>
              )}
              <p className="font-inter-medium text-sm text-muted-foreground">Max Streak</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 2: Update `src/components/common/HowToPlay.tsx`**

Replace `src/components/common/HowToPlay.tsx` with:

```tsx
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { HelpCircle } from "lucide-react";

export default function HowToPlay({ context }: { context?: "header" | "secondary" | string }) {
  return (
    <Dialog>
      {context === "header" ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="How to play"
            className="cursor-pointer min-h-11 min-w-11"
          >
            <HelpCircle className="size-5 md:size-6" aria-hidden="true" />
          </Button>
        </DialogTrigger>
      ) : context === "secondary" ? (
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer h-12 px-6 rounded-2xl text-base font-inter-medium w-full"
          >
            How to Play
          </Button>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="cursor-pointer w-full py-6 text-base rounded-2xl"
          >
            How to Play?
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-4xl font-martires-black uppercase tracking-wider text-left">
            HOW TO PLAY?
          </DialogTitle>
          <DialogDescription className="text-2xl font-martires-regular uppercase text-left text-foreground">
            Guess the Bisaya word in 6 tries.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 text-base font-inter-regular">
          <ul className="list-disc pl-5 flex flex-col gap-3">
            <li>Each guess must be a valid 5-letter Bisaya word.</li>
            <li>The cell colors will change to display how close you are to the secret Bisaya word.</li>
          </ul>

          <h3 className="font-inter-bold text-lg">Examples</h3>

          {/* Example 1 */}
          <div className="flex flex-col gap-2">
            <div className="flex gap-1.5">
              <Cell letter="b" />
              <Cell letter="u" status="correct" />
              <Cell letter="k" />
              <Cell letter="o" />
              <Cell letter="g" />
            </div>
            <p>
              <strong>U</strong> is in the word and in the correct spot.
            </p>
          </div>

          {/* Example 2 */}
          <div className="flex flex-col gap-2">
            <div className="flex gap-1.5">
              <Cell letter="k" />
              <Cell letter="a" />
              <Cell letter="l" status="present" />
              <Cell letter="a" />
              <Cell letter="g" />
            </div>
            <p>
              <strong>L</strong> is in the word but in the wrong spot.
            </p>
          </div>

          {/* Example 3 */}
          <div className="flex flex-col gap-2">
            <div className="flex gap-1.5">
              <Cell letter="a" />
              <Cell letter="d" />
              <Cell letter="u" />
              <Cell letter="n" status="absent" />
              <Cell letter="a" />
            </div>
            <p>
              <strong>N</strong> is not in the word in any spot.
            </p>
          </div>

          <Separator />

          <p>
            A new Bisaya word is released daily at midnight. You can only play the game once a day. Kayahon ba nimo, dol?
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Cell({
  letter,
  status,
}: {
  letter: string;
  status?: "correct" | "present" | "absent";
}) {
  return (
    <div
      className={cn(
        "size-12 border border-border font-martires-black uppercase flex items-center justify-center text-3xl",
        status === "correct"
          ? "bg-blue-600 text-white"
          : status === "present"
            ? "bg-yellow-500 text-white"
            : status === "absent"
              ? "bg-red-600 text-white"
              : "bg-background text-foreground"
      )}
    >
      {letter}
    </div>
  );
}
```

- [ ] **Step 3: Run lint and production build**

Run:
```powershell
npm run lint; if ($?) { npm run build }
```
Expected: Both exit with code 0.

- [ ] **Step 4: Commit**

```powershell
git add src/components/common/GameStats.tsx src/components/common/HowToPlay.tsx
git commit -m "refactor(modals): add Skeleton, Separator, DialogDescription, and icon trigger a11y"
```

---

### Task 6: Migrate `Login.tsx` & `ProtectedRoute.tsx` to `Spinner` + Final Verification

**Files:**
- Modify: `src/pages/Login.tsx:10-121`
- Modify: `src/components/common/ProtectedRoute.tsx:1-24`

**Interfaces:**
- Consumes: `Spinner` (`@/components/ui/spinner`), `Button` (`@/components/ui/button`)
- Produces: Default export `Login` page and named exports `ProtectedRoute`, `PublicRoute`.

- [ ] **Step 1: Update `src/pages/Login.tsx`**

Replace the `Loader2` import with `Spinner` and update the loading branch inside the Google Sign-In `Button`:

```tsx
// Replace:
// import { Loader2 } from "lucide-react";
// With:
import { Spinner } from "@/components/ui/spinner";
```

And inside the `Button`:
```tsx
{loading ? (
  <Spinner data-icon="inline-start" />
) : (
  <span className="size-6 rounded-full bg-white flex items-center justify-center shrink-0">
    <GoogleMark />
  </span>
)}
```

- [ ] **Step 2: Update `src/components/common/ProtectedRoute.tsx`**

Replace `Loader2` with `Spinner`:

```tsx
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/spinner";

function AuthLoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-dvh flex flex-col items-center justify-center gap-3 p-4"
    >
      <img
        src="/images/wordol_logo.png"
        alt=""
        width={48}
        height={48}
        className="size-12"
      />
      <Spinner className="size-5 text-muted-foreground" />
      <span className="sr-only">Loading Wordol...</span>
    </div>
  );
}
```
(Keep `ProtectedRoute` and `PublicRoute` exports unchanged.)

- [ ] **Step 3: Run full lint, TypeScript check, and production build**

Run:
```powershell
npm run lint; if ($?) { npm run build }
```
Expected: Both exit with code 0, zero warnings/errors.

- [ ] **Step 4: Commit**

```powershell
git add src/pages/Login.tsx src/components/common/ProtectedRoute.tsx
git commit -m "refactor(auth): replace raw Loader2 icons with shadcn Spinner"
```

- [ ] **Step 5: Manual smoke check across light & dark modes**

Start dev server (`npm run dev`) and verify in light + dark modes:
1. `/login`: Google Sign-In button (`Spinner` while signing in), `HowToPlay` dialog (`Separator`, `DialogDescription`), header theme toggle.
2. `/home`: `Play`, `My Stats` (`Skeleton` loading → values), `How to Play`, `Dictionary`, `GameSettings` (`Avatar` + `AvatarFallback`, `Switch` + `Label`, `Log Out` button + `AlertDialog`).
3. `/game`: Header icon buttons (`HowToPlay`, `GameStats`, `SuggestWord`, `GameSettings`) aligned at `44×44px`; `SuggestWord` modal (`Skeleton` quota, `FieldError` validation, `Spinner` submit).
4. `/dictionary`: Back `Button`, `InputGroup` search + clear `X`, `Separator` letter headers, `Button` word chips, `Empty` state on unmatched query, definition `Dialog` with shadcn `Select` language switcher.
