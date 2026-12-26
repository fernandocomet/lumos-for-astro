const NBSP = "\u00a0";
const hasAlphanumeric = (w: string) => /[\p{L}\p{N}]/u.test(w);
const endsSentence = (w: string) => /[.!?…]["'”’»)\]]*$/u.test(w);
const isNumber = (w: string) => /^\p{P}*\d[\d.,:/%–-]*\p{P}*$/u.test(w);
const isShortWord = (w: string) => {
  const bare = w.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, "");
  return /\p{L}/u.test(bare) && [...bare].length <= 2;
};

/**
 * Joins words that should not be split across lines: the last two, the first
 * two of each sentence, and short words or numbers with what follows. A word is
 * only ever joined once, so no run grows longer than a pair.
 */
export function bindWords(text: string): string {
  const words = text.trim().split(/\s+/);
  const joined = new Array<boolean>(words.length).fill(false);
  const glue = new Array<boolean>(words.length).fill(false);
  const bind = (i: number) => {
    if (i < 0 || i + 1 >= words.length || joined[i] || joined[i + 1]) return;
    if (!hasAlphanumeric(words[i]) || !hasAlphanumeric(words[i + 1])) return;
    glue[i] = joined[i] = joined[i + 1] = true;
  };

  bind(words.length - 2);
  for (let i = 0; i < words.length - 1; i++) {
    if ((i === 0 || endsSentence(words[i - 1])) && !endsSentence(words[i]))
      bind(i);
  }
  for (let i = words.length - 2; i >= 0; i--) {
    if (isShortWord(words[i]) || isNumber(words[i])) bind(i);
  }
  return words
    .map((w, i) => w + (i === words.length - 1 ? "" : glue[i] ? NBSP : " "))
    .join("");
}
