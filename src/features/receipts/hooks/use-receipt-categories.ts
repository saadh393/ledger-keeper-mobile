import { useCategories } from '@/features/categories/api/use-categories';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

/**
 * Expense categories for receipt items, with their colours. Names the draft
 * already uses (from the scan or a past choice) stay in the list even when the
 * categories request has not loaded or does not know them.
 */
export function useReceiptCategories(used: Array<string | null>) {
  const { data = [], isLoading } = useCategories();
  const colors = useThemeColors();
  const colorByName = new Map(data.filter(category => category.kind === 'expense').map(category => [category.name, category.color]));
  const names = [...new Set([...colorByName.keys(), ...used.filter((name): name is string => Boolean(name))])];
  const colorOf = (name: string) => colorByName.get(name) || colors['ink-500'];
  return { names, colorOf, isLoading };
}
