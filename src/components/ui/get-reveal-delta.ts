export type RevealFrame = {
  viewportTop: number;
  viewportBottom: number;
  inputTop: number;
  inputBottom: number;
  actionBottom: number;
  margin: number;
};

export function getRevealDelta({ viewportTop, viewportBottom, inputTop, inputBottom, actionBottom, margin }: RevealFrame): number {
  const maxDown = inputTop - margin - viewportTop;
  const needed = Math.max(inputBottom, actionBottom) + margin - viewportBottom;
  if (needed > 0)
    return Math.min(needed, maxDown);
  return Math.min(0, maxDown);
}
