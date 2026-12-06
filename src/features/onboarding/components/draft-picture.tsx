import type { SharedValue } from 'react-native-reanimated';
import { Check, Pencil } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { usePageVisit, waitFor } from '@/features/onboarding/components/use-page-visit';
import { DRAFT_COLORS as C } from '@/features/onboarding/onboarding-tones';
import { fontFamily } from '@/lib/theme/font-family';
import { motion, standardEasing } from '@/lib/theme/motion';

type DraftPictureProps = { active: boolean; reduced: boolean; height: number };

/**
 * RN has no preserve-3d, so each piece and each of its two side copies is its own tilted plane.
 * Height above the plane (z) is a screen-space lift of sin(46°) × z (_ui/onboarding.md §5).
 */
const PLANE = 220;
const LIFT = 0.72;
/** The pieces need about this much height. Below it, scale down (never below 70 %). */
const DESIGN_HEIGHT = 340;
const PLANE_TRANSFORM = [{ perspective: 1100 }, { rotateX: '46deg' }, { rotateZ: '-28deg' }] as const;
const FLOAT = { from: { transform: [{ translateY: 4 }] }, to: { transform: [{ translateY: -4 }] } };
const Z = { card: 22, save: 58, tick: 112 };

type Box = { x: number; y: number; w: number; h: number; r: number };
const CARD: Box = { x: -10, y: 10, w: 240, h: 168, r: 24 };
const SAVE: Box = { x: 110, y: 160, w: 118, h: 50, r: 25 };
const TICK: Box = { x: 176, y: -30, w: 74, h: 74, r: 37 };

type Piece = { z: SharedValue<number>; scale: SharedValue<number> };

function usePiece(z: number): Piece {
  const height = useSharedValue(z);
  const scale = useSharedValue(1);
  // One stable object, so the picture sequence does not restart on each render.
  return React.useMemo(() => ({ z: height, scale }), [height, scale]);
}

/** One layer of a piece: a full-size tilted plane lifted by its height. `depth` 5 / 10 draws the side copies. */
function Layer({ piece, box, depth = 0, color, children }: { piece: Piece; box: Box; depth?: number; color: string; children?: React.ReactNode }) {
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: -LIFT * (piece.z.value - depth) }] }));
  const grow = useAnimatedStyle(() => ({ transform: [{ scale: piece.scale.value }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, lift]}>
      <View style={styles.plane}>
        <Animated.View style={[{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: box.r, backgroundColor: color }, grow]}>
          {children}
        </Animated.View>
      </View>
    </Animated.View>
  );
}

function Solid({ piece, box, face, ext, children }: { piece: Piece; box: Box; face: string; ext: string; children: React.ReactNode }) {
  return (
    <>
      <Layer piece={piece} box={box} depth={10} color={ext} />
      <Layer piece={piece} box={box} depth={5} color={ext} />
      <Layer piece={piece} box={box} color={face}>{children}</Layer>
    </>
  );
}

function Slot({ filled, empty, value, font }: { filled: boolean; empty: string; value: string; font: string }) {
  const scale = useSharedValue(1);
  React.useEffect(() => {
    if (!filled)
      return;
    scale.set(0.94);
    scale.set(withSpring(1, motion.pop));
  }, [filled, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.slot, filled ? styles.slotOn : styles.slotEmpty, pop]}>
      <Text style={[styles.slotText, { fontFamily: font, color: filled ? C.slabInk : C.slabInk2 }]}>{filled ? value : empty}</Text>
    </Animated.View>
  );
}

function Ground() {
  return (
    <View style={styles.plane}>
      <Svg width={PLANE} height={PLANE}>
        <Defs>
          <RadialGradient id="ground" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#000" stopOpacity={0.28} />
            <Stop offset="0.6" stopColor="#000" stopOpacity={0.2} />
            <Stop offset="1" stopColor="#000" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={4} y={4} width={PLANE - 8} height={PLANE - 8} rx={60} fill="url(#ground)" />
      </Svg>
    </View>
  );
}

/** Page 2: a draft card fills, Save is pressed, the tick drops. Pieces move only: never fade a 3D piece. */
export function DraftPicture({ active, reduced, height }: DraftPictureProps) {
  const { t, i18n } = useTranslation();
  const { visit, alive } = usePageVisit(active);
  const [filled, setFilled] = React.useState(reduced ? 3 : 0);
  const [tickShown, setTickShown] = React.useState(reduced);
  const card = usePiece(Z.card);
  const save = usePiece(Z.save);
  const tick = usePiece(Z.tick);

  React.useEffect(() => {
    if (!visit)
      return;
    if (reduced) {
      setFilled(3);
      setTickShown(true);
      return;
    }
    const live = () => alive(visit);
    setFilled(0);
    setTickShown(false);
    card.z.set(70);
    card.scale.set(0.94);
    card.z.set(withSpring(Z.card, motion.pop));
    card.scale.set(withSpring(1, motion.pop));
    save.z.set(10);
    save.scale.set(0.94);
    save.z.set(withDelay(140, withSpring(Z.save, motion.pop)));
    save.scale.set(withDelay(140, withSpring(1, motion.pop)));
    void (async () => {
      if (!await waitFor(560, live))
        return;
      for (let k = 1; k <= 3; k += 1) {
        setFilled(k);
        if (!await waitFor(260, live))
          return;
      }
      if (!await waitFor(200, live))
        return;
      save.z.set(withSequence(
        withTiming(Z.save - 14, { duration: 150, easing: standardEasing }),
        withTiming(Z.save, { duration: 350, easing: standardEasing }),
      ));
      if (!await waitFor(220, live))
        return;
      tick.z.set(300);
      tick.scale.set(0.94);
      setTickShown(true);
      tick.z.set(withSpring(Z.tick, motion.pop));
      tick.scale.set(withSpring(1, motion.pop));
    })();
  }, [visit, reduced, alive, card, save, tick]);

  const fit = Math.min(1, Math.max(0.7, height / DESIGN_HEIGHT));
  const font = (w: '500' | '600' | '700') => fontFamily(w, i18n.language);
  const slots = [
    [t('onboarding.draftSlotVerb'), t('onboarding.draftValueVerb')],
    [t('onboarding.draftSlotAmount'), t('onboarding.draftValueAmount')],
    [t('onboarding.draftSlotWhat'), t('onboarding.draftValueWhat')],
  ];

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ scale: fit }] }]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          active && !reduced
            ? { animationName: FLOAT, animationDuration: 3200, animationIterationCount: 'infinite', animationDirection: 'alternate', animationTimingFunction: 'ease-in-out' }
            : null,
        ]}
      >
        <Ground />
        <Solid piece={card} box={CARD} face={C.slab} ext={C.ext}>
          <View style={styles.head}>
            <View style={styles.tile}><Pencil size={13} strokeWidth={2} color={C.tileFg} /></View>
            <Text style={[styles.headText, { fontFamily: font('600') }]}>{t('onboarding.draftNew')}</Text>
          </View>
          <View style={styles.sentence}>
            <Slot filled={filled >= 1} empty={slots[0][0]} value={slots[0][1]} font={font('500')} />
            <Slot filled={filled >= 2} empty={slots[1][0]} value={slots[1][1]} font={font('500')} />
            <Text style={[styles.word, { fontFamily: font('500') }]}>{t('onboarding.draftOn')}</Text>
            <Slot filled={filled >= 3} empty={slots[2][0]} value={slots[2][1]} font={font('500')} />
          </View>
        </Solid>
        <Solid piece={save} box={SAVE} face={C.save} ext={C.ext}>
          <View style={styles.center}>
            <Text style={[styles.saveText, { fontFamily: font('700') }]}>{t('onboarding.save')}</Text>
          </View>
        </Solid>
        {tickShown && (
          <Solid piece={tick} box={TICK} face={C.tick} ext={C.tickExt}>
            <View style={styles.center}><Check size={36} strokeWidth={3} color={C.tickInk} /></View>
          </Solid>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Plane: 220 × 220, top at 64 dp above the centre, like the prototype (.iso).
  plane: { position: 'absolute', left: '50%', top: '50%', width: PLANE, height: PLANE, marginLeft: -PLANE / 2, marginTop: -64, transform: [...PLANE_TRANSFORM] },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 14, paddingHorizontal: 16 },
  tile: { width: 24, height: 24, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.tileBg },
  headText: { fontSize: 12, color: C.slabInk2 },
  sentence: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 4, paddingHorizontal: 16, paddingVertical: 14 },
  word: { fontSize: 17, lineHeight: 26, color: C.slabInk },
  slot: { paddingHorizontal: 8, borderRadius: 9, borderWidth: 1.5 },
  slotEmpty: { borderStyle: 'dashed', borderColor: C.slotLine, backgroundColor: 'transparent' },
  slotOn: { borderColor: 'transparent', backgroundColor: C.slotOn },
  slotText: { fontSize: 17, lineHeight: 26 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 16, color: '#ffffff' },
});
