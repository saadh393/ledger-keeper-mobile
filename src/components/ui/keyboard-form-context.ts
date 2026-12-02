import type { View } from 'react-native';
import * as React from 'react';

export type KeyboardForm = {
  actionRef: React.RefObject<View | null>;
  reveal: () => void;
};

export const KeyboardFormContext = React.createContext<KeyboardForm | null>(null);
