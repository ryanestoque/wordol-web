# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Both native Cebuano (Bisaya) speakers and language learners who want a daily 5-letter word puzzle and a reference dictionary to practice, discover, and reinforce Cebuano vocabulary.

## Product Purpose

Wordol is a daily Cebuano Wordle-style web game that promotes and preserves Cebuano vocabulary through interactive daily play, streak and statistics tracking, and an accompanying 5-letter Cebuano dictionary.

## Positioning

A Wordle-inspired daily puzzle built specifically for the Cebuano language, combining daily gameplay with a searchable Bisaya dictionary and community word suggestions.

## Operating Context

- Players sign in via Firebase Auth to play the daily 5-letter puzzle (6 attempts with real-time letter feedback) at `/game`, browse the Cebuano dictionary at `/dictionary`, view stats/streaks, and suggest new Bisaya words.
- Authenticated routes: `/`, `/home`, `/game`, `/dictionary`; public auth route: `/login`.
- Built as a React 19 + TypeScript + Vite SPA backed by Firebase (Auth and Firestore) and MobX state (`PuzzleStore`).

## Capabilities and Constraints

- Core gameplay: 5-letter Cebuano word puzzle with 6 attempts, on-screen/physical keyboard input, and letter state feedback.
- Player features: Firebase-backed authentication, win/streak statistics, how-to-play guide, settings, Cebuano word dictionary, and user word-suggestion dialog.
- Technical/theme constraint: Preserve light and dark mode support (`next-themes`) and the existing 5-letter, 6-attempt daily puzzle + dictionary + word suggestion flow.

## Brand Commitments

- Name: Wordol
- Logo asset: `public/images/wordol_logo.png`

## Evidence on Hand

- `README.md` (project overview, Cebuano Wordle focus, feature list)
- `src/App.tsx` (routes: `/`, `/home`, `/login`, `/game`, `/dictionary`)
- `public/images/wordol_logo.png` (existing brand logo)
- `word_definitions.json` (Cebuano word definitions dataset)

## Product Principles

- Keep daily play fast, focused, and accessible to both fluent speakers and learners.
- Treat the Cebuano language and dictionary accuracy as core to the product, not an afterthought.
- Preserve existing player workflows (daily puzzle, stats, dictionary, and word suggestions) across refinements.
