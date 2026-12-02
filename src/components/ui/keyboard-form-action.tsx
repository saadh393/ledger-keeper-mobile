import * as React from 'react';
import { View } from 'react-native';
import { KeyboardFormContext } from '@/components/ui/keyboard-form-context';

export function KeyboardFormAction({ children }: { children: React.ReactNode }) {
  const form = React.use(KeyboardFormContext);
  return <View ref={form?.actionRef} collapsable={false}>{children}</View>;
}
