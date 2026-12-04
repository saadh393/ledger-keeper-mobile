import { getDockLayout } from '@/features/assistant/utils/get-dock-layout';

describe('getDockLayout', () => {
  it('puts the speak pill between two round buttons', () => {
    const layout = getDockLayout(336, 'idle');
    expect(layout.height).toBe(48);
    expect(layout.left).toEqual({ x: 0, y: 0, width: 48, height: 48, radius: 24 });
    expect(layout.center).toEqual({ x: 56, y: 0, width: 224, height: 48, radius: 24 });
    expect(layout.right).toEqual({ x: 288, y: 0, width: 48, height: 48, radius: 24 });
  });

  it('gathers the buttons around a centred orb while recording without growing the row', () => {
    const layout = getDockLayout(336, 'recording');
    expect(layout.height).toBe(48);
    expect(layout.center).toEqual({ x: 136, y: -8, width: 64, height: 64, radius: 32 });
    expect(layout.left.x).toBe(60);
    expect(layout.right.x).toBe(228);
  });

  it('grows with a multi-line message and keeps the buttons at the bottom', () => {
    const layout = getDockLayout(336, 'typing', 96);
    expect(layout.height).toBe(96);
    expect(layout.center.height).toBe(96);
    expect(layout.left.y).toBe(48);
    expect(layout.right.y).toBe(48);
  });

  it('keeps the one-line corner when the input grows, so it never turns into an oval', () => {
    const layout = getDockLayout(336, 'typing', 136);
    expect(layout.center.radius).toBe(24);
    expect(layout.left.radius).toBe(24);
    expect(layout.right.radius).toBe(24);
  });

  it('keeps a squeezed slot round when it is taller than wide', () => {
    expect(getDockLayout(150, 'typing', 96).center).toMatchObject({ width: 38, radius: 19 });
  });
});
