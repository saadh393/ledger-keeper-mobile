/** A tap on the live text: which word (counted over all shown words) and where in it, 0 = start, 1 = end. */
export type VoiceCaret = { word: number; ratio: number };

/**
 * Turns a tap on the live words into a caret offset in the review text. The review text can differ a
 * little from what was shown (the last words firm up on stop), so the word index is clamped.
 */
export function getCaretOffset(text: string, caret: VoiceCaret | null) {
  const words = [...text.matchAll(/\S+/g)];
  if (!caret || words.length === 0)
    return text.length;
  const word = words[Math.min(Math.max(caret.word, 0), words.length - 1)];
  const ratio = Math.min(Math.max(caret.ratio, 0), 1);
  return word.index + Math.round(word[0].length * ratio);
}
