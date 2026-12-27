export const MAX_TOTAL_CHARS = 2000;

export function validateInputLength(prompts: Record<string, string | undefined>): string | null {
  const total = Object.values(prompts).reduce((sum, value) => sum + (value ?? "").length, 0);
  if (total > MAX_TOTAL_CHARS) return `Please keep the description to ${MAX_TOTAL_CHARS.toLocaleString()} characters or less.`;
  return null;
}

export function isLikelyAIFeature(text: string): boolean {
  const value = text.trim();
  if (value.length < 10) return false;
  const aiTerms = /\b(ai|artificial intelligence|machine learning|model|algorithm|automated|automatically|chatbot|assistant|classifier|screens|ranks|detects|generates|predicts|voice|recommendation|llm)\b/i;
  return aiTerms.test(value);
}
