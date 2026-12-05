import type { ReceiptItemValues } from '@/features/receipts/utils/receipt-draft-values';
import { Check, ChevronUp, Pencil } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Input, Text } from '@/components/ui';
import { AiPicksLabel, CategoryDot } from '@/features/receipts/components/receipt-item-row';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptItemOpenHeaderProps = {
  item: ReceiptItemValues;
  index: number;
  /** Category colour, or null while the AI still has to pick. */
  color: string | null;
  editingName: boolean;
  onEditName: (editing: boolean) => void;
  picking: boolean;
  onTogglePicking: () => void;
  disabled: boolean;
  onTitleChange: (title: string) => void;
  onClose: () => void;
};

/**
 * Top of an open item. The name and the category read as text with a pencil:
 * the name turns into a field in place (blur or Done turns it back), the
 * category opens the chip list below. Nothing repeats as a labelled field.
 */
export function ReceiptItemOpenHeader({ item, index, color, editingName, onEditName, picking, onTogglePicking, disabled, onTitleChange, onClose }: ReceiptItemOpenHeaderProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const number = index + 1;
  const category = item.category.trim();
  const name = item.title || t('receipts.draft.addName');

  return (
    <View className="flex-row items-start gap-2.5 pt-2 pr-1 pb-1 pl-2.5">
      <View className="mt-1.5 size-[9px] items-center justify-center"><CategoryDot color={color} /></View>
      <View className="min-w-0 flex-1 items-start">
        {editingName
          ? (
              <Input
                testID={`receipt-item-${index}-title`}
                autoFocus
                accessibilityLabel={t('receipts.draft.itemLabel', { number })}
                placeholder={t('receipts.draft.item')}
                value={item.title}
                onChangeText={onTitleChange}
                onBlur={() => onEditName(false)}
                returnKeyType="done"
                disabled={disabled}
                maxLength={200}
                className="min-h-6 rounded-none border-0 border-b bg-transparent p-0 text-body font-semibold"
                containerClassName="mb-0 w-full"
              />
            )
          : (
              <Pressable
                testID={`receipt-item-${index}-edit-title`}
                accessibilityRole="button"
                accessibilityLabel={`${t('receipts.draft.editName')}, ${name}`}
                disabled={disabled}
                hitSlop={8}
                onPress={() => onEditName(true)}
                className="min-h-6 max-w-full flex-row items-center gap-1.5"
              >
                <Text numberOfLines={1} className={`shrink text-body font-semibold ${item.title ? 'text-ink-900' : 'text-wheat-700'}`}>{name}</Text>
                <Pencil size={14} strokeWidth={1.8} color={colors['ink-500']} />
              </Pressable>
            )}
        <Pressable
          testID={`receipt-item-${index}-category`}
          accessibilityRole="button"
          accessibilityLabel={`${t('receipts.draft.changeCategory')}, ${category || t('receipts.draft.aiPicks')}`}
          accessibilityState={{ expanded: picking, disabled }}
          disabled={disabled}
          hitSlop={8}
          onPress={onTogglePicking}
          className="min-h-6 max-w-full flex-row items-center gap-1.5"
        >
          {category ? <Text numberOfLines={1} className="shrink text-meta text-ink-500">{category}</Text> : <AiPicksLabel />}
          {picking
            ? <ChevronUp size={14} strokeWidth={2} color={colors['ink-500']} />
            : <Pencil size={14} strokeWidth={1.8} color={colors['ink-500']} />}
        </Pressable>
      </View>
      <Pressable
        testID={`receipt-item-${index}-done`}
        accessibilityRole="button"
        accessibilityLabel={t('receipts.draft.doneItem', { number })}
        onPress={onClose}
        className="size-10 items-center justify-center rounded-full active:bg-paper-200"
      >
        <Check size={18} strokeWidth={2.4} color={colors.accent} />
      </Pressable>
    </View>
  );
}
