import { getRevealDelta } from '@/components/ui/get-reveal-delta';

const viewport = { viewportTop: 0, viewportBottom: 400, margin: 16 };

describe('getRevealDelta', () => {
  it('stays put when the field and the action are both visible', () => {
    expect(getRevealDelta({ ...viewport, inputTop: 100, inputBottom: 150, actionBottom: 300 })).toBe(0);
  });

  it('scrolls down until the action clears the keyboard', () => {
    expect(getRevealDelta({ ...viewport, inputTop: 200, inputBottom: 250, actionBottom: 500 })).toBe(116);
  });

  it('never scrolls the focused field above the viewport', () => {
    expect(getRevealDelta({ ...viewport, inputTop: 100, inputBottom: 150, actionBottom: 900 })).toBe(84);
  });

  it('scrolls up to bring a field above the viewport back into view', () => {
    expect(getRevealDelta({ ...viewport, inputTop: -40, inputBottom: 10, actionBottom: 200 })).toBe(-56);
  });
});
