import type { Debt } from '@/features/loans/schemas/debt-schema';
import { useFocusEffect } from '@react-navigation/native';
import * as React from 'react';

export function useExpandedDebt() {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const toggle = React.useCallback((debt: Debt) => setExpandedId(current => (current === debt.id ? null : debt.id)), []);
  // Collapse when the screen loses focus so it is closed on return.
  useFocusEffect(React.useCallback(() => () => setExpandedId(null), []));
  return { expandedId, toggle };
}
