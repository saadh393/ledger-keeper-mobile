import { Plus, Sparkles } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Button, Chip, Input, Text } from '@/components/ui';
import { useCreateCategory } from '@/features/categories/api/use-create-category';
import { useFormMotion } from '@/lib/theme/use-form-motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptCategoryPickerProps = {
  /** '' means "AI picks". */
  value: string;
  names: string[];
  colorOf: (name: string) => string;
  disabled: boolean;
  onChange: (name: string) => void;
  /** Called after a choice, once the selected chip has shown for a moment. */
  onClose: () => void;
  testID: string;
};

// Same as the installment category field: let the chosen chip show as selected before the list closes.
const CLOSE_DELAY_MS = 140;
const MAX_CATEGORY_NAME = 40;

/**
 * Wrapping chip list in a bordered box, opened from the item's category line.
 * "AI picks" comes first; "New category" turns into a name field with Add.
 */
export function ReceiptCategoryPicker({ value, names, colorOf, disabled, onChange, onClose, testID }: ReceiptCategoryPickerProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const formMotion = useFormMotion();
  const create = useCreateCategory();
  const [adding, setAdding] = React.useState(false);
  const [name, setName] = React.useState('');
  const closeTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const trimmed = name.trim();

  React.useEffect(() => () => clearTimeout(closeTimer.current), []);

  const choose = (next: string) => {
    onChange(next);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(onClose, CLOSE_DELAY_MS);
  };

  const add = () => {
    if (!trimmed || create.isPending)
      return;
    const existing = names.find(entry => entry.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      choose(existing);
      return;
    }
    create.mutate({ name: trimmed, kind: 'expense' }, { onSuccess: category => choose(category.name) });
  };

  return (
    <Animated.View testID={testID} entering={formMotion.entering} exiting={formMotion.exiting} className="gap-2 rounded-[12px] border border-accent p-2.5">
      <View accessibilityLabel={t('receipts.draft.category')} className="flex-row flex-wrap gap-1.5">
        <Chip
          testID={`${testID}-ai`}
          label={t('receipts.draft.aiPicks')}
          selected={!value}
          disabled={disabled}
          onPress={() => choose('')}
          icon={<Sparkles size={14} color={value ? colors.accent : colors['on-selected']} />}
          className="min-h-8"
        />
        {names.map(entry => (
          <Chip
            key={entry}
            testID={`${testID}-${entry}`}
            label={entry}
            selected={entry === value}
            disabled={disabled}
            onPress={() => choose(entry)}
            icon={<View className="size-2 rounded-full" style={{ backgroundColor: colorOf(entry) }} />}
            className="min-h-8"
          />
        ))}
        {adding
          ? null
          : (
              <Chip
                testID={`${testID}-new`}
                label={t('receipts.draft.newCategory')}
                disabled={disabled}
                onPress={() => setAdding(true)}
                icon={<Plus size={14} color={colors.accent} />}
                className="min-h-8 border border-dashed border-accent bg-transparent"
                textClassName="text-accent"
              />
            )}
      </View>
      {adding
        ? (
            <Animated.View entering={formMotion.entering} className="flex-row items-start gap-1.5">
              <Input
                testID={`${testID}-new-name`}
                autoFocus
                accessibilityLabel={t('receipts.draft.newCategoryName')}
                placeholder={t('receipts.draft.newCategoryName')}
                value={name}
                onChangeText={setName}
                onSubmitEditing={add}
                returnKeyType="done"
                maxLength={MAX_CATEGORY_NAME}
                disabled={disabled || create.isPending}
                error={create.isError ? t('receipts.draft.newCategoryFailed') : undefined}
                className="min-h-10 bg-paper-100 px-3 py-2 text-body"
                containerClassName="mb-0 flex-1"
              />
              <Button
                testID={`${testID}-new-add`}
                size="sm"
                fullWidth={false}
                label={create.isPending ? t('receipts.draft.adding') : t('receipts.draft.addCategory')}
                pending={create.isPending}
                disabled={disabled || !trimmed || create.isPending}
                onPress={add}
              />
            </Animated.View>
          )
        : null}
      <Text className="text-meta text-ink-500">{t('receipts.draft.aiPicksHelp')}</Text>
    </Animated.View>
  );
}
