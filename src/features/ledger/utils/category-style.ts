import type { LucideIcon } from 'lucide-react-native';
import type { CategoryItem, CategoryKind } from '@/features/categories/schemas/category-schema';
import { Award, Briefcase, Bus, Clapperboard, CreditCard, Gift, GraduationCap, HeartPulse, House, Laptop, Pill, Plane, Receipt, RotateCcw, Shield, ShoppingBag, ShoppingBasket, Stethoscope, Tag, TrendingUp, Utensils, Zap } from 'lucide-react-native';
import { getCategoryIcon } from '@/features/ledger/utils/get-category-icon';

export type CategoryTone = 'orange' | 'teal' | 'violet' | 'pink' | 'amber' | 'slate' | 'green' | 'gray';
export type CategoryGroup = 'daily' | 'gettingAround' | 'home' | 'health' | 'lifestyle' | 'payments' | 'work' | 'moneyBack' | 'other';

/** One tone per category group (approved in _ui/ledger-entry.html, round 2). bg = circle, fg = icon. */
export const categoryTones: Record<'light' | 'dark', Record<CategoryTone, { bg: string; fg: string }>> = {
  light: {
    orange: { bg: '#fde7d9', fg: '#c2410c' },
    teal: { bg: '#d5f0f3', fg: '#0e7490' },
    violet: { bg: '#ece4fb', fg: '#6d28d9' },
    pink: { bg: '#fce4ec', fg: '#be185d' },
    amber: { bg: '#fdf0c4', fg: '#a16207' },
    slate: { bg: '#e2e8f0', fg: '#475569' },
    green: { bg: '#d9f2df', fg: '#15803d' },
    gray: { bg: '#eceef1', fg: '#5f6368' },
  },
  dark: {
    orange: { bg: '#3d2414', fg: '#fdba8c' },
    teal: { bg: '#0f2f35', fg: '#7dd3e0' },
    violet: { bg: '#2b2147', fg: '#c4b5fd' },
    pink: { bg: '#3d1828', fg: '#f9a8d4' },
    amber: { bg: '#3a2d0c', fg: '#fcd34d' },
    slate: { bg: '#263041', fg: '#cbd5e1' },
    green: { bg: '#12301b', fg: '#86efac' },
    gray: { bg: '#2a2c2f', fg: '#bdc1c6' },
  },
};

type Style = { group: CategoryGroup; icon: LucideIcon; tone: CategoryTone };

/** The built-in categories (backend seed). A category the user made gets "other", a matching icon and gray. */
const builtIn: Record<string, Style> = {
  'Food': { group: 'daily', icon: Utensils, tone: 'orange' },
  'Groceries': { group: 'daily', icon: ShoppingBasket, tone: 'orange' },
  'Transportation': { group: 'gettingAround', icon: Bus, tone: 'teal' },
  'Travel': { group: 'gettingAround', icon: Plane, tone: 'teal' },
  'Rent': { group: 'home', icon: House, tone: 'violet' },
  'Bills': { group: 'home', icon: Receipt, tone: 'violet' },
  'Utilities': { group: 'home', icon: Zap, tone: 'violet' },
  'Health': { group: 'health', icon: HeartPulse, tone: 'pink' },
  'Medicine': { group: 'health', icon: Pill, tone: 'pink' },
  'Medical': { group: 'health', icon: Stethoscope, tone: 'pink' },
  'Shopping': { group: 'lifestyle', icon: ShoppingBag, tone: 'amber' },
  'Entertainment': { group: 'lifestyle', icon: Clapperboard, tone: 'amber' },
  'Education': { group: 'lifestyle', icon: GraduationCap, tone: 'amber' },
  'EMI': { group: 'payments', icon: CreditCard, tone: 'slate' },
  'Insurance': { group: 'payments', icon: Shield, tone: 'slate' },
  'Other': { group: 'other', icon: Tag, tone: 'gray' },
  'Salary': { group: 'work', icon: Briefcase, tone: 'green' },
  'Freelance': { group: 'work', icon: Laptop, tone: 'green' },
  'Bonus': { group: 'work', icon: Award, tone: 'green' },
  'Investment': { group: 'moneyBack', icon: TrendingUp, tone: 'teal' },
  'Refund': { group: 'moneyBack', icon: RotateCcw, tone: 'teal' },
  'Gift': { group: 'other', icon: Gift, tone: 'pink' },
  'Other Income': { group: 'other', icon: Tag, tone: 'gray' },
};

export function getCategoryStyle(name: string): Style {
  return builtIn[name] ?? { group: 'other', icon: getCategoryIcon(name), tone: 'gray' };
}

export const groupOrder: Record<CategoryKind, CategoryGroup[]> = {
  expense: ['daily', 'gettingAround', 'home', 'health', 'lifestyle', 'payments', 'other'],
  income: ['work', 'moneyBack', 'other'],
};

/** A new user's quick list: the most used built-ins. */
export const defaultQuick: Record<CategoryKind, string[]> = {
  expense: ['Food', 'Groceries', 'Transportation', 'Bills', 'Shopping', 'Health', 'Rent'],
  income: ['Salary', 'Freelance', 'Bonus', 'Investment', 'Refund', 'Gift', 'Other Income'],
};

/** At most this many quick categories, so the grid stays three rows with "All". */
export const maxQuick = 11;

/** Categories of one kind in group order. Groups keep the server order inside them. Empty groups drop out. */
export function groupCategories(items: CategoryItem[], kind: CategoryKind) {
  const ofKind = items.filter(item => item.kind === kind);
  return groupOrder[kind]
    .map(group => ({ group, items: ofKind.filter(item => getCategoryStyle(item.name).group === group) }))
    .filter(section => section.items.length > 0);
}

/**
 * The quick list to show: the saved one (names the book no longer has drop out), else the defaults the
 * book has, else its first categories.
 */
export function resolveQuick(saved: string[] | null | undefined, items: CategoryItem[], kind: CategoryKind) {
  const names = new Set(items.filter(item => item.kind === kind).map(item => item.name));
  const pick = (list: string[]) => list.filter(name => names.has(name)).slice(0, maxQuick);
  const fromSaved = saved ? pick(saved) : [];
  if (fromSaved.length)
    return fromSaved;
  const fromDefaults = pick(defaultQuick[kind]);
  return fromDefaults.length ? fromDefaults : [...names].slice(0, defaultQuick[kind].length);
}
