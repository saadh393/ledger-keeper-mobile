// Smallest size a stat value may shrink to (StatTile).
const minStatSize = 14;
const glyphWidth = 0.62;
const tileGap = 8;
const tileInset = 24;
// Stat text stops growing at 1.3× system font scale (see Text).
const maxFontScale = 1.3;

/** True when every value fits side by side at the smallest stat size; otherwise the tiles stack one per row. */
export function statTilesFit(stripWidth: number, values: string[], fontScale: number): boolean {
  const count = Math.max(1, values.length);
  const longest = Math.max(1, ...values.map(value => value.length));
  const tileWidth = (stripWidth - tileGap * (count - 1)) / count - tileInset;
  return tileWidth / (longest * glyphWidth * Math.min(fontScale, maxFontScale)) >= minStatSize;
}
