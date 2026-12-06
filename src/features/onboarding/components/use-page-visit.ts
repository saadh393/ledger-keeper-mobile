import * as React from 'react';

/**
 * Counts the visits to a page. Each time the page becomes current the number goes up, so the
 * picture can replay. `alive(visit)` is false once the page has left: late timers do nothing.
 */
export function usePageVisit(active: boolean) {
  const [visit, setVisit] = React.useState(0);
  const current = React.useRef(0);

  React.useEffect(() => {
    if (!active) {
      current.current += 1;
      return;
    }
    current.current += 1;
    setVisit(current.current);
  }, [active]);

  const alive = React.useCallback((v: number) => v === current.current, []);
  return { visit, alive };
}

/** Promise sleep for picture sequences. Resolves `false` if the visit has ended. */
export function waitFor(ms: number, alive: () => boolean) {
  return new Promise<boolean>(resolve => setTimeout(() => resolve(alive()), ms));
}
