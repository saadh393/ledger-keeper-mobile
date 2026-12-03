import { Easing } from 'react-native-reanimated';

export const fluidSpring = { damping: 26, stiffness: 260, mass: 1 };

export const standardEasing = Easing.bezier(0.2, 0, 0, 1);

export const messageMs = 200;

/** Spring from natural frequency ω (rad/s) and damping ratio ζ, mass 1. */
function spring(omega: number, zeta: number) {
  return { stiffness: omega * omega, damping: 2 * zeta * omega, mass: 1 };
}

/**
 * Shared spring presets. Overshoot stays at 2–6% and settles in one swing (ζ ≥ 0.6).
 * - morph: size and shape changes (a card opening), subtle overshoot.
 * - settle: closing and small UI, no overshoot.
 * - fast: indicators and icons.
 */
export const springs = {
  morph: spring(15, 0.84),
  settle: spring(18, 1),
  fast: spring(27, 0.86),
};
