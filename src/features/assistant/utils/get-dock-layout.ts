import type { DockMode } from '@/features/assistant/utils/get-dock-mode';

export type DockFrame = { x: number; y: number; width: number; height: number; radius: number };

export type DockLayout = { height: number; left: DockFrame; center: DockFrame; right: DockFrame };

const side = 48;
const gap = 8;
const orb = 64;
const orbGap = 28;

/**
 * Circles and one-line pills use half their short side. A slot that grows taller than one line
 * keeps the one-line corner, so a multi-line input is a rounded rectangle, not an oval.
 */
function withRadius(box: Omit<DockFrame, 'radius'>): DockFrame {
  const { width, height } = box;
  return { ...box, radius: height > side && width > height ? side / 2 : Math.min(width, height) / 2 };
}

export function getDockLayout(width: number, mode: DockMode, inputHeight = side): DockLayout {
  if (mode === 'recording') {
    const orbX = (width - orb) / 2;
    return {
      height: side,
      left: withRadius({ x: orbX - orbGap - side, y: 0, width: side, height: side }),
      center: withRadius({ x: orbX, y: (side - orb) / 2, width: orb, height: orb }),
      right: withRadius({ x: orbX + orb + orbGap, y: 0, width: side, height: side }),
    };
  }
  const height = mode === 'typing' ? Math.max(side, inputHeight) : side;
  return {
    height,
    left: withRadius({ x: 0, y: height - side, width: side, height: side }),
    center: withRadius({ x: side + gap, y: 0, width: Math.max(width - 2 * (side + gap), 0), height }),
    right: withRadius({ x: width - side, y: height - side, width: side, height: side }),
  };
}
