---
name: Wordol
description: Daily 5-letter Cebuano (Bisaya) word puzzle and searchable dictionary.
colors:
  flag-blue: "#2563eb"
  sun-gold: "#eab308"
  crimson-red: "#dc2626"
  ink-black: "oklch(0.145 0 0)"
  charcoal-ink: "oklch(0.205 0 0)"
  paper-white: "oklch(1 0 0)"
  soft-paper: "oklch(0.97 0 0)"
  ash-neutral: "oklch(0.51 0 0)"
  grid-hairline: "oklch(0.64 0 0)"
  dark-canvas: "oklch(0.145 0 0)"
  dark-surface: "oklch(0.205 0 0)"
  dark-muted: "oklch(0.269 0 0)"
  dark-ink: "oklch(0.985 0 0)"
  dark-ash: "oklch(0.708 0 0)"
  dark-grid-hairline: "oklch(0.51 0 0)"
  destructive-red: "oklch(0.505 0.213 27.518)"
typography:
  display:
    fontFamily: "\"Martires-Black\", sans-serif"
    fontSize: "3.75rem"
    fontWeight: 900
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "\"Martires-Black\", sans-serif"
    fontSize: "1.875rem"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "0.025em"
  subhead:
    fontFamily: "\"Martires-Semibold\", sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.025em"
  tile:
    fontFamily: "\"Martires-Black\", sans-serif"
    fontSize: "2.25rem"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0em"
  body:
    fontFamily: "\"Inter Variable\", sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "\"Inter Variable\", sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  key:
    fontFamily: "\"Martires-Bold\", sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0em"
rounded:
  none: "0px"
  xs: "2px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  2xl: "16px"
  modal: "24px"
  full: "9999px"
spacing:
  tile-gap: "4px"
  key-gap: "2px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.charcoal-ink}"
    textColor: "{colors.dark-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.2xl}"
    height: "48px"
    padding: "0 24px"
  button-outline:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-black}"
    typography: "{typography.label}"
    rounded: "{rounded.2xl}"
    height: "48px"
    padding: "0 24px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.2xl}"
    size: "44px"
  puzzle-tile:
    backgroundColor: "transparent"
    textColor: "{colors.ink-black}"
    typography: "{typography.tile}"
    rounded: "{rounded.none}"
    size: "72px"
  puzzle-tile-correct:
    backgroundColor: "{colors.flag-blue}"
    textColor: "{colors.paper-white}"
  puzzle-tile-present:
    backgroundColor: "{colors.sun-gold}"
    textColor: "{colors.ink-black}"
  puzzle-tile-absent:
    backgroundColor: "{colors.crimson-red}"
    textColor: "{colors.paper-white}"
  keyboard-key:
    backgroundColor: "transparent"
    textColor: "{colors.ink-black}"
    typography: "{typography.headline}"
    rounded: "{rounded.xs}"
    height: "56px"
    width: "44px"
  search-input:
    backgroundColor: "transparent"
    textColor: "{colors.ink-black}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    height: "48px"
    padding: "0 40px 0 44px"
  dictionary-card:
    backgroundColor: "transparent"
    textColor: "{colors.ink-black}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
  dialog-surface:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.modal}"
    padding: "24px"
---

# Design System: Wordol

## Overview

**Creative North Star: "The Bisaya Broadsheet"**

Wordol looks and reads like a sharp, ink-on-paper Cebuano puzzle page brought to the browser. Monochrome paper and deep ink carry all structural chrome, typography, and navigation so that when a player submits a guess, Wordol's Philippine-flag tricolor feedback (Flag Blue, Sun Gold, and Crimson Red) lands with immediate graphic authority.

The interface rejects the familiar green-and-yellow NYT Wordle palette and strips away cluttered gamification chrome such as decorative badges, noisy leaderboards, or gratuitous celebration bloat. Every surface pairs the chiseled, condensed character of Martires for brand voice, tiles, and headlines with the quiet clarity of Inter for controls, definitions, and stats.

**Key Characteristics:**
- High-contrast ink-on-paper monochrome shell (`Paper White` / `Ink Black`, inverted cleanly in dark mode) that keeps the focus on the 5-letter Bisaya word.
- Heritage Tricolor puzzle feedback (`Flag Blue`, `Sun Gold`, `Crimson Red`) echoing the 3×3 Wordol emblem instead of generic green/yellow clones.
- Dual geometry: sharp, square tactile tiles (`0px`–`2px` corners) for gameplay paired with generous rounded pill controls (`16px` radius) and calm modal sheets (`24px` radius).
- Flat, border-defined pages that lift into depth only when an interrupting modal dialog opens.

## Colors

Wordol reserves chromatic saturation exclusively for game state and destructive actions; all surrounding UI lives in crisp achromatic ink and paper.

### Primary
- **Flag Blue** (`#2563eb`): Correct letter in the exact spot on puzzle tiles (`Grid`), keyboard keys (`Keyboard`), and `HowToPlay` examples; also echoed in the top-right squares of the Wordol logo.
- **Charcoal Ink** (`oklch(0.205 0 0)` light / `oklch(0.922 0 0)` dark): Primary CTA button fill (`Sign in with Google`, `Play`) paired with `Dark Ink` (`oklch(0.985 0 0)`) text in light mode and `Charcoal Ink` text in dark mode.

### Secondary
- **Sun Gold** (`#eab308`): Letter present in the secret Bisaya word but in the wrong position across `Grid`, `Keyboard`, and `HowToPlay`.

### Tertiary
- **Crimson Red** (`#dc2626`): Letter absent from the secret word across `Grid`, `Keyboard`, and `HowToPlay`.
- **Destructive Red** (`oklch(0.505 0.213 27.518)` light / `oklch(0.76 0.165 22.216)` dark): Destructive account actions such as `Log Out` and invalid form borders.

### Neutral
- **Paper White** (`oklch(1 0 0)`): Light-mode page canvas, card, and popover background (`--background`, `--card`, `--popover`).
- **Ink Black** (`oklch(0.145 0 0)`): Light-mode primary text (`--foreground`) and crisp structural border hairline (`--border`, `--input`).
- **Soft Paper** (`oklch(0.97 0 0)`): Light-mode subtle hover, secondary, and muted control fills (`--secondary`, `--muted`, `--accent`).
- **Ash Neutral** (`oklch(0.51 0 0)`): Light-mode secondary copy, placeholders, icon accents, and result counts (`--muted-foreground`).
- **Grid Hairline** (`oklch(0.64 0 0)` light / `oklch(0.51 0 0)` dark): Neutral border (`--tile-border`) for unguessed puzzle cells, untouched keyboard keys, and dictionary entry cards.
- **Dark Canvas** (`oklch(0.145 0 0)`), **Dark Surface** (`oklch(0.205 0 0)`), **Dark Muted** (`oklch(0.269 0 0)`), **Dark Ink** (`oklch(0.985 0 0)`), and **Dark Ash** (`oklch(0.708 0 0)`): Direct dark-mode counterparts toggled via `.dark` on `<html>`.
- **High-Contrast Mode** (`[data-high-contrast="true"]`): Overrides `--tile-correct` (`#005fcc` light / `#1d4ed8` dark), `--tile-present` (`#f59e0b` light / `#facc15` dark), and `--tile-absent` (`#52525b` light / `#3f3f46` dark) for color-vision accessibility.

### Named Rules

**The Broadsheet Color Rule.** Never introduce green, purple, or decorative accent gradients into Wordol's chrome; color on screen must earn its place by communicating either Heritage Tricolor guess feedback or a destructive action. *Audit test:* Outside the logo, puzzle tiles, keyboard keys, and destructive buttons, every pixel of page chrome should be achromatic.

**The Semantic Surface Rule.** Always pair text and borders with semantic CSS custom properties (`--background`, `--foreground`, `--muted-foreground`, `--border`) rather than hardcoded `text-black` or `bg-white`, so light and dark broadsheet modes invert cleanly without invisible text.

## Typography

**Display Font:** Martires (`Martires-Black`, `Martires-Bold`, `Martires-Semibold`, fallback `sans-serif`). A tall, chiseled, uppercase-leaning display face that gives Wordol its unmistakable local broadsheet voice on the brand wordmark, hero tagline, puzzle tiles, keyboard keys, dictionary headers, and modal titles.

**Body & UI Font:** Inter Variable (`"Inter Variable"`, fallback `sans-serif`, weights `100`–`900`). Neutral, highly legible UI typography used for buttons, navigation, dictionary search, word definitions, statistics labels, and footer credits.

### Hierarchy
- **Display** (`Martires-Black`, 900, `48px` mobile / `60px` desktop, `1.05` line-height, `-0.025em` tracking): Reserved for the `Wordol` hero `<h1>`.
- **Headline** (`Martires-Black`, 900, `30px`–`36px`, `1.1` line-height, `0.025em` tracking): Page headers (`Diksyonaryo`, `GameHeader` brand) and modal titles (`HOW TO PLAY?`, `MY STATS`, `SETTINGS`, selected dictionary word).
- **Subhead** (`Martires-Semibold`, 600, `24px` mobile / `30px` desktop, `1.2` line-height, `0.025em` tracking): Hero tagline (`You have 6 tries to guess a 5-letter Bisaya word.`) and dictionary section letters (`24px` `Martires-Black`).
- **Tile & Key** (`Martires-Black` / `Martires-Bold`, `36px` tiles / `24px` letter keys / `16px` action keys, `1.0` line-height, uppercase): Tactile letterforms centered inside `Grid` cells and `Keyboard` keys.
- **Body** (`Inter-Regular`, 400, `16px`–`18px`, `1.5` line-height): `HowToPlay` instructions, dictionary definitions, and search inputs.
- **Label & Microcopy** (`Inter-Medium` / `Inter-Semibold`, 500–600, `12px`–`16px`, `1.4` line-height): CTA button labels (`16px`), form labels (`14px`), footer metadata (`14px`), and dictionary letter counts (`12px`).

## Layout

Wordol uses a single-column vertical flex shell (`PageLayout`) anchored to the dynamic viewport height (`min-h-dvh`, or `h-dvh overflow-hidden` on `GameScreen` and `Dictionary` where internal regions scroll).

- **Page Padding & Rhythm:** Outer shell padding is `16px` (`8px` horizontal on tight mobile `GameScreen`), with `16px` vertical gaps between header and main content.
- **Focused Narrow Stacks:** Entry and hub pages (`Login`, `Home`) center content vertically inside `<main>` with constrained CTA stacks (`280px`–`300px` max width) and a `12px` button gap, anchored at the bottom by `<Footer />` (`32px` bottom margin).
- **Responsive Puzzle Sizing:** `Grid` computes square tile sizes dynamically (`min(round(viewportWidth / 6.8), 72px)`) with `4px` gaps; `Keyboard` scales letter keys up to `44px` (`65px` for `ENTER` and backspace) at `56px` height with `2px` gaps so the full 6×5 board and 3-row keyboard fit comfortably without vertical scroll.
- **Dictionary Grid:** `Dictionary` switches to a full-width scrollable letter-grouped index: 1 column on mobile (`<640px`), 2 columns at `sm` (`640px+`), 3 columns at `lg` (`1024px+`), 4 columns at `xl` (`1280px+`), and 5 columns at `2xl` (`1536px+`) with `10px` gaps (`gap-2.5`), using a thin custom scrollbar (`6px`).

## Elevation & Depth

Wordol is a **flat ink-and-border** system on all primary pages. Hierarchy comes from scale, weight, and crisp borders rather than drop shadows. Elevation is reserved strictly for modal dialogs that interrupt the current task.

**Shadow Vocabulary**
- **Modal Lift** (`0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)` paired with `1px` `ring-foreground/5` light / `ring-foreground/10` dark and a `rgba(0, 0, 0, 0.3)` `backdrop-blur-sm` scrim): Applied exclusively to `DialogContent` and `AlertDialogContent`.
- **Subtle CTA Grounding** (`0 1px 2px 0 rgb(0 0 0 / 0.05)`): Minimal grounding shadow on primary action buttons.

### Named Rules

**The Flat Page Rule.** Page-level containers, puzzle tiles, keyboard keys, and dictionary word rows never use drop shadows; separate surfaces with crisp borders (`1px`–`2px`) or tonal fills (`Soft Paper` / `Dark Muted`) instead.

## Shapes

Wordol deliberately contrasts two geometric languages to separate **gameplay** from **interface chrome**:

- **Sharp Gameplay Geometry:** `Grid` letter cells are strictly square (`0px` radius) with `2px` borders; `Keyboard` keys use near-sharp `2px` corners (`rounded-xs`) and `2px` borders, echoing physical letterpress blocks.
- **Soft Chrome Geometry:** Primary and secondary CTA buttons use generous `16px` corners (`rounded-2xl`), search inputs and dictionary word buttons use `12px` corners (`rounded-xl`), and modal dialogs use soft `24px` corners (`rounded-[min(var(--radius-4xl),24px)]`).
- **Circular Accents:** Avatars, the Google `"G"` badge container, and custom scrollbar thumbs use full pill/circle geometry (`9999px`).

## Components

**The shadcn/ui-First Rule.** All non-gameplay interface chrome (buttons, inputs, search bars, selects, form fields, switches, avatars, separators, dialogs, skeletons, spinners, and empty states) must be composed from `src/components/ui/` primitives (`radix-rhea` style in `components.json`; add missing primitives via `npx shadcn@latest add <component>`). Only bespoke gameplay and editorial brand elements (`Grid`, `Keyboard`, `Hero`, `Footer`) use custom markup.

### Primary Button (`ActionButton`)
Bold, unmistakable entry point for the single main action on a screen (`Sign in with Google`, `Play`, `Submit Suggestion`). Composed via `src/components/common/ActionButton.tsx` (wrapping shadcn `Button`).
- **Shape & Padding:** Generous `16px` radius (`rounded-2xl`), `48px` height (`h-12`), `24px` horizontal padding (`px-6`), full width (`w-full`) inside narrow `280px`–`300px` stacks or modal forms.
- **Color Roles:** `Charcoal Ink` background (`--primary`) with `Dark Ink` text (`--primary-foreground`); in dark mode, light ink background with dark text.
- **States:** Hover dims background to `80%` opacity; focus-visible shows a `3px` ring (`--ring` at `30%`); active nudges `1px` down (`translate-y-px`); disabled drops to `50%` opacity with `pointer-events-none`; `loading` shows a leading `Spinner` with `aria-busy="true"` and optional `loadingText`.

### Secondary Outline Button (`ActionButton variant="outline"`)
Crisp ink-bordered companion for secondary actions (`How to Play`, `My Stats`, `Dictionary`, `Suggest a Word`). Composed via `ActionButton` with `variant="outline"`.
- **Shape & Padding:** Matches Primary Button geometry (`16px` radius, `48px` height, `24px` horizontal padding, full width).
- **Color Roles:** `Paper White` (`--background`) fill (transparent in dark mode) with `1px` `Ink Black` border (`--border`) and `Ink Black` text.
- **States:** Hover fills with `Soft Paper` (`--muted`, or `--input` at `30%` in dark mode); focus-visible and active match Primary Button.

### Icon Ghost Button (`IconButton`)
Quiet header utility control for `Theme Toggle`, `Settings`, `How to Play`, `Stats`, `Suggest Word`, and `Back to Home`. Composed via `src/components/common/IconButton.tsx` (wrapping shadcn `Button` with `variant="ghost" size="icon"`).
- **Shape & Padding:** Minimum `44×44px` touch target (`min-h-11 min-w-11`), `16px` radius, centered `20px`–`24px` Lucide stroke icon (`size-5 md:size-6`).
- **Color Roles:** Transparent at rest with `Ink Black` icon; fills with `Soft Paper` (`--muted`) on hover.
- **States:** Always carries an explicit `aria-label` (and `aria-pressed` for toggles); supports `asChild` for `<Link>` and `DialogTrigger`.

### Puzzle Tile (`LetterTile` / `Grid`)
The signature 5-column letterpress cell carrying Wordol's Heritage Tricolor feedback. Shared across `Grid` (`size="lg"`) and `HowToPlay` examples (`size="sm"`) via `src/components/common/LetterTile.tsx`, backed by semantic CSS variables (`--tile-correct`, `--tile-present`, `--tile-absent`, `--tile-border`).
- **Shape & Padding:** Strict square (`0px` radius, responsive up to `72×72px` in `Grid` or `48×48px` in `HowToPlay`), `2px` border (`1px` in `sm`), centered `36px` uppercase `Martires-Black` glyph.
- **Color Roles:** Unguessed (`transparent` fill, `Grid Hairline` border, `Ink Black` text); Correct (`Flag Blue` fill, `Paper White` text); Present (`Sun Gold` fill, `Ink Black` text); Absent (`Crimson Red` fill, `Paper White` text).

### On-Screen Keyboard Key (`Keyboard`)
Tactile 3-row QWERTY key synchronized with cumulative letter state.
- **Shape & Padding:** `2px` corners (`rounded-xs`), `56px` height, responsive width up to `44px` (`65px` for `ENTER` / backspace), `2px` border, `24px` uppercase `Martires-Bold` (`16px` for `ENTER`).
- **Color Roles:** Mirrors Puzzle Tile color roles (`Flag Blue`, `Sun Gold`, `Crimson Red`, or untouched `Grid Hairline` border).

### Search Input (`Dictionary`)
Clean border-outlined filter bar for the 5-letter Bisaya lexicon.
- **Shape & Padding:** `12px` radius (`rounded-xl`), `48px` height (`h-12`), `44px` left padding for the leading `Search` icon, `40px` right padding for the clear (`X`) button.
- **Color Roles:** Transparent background, `1px` `Ink Black` (`--border`), `Inter-Regular` `16px` text with `Ash Neutral` placeholder.
- **States:** Focus-visible highlights `--ring` (`3px` at `30%`).

### Dictionary Entry Card (`Dictionary`)
Multi-language lexicon entry card arranged in alphabetical sections or relevance-ranked search results, pairing the Bisaya headword with a two-line preview in the active language (`English`, `Filipino`, `Español`, `日本語`, `中文`).
- **Shape & Padding:** `12px` radius (`rounded-xl`), `12px 16px` padding (`px-4 py-3`), `1px` `Grid Hairline` (`--tile-border`) border, left-aligned layout with `20px` uppercase `Martires-Black` headword (`lang="ceb"`), trailing `ChevronRight`, and `14px` `Inter-Regular` two-line clamped definition (`(EN)` badge when falling back to English).
- **Color Roles:** Transparent at rest; hover shifts border to `--foreground` and fill to `Soft Paper` (`--muted/50`) in both light and dark modes.

### Modal Dialog (`Dialog` / `AlertDialog`)
Lifted broadsheet card for `How to Play`, `My Stats`, `Settings`, `Suggest a Word`, all-5-language word definitions (`sm:max-w-lg` with `Previous`/`Next` stepping), and confirmations.
- **Shape & Padding:** `24px` radius (`rounded-[min(var(--radius-4xl),24px)]`), `24px` padding, `max-w-md` (`448px`) desktop width (`calc(100% - 2rem)` on mobile), top-right `Soft Paper` close icon button.
- **Color Roles:** `--popover` surface with `--popover-foreground` text, `Modal Lift` shadow, `1px` subtle ring, and `rgba(0,0,0,0.3)` blurred backdrop scrim.
- **Motion:** Enters over `250ms ease-out` with subtle vertical rise; exits over `200ms ease-in`. Respects `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.

## Do's and Don'ts

### Do:
- **Do** build all non-gameplay UI chrome shadcn-first using `src/components/ui/` primitives (`Button`, `Field`, `InputGroup`, `Select`, `Avatar`, `Dialog`, `Separator`, `Empty`, `Skeleton`, `Spinner`) instead of raw HTML controls (`<button>`, `<input>`, `<select>`, `<label>`, `<hr>`).
- **Do** use `Martires` for brand titles, hero copy, puzzle tiles, keyboard keys, and modal headings, paired with `Inter` for controls, body copy, and definitions.
- **Do** reserve `Flag Blue` (`#2563eb`), `Sun Gold` (`#eab308`), and `Crimson Red` (`#dc2626`) strictly for Wordol's guess feedback and brand mark.
- **Do** use semantic CSS variables (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`) so light and dark modes stay balanced and high-contrast.
- **Do** maintain the contrast between sharp `0px`–`2px` gameplay tiles/keys and soft `16px`–`24px` chrome buttons and dialogs.
- **Do** enforce a `44×44px` minimum touch target (`min-h-11 min-w-11`) and explicit `aria-label` on every icon-only header button.
- **Do** respect `prefers-reduced-motion` and keep entrance transitions fast (`200ms`–`300ms ease-out`) so primary CTAs are immediately readable.

### Don't:
- **Don't** use NYT Wordle green or yellow-green hues for correct guesses; Wordol's identity is anchored in Flag Blue, Sun Gold, and Crimson Red.
- **Don't** add drop shadows, decorative gradients, or gamification clutter (badges, streaks banners, confetti) to flat broadsheet pages.
- **Don't** hardcode `text-black` or `bg-white` on theme-aware text or surfaces where dark mode will break contrast.
- **Don't** wrap a single unauthenticated control (such as Dark Mode on `/login`) inside a modal dialog when a direct header toggle works in one tap.
- **Don't** return `null` from route guards while authentication resolves; always render the centered loading indicator with `role="status"`.
- **Don't** use em dashes (U+2014) in UI copy, page titles, labels, or error messages; use colons, commas, periods, or hyphens instead.
