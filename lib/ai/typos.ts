/**
 * A short, explicit typo map for the terms that decide retrieval.
 *
 * This is not a general spell checker. It only corrects words that would
 * otherwise remove the subject or a constraint from the request ("wetaer",
 * "credt", "postgress"). Unknown words stay unknown, so a misspelling never
 * becomes an invented product.
 */
const TYPOS: Record<string, string> = {
  wetaer: "weather",
  wether: "weather",
  waether: "weather",
  credt: "credit",
  cradit: "credit",
  ned: "need",
  javascrpt: "javascript",
  typescrpt: "typescript",
  postgress: "postgres",
  supabse: "supabase",
  kubernets: "kubernetes",
  framwork: "framework",
  animtion: "animation",
  acessivel: "acessivel",
};

const PATTERN = new RegExp(`\\b(${Object.keys(TYPOS).join("|")})\\b`, "g");

/** Correct only the known words, keeping the rest of the sentence untouched. */
export function correctTypos(text: string): string {
  return text.replace(PATTERN, (word) => TYPOS[word] ?? word);
}
