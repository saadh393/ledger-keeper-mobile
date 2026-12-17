export type PadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

/** Height of one tile row in the 4-column category grid. The drag maths uses it. */
export const tileHeight = 74;

/** Key height for the screen: shorter on small phones so the sheet fits without scrolling. */
export function getPadKeyHeight(windowHeight: number) {
  return windowHeight < 700 ? 44 : 50;
}

/** Applies a key to the typed amount: one dot, two decimals, at most nine digits, no leading zeros. */
export function applyPadKey(amount: string, key: PadKey) {
  if (key === 'back')
    return amount.slice(0, -1);
  if (key === '.')
    return amount.includes('.') ? amount : `${amount || '0'}.`;
  if (/\.\d{2}$/.test(amount) || amount.replace('.', '').length >= 9)
    return amount;
  return amount === '0' ? key : amount + key;
}
