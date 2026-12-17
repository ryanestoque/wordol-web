import useSWR from "swr";
import { loadWordDefinition } from "@/lib/wordle";

/**
 * Lazily fetches and caches a Cebuano word definition only when enabled (e.g., on game completion).
 */
export function useWordDefinition(
  word: string | undefined,
  enabled = true,
  lang = "en"
): string | null {
  const normalizedWord = word?.toLowerCase() ?? "";
  const { data } = useSWR(
    enabled && normalizedWord ? (["word-definition", normalizedWord, lang] as const) : null,
    ([, targetWord, targetLang]) => loadWordDefinition(targetWord, targetLang),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  return data ?? null;
}
