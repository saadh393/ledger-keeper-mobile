/**
 * Page tones for the onboarding (_ui/onboarding.md §3). Fixed values from src/lib/theme/colors.ts.
 * Blue changes with the theme. Wheat and forest keep their light look in both themes on purpose.
 */
export type PageTone = {
  bg: string;
  fg: string;
  fg2: string;
  nextBg: string;
  nextFg: string;
};

const blueLight: PageTone = { bg: '#1a73e8', fg: '#ffffff', fg2: 'rgba(255,255,255,0.86)', nextBg: '#ffffff', nextFg: '#1a73e8' };
const blueDark: PageTone = { bg: '#1f3760', fg: '#e3e3e3', fg2: 'rgba(211,227,253,0.8)', nextBg: '#8ab4f8', nextFg: '#062e6f' };
const wheat: PageTone = { bg: '#f9ab00', fg: '#1f1f1f', fg2: 'rgba(31,31,31,0.78)', nextBg: '#1f1f1f', nextFg: '#f9ab00' };
// On page 3 the next button is the Google button, so its colours are the Google colours.
const forest: PageTone = { bg: '#188038', fg: '#ffffff', fg2: 'rgba(255,255,255,0.86)', nextBg: '#ffffff', nextFg: '#1f1f1f' };

export function getPageTones(dark: boolean): PageTone[] {
  return [dark ? blueDark : blueLight, wheat, forest];
}

/** Status bar icons: light on blue and forest, dark on wheat. */
export const STATUS_BAR_STYLE = ['light', 'dark', 'light'] as const;

/** Page 1 picture colours. */
export type SayItColors = { slab: string; slabInk: string; micBg: string; micFg: string; line: string };
export const SAY_IT_COLORS: Record<'light' | 'dark', SayItColors> = {
  light: { slab: '#ffffff', slabInk: '#1f1f1f', micBg: '#ffffff', micFg: '#1a73e8', line: '#ffffff' },
  dark: { slab: '#282a2c', slabInk: '#e3e3e3', micBg: '#8ab4f8', micFg: '#062e6f', line: '#d3e3fd' },
};

/** Page 2 picture colours (same in both themes). */
export const DRAFT_COLORS = {
  slab: '#ffffff',
  slabInk: '#1f1f1f',
  slabInk2: '#575b5f',
  slotOn: '#f0f4f9',
  slotLine: '#f9ab00',
  ext: '#b06000',
  tileBg: '#fef7e0',
  tileFg: '#b06000',
  save: '#1a73e8',
  tick: '#1f1f1f',
  tickInk: '#f9ab00',
  tickExt: '#000000',
};
