# Design Spec: Full UI Chrome Migration to shadcn/ui

**Date:** 2026-12-16  
**Status:** Approved for planning  
**Scope:** Migrate all non-gameplay UI chrome across `src/pages/` and `src/components/common/` to modern shadcn/ui (`radix-rhea`) primitives while preserving Wordol's "Bisaya Broadsheet" visual identity (`DESIGN.md`).

---

## 1. Goals & Non-Goals

### Goals
- Replace all raw HTML interactive controls (`<select>`, `<button>`, `<label>`, icon `<Link>`) and hand-rolled chrome (avatar, dividers, empty state, search addons, loading indicators, form error wrappers) with shadcn/ui components.
- Adopt modern shadcn/ui v4 primitives (`Field`, `InputGroup`, `Empty`, `Spinner`, `Skeleton`, `Select`, `Avatar`) matching the project's `radix-rhea` preset in `components.json`.
- Fix existing shadcn/ui and accessibility gaps: missing `DialogDescription`, inconsistent header icon `Button` sizing/touch targets/`aria-label`s, hardcoded `dark:` overrides, and unused legacy `src/components/ui/form.tsx`.
- Keep all existing business logic (Firebase Auth, Firestore queries, SWR hooks, MobX `PuzzleStore`, Zod validation) completely unchanged.

### Non-Goals
- Do **not** redesign or replace intentionally bespoke gameplay/layout components: `Grid.tsx`, `Keyboard.tsx`, `Hero.tsx`, `Footer.tsx`, `PageLayout.tsx`, and `GameHeader.tsx`.
- Do **not** modify existing generated files in `src/components/ui/*` (preserving custom Framer Motion animations in `dialog.tsx` and `alert-dialog.tsx`), except removing the unused `src/components/ui/form.tsx`.
- Do **not** replace `Dictionary`'s custom scrollbar with `ScrollArea` or `SuggestWordForm`'s 5-dot `QuotaDots` with `Progress`.

---

## 2. Primitive Inventory

### New shadcn/ui Primitives to Install
Install via CLI (`npx shadcn@latest add select avatar field input-group empty skeleton spinner`):

| Primitive | File | Primary Usage |
| :--- | :--- | :--- |
| `Select` | `src/components/ui/select.tsx` | Dictionary translation language picker |
| `Avatar` | `src/components/ui/avatar.tsx` | User profile avatar in `GameSettings` |
| `Field` | `src/components/ui/field.tsx` | Form layout/validation in `SuggestWordForm` and horizontal select field in `Dictionary` |
| `InputGroup` | `src/components/ui/input-group.tsx` | Dictionary search bar with leading `Search` icon and trailing clear `X` button |
| `Empty` | `src/components/ui/empty.tsx` | Dictionary "No words found" state |
| `Skeleton` | `src/components/ui/skeleton.tsx` | Loading placeholders in `GameStats` and `SuggestWordForm` quota |
| `Spinner` | `src/components/ui/spinner.tsx` | Loading indicators in `Login`, `ProtectedRoute`, and `SuggestWordForm` |

### Existing Primitives to Activate
- `src/components/ui/label.tsx` — Dark Mode switch label in `GameSettings`.
- `src/components/ui/separator.tsx` — Letter-group horizontal divider in `Dictionary` and footer divider in `HowToPlay`.

### Dead File to Remove
- `src/components/ui/form.tsx` — Currently imported nowhere; superseded by `field.tsx`.

---

## 3. Component-by-Component Migration Map

### 3.1 `src/pages/Dictionary.tsx`
- **Back button:** Replace styled `<Link to="/home">` with `<Button asChild variant="ghost" size="icon" className="min-h-11 min-w-11 rounded-xl shrink-0"><Link to="/home" aria-label="Back to home"><ArrowLeft className="size-5" aria-hidden="true" /></Link></Button>`.
- **Search bar:** Replace relative wrapper + `<Input>` + raw clear `<button>` with `InputGroup` (`h-12 rounded-xl bg-transparent border-border`), leading `InputGroupAddon` containing `<Search />`, `InputGroupInput` (`font-inter-regular text-base`), and conditional trailing `InputGroupAddon` (`align="inline-end"`) with `InputGroupButton` (`aria-label="Clear search"`).
- **Letter dividers:** Replace `<div className="flex-1 h-px bg-border" />` with `<Separator className="flex-1" />`.
- **Word chips:** Replace raw `<button>` elements with `<Button type="button" variant="ghost" className="h-auto justify-start px-3 py-2.5 rounded-xl font-martires-semibold text-base uppercase tracking-wider text-foreground hover:text-foreground/80">`.
- **Empty state:** Replace custom "No words found" block with `Empty`, `EmptyHeader`, `EmptyMedia variant="icon"` (`<Search />`), `EmptyTitle` ("No words found"), and `EmptyDescription` ("Try a different search or suggest a new word above").
- **Language selector (inside definition `Dialog`):** Replace raw `<label>` + `<select>` with `Field` (`orientation="horizontal"`), `FieldLabel`, and `Select` (`SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectItem`). No manual `z-index` overrides.

### 3.2 `src/components/common/GameSettings.tsx`
- **User avatar:** Replace conditional `<img>` / fallback `<div>` with `Avatar` (`className="size-12 border border-border"`), `AvatarImage` (`src={user.photoURL ?? undefined}`, `alt={user.displayName ?? "User"}`), and `AvatarFallback` (`className="bg-primary text-primary-foreground font-inter-bold text-xl"` rendering `user.displayName?.[0] ?? "?"`).
- **Dark mode label:** Replace raw `<label htmlFor="dark-mode">` with `<Label htmlFor="dark-mode" className="font-inter-medium text-sm cursor-pointer">Dark Mode</Label>`.
- **Log Out action:** Replace raw `<button>` with `<Button type="button" variant="ghost" className="w-full justify-start gap-3 py-3 px-2 h-auto rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10">` with `<LogOut data-icon="inline-start" aria-hidden="true" />`.

### 3.3 `src/components/common/SuggestWordForm.tsx`
- **Form fields:** Wrap form input in `FieldGroup` → `Field` (`data-invalid={!!errors.word}`) → `FieldLabel` (`htmlFor="suggest-word-input"`, `className="sr-only"`) → `Input` (`id="suggest-word-input"`, `aria-invalid={!!errors.word}`) → `FieldError` (rendering `errors.word.message` when present).
- **Quota loading state:** Replace inline `Loader2` + text with `Skeleton` blocks matching the quota header row and 5-dot bar height.
- **Semantic colors:** Replace hardcoded `text-red-500` / `text-red-600 dark:text-red-400` / `bg-red-500` in quota indicators with `text-destructive` / `bg-destructive`, and use `cn()` for conditional classes.
- **Submit button:** Use standard `<Button type="submit" variant="default" className="cursor-pointer w-full h-12 rounded-2xl text-base">` (removing hardcoded `bg-neutral-950 ... dark:bg-neutral-50` overrides). When `submitting`, render `<Spinner data-icon="inline-start" />` + `"Submitting..."`.

### 3.4 `src/components/common/GameStats.tsx`
- **Header trigger:** Standardize to `<Button type="button" variant="ghost" size="icon" aria-label="View statistics" className="cursor-pointer min-h-11 min-w-11"><ChartNoAxesColumnIncreasing className="size-5 md:size-6" aria-hidden="true" /></Button>`.
- **Dialog structure:** Keep only `DialogTitle` and `<DialogDescription className="sr-only">Your Wordol gameplay statistics.</DialogDescription>` inside `DialogHeader`; move the stats grid into the dialog body below `DialogHeader`.
- **Loading state:** Replace `"—"` placeholders while `isLoading` is true with `<Skeleton className="h-10 w-12" />` (and `w-16` for winrate).

### 3.5 `src/components/common/HowToPlay.tsx`
- **Dialog description:** Replace `<h2>` inside `DialogHeader` with `<DialogDescription className="text-2xl font-martires-regular uppercase text-left text-foreground">Guess the Bisaya word in 6 tries.</DialogDescription>`.
- **List spacing:** Replace `space-y-3` on `<ul>` with `flex flex-col gap-3`.
- **Footer divider:** Replace `mt-4 pt-4 border-t border-border` on the final `<p>` with an explicit `<Separator />` above the paragraph.
- **Example tiles (`Cell`):** Replace `w-12 h-12` with `size-12` and use `cn()`.

### 3.6 `src/components/common/SuggestWord.tsx`
- **Header trigger:** Standardize to `<Button type="button" variant="ghost" size="icon" aria-label="Suggest a word" className="cursor-pointer min-h-11 min-w-11"><MessageSquarePlus className="size-5 md:size-6" aria-hidden="true" /></Button>`.

### 3.7 `src/pages/Login.tsx` & `src/components/common/ProtectedRoute.tsx`
- **`Login.tsx`:** Replace `<Loader2 className="size-5 animate-spin" aria-hidden="true" />` inside the Google Sign-In `Button` with `<Spinner data-icon="inline-start" />`.
- **`ProtectedRoute.tsx`:** Replace `<Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />` in `AuthLoadingScreen` with `<Spinner className="size-5 text-muted-foreground" />`.

---

## 4. Design System & Accessibility Constraints

- **Monochrome broadsheet chrome (`DESIGN.md`):** All newly introduced shadcn components inherit `--background`, `--foreground`, `--muted`, `--border`, and `--popover` CSS variables so light and dark modes invert cleanly with zero hardcoded `dark:` color overrides.
- **Touch targets:** Every icon-only header `Button` preserves `min-h-11 min-w-11` (`44×44px`) and carries an explicit `aria-label`.
- **Radix Dialog compliance:** Every `Dialog` renders both `DialogTitle` and `DialogDescription` (visible or `sr-only`).
- **shadcn v4 hygiene:** Use `flex flex-col gap-*` (no `space-y-*`), `size-*` for square elements, `cn()` for conditional class names, `SelectGroup` inside `SelectContent`, and `AvatarFallback` inside `Avatar`.

---

## 5. Verification Plan

1. **Post-CLI review:** Inspect every newly generated file in `src/components/ui/` to confirm `@/` path aliases and `lucide-react` icon imports match `components.json`.
2. **Static checks:** Run `npm run lint` and `npm run build` (`tsc -b && vite build`) and confirm zero errors.
3. **Interactive smoke check (light & dark modes):**
   - `/login`: Google Sign-In button loading `Spinner`, `HowToPlay` dialog, direct theme toggle.
   - `/home`: `Play`, `My Stats` (`Skeleton` → values), `How to Play`, `Dictionary`, `GameSettings` (`Avatar`, `Switch` + `Label`, `Log Out` button + `AlertDialog`).
   - `/game`: Header icon buttons (`HowToPlay`, `GameStats`, `SuggestWord`, `GameSettings`) all aligned at `44×44px` with `aria-label`s; `SuggestWordForm` validation error state (`FieldError`) + quota `Skeleton` + submit `Spinner`.
   - `/dictionary`: Back `Button`, `InputGroup` search + clear `X`, `Separator` letter dividers, `Button` word chips, `Empty` state on unmatched query, word definition `Dialog` with shadcn `Select` language switcher.
