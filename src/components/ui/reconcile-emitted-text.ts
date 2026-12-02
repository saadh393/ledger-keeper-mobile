export type EmittedText = {
  pending: string[];
  external: boolean;
};

export function reconcileEmittedText(pending: string[], value: string): EmittedText {
  const index = pending.lastIndexOf(value);
  if (index === -1)
    return { pending: [], external: true };
  return { pending: pending.slice(index + 1), external: false };
}
