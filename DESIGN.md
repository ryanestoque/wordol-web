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
  dictionary-card:
    backgroundColor: "transparent"
    textColor: "{colors.ink-black}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
  search-input:
    backgroundColor: "transparent"
    textColor: "{colors.ink-black}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    height: "48px"
    padding: "0 40px 0 44px"
  dialog-surface:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.modal}"
    padding: "24px"
---

# Design System: Wordol

<!-- impeccable:design-map -->
Name: Wordol
Colors: primary: flag-blue #2563eb; secondary: sun-gold #eab308; tertiary: crimson-red #dc2626; neutral: ink-black oklch(0.145 0 0); primary: charcoal-ink oklch(0.205 0 0) (+11 more in the sidecar)
Fonts: Martires-Black (display, headline, tile); Martires-Bold (key); Martires-Semibold (subhead); Inter Variable (body, label)
Type sizes: display 3.75rem, headline 1.875rem, subhead 1.875rem, tile 2.25rem, body 1rem, label 0.875rem
Spacing: tile-gap 4px, key-gap 2px, xs 8px, sm 12px, md 16px, lg 24px, xl 32px
Radius: none 0px, xs 2px, sm 6px, md 8px, lg 10px, xl 12px, 2xl 16px, modal 24px, full 9999px
North Star: "The Bisaya Broadsheet"
Rules:
- The Broadsheet Color Rule. Never introduce green, purple, or decorative accent gradients into Wordol's chrome; color on screen must earn its place by communicating either Heritage Tricolor guess feedback or a destructive action.
- The Semantic Surface Rule. Always pair text and borders with semantic CSS custom properties (`--background`, `--foreground`, `--muted-foreground`, `--border`) rather than hardcoded `text-black` or `bg-white`, so light and dark broadsheet modes invert cleanly without invisibl...
- The Flat Page Rule. Page-level containers, puzzle tiles, keyboard keys, and dictionary word rows never use drop shadows; separate surfaces with crisp borders (`1px`–`2px`) or tonal fills (`Soft Paper` / `Dark Muted`) instead.
- (+1 more)
Elevation:
- Modal Lift: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)
- Subtle CTA Grounding: 0 1px 2px 0 rgb(0 0 0 / 0.05)
Don't:
- Don't use NYT Wordle green or yellow-green hues for correct guesses; Wordol's identity is anchored in Flag Blue, Sun Gold, and Crimson Red.
- Don't add drop shadows, decorative gradients, or gamification clutter (badges, streaks banners, confetti) to flat broadsheet pages.
- Don't hardcode `text-black` or `bg-white` on theme-aware text or surfaces where dark mode will break contrast.
- Don't wrap a single unauthenticated control (such as Dark Mode on `/login`) inside a modal dialog when a direct header toggle works in one tap.
- Don't return `null` from route guards while authentication resolves; always render the centered loading indicator with `role="status"`.
- Don't use em dashes (U+2014) in UI copy, page titles, labels, or error messages; use colons, commas, periods, or hyphens instead.
Components (9): Primary Button (`ActionButton`), Search Input (`Dictionary`), Primary Button, Secondary Outline Button, Puzzle Tile Row, Keyboard Key, Dictionary Search Input, Dictionary Entry Card, Modal Dialog
Map: src/components/ui/
Map: components.json
Map: src/components/common/ActionButton.tsx
Map: src/components/common/IconButton.tsx
Map: src/components/common/LetterTile.tsx
Full: .impeccable/design-full.md (read a section when you need its detail)
