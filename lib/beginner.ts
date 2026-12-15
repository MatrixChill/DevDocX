/**
 * One shared definition of "this question is about starting out".
 *
 * Search, recommendations, retrieval and the API all need the same answer, and
 * disagreeing definitions would let a threat-analysis reference slip into a
 * beginner answer through one path while another path hides it. Portuguese and
 * English forms are listed explicitly; this is not a stemmer.
 */
const BEGINNER_PATTERN =
  /\b(come[cç]ar|come[cç]o|iniciante|inicia[cç][aã]o|principiante|aprender|aprendizagem|primeiros? passos?|do zero|nunca programei|estudar|curso|beginner|start(?:ing)?|learn(?:ing)?|from scratch|first steps?|new to)\b/i;

/** Questions that ask for a practical action, not a conceptual overview. */
const PRACTICAL_PATTERN =
  /\b(usar|utilizar|instalar|ferramenta|ferramentas|praticar|laborat[oó]rio|laborat[oó]rios|tool|tools|install|practice|lab|labs|hands.on)\b/i;

export function isBeginnerQuestion(question: string): boolean {
  return BEGINNER_PATTERN.test(question);
}

export function isPracticalQuestion(question: string): boolean {
  return PRACTICAL_PATTERN.test(question);
}
