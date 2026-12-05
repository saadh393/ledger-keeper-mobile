import type { Installment } from '@/features/installments/schemas/installment-schema';
import { useFocusEffect } from '@react-navigation/native';
import * as React from 'react';

export function useExpandedInstallment() {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const toggle = React.useCallback((installment: Installment) => setExpandedId(current => (current === installment.id ? null : installment.id)), []);
  // Collapse when the screen loses focus so it is closed on return.
  useFocusEffect(React.useCallback(() => () => setExpandedId(null), []));
  return { expandedId, toggle };
}
