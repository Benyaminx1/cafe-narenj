export type MenuCategory = 'قهوه گرم' | 'نوشیدنی سرد' | 'کیک و دسر' | 'صبحانه';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  image: string;
  emoji: string;
  isSpecial: boolean;
  tags: string[];
}

export const CATEGORY_ORDER: MenuCategory[] = [
  'قهوه گرم',
  'نوشیدنی سرد',
  'کیک و دسر',
  'صبحانه',
];

export const CATEGORY_SECTION_IDS: Record<MenuCategory, string> = {
  'قهوه گرم': 'cat-hot-coffee',
  'نوشیدنی سرد': 'cat-cold-drinks',
  'کیک و دسر': 'cat-desserts',
  'صبحانه': 'cat-breakfast',
};

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/**
 * Formats a numeric price in Toman with Persian digits and Persian thousands separator (٬).
 * Example: 185000 -> "۱۸۵٬۰۰۰ تومان"
 */
export function formatPersianPrice(price: number): string {
  const formatted = Math.round(price)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return `${toPersianDigits(formatted)} تومان`;
}

/**
 * Normalizes Persian/Arabic characters and whitespace for forgiving search matching.
 */
export function normalizePersianText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/أ|إ|آ/g, 'ا')
    .replace(/\u200c/g, ' ');
}
