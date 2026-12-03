export function toPath(url: string | undefined): string {
  const path = (url ?? '').split(/[?#]/)[0].replace(/^[a-z]+:\/\/[^/]+/i, '');
  return path || '/';
}
