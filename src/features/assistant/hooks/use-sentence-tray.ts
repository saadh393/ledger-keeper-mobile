import * as React from 'react';

/**
 * Tray state of a sentence card: which slot editor is open, and the shake
 * triggers. `issues` are the slots that block saving, in tray order; the tray
 * moves to the first one after each step and closes when none is left.
 */
export function useSentenceTray<K extends string>(issues: readonly K[]) {
  const [active, setActive] = React.useState<K | null>(null);
  const [slotShake, setSlotShake] = React.useState(0);
  const [trayShake, setTrayShake] = React.useState(0);
  const latest = React.useRef(issues);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => {
    latest.current = issues;
  });
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const open = (key: K | null) => {
    clearTimeout(timer.current);
    setActive(key);
  };

  return {
    active,
    open,
    /** Tap a slot: open its editor, or close the tray if it is already open. */
    toggle: (key: K) => open(active === key ? null : key),
    /**
     * Move to the first gap after `delayMs` (a one-tap choice is seen first).
     * Always deferred, so the gaps already include a value set in the same tap.
     */
    advance: (delayMs = 0) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setActive(latest.current[0] ?? null), delayMs);
    },
    slotShake,
    trayShake,
    shakeTray: () => setTrayShake(count => count + 1),
    /** Save pressed with gaps: shake every gap and open the first one. */
    blocked: () => {
      setSlotShake(count => count + 1);
      open(latest.current[0] ?? null);
    },
  };
}

export type SentenceTray<K extends string> = ReturnType<typeof useSentenceTray<K>>;
