import * as React from 'react';
import { reconcileEmittedText } from '@/components/ui/reconcile-emitted-text';

export function useNativeText(value: string | undefined, onChangeText: ((text: string) => void) | undefined) {
  const pending = React.useRef<string[]>(value === undefined ? [] : [value]);
  const [seed, setSeed] = React.useState({ key: 0, text: value });

  React.useEffect(() => {
    if (value === undefined)
      return;
    const result = reconcileEmittedText(pending.current, value);
    pending.current = result.pending;
    if (result.external)
      setSeed(prev => ({ key: prev.key + 1, text: value }));
  }, [value]);

  const handleChangeText = React.useCallback((text: string) => {
    pending.current.push(text);
    onChangeText?.(text);
  }, [onChangeText]);

  return { key: seed.key, defaultValue: seed.text, onChangeText: handleChangeText };
}
