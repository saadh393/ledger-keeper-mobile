/** Keeps what a decimal amount field may hold: digits and one dot, at most 12 characters. */
export function cleanAmount(value: string) {
  return value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 12);
}
