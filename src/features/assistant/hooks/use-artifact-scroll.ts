import type { View } from 'react-native';
import type { AnimatedRef, SharedValue } from 'react-native-reanimated';
import * as React from 'react';
import { measure, runOnUI, scrollTo, useReducedMotion, useScrollOffset } from 'react-native-reanimated';

export type ScrollRef = Parameters<typeof scrollTo>[0];
export type ArtifactScroll = {
  ref: ScrollRef;
  offset: SharedValue<number>;
  /** The assistant thread is an inverted list: a bigger offset shows older content above. */
  inverted: boolean;
};

/**
 * The scroll view that holds the artifacts (assistant thread, gallery).
 * Long artifact lists use it to keep "Show fewer" in reach and to scroll back
 * to their top when they collapse. Without it they still work, just not sticky.
 */
export const ArtifactScrollContext = React.createContext<ArtifactScroll | null>(null);

export function useArtifactScrollValue<T extends React.Component>(listRef: AnimatedRef<T>, inverted: boolean): ArtifactScroll {
  // measure(), scrollTo() and useScrollOffset() take any animated ref; the list type does not matter here.
  const ref = listRef as unknown as ScrollRef;
  const offset = useScrollOffset(ref);
  return React.useMemo(() => ({ ref, offset, inverted }), [ref, offset, inverted]);
}

// Space the pill takes under the last row when it rests there, and its gap to the viewport edge.
export const SHOW_FEWER_SPACE = 56;
export const EDGE_GAP = 12;
const TOP_GAP = 16;

/**
 * Scrolls up so the top of a list that just collapsed is in view. Runs after
 * the collapse is laid out; does nothing when the top is already visible.
 */
export function useScrollToListTop(listRef: AnimatedRef<View>) {
  const scroll = React.use(ArtifactScrollContext);
  const reducedMotion = useReducedMotion();

  return React.useCallback(() => {
    if (!scroll)
      return;
    const { ref, offset, inverted } = scroll;
    requestAnimationFrame(() => runOnUI(() => {
      const list = measure(listRef);
      const view = measure(ref);
      if (!list || !view)
        return;
      const hidden = view.pageY + TOP_GAP - list.pageY;
      if (hidden <= 0)
        return;
      scrollTo(ref, 0, Math.max(0, offset.get() + (inverted ? hidden : -hidden)), !reducedMotion);
    })());
  }, [scroll, listRef, reducedMotion]);
}
