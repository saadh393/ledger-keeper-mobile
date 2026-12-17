import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { Checkbox } from '@/components/ui/checkbox';
import { useStartersStore } from '@/features/assistant/store/use-starters-store';

/** Settings › Assistant › Starter ideas. The × on the chips turns the same switch off. */
export function SettingsStartersToggle() {
  const { t } = useTranslation();
  const showStarters = useStartersStore(state => state.showStarters);
  const setShowStarters = useStartersStore(state => state.setShowStarters);

  return (
    <View>
      <Checkbox
        testID="settings-starters-toggle"
        checked={showStarters}
        onChange={setShowStarters}
        label={t('settings.starters.label')}
        accessibilityLabel={t('settings.starters.label')}
        className="min-h-[48px] rounded-2xl px-3"
      />
      <Text className="px-4 pb-3 text-meta text-ink-500">{t('settings.starters.help')}</Text>
    </View>
  );
}
