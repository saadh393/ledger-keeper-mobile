import type { CategoryKind } from '@/features/categories/schemas/category-schema';
import type { PadKey } from '@/features/ledger/utils/by-hand';
import type { Month } from '@/features/ledger/utils/month';
import { CalendarDays, LayoutGrid } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { showMessage } from 'react-native-flash-message';
import { GestureHandlerRootView, ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeOut, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, SegmentedControl, Text } from '@/components/ui';
import { useShake } from '@/features/assistant/components/artifacts/artifact-motion';
import { useCategories } from '@/features/categories/api/use-categories';
import { useCreateTransaction } from '@/features/ledger/api/use-create-transaction';
import { CategoryTile } from '@/features/ledger/components/add-by-hand/category-tile';
import { MonthCalendar } from '@/features/ledger/components/add-by-hand/month-calendar';
import { NoteField } from '@/features/ledger/components/add-by-hand/note-field';
import { NumberPad } from '@/features/ledger/components/add-by-hand/number-pad';
import { QuickCategoryEditor } from '@/features/ledger/components/add-by-hand/quick-category-editor';
import { useQuickCategoriesStore } from '@/features/ledger/store/use-quick-categories-store';
import { applyPadKey, fitByHand, tileHeight, visibleQuick } from '@/features/ledger/utils/by-hand';
import { groupCategories, resolveQuick } from '@/features/ledger/utils/category-style';
import { getTransactionError } from '@/features/ledger/utils/get-transaction-error';
import { formatMonthLabel } from '@/features/ledger/utils/month';
import { currencySymbol } from '@/lib/format/currency';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { formatNumber } from '@/lib/format/number';
import { formatSignedCurrency } from '@/lib/format/signed-currency';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { durations, easeSmoothOut, motion } from '@/lib/theme/motion';
import { textSwapIn } from '@/lib/theme/text-swap';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

type Zone = 'pad' | 'all' | 'calendar';

export type AddByHandSheetProps = {
  bookId: string;
  currency: string;
  /** The month on screen. A save into another month says where it went. */
  viewedMonth?: Month;
  onDismiss: () => void;
};

const zoneOut = FadeOut.duration(durations.quick);
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** The chosen day at the current time of day, so rows added the same day keep their order. */
function toIso(day: Date) {
  const now = new Date();
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), now.getHours(), now.getMinutes(), now.getSeconds()).toISOString();
}

/**
 * Add a transaction by hand: amount on the sheet's own number pad, the user's quick categories,
 * Today / Yesterday / any past day, and an optional note. No AI, no credits.
 */
// One sheet with one state; splitting it would pass a dozen props around.
// eslint-disable-next-line max-lines-per-function
export function AddByHandSheet({ bookId, currency, viewedMonth, onDismiss }: AddByHandSheetProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const categories = useCategories();
  const create = useCreateTransaction(bookId);
  const saved = useQuickCategoriesStore(state => state.quick);
  const setQuick = useQuickCategoriesStore(state => state.setQuick);
  const resetQuick = useQuickCategoriesStore(state => state.resetQuick);

  const [kind, setKind] = React.useState<CategoryKind>('expense');
  const [amount, setAmount] = React.useState('');
  const [note, setNote] = React.useState('');
  const [category, setCategory] = React.useState<string | null>(null);
  const [today] = React.useState(startOfToday);
  const [date, setDate] = React.useState(today);
  const [zone, setZone] = React.useState<Zone>('pad');
  const [editing, setEditing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [amountShake, setAmountShake] = React.useState(0);
  const [gridShake, setGridShake] = React.useState(0);
  const amountShakeStyle = useShake(amountShake);
  const gridShakeStyle = useShake(gridShake);

  const items = categories.data ?? [];
  const quick = resolveQuick(saved[kind], items, kind);
  const value = Number.parseFloat(amount) || 0;
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const isOtherDay = !sameDay(date, today) && !sameDay(date, yesterday);

  // Fit the screen with no scrolling: measure the screen and everything that is not the grid or the
  // keypad zone, then give the grid 2 rows (3 if roomy) and the keypad what is left.
  const [screenHeight, setScreenHeight] = React.useState(window.height);
  const [fixed, setFixed] = React.useState(430);
  const available = screenHeight - insets.top - 8;
  const fit = fitByHand(available, fixed);
  const { rows, zoneHeight, keyHeight } = fit;
  // The keyboard (note field) can shrink the window; keep the tallest height so the layout stays put.
  const onScreenLayout = (height: number) => setScreenHeight(current => Math.max(current, Math.round(height)));
  const onContentLayout = (height: number) => {
    if (editing)
      return;
    const next = Math.round(height) - zoneHeight - shownRows * tileHeight;
    setFixed(current => (Math.abs(current - next) > 1 ? next : current));
  };

  // Sheet motion on the UI thread: opens on the surface spring, closes quicker with no overshoot.
  const shown = useSharedValue(0);
  const [sheetHeight, setSheetHeight] = React.useState(window.height);
  const isClosing = React.useRef(false);
  React.useEffect(() => {
    shown.set(reducedMotion ? withTiming(1, { duration: durations.quick }) : withSpring(1, motion.surface));
  }, [reducedMotion, shown]);
  const close = React.useCallback((after?: () => void) => {
    if (isClosing.current)
      return;
    isClosing.current = true;
    const done = (finished?: boolean) => {
      'worklet';
      if (finished)
        runOnJS(onDismiss)();
    };
    shown.set(withTiming(0, { duration: reducedMotion ? durations.quick : durations.fast, easing: easeSmoothOut }, done));
    after?.();
  }, [onDismiss, reducedMotion, shown]);
  const scrimStyle = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - shown.get()) * sheetHeight }] }));

  const pickKind = (next: CategoryKind) => {
    setKind(next);
    setCategory(null);
    setError(null);
  };
  const pressKey = (key: PadKey) => {
    setAmount(current => applyPadKey(current, key));
    setError(null);
  };
  const pickCategory = (name: string) => {
    setCategory(name);
    setError(null);
    if (zone === 'all')
      setZone('pad');
  };
  const pickDay = (day: Date) => {
    setDate(day);
    setZone('pad');
  };

  const save = () => {
    if (create.isPending)
      return;
    if (editing)
      setEditing(false);
    if (!(value > 0)) {
      setAmountShake(count => count + 1);
      return setError(t('ledger.byHand.needAmount'));
    }
    if (!category) {
      setGridShake(count => count + 1);
      return setError(t('ledger.byHand.needCategory'));
    }
    const dateIso = toIso(date);
    create.mutate(
      { kind, title: note.trim() || category, category, amount: value, dateIso, note: null },
      {
        onSuccess: () => close(() => {
          const savedMonth = { year: date.getFullYear(), month: date.getMonth() + 1 };
          const elsewhere = viewedMonth && (viewedMonth.year !== savedMonth.year || viewedMonth.month !== savedMonth.month);
          showMessage({
            message: elsewhere
              ? t('ledger.form.savedToMonth', { month: formatMonthLabel(savedMonth, locale) })
              : t('ledger.byHand.saved', { amount: formatSignedCurrency(value, locale, { kind, currency, fractionDigits: value % 1 ? 2 : 0 }) }),
            type: 'success',
            duration: 2500,
          });
        }),
        onError: (failure) => {
          const result = getTransactionError(failure);
          setError(result.type === 'fieldErrors' ? Object.values(result.fieldErrors)[0] ?? t('ledger.byHand.retry') : t(result.messageKey));
        },
      },
    );
  };

  const [whole, fraction] = amount.split('.');
  const shownAmount = amount ? formatNumber(Number(whole || 0), locale) + (fraction !== undefined ? `.${fraction}` : '') : formatNumber(0, locale);
  const gridNames = visibleQuick(quick, rows, category);
  const shownRows = categories.isPending ? rows : Math.ceil((gridNames.length + 1) / 4);

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={() => (editing ? setEditing(false) : zone !== 'pad' ? setZone('pad') : close())}>
      <GestureHandlerRootView style={styles.fill} onLayout={event => onScreenLayout(event.nativeEvent.layout.height)}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
          <Pressable testID="by-hand-scrim" accessibilityRole="button" accessibilityLabel={t('ledger.byHand.cancel')} style={styles.fill} onPress={() => close()} />
        </Animated.View>
        <Animated.View
          testID="by-hand-sheet"
          accessibilityViewIsModal
          onLayout={event => setSheetHeight(event.nativeEvent.layout.height)}
          className="absolute inset-x-0 bottom-0 rounded-t-[28px] bg-surface-container"
          style={[sheetStyle, { maxHeight: available }]}
        >
          {/* Scrolls only on screens too short even for the smallest keypad. */}
          <ScrollView scrollEnabled={!fit.fits} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="px-4 pt-2" contentContainerStyle={{ paddingBottom: insets.bottom + 12 }} onContentSizeChange={(_, height) => onContentLayout(height)}>
            <View className="mt-1 mb-3 h-1 w-8 self-center rounded-full bg-border-strong" />
            <SegmentedControl<CategoryKind>
              testID="by-hand-kind"
              value={kind}
              onChange={pickKind}
              options={[
                { label: t('ledger.types.expense'), value: 'expense', testID: 'by-hand-kind-expense' },
                { label: t('ledger.types.income'), value: 'income', testID: 'by-hand-kind-income' },
              ]}
            />
            <Animated.View style={amountShakeStyle} accessible accessibilityLabel={`${t('ledger.byHand.amount')} ${shownAmount}`} className="mt-2 flex-row items-baseline justify-center gap-1.5">
              <Text className="text-headline text-ink-500">{currencySymbol(currency, locale)}</Text>
              <Text testID="by-hand-amount" numberOfLines={1} adjustsFontSizeToFit className={`text-display font-bold tabular-nums ${amount ? 'text-ink-900' : 'text-ink-500'}`}>{shownAmount}</Text>
            </Animated.View>
            <NoteField note={note} onChange={setNote} />

            <View className="my-1 min-h-8 flex-row items-center gap-2 px-0.5">
              <Text numberOfLines={1} className="flex-1 text-label font-semibold text-ink-500">
                {editing ? t('ledger.byHand.yourQuick') : category ? t('ledger.byHand.categoryNamed', { name: category }) : t('ledger.byHand.category')}
              </Text>
              {editing
                ? (
                    <Pressable testID="by-hand-quick-reset" accessibilityRole="button" onPress={() => resetQuick(kind)} className="min-h-8 justify-center rounded-full px-2.5 active:bg-paper-200">
                      <Text className="text-label font-bold text-link">{t('ledger.byHand.reset')}</Text>
                    </Pressable>
                  )
                : null}
              <Pressable testID="by-hand-quick-edit" accessibilityRole="button" onPress={() => setEditing(on => !on)} className="min-h-8 justify-center rounded-full px-2.5 active:bg-paper-200">
                <Text className="text-label font-bold text-link">{editing ? t('ledger.byHand.done') : t('ledger.byHand.edit')}</Text>
              </Pressable>
            </View>

            {categories.isError && !items.length
              ? (
                  <Pressable testID="by-hand-categories-retry" accessibilityRole="button" onPress={() => categories.refetch()} className="items-center gap-1 py-4">
                    <Text className="text-body text-ink-700">{t('ledger.byHand.loadError')}</Text>
                    <Text className="text-label font-bold text-link">{t('ledger.byHand.retry')}</Text>
                  </Pressable>
                )
              : editing
                ? (
                    <Animated.View key="editor" entering={textSwapIn} exiting={zoneOut}>
                      {/* The editor takes the grid, date and keypad space; its "More" list scrolls inside it. */}
                      <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: rows * tileHeight + 52 + 20 + zoneHeight }}>
                        <QuickCategoryEditor kind={kind} items={items} quick={quick} onChange={names => setQuick(kind, names)} />
                      </ScrollView>
                    </Animated.View>
                  )
                : (
                    <Animated.View key="grid" entering={textSwapIn} exiting={zoneOut} style={gridShakeStyle} testID="by-hand-grid" className="flex-row flex-wrap">
                      {categories.isPending
                        ? Array.from({ length: rows * 4 }, (_, i) => <View key={i} className="h-[74px] w-1/4 items-center pt-1.5"><View className="size-11 rounded-full bg-paper-200" /></View>)
                        : (
                            <>
                              {gridNames.map(name => (
                                <View key={name} className="w-1/4">
                                  <CategoryTile testID={`by-hand-cat-${name}`} name={name} selected={category === name} onPress={() => pickCategory(name)} />
                                </View>
                              ))}
                              <View className="w-1/4">
                                <Pressable testID="by-hand-all" accessibilityRole="button" accessibilityState={{ expanded: zone === 'all' }} onPress={() => setZone(zone === 'all' ? 'pad' : 'all')} className="h-[74px] items-center gap-1 pt-1.5 active:opacity-70">
                                  <View className={`size-11 items-center justify-center rounded-full ${zone === 'all' ? 'bg-selected' : 'bg-paper-200'}`}>
                                    <LayoutGrid size={20} strokeWidth={2} color={colors[zone === 'all' ? 'on-selected' : 'ink-700']} />
                                  </View>
                                  <Text className="text-caption font-medium text-ink-700">{t('ledger.byHand.all')}</Text>
                                </Pressable>
                              </View>
                            </>
                          )}
                    </Animated.View>
                  )}

            {editing
              ? null
              : (
                  <>
                    <View className="mt-2 mb-1 flex-row gap-1.5">
                      {[{ key: 'today', day: today }, { key: 'yesterday', day: yesterday }].map(({ key, day }) => {
                        const on = sameDay(date, day);
                        return (
                          <Pressable key={key} testID={`by-hand-${key}`} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => pickDay(day)} className={`min-h-10 flex-1 items-center justify-center rounded-full border px-2 ${on ? 'border-transparent bg-selected' : 'border-border bg-paper-100'}`}>
                            <Text numberOfLines={1} className={`text-label font-semibold ${on ? 'text-on-selected' : 'text-ink-700'}`}>{t(`ledger.byHand.${key}` as 'ledger.byHand.today')}</Text>
                          </Pressable>
                        );
                      })}
                      <Pressable testID="by-hand-pick-date" accessibilityRole="button" accessibilityState={{ selected: isOtherDay, expanded: zone === 'calendar' }} onPress={() => setZone(zone === 'calendar' ? 'pad' : 'calendar')} className={`min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-full border px-2 ${isOtherDay ? 'border-transparent bg-selected' : 'border-border bg-paper-100'}`}>
                        <CalendarDays size={16} strokeWidth={2} color={colors[isOtherDay ? 'on-selected' : 'ink-700']} />
                        <Text numberOfLines={1} className={`shrink text-label font-semibold ${isOtherDay ? 'text-on-selected' : 'text-ink-700'}`}>
                          {isOtherDay ? dateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(date) : t('ledger.byHand.pickDate')}
                        </Text>
                      </Pressable>
                    </View>

                    <View className="mt-2 mb-3" style={{ height: zoneHeight }}>
                      {zone === 'pad'
                        ? (
                            <Animated.View key="pad" entering={textSwapIn} exiting={zoneOut}>
                              <NumberPad onKey={pressKey} keyHeight={keyHeight} />
                            </Animated.View>
                          )
                        : zone === 'calendar'
                          ? (
                              <Animated.View key="calendar" entering={textSwapIn} exiting={zoneOut}>
                                <MonthCalendar selected={date} today={today} onSelect={pickDay} onCancel={() => setZone('pad')} height={zoneHeight} />
                              </Animated.View>
                            )
                          : (
                              <Animated.View key="all" entering={textSwapIn} exiting={zoneOut} testID="by-hand-all-list">
                                <View className="min-h-10 flex-row items-center">
                                  <Text className="flex-1 text-row-title font-bold text-ink-900">{t('ledger.byHand.allTitle')}</Text>
                                  <Pressable testID="by-hand-all-done" accessibilityRole="button" onPress={() => setZone('pad')} className="min-h-9 justify-center rounded-full px-2.5 active:bg-paper-200">
                                    <Text className="text-label font-bold text-link">{t('ledger.byHand.done')}</Text>
                                  </Pressable>
                                </View>
                                <ScrollView nestedScrollEnabled style={{ maxHeight: zoneHeight - 40 }} showsVerticalScrollIndicator={false}>
                                  {groupCategories(items, kind).map(section => (
                                    <View key={section.group}>
                                      <Text className="mx-0.5 mt-1.5 text-meta font-bold text-ink-500">{t(`ledger.byHand.groups.${section.group}`)}</Text>
                                      <View className="flex-row flex-wrap">
                                        {section.items.map(item => (
                                          <View key={item.id} className="w-1/4">
                                            <CategoryTile testID={`by-hand-all-${item.name}`} name={item.name} selected={category === item.name} onPress={() => pickCategory(item.name)} />
                                          </View>
                                        ))}
                                      </View>
                                    </View>
                                  ))}
                                </ScrollView>
                              </Animated.View>
                            )}
                    </View>
                  </>
                )}

            {error ? <Text testID="by-hand-error" accessibilityLiveRegion="polite" className="mb-2 text-center text-label font-semibold text-clay-500">{error}</Text> : null}
            <Button
              testID="by-hand-save"
              size="lg"
              pending={create.isPending}
              label={create.isPending ? t('ledger.byHand.saving') : value > 0 ? t('ledger.byHand.saveAmount', { amount: `${currencySymbol(currency, locale)}${shownAmount}` }) : t('ledger.byHand.save')}
              onPress={save}
            />
          </ScrollView>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrim: { backgroundColor: 'rgba(0,0,0,0.5)' },
});
