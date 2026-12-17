import type { CategoryItem } from '@/features/categories/schemas/category-schema';
import { getCategoryStyle, groupCategories, maxQuick, resolveQuick } from '@/features/ledger/utils/category-style';

const make = (name: string, kind: 'income' | 'expense' = 'expense'): CategoryItem => ({ id: name, name, color: '#000', kind, system: true });
const items = ['Food', 'Rent', 'Bills', 'Pets', 'Groceries', 'Medicine'].map(name => make(name)).concat([make('Salary', 'income')]);

describe('category style', () => {
  it('groups built-ins and puts custom categories under Other', () => {
    expect(groupCategories(items, 'expense').map(section => [section.group, section.items.map(item => item.name)])).toEqual([
      ['daily', ['Food', 'Groceries']],
      ['home', ['Rent', 'Bills']],
      ['health', ['Medicine']],
      ['other', ['Pets']],
    ]);
    expect(getCategoryStyle('Pets').tone).toBe('gray');
  });

  it('uses the saved quick list, dropping names the book does not have', () => {
    expect(resolveQuick(['Rent', 'Gone', 'Food'], items, 'expense')).toEqual(['Rent', 'Food']);
  });

  it('falls back to the defaults the book has, then to its first categories', () => {
    expect(resolveQuick(null, items, 'expense')).toEqual(['Food', 'Groceries', 'Bills', 'Rent']);
    expect(resolveQuick([], [make('Pets'), make('Toys')], 'expense')).toEqual(['Pets', 'Toys']);
  });

  it('never returns more than the maximum', () => {
    const many = Array.from({ length: 20 }, (_, i) => make(`C${i}`));
    expect(resolveQuick(many.map(item => item.name), many, 'expense')).toHaveLength(maxQuick);
  });
});
