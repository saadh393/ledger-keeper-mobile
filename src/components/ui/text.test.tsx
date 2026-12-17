import { act, render, screen } from '@testing-library/react-native';
import { isLoaded } from 'expo-font';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { Text } from '@/components/ui/text';
import i18n from '@/lib/i18n';
import { loadUniwindStyles } from '@/lib/test-uniwind';

jest.mock('expo-font', () => ({ isLoaded: jest.fn() }));

const mockIsLoaded = jest.mocked(isLoaded);

function FontProbe({ seen }: { seen: string[] }) {
  const { i18n } = useTranslation();
  const mounted = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    seen.push(StyleSheet.flatten(screen.getByTestId('text').props.style).fontFamily);
  });
  return i18n.language;
}

function textStyle(className?: string) {
  render(<Text testID="text" className={className}>111.11</Text>);
  return StyleSheet.flatten(screen.getByTestId('text').props.style);
}

beforeAll(async () => {
  await loadUniwindStyles([
    'text-body',
    'text-headline',
    'text-hero',
    'text-title',
    'text-stat',
    'text-display',
    'text-caption',
    'text-row-title',
    'text-meta',
    'text-black',
    'font-bold',
    'tabular-nums',
  ]);
});

beforeEach(async () => {
  mockIsLoaded.mockReturnValue(true);
  await i18n.changeLanguage('en');
});

describe('text', () => {
  it('uses Manrope regular at body size by default', () => {
    const style = textStyle();
    expect(style).toMatchObject({ fontSize: 14, fontFamily: 'Manrope_400Regular' });
    expect(style.fontWeight).toBeUndefined();
  });

  it.each([
    ['text-headline', 24, 'Manrope_500Medium'],
    ['text-hero', 20, 'Manrope_600SemiBold'],
    ['text-body font-bold', 14, 'Manrope_700Bold'],
  ])('%s uses its own weight file without a synthetic weight', (className, fontSize, fontFamily) => {
    const style = textStyle(className);
    expect(style).toMatchObject({ fontSize, fontFamily });
    expect(style.fontWeight).toBeUndefined();
  });

  it('uses Noto Sans Bengali at the same size and weight in Bangla', async () => {
    await i18n.changeLanguage('bn');
    expect(textStyle('text-headline')).toMatchObject({ fontSize: 24, fontFamily: 'NotoSansBengali_500Medium' });
  });

  it('switches font on the first render after the language changes', async () => {
    const seen: string[] = [];
    render(
      <>
        <Text testID="text">999.99</Text>
        <FontProbe seen={seen} />
      </>,
    );
    await act(() => i18n.changeLanguage('bn'));
    expect(seen).toEqual(['NotoSansBengali_400Regular']);
  });

  it('shows the translation for the current language', async () => {
    render(<Text testID="text" tx="home.title" />);
    expect(screen.getByTestId('text')).toHaveTextContent('Ledger Keeper');
    await act(() => i18n.changeLanguage('bn'));
    expect(screen.getByTestId('text')).toHaveTextContent('Ledger Keeper');
  });

  it('falls back to the system font with the class weight when fonts fail to load', () => {
    mockIsLoaded.mockReturnValue(false);
    const style = textStyle('text-headline');
    expect(style).toMatchObject({ fontSize: 24, fontWeight: 500 });
    expect(style.fontFamily).toBeUndefined();
  });

  it('applies tabular figures', () => {
    expect(textStyle('tabular-nums').fontVariant).toEqual(['tabular-nums']);
  });

  it('keeps font scaling on', () => {
    render(<Text testID="text">999.99</Text>);
    expect(screen.getByTestId('text').props.allowFontScaling).not.toBe(false);
  });

  it.each(['text-display', 'text-headline', 'text-title', 'text-stat', 'text-hero', 'text-caption'])('caps %s at 1.3x font scale', (className) => {
    render(<Text testID="text" className={className}>999.99</Text>);
    expect(screen.getByTestId('text').props.maxFontSizeMultiplier).toBe(1.3);
  });

  it.each(['', 'text-body', 'text-row-title', 'text-meta', 'text-title-like'])('never caps "%s"', (className) => {
    render(<Text testID="text" className={className}>999.99</Text>);
    expect(screen.getByTestId('text').props.maxFontSizeMultiplier).toBeUndefined();
  });

  it('lets the caller override the cap', () => {
    render(<Text testID="text" className="text-title" maxFontSizeMultiplier={2}>999.99</Text>);
    expect(screen.getByTestId('text').props.maxFontSizeMultiplier).toBe(2);
  });
});
