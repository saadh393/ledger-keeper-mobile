import type { CategoryItem, CategoryKind } from '@/features/categories/schemas/category-schema';
import { Minus } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { CategoryTile } from '@/features/ledger/components/add-by-hand/category-tile';
import { useTileDrag } from '@/features/ledger/components/add-by-hand/use-tile-drag';
import { groupCategories, maxQuick } from '@/features/ledger/utils/category-style';
import { durations, easeSmoothOut } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const noticeMs = 2500;
/** Tiles slide to their new slot on the fast token; layout runs on the UI thread, no React work per frame. */
const reorder = LinearTransition.duration(durations.fast).easing(easeSmoothOut);
const ghostIn = FadeIn.duration(durations.micro);
const ghostOut = FadeOut.duration(durations.micro);

export type QuickCategoryEditorProps = {
  kind: CategoryKind;
  items: CategoryItem[];
  quick: string[];
  onChange: (names: string[]) => void;
};

/**
 * Edit mode of the quick categories. Hold and drag a tile to reorder it, drag it down into "More" to
 * remove it, or drag one up from "More" to add it. − and + do the same with a tap. The parent keeps
 * the list on the phone (local storage), never on the server.
 */
export function QuickCategoryEditor({ kind, items, quick, onChange }: QuickCategoryEditorProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!notice)
      return;
    const timer = setTimeout(setNotice, noticeMs, null);
    return () => clearTimeout(timer);
  }, [notice]);

  const remove = (name: string) => {
    if (quick.length <= 1)
      return setNotice(t('ledger.byHand.keepOne'));
    onChange(quick.filter(item => item !== name));
  };
  const add = (name: string, at = quick.length) => {
    if (quick.length >= maxQuick)
      return setNotice(t('ledger.byHand.tooMany', { max: maxQuick }));
    const list = [...quick];
    list.splice(at, 0, name);
    onChange(list);
  };
  const { rootRef, gridRef, moreRef, drag, overMore, pan, ghostStyle, shown } = useTileDrag(quick, (drop) => {
    if (drop.type === 'remove')
      remove(drop.name);
    else if (drop.type === 'add')
      add(drop.name, drop.at);
    else
      onChange(drop.list);
  });

  const more = groupCategories(items, kind)
    .map(section => ({ ...section, items: section.items.filter(item => !quick.includes(item.name)) }))
    .filter(section => section.items.length > 0);

  return (
    <View ref={rootRef} testID="by-hand-quick-editor">
      <View ref={gridRef} className="flex-row flex-wrap">
        {shown.map(name => (
          <GestureDetector key={name} gesture={pan(name, 'grid')}>
            <Animated.View layout={reorder} className="w-1/4">
              <CategoryTile
                testID={`by-hand-quick-${name}`}
                name={name}
                badge="remove"
                placeholder={drag?.name === name}
                accessibilityLabel={t('ledger.byHand.removeQuick', { name })}
                onBadge={() => remove(name)}
              />
            </Animated.View>
          </GestureDetector>
        ))}
      </View>
      <Text className="mx-0.5 mt-2 mb-1 text-meta text-ink-500">{t('ledger.byHand.editHelp', { max: maxQuick })}</Text>
      {notice
        ? <Animated.Text entering={FadeIn.duration(durations.quick)} exiting={FadeOut.duration(durations.quick)} accessibilityLiveRegion="polite" className="mx-0.5 mb-1 text-meta font-semibold text-clay-500">{notice}</Animated.Text>
        : null}
      <View ref={moreRef} className="rounded-2xl" style={{ backgroundColor: overMore ? colors['clay-100'] : 'transparent' }}>
        <View className="min-h-10 flex-row items-center">
          <Text className="flex-1 text-row-title font-bold text-ink-900">{t('ledger.byHand.more')}</Text>
          {overMore
            ? (
                <View className="flex-row items-center gap-1.5 px-2">
                  <Minus size={16} strokeWidth={2} color={colors['clay-500']} />
                  <Text className="text-label font-bold text-clay-500">{t('ledger.byHand.dropRemove')}</Text>
                </View>
              )
            : null}
        </View>
        {more.length === 0
          ? <Text className="py-3 text-center text-meta text-ink-500">{t('ledger.byHand.allInQuick')}</Text>
          : more.map(section => (
              <View key={section.group}>
                <Text className="mx-0.5 mt-1.5 text-meta font-bold text-ink-500">{t(`ledger.byHand.groups.${section.group}`)}</Text>
                <View className="flex-row flex-wrap">
                  {section.items.map(item => (
                    <GestureDetector key={item.id} gesture={pan(item.name, 'more')}>
                      <View className="w-1/4">
                        <CategoryTile
                          testID={`by-hand-more-${item.name}`}
                          name={item.name}
                          badge="add"
                          placeholder={drag?.name === item.name}
                          accessibilityLabel={t('ledger.byHand.addQuick', { name: item.name })}
                          onBadge={() => add(item.name)}
                        />
                      </View>
                    </GestureDetector>
                  ))}
                </View>
              </View>
            ))}
      </View>
      {drag
        ? (
            <Animated.View pointerEvents="none" entering={ghostIn} exiting={ghostOut} className="absolute top-0 left-0" style={[{ width: '25%', elevation: 8 }, ghostStyle]}>
              <CategoryTile name={drag.name} />
            </Animated.View>
          )
        : null}
    </View>
  );
}
