import * as React from 'react';

export function useRotatingIndex(count: number, intervalMs: number) {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => setIndex(value => (value + 1) % count), intervalMs);
    return () => clearInterval(timer);
  }, [count, intervalMs]);

  return index;
}
