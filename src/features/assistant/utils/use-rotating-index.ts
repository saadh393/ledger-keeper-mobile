import * as React from 'react';

/** Steps through `count` items. Paused (no timer, no renders) while `active` is false. */
export function useRotatingIndex(count: number, intervalMs: number, active = true) {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    if (!active)
      return;
    const timer = setInterval(() => setIndex(value => (value + 1) % count), intervalMs);
    return () => clearInterval(timer);
  }, [count, intervalMs, active]);

  return index;
}
