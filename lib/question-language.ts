/**
 * The answer follows the question, not the interface language.
 *
 * A visitor can browse in Portuguese and ask in English, or the reverse. The
 * detector is deliberately small and conservative: it only decides which
 * instruction the model receives, and it never changes the interface strings.
 */
export type AnswerLanguage = "pt" | "en" | "other";

const PORTUGUESE =
  /[ãõçáéíóúâêôà]|\b(quero|queria|como|para|não|com|uma|um|meu|minha|criar|aprender|sistema|sistemas|antivírus|gratuitas|gratuitos|cartão|sem|sobre|qual|onde|porque|preciso|tenho|estou|funciona|devo|posso|melhor|depois|primeiro)\b/i;

const ENGLISH =
  /\b(the|how|what|why|which|with|without|build|learn|need|want|free|api|card|design|skills|should|could|would|start|first|step|work|use)\b/i;

export function detectAnswerLanguage(question: string, fallback: "pt" | "en" = "pt"): AnswerLanguage {
  const text = question.trim();
  if (!text) return fallback;
  const portuguese = PORTUGUESE.test(text);
  const english = ENGLISH.test(text);
  if (portuguese) return "pt";
  if (english) return "en";
  return "other";
}

/**
 * The instruction sent to the model.
 *
 * Saying "answer in the question's language" is not enough when the whole
 * system prompt is Portuguese: the model follows the prompt's language. Each
 * case therefore names the target language and says it wins over the
 * interface and over the prompt itself.
 */
export function answerLanguageInstruction(answer: AnswerLanguage, locale: "pt" | "en"): string {
  if (answer === "en") {
    return "The question is written in English. Write the entire answer in English, even though these instructions, the catalogue labels and the interface are in Portuguese. Do not translate the answer into Portuguese.";
  }
  if (answer === "pt") {
    return locale === "en"
      ? "A pergunta está escrita em português. Escreve a resposta inteira em português de Portugal (pt-PT), mesmo que estas instruções, as etiquetas do catálogo e a interface estejam em inglês."
      : "A pergunta está escrita em português. Escreve a resposta inteira em português de Portugal (pt-PT), nunca em português do Brasil.";
  }
  return "Answer in the same language as the question, even when the interface or these instructions use another language.";
}
