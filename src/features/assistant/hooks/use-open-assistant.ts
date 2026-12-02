import { useRouter } from 'expo-router';
import * as React from 'react';

export function useOpenAssistant() {
  const router = useRouter();
  return React.useCallback(() => router.navigate('/assistant'), [router]);
}
