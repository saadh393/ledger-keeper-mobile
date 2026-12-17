import type { View } from 'react-native';
import * as React from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { measure, runOnJS, useAnimatedRef, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { tileHeight } from '@/features/ledger/utils/by-hand';

const columns = 4;
/** Hold this long before a tile lifts, so a scroll or a tap never starts a drag. */
const holdMs = 180;

export type Drag = { name: string; from: 'grid' | 'more' };
export type DragDrop = { type: 'remove'; name: string } | { type: 'add'; name: string; at: number } | { type: 'reorder'; list: string[] };
type Rect = { x: number; y: number; width: number; height: number };
const noRect: Rect = { x: 0, y: 0, width: 0, height: 0 };

/** Where the dragged tile shows in the quick grid while it moves (a preview; nothing is saved until it drops). */
export function previewList(quick: string[], drag: Drag | null, { hover, overMore }: { hover: number | null; overMore: boolean }) {
  if (!drag)
    return quick;
  const rest = quick.filter(name => name !== drag.name);
  if (overMore || hover === null)
    return drag.from === 'grid' && !overMore ? quick : rest;
  const list = [...rest];
  list.splice(Math.min(hover, list.length), 0, drag.name);
  return list;
}

/**
 * Hold-and-drag for the quick grid and the "More" list. The ghost follows the finger on the UI thread;
 * React renders only when the target slot or the drop area changes.
 */
// The gesture, its UI-thread state and the drop rules belong together; split, they read worse.
// eslint-disable-next-line max-lines-per-function
export function useTileDrag(quick: string[], onDrop: (drop: DragDrop) => void) {
  const rootRef = useAnimatedRef<View>();
  const gridRef = useAnimatedRef<View>();
  const moreRef = useAnimatedRef<View>();
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const [hover, setHover] = React.useState<number | null>(null);
  const [overMore, setOverMore] = React.useState(false);
  const latest = React.useRef({ quick, drag, hover, overMore });
  React.useEffect(() => {
    latest.current = { quick, drag, hover, overMore };
  });

  // Drag state that the gesture reads on the UI thread.
  const ghostX = useSharedValue(0);
  const ghostY = useSharedValue(0);
  const grab = useSharedValue({ x: 0, y: 0 });
  const rects = useSharedValue({ root: noRect, grid: noRect, more: noRect });
  const lastHover = useSharedValue(-1);
  const lastOverMore = useSharedValue(false);
  const count = useSharedValue(quick.length);
  React.useEffect(() => {
    count.set(quick.length);
  }, [quick.length, count]);

  const startDrag = (name: string, from: Drag['from']) => {
    setDrag({ name, from });
    setHover(from === 'grid' ? latest.current.quick.indexOf(name) : null);
    setOverMore(false);
  };
  const endDragRef = React.useRef<() => void>(() => {});
  const endDragLatest = () => endDragRef.current();
  const endDrag = () => {
    const { quick: list, drag: current, hover: at, overMore: dropOut } = latest.current;
    setDrag(null);
    setHover(null);
    setOverMore(false);
    if (!current)
      return;
    if (current.from === 'grid' && dropOut)
      return onDrop({ type: 'remove', name: current.name });
    if (current.from === 'more' && at !== null)
      return onDrop({ type: 'add', name: current.name, at });
    if (current.from === 'grid' && at !== null)
      onDrop({ type: 'reorder', list: previewList(list, current, { hover: at, overMore: false }) });
  };
  React.useEffect(() => {
    endDragRef.current = endDrag;
  });

  // One gesture per tile, made once: a new gesture object mid-drag could restart it. Callbacks read refs and shared values.
  const gestures = React.useRef(new Map<string, ReturnType<typeof Gesture.Pan>>());
  const pan = (name: string, from: Drag['from']) => {
    const key = `${from}:${name}`;
    const cached = gestures.current.get(key);
    if (cached)
      return cached;
    const made = makePan(name, from);
    gestures.current.set(key, made);
    return made;
  };
  function makePan(name: string, from: Drag['from']) {
    return Gesture.Pan()
      .activateAfterLongPress(holdMs)
      .onStart((event) => {
        const root = measure(rootRef);
        const grid = measure(gridRef);
        const more = measure(moreRef);
        if (!root || !grid)
          return;
        rects.set({
          root: { x: root.pageX, y: root.pageY, width: root.width, height: root.height },
          grid: { x: grid.pageX, y: grid.pageY, width: grid.width, height: grid.height },
          more: more ? { x: more.pageX, y: more.pageY, width: more.width, height: more.height } : noRect,
        });
        grab.set({ x: event.x, y: event.y });
        ghostX.set(event.absoluteX - event.x - root.pageX);
        ghostY.set(event.absoluteY - event.y - root.pageY);
        lastHover.set(-1);
        lastOverMore.set(false);
        runOnJS(startDrag)(name, from);
      })
      .onUpdate((event) => {
        const { root, grid, more } = rects.get();
        const { x: grabX, y: grabY } = grab.get();
        ghostX.set(event.absoluteX - grabX - root.x);
        ghostY.set(event.absoluteY - grabY - root.y);
        const px = event.absoluteX;
        const py = event.absoluteY;
        const inGrid = px >= grid.x && px <= grid.x + grid.width && py >= grid.y - 12 && py <= grid.y + grid.height + tileHeight / 2;
        let index = -1;
        if (inGrid) {
          const col = Math.min(columns - 1, Math.max(0, Math.floor((px - grid.x) / (grid.width / columns))));
          const row = Math.max(0, Math.floor((py - grid.y) / tileHeight));
          // From "More" the tile may land after the last one; from the grid only on an existing slot.
          index = Math.min(row * columns + col, from === 'more' ? count.get() : count.get() - 1);
        }
        if (index !== lastHover.get()) {
          lastHover.set(index);
          runOnJS(setHover)(index < 0 ? null : index);
        }
        const inMore = more.height > 0 && py >= more.y && px >= more.x && px <= more.x + more.width;
        if (inMore !== lastOverMore.get()) {
          lastOverMore.set(inMore);
          runOnJS(setOverMore)(inMore);
        }
      })
      .onFinalize((_event, success) => {
        if (success)
          runOnJS(endDragLatest)();
      });
  }

  const ghostStyle = useAnimatedStyle(() => ({ transform: [{ translateX: ghostX.get() }, { translateY: ghostY.get() }, { scale: 1.08 }] }));

  return { rootRef, gridRef, moreRef, drag, overMore, pan, ghostStyle, shown: previewList(quick, drag, { hover, overMore }) };
}
