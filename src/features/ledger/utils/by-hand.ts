export type PadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

/** Height of one tile row in the 4-column category grid. The drag maths uses it. */
export const tileHeight = 74;

const padGap = 8;
const keyMax = 52;
const keyMin = 40;

export type ByHandFit = { rows: 2 | 3; zoneHeight: number; keyHeight: number; fits: boolean };

/**
 * Sizes the Add-by-hand sheet so it fits the screen without scrolling. `available` is the height the
 * sheet may use; `fixed` is everything except the category grid and the keypad zone. The category grid
 * gets 2 rows, or 3 only when a full-size keypad still fits under them. The keypad shrinks (down to
 * 40 dp keys) before anything is cut; `fits` is false only on screens too short even for that.
 */
export function fitByHand(available: number, fixed: number): ByHandFit {
  const zoneFor = (key: number) => 4 * key + 3 * padGap;
  const room = available - fixed;
  const rows = room - 3 * tileHeight >= zoneFor(keyMax) ? 3 : 2;
  const zoneRoom = room - rows * tileHeight;
  const keyHeight = Math.max(keyMin, Math.min(keyMax, Math.floor((zoneRoom - 3 * padGap) / 4)));
  return { rows, zoneHeight: zoneFor(keyHeight), keyHeight, fits: zoneRoom >= zoneFor(keyMin) };
}

/** Quick categories shown in the grid: one slot is "All", and a picked category from "All" takes the last slot. */
export function visibleQuick(quick: string[], rows: number, picked: string | null) {
  const slots = rows * 4 - 1;
  const shown = quick.slice(0, slots);
  if (picked && !shown.includes(picked))
    return [...shown.slice(0, slots - 1), picked];
  return shown;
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
