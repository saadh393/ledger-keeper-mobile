const maxFontSize = 20;
const minFontSize = 12;
const glyphWidth = 0.62;
const tileGap = 8;
const tileInset = 24;

export function getSummaryFontSize(stripWidth: number, values: string[], fontScale: number): number {
  const count = Math.max(1, values.length);
  const longest = Math.max(1, ...values.map(value => value.length));
  const tileWidth = (stripWidth - tileGap * (count - 1)) / count - tileInset;
  return Math.max(minFontSize, Math.min(maxFontSize, Math.floor(tileWidth / (longest * glyphWidth * fontScale))));
}
