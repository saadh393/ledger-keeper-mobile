import type { DockMode } from '@/features/assistant/utils/get-dock-mode';

export type DockFrame = { x: number; y: number; width: number; height: number };

export type DockLayout = { height: number; left: DockFrame; center: DockFrame; right: DockFrame };

const side = 48;
const gap = 8;
const orb = 64;
const orbGap = 28;

export function getDockLayout(width: number, mode: DockMode, inputHeight = side): DockLayout {
  if (mode === 'recording') {
    const orbX = (width - orb) / 2;
    return {
      height: side,
      left: { x: orbX - orbGap - side, y: 0, width: side, height: side },
      center: { x: orbX, y: (side - orb) / 2, width: orb, height: orb },
      right: { x: orbX + orb + orbGap, y: 0, width: side, height: side },
    };
  }
  const height = mode === 'typing' ? Math.max(side, inputHeight) : side;
  return {
    height,
    left: { x: 0, y: height - side, width: side, height: side },
    center: { x: side + gap, y: 0, width: Math.max(width - 2 * (side + gap), 0), height },
    right: { x: width - side, y: height - side, width: side, height: side },
  };
}
