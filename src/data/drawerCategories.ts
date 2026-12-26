import {
  CakeSlice,
  Coffee,
  CupSoda,
  EggFried,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { MenuCategory } from '../types/menu';

export interface DrawerSubItem {
  label: string;
  /** Matches an existing item id in public/menu.json (opens detail modal & scrolls to its section) */
  itemId?: string;
  /** Scrolls to an existing menu category section */
  category?: MenuCategory;
  /** Scrolls to the Today's Special card */
  targetSpecial?: boolean;
}

export interface DrawerGroup {
  id: string;
  title: string;
  icon: LucideIcon;
  /** Optional direct section target for "مشاهده همه" inside the accordion */
  category?: MenuCategory;
  items: DrawerSubItem[];
}

export const DRAWER_GROUPS: DrawerGroup[] = [
  {
    id: 'hot-drinks',
    title: 'نوشیدنی‌های گرم',
    icon: Coffee,
    category: 'قهوه گرم',
    items: [
      { label: 'اسپرسو', itemId: 'espresso-double', category: 'قهوه گرم' },
      { label: 'آمریکانو', itemId: 'americano', category: 'قهوه گرم' },
      { label: 'کاپوچینو', itemId: 'cappuccino', category: 'قهوه گرم' },
      { label: 'لته', itemId: 'narenj-latte', category: 'قهوه گرم' },
      { label: 'موکا', itemId: 'dark-mocha', category: 'قهوه گرم' },
      { label: 'قهوه ترک' },
      { label: 'هات چاکلت' },
      { label: 'چای' },
      { label: 'دمنوش گیاهی' },
    ],
  },
  {
    id: 'cold-drinks',
    title: 'نوشیدنی‌های سرد',
    icon: CupSoda,
    category: 'نوشیدنی سرد',
    items: [
      { label: 'آیس کافی', category: 'نوشیدنی سرد' },
      { label: 'آیس لته', itemId: 'iced-latte', category: 'نوشیدنی سرد' },
      { label: 'آیس آمریکانو' },
      { label: 'کلد برو', itemId: 'cold-brew-narenj', category: 'نوشیدنی سرد' },
      { label: 'آیس تی' },
      { label: 'لیموناد', itemId: 'fresh-lemonade', category: 'نوشیدنی سرد' },
      { label: 'آبمیوه طبیعی' },
      { label: 'اسموتی', itemId: 'berry-smoothie', category: 'نوشیدنی سرد' },
      { label: 'میلک‌شیک' },
    ],
  },
  {
    id: 'breakfast',
    title: 'صبحانه',
    icon: EggFried,
    category: 'صبحانه',
    items: [
      { label: 'صبحانه انگلیسی' },
      { label: 'املت', itemId: 'herb-omelette', category: 'صبحانه' },
      { label: 'پنکیک', itemId: 'berry-pancakes', category: 'صبحانه' },
      { label: 'وافل' },
      { label: 'فرنچ تست' },
      { label: 'کروسان', itemId: 'butter-croissant', category: 'کیک و دسر' },
    ],
  },
  {
    id: 'main-courses',
    title: 'غذا و غذای اصلی',
    icon: UtensilsCrossed,
    items: [
      { label: 'پیتزا' },
      { label: 'برگر' },
      { label: 'استیک' },
      { label: 'ساندویچ' },
      { label: 'پاستا' },
      { label: 'غذاهای مرغی' },
      { label: 'سالاد' },
      { label: 'سیب‌زمینی سرخ‌کرده' },
      { label: 'پیش‌غذا' },
    ],
  },
  {
    id: 'desserts',
    title: 'دسر و شیرینی',
    icon: CakeSlice,
    category: 'کیک و دسر',
    items: [
      { label: 'چیزکیک', itemId: 'berry-cheesecake', category: 'کیک و دسر' },
      { label: 'کیک شکلاتی' },
      { label: 'تیرامیسو', itemId: 'tiramisu', category: 'کیک و دسر' },
      { label: 'براونی', itemId: 'chocolate-brownie', category: 'کیک و دسر' },
      { label: 'کوکی' },
      { label: 'دونات' },
      { label: 'بستنی' },
      { label: 'کروسان و شیرینی', itemId: 'butter-croissant', category: 'کیک و دسر' },
    ],
  },
  {
    id: 'extras',
    title: 'سایر بخش‌ها',
    icon: Star,
    items: [
      { label: 'پیشنهادهای ویژه' },
      { label: 'پیشنهاد امروز', targetSpecial: true },
      { label: 'منوی فصلی' },
    ],
  },
];
