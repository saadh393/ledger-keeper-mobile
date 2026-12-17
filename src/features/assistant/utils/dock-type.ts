/**
 * Type sizes in the dock that follow the screen width (dp), on the app scale.
 * Field: body-l (16) from 340 dp, body (14) below; the padding keeps the 48 dp row.
 * Sentence card: hero (20) from 400 dp, title (18), body-l (16) under 340 dp.
 */
export function getDockFieldClass(width: number) {
  return width < 340 ? 'text-body py-[13px]' : 'text-body-l py-[11px]';
}

export function getDockSentenceClass(width: number) {
  if (width >= 400)
    return 'text-hero/7';
  return width < 340 ? 'text-body-l' : 'text-title';
}
