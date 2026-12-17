import { Easing } from 'react-native-reanimated';

/** Spring from natural frequency ω (rad/s) and damping ratio ζ, mass 1. */
function spring(omega: number, zeta: number) {
  return { stiffness: omega * omega, damping: 2 * zeta * omega, mass: 1 };
}

/**
 * Spring tokens, large → small. Bigger objects move with a lower ω. See _docs/design.md §5.
 * - surface: sheet, drawer, Assistant open (~0.2% overshoot, ~320 ms).
 * - surfaceClose: sheet, drawer, Assistant close (no overshoot, ~250 ms).
 * - morph: card expand, AI dock, picker growth, meters, snackbar (~2.5%, ~330 ms).
 * - indicator: segmented pill, chip pill, chevrons, digit slides (~4.6%, ~240 ms).
 * - press: press scale in 0.97 / out 1.0 (~2.8%, ~180 ms).
 * - settle: collapse, exits, small closes (no overshoot, ~220 ms).
 * - pop: one-off emphasis only — Save becomes ready, success badge (~12%, ~500 ms).
 */
export const motion = {
  surface: spring(14, 0.9),
  surfaceClose: spring(16, 1),
  morph: spring(16, 0.76),
  indicator: spring(24, 0.7),
  press: spring(30, 0.75),
  settle: spring(18, 1),
  pop: spring(20, 0.55),
};

/** Stagger between list items, capped at `staggerCap` items. Rises travel `riseDistance` dp. */
export const staggerMs = 50;
export const staggerCap = 6;
export const riseDistance = 8;

/** Colour changes only. Movement uses the springs above. */
export const standardEasing = Easing.bezier(0.2, 0, 0, 1);
export const colorMs = 120;

/** @deprecated Use `motion.morph`. Kept for one batch so existing code keeps working. */
export const fluidSpring = motion.morph;

/** @deprecated Use `motion`. Kept for one batch: morph → motion.morph, settle → motion.settle, fast → motion.indicator. */
export const springs = {
  morph: motion.morph,
  settle: motion.settle,
  fast: motion.indicator,
};

/** @deprecated Chat messages move to `motion.morph`. Kept for one batch. */
export const messageMs = 200;

/**
 * Timed tokens for small, frequent swaps (transitions.dev scale). Snappy on old phones:
 * opacity and transform only, run on the UI thread. Closes are quicker than opens.
 */
export const durations = { micro: 80, quick: 150, fast: 250 };
export const easeSmoothOut = Easing.bezier(0.22, 1, 0.36, 1);
/** Travel for in-place text swaps. */
export const swapDistance = 4;
