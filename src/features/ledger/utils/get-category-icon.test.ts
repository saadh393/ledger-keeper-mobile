import { Briefcase, Bus, Tag, Utensils, Zap } from 'lucide-react-native';
import { getCategoryIcon } from '@/features/ledger/utils/get-category-icon';

describe('getCategoryIcon', () => {
  it('matches common categories in English and Bangla', () => {
    expect(getCategoryIcon('Food')).toBe(Utensils);
    expect(getCategoryIcon('খাবার')).toBe(Utensils);
    expect(getCategoryIcon('Transportation')).toBe(Bus);
    expect(getCategoryIcon('Utilities')).toBe(Zap);
    expect(getCategoryIcon('Salary')).toBe(Briefcase);
  });

  it('falls back to a tag', () => {
    expect(getCategoryIcon('Misc')).toBe(Tag);
  });
});
