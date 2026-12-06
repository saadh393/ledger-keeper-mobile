export type NextPageInput = {
  index: number;
  /** Finger travel in dp. Negative = swipe left (forward). */
  dx: number;
  /** Release speed in dp/s. */
  vx: number;
  width: number;
  count: number;
};

const DISTANCE_RATIO = 0.22;
const FLICK_SPEED = 450;
const FLICK_MIN_DX = 12;

/** Page to settle on after a swipe: one page on, or back to the same page. Runs on the UI thread too. */
export function nextPage({ index, dx, vx, width, count }: NextPageInput) {
  'worklet';
  const far = Math.abs(dx) > width * DISTANCE_RATIO;
  const flick = Math.abs(vx) > FLICK_SPEED && Math.abs(dx) > FLICK_MIN_DX;
  const step = far || flick ? (dx < 0 ? 1 : -1) : 0;
  return Math.max(0, Math.min(count - 1, index + step));
}

/** Track offset in pages while dragging. Past the first or last page it follows at 30 %. */
export function dragPosition({ index, dx, width, count }: Omit<NextPageInput, 'vx'>) {
  'worklet';
  const atEdge = (index === 0 && dx > 0) || (index === count - 1 && dx < 0);
  return index - (atEdge ? dx * 0.3 : dx) / width;
}
