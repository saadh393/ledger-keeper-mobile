import type { PadKey } from '@/features/ledger/utils/by-hand';
import { Delete } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/ui';
import { getPadKeyHeight } from '@/features/ledger/utils/by-hand';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const rows: PadKey[][] = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', 'back']];

/** The sheet's own number pad: no system keyboard, so the categories and date stay in view. */
export function NumberPad({ onKey }: { onKey: (key: PadKey) => void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const height = getPadKeyHeight(useWindowDimensions().height);

  return (
    <View testID="by-hand-pad" className="gap-2">
      {rows.map(row => (
        <View key={row.join('')} className="flex-row gap-2">
          {row.map(key => (
            <Pressable
              key={key}
              testID={`by-hand-key-${key}`}
              accessibilityRole="button"
              accessibilityLabel={key === 'back' ? t('ledger.byHand.delete') : key}
              onPress={() => onKey(key)}
              onLongPress={key === 'back' ? () => onKey('back') : undefined}
              className="flex-1 items-center justify-center rounded-2xl bg-paper-100 active:bg-paper-200"
              style={{ height }}
            >
              {key === 'back'
                ? <Delete size={20} strokeWidth={2} color={colors['ink-900']} />
                : <Text className="text-title text-ink-900 tabular-nums">{key}</Text>}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
