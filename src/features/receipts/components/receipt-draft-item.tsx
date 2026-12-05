import type { ReceiptItemValues } from '@/features/receipts/utils/receipt-draft-values';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { ExpandBody, useExpandProgress } from '@/components/ui/expandable';
import { parseAmount } from '@/features/ledger/schemas/transaction-form-schema';
import { ReceiptCategoryPicker } from '@/features/receipts/components/receipt-category-picker';
import { ReceiptItemFields } from '@/features/receipts/components/receipt-item-fields';
import { ReceiptItemOpenHeader } from '@/features/receipts/components/receipt-item-open-header';
import { ReceiptItemRow } from '@/features/receipts/components/receipt-item-row';

export type ReceiptDraftItemProps = {
  item: ReceiptItemValues;
  index: number;
  open: boolean;
  /** No divider above: first row, or the row under an open one. */
  first: boolean;
  names: string[];
  colorOf: (name: string) => string;
  currency: string;
  canRemove: boolean;
  disabled: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChange: (item: ReceiptItemValues) => void;
  onRemove: () => void;
};

/**
 * One receipt item. Closed, it is a compact row. Tapped, it opens in place as
 * the editor. The open uses the shared expand spring (as ledger rows do), so
 * the surface, the height and the field lines move as one; the height animates
 * on the UI thread and the rows below follow it frame by frame.
 */
export function ReceiptDraftItem({ item, index, open, first, names, colorOf, currency, canRemove, disabled, onOpen, onClose, onChange, onRemove }: ReceiptDraftItemProps) {
  const { progress, mounted } = useExpandProgress(open);
  const [editingName, setEditingName] = React.useState(open && !item.title);
  const [picking, setPicking] = React.useState(false);
  const [wasOpen, setWasOpen] = React.useState(open);
  // Opening an item without a name starts in the name field; closing ends every edit.
  if (wasOpen !== open) {
    setWasOpen(open);
    setEditingName(open && !item.title);
    setPicking(false);
  }

  const surface = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, progress.get())),
    transform: [{ scale: interpolate(progress.get(), [0, 1], [0.98, 1]) }],
  }));

  const category = item.category.trim();
  const color = category ? colorOf(category) : null;

  return (
    <View testID={`receipt-item-${index}`} className={open ? 'my-1' : undefined}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, surface]} className="rounded-[16px] border border-border bg-paper-100" />
      {open
        ? (
            <ReceiptItemOpenHeader
              item={item}
              index={index}
              color={color}
              editingName={editingName}
              onEditName={setEditingName}
              picking={picking}
              onTogglePicking={() => setPicking(value => !value)}
              disabled={disabled}
              onTitleChange={title => onChange({ ...item, title })}
              onClose={onClose}
            />
          )
        : (
            <ReceiptItemRow
              testID={`receipt-item-${index}-row`}
              title={item.title.trim()}
              category={category || null}
              color={color}
              quantity={parseAmount(item.quantity) || null}
              unit={item.unit || null}
              amount={parseAmount(item.amount)}
              currency={currency}
              first={first}
              onPress={disabled ? undefined : onOpen}
            />
          )}
      {mounted
        ? (
            <ExpandBody progress={progress}>
              <View className="gap-2.5 px-2.5 pt-1 pb-2.5">
                {picking
                  ? (
                      <ReceiptCategoryPicker
                        testID={`receipt-item-${index}-categories`}
                        value={category}
                        names={names}
                        colorOf={colorOf}
                        disabled={disabled}
                        onChange={name => onChange({ ...item, category: name })}
                        onClose={() => setPicking(false)}
                      />
                    )
                  : null}
                <ReceiptItemFields item={item} index={index} currency={currency} canRemove={canRemove} disabled={disabled} onChange={onChange} onRemove={onRemove} />
              </View>
            </ExpandBody>
          )
        : null}
    </View>
  );
}
