# Dictionary Definition Dialog Design

## Overview
Currently, the `/dictionary` page lists all 198 words in a grid layout. The goal is to allow users to click any word to view its definition. Definitions are sourced from `word_definitions.json`.

## Approach: Modal Dialog
When a word is clicked, a centered Modal Dialog will open, showing the word and its definition. We will use the existing `Dialog` component from `shadcn/ui`.

## Components Involved
1. **`src/pages/Dictionary.tsx`**:
   - Import the `word_definitions.json` file.
   - Add state to track the currently selected word (`selectedWord: string | null`).
   - Wrap the grid items in clickable buttons or `DialogTrigger` elements.
   - Add the `Dialog` components (`Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`) to render the selected word's definition.
2. **`word_definitions.json`**:
   - Sourced as a standard JSON import (`import definitions from "../../word_definitions.json"`).

## Edge Cases
- **Missing Definitions**: `word_definitions.json` contains ~182 definitions for 198 words. If a clicked word lacks a definition, the dialog will gracefully fallback to displaying: *"Definition not available yet."*

## User Flow
1. User searches or scrolls for a word in the dictionary.
2. User clicks the word.
3. A centered popup dialog appears, dimming the background.
4. The dialog displays the capitalized word as the title and the definition as the body.
5. User clicks outside the dialog or hits the 'X' to close it and return to their spot in the dictionary.
