import { getCaretOffset } from '@/features/voice/utils/get-caret-offset';

describe('getCaretOffset', () => {
  const text = 'Spent 405 on groceries';

  it('puts the caret inside the tapped word', () => {
    expect(getCaretOffset(text, { word: 1, ratio: 0.34 })).toBe(7);
    expect(getCaretOffset(text, { word: 1, ratio: 1 })).toBe(9);
    expect(getCaretOffset(text, { word: 0, ratio: 0 })).toBe(0);
  });

  it('goes to the end with no tap or no words', () => {
    expect(getCaretOffset(text, null)).toBe(text.length);
    expect(getCaretOffset('', { word: 2, ratio: 0.5 })).toBe(0);
  });

  it('clamps a word index past the end of the final text', () => {
    expect(getCaretOffset(text, { word: 9, ratio: 1 })).toBe(text.length);
  });
});
