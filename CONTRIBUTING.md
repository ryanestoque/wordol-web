# Contributing to Wordol

Thank you for helping grow Wordol and preserve the Cebuano (Bisaya) language. Whether you are a native speaker adding new 5-letter words or a developer improving the app, contributions are welcome.

## Expanding the Bisaya Vocabulary

Wordol's playable word list lives in `words.json`, and its multilingual dictionary definitions live in `word_definitions.json`. There are two ways to contribute new words:

### Option 1: Suggest a Word In-App (No Code Required)

1. Sign in to Wordol.
2. Open the **Suggest a Word** dialog from the game header or submit directly on the `/dictionary` page.
3. Enter a 5-letter Bisaya word (up to 5 suggestions per day).

Suggestions are stored in Firestore for maintainer review and periodically merged into `words.json`.

### Option 2: Submit a Pull Request

If you have several words to add or want to include definitions right away, you can open a pull request directly.

#### Word Guidelines

- **Length & characters:** Exactly 5 lowercase ASCII letters (`a`–`z`). No spaces, hyphens, numbers, or accent marks.
- **Authenticity:** Must be a real, recognized Cebuano/Bisaya word (everyday nouns, verbs, adjectives, roots, or widely used Bisaya terms). Avoid proper nouns, brand names, and unadapted foreign words.
- **No duplicates:** Check `words.json` first to make sure the word is not already included.

#### 1. Add the Word to `words.json`

`words.json` is a JSON array of lowercase 5-letter strings. Append your new word(s) to the array:

```json
[
  "sakit",
  "buang",
  "balay"
]
```

#### 2. Add Definitions to `word_definitions.json` (Recommended)

`word_definitions.json` maps each word to concise definitions in five languages:

- `en` — English
- `tl` — Filipino / Tagalog
- `es` — Spanish
- `ja` — Japanese
- `zh` — Chinese

Example entry:

```json
{
  "balay": {
    "en": "House or home.",
    "tl": "Bahay o tahanan.",
    "es": "Casa u hogar.",
    "ja": "家または住まい。",
    "zh": "房子或家。"
  }
}
```

If you only know the English or Filipino meaning, you can still open the PR with `words.json` (and an English definition if you have one) — maintainers can fill in the remaining translations.

If you have a Gemini API key and want to generate or translate definitions automatically:

```bash
# Generate missing definitions for words in words.json
GEMINI_API_KEY=your_api_key node scripts/generateDefinitions.cjs

# Translate English definitions into tl, es, ja, and zh
GEMINI_API_KEY=your_api_key node scripts/translateDefinitions.cjs
```

> Please review any AI-generated definitions for accuracy before committing.

#### 3. Verify and Open a Pull Request

Before opening your PR, verify the project still lints and builds cleanly:

```bash
npm run lint
npm run build
```

In your PR description, briefly include the meaning or example usage of each word you added (especially regional or less common Bisaya words) to help speed up review.

---

## Code Contributions

1. Fork the repository and create a new branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your local Firebase config in `.env.local` (see [README.md](README.md#firebase-setup)).
4. Make your changes following the project conventions:
   - Keep TypeScript strict-mode clean (avoid `any`).
   - Use existing `src/components/ui/` (shadcn/ui) primitives for UI chrome rather than raw HTML controls.
   - Keep game-critical state in `src/stores/PuzzleStore.tsx` (MobX).
   - Never commit `.env`, `.env.local`, or `serviceAccountKey.json`.
5. Verify before pushing:
   ```bash
   npm run lint
   npm run build
   ```
6. Open a pull request against `main` with a clear summary of your changes.

---

## Maintainer Note: Syncing Daily Words

After new words are merged into `words.json`, maintainers can update Firestore's `daily_words` collection using:

```bash
node scripts/populateDailyWords.cjs
```

This requires a local Firebase Admin `serviceAccountKey.json` at the project root (gitignored).
