# Dictionary Multi-Language Support Design

## Overview
The goal is to support multiple language translations for word definitions in the Dictionary Dialog, prioritizing English and Filipino (Tagalog), while additionally supporting Spanish, Japanese, and Chinese. We will use a build-time AI script to generate these translations so the application remains fast and free of runtime API costs.

## Architecture & Data Flow

1. **Build-Time Translation Script**
   - A new Node.js script `scripts/translateDefinitions.cjs` will be added.
   - It will use the Gemini/OpenAI API to parse the current English definitions from `word_definitions.json` and generate translations for `tl` (Tagalog), `es` (Spanish), `ja` (Japanese), and `zh` (Chinese).
   - This script is run by the developer periodically when new words are added; it does not run in the production application.

2. **Data Structure Update**
   - `word_definitions.json` will be migrated from a flat key-value mapping to a nested object mapping.
   - **Old format:** `"word": "English definition"`
   - **New format:**
     ```json
     {
       "sakit": {
         "en": "Pain or illness.",
         "tl": "Sakit o karamdaman.",
         "es": "Dolor o enfermedad.",
         "ja": "痛みや病気。",
         "zh": "疼痛或疾病。"
       }
     }
     ```

3. **Dictionary UI (src/pages/Dictionary.tsx)**
   - Add state to track the active language: `const [lang, setLang] = useState<"en" | "tl" | "es" | "ja" | "zh">("en");`
   - In the `DialogContent` where the definition is rendered, introduce a horizontal row of pill-shaped tabs (or shadcn/ui `Tabs`) underneath the `DialogTitle`.
   - The user can select their preferred language tab, which instantly swaps the visible `DialogDescription`.
   - The languages will be labeled clearly (e.g., "English", "Tagalog", "Español", "日本語", "中文").

## Edge Cases
- **Missing Translations**: If the `lang` key doesn't exist for the selected word (due to partial generation or manual edits), gracefully fall back to the English (`en`) definition. If `en` is also missing, display: *"Definition not available yet."*
