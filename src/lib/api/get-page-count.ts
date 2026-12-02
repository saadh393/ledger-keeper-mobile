import type { PageInfo } from '@/lib/api/get-next-page';

export function getPageCount({ total, pageSize }: Pick<PageInfo, 'total' | 'pageSize'>): number {
  return Math.max(1, Math.ceil(total / pageSize));
}
