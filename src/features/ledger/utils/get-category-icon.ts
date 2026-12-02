import type { LucideIcon } from 'lucide-react-native';
import { Briefcase, Bus, Clapperboard, Gift, GraduationCap, HeartPulse, House, Laptop, Plane, Receipt, ShoppingBag, ShoppingBasket, Tag, Utensils, Zap } from 'lucide-react-native';

const rules: Array<[RegExp, LucideIcon]> = [
  [/food|lunch|dinner|breakfast|snack|meal|restaurant|cafe|tea|খাবার|নাস্তা/i, Utensils],
  [/grocer|bazar|market|বাজার/i, ShoppingBasket],
  [/transport|rickshaw|bus|uber|pathao|taxi|fuel|car|যাতায়াত|ভাড়া গাড়ি/i, Bus],
  [/utilit|electric|gas|water|internet|mobile|phone|বিদ্যুৎ|গ্যাস|পানি/i, Zap],
  [/rent|house|home|ভাড়া|বাসা/i, House],
  [/bill|fee|tax|dps|insurance|loan|বিল/i, Receipt],
  [/salary|wage|payroll|বেতন/i, Briefcase],
  [/freelanc|business|client|project/i, Laptop],
  [/shop|cloth|fashion|কেনাকাটা/i, ShoppingBag],
  [/health|medic|doctor|hospital|pharma|স্বাস্থ্য|ওষুধ/i, HeartPulse],
  [/educat|school|course|tuition|book|শিক্ষা/i, GraduationCap],
  [/entertain|movie|game|subscription|বিনোদন/i, Clapperboard],
  [/gift|donat|charity|উপহার/i, Gift],
  [/travel|trip|hotel|flight|ভ্রমণ/i, Plane],
];

export function getCategoryIcon(category: string): LucideIcon {
  return rules.find(([pattern]) => pattern.test(category))?.[1] ?? Tag;
}
