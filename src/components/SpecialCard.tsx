import { ArrowLeft } from 'lucide-react';
import { MenuItem, formatPersianPrice } from '../types/menu';
import { MenuImage } from './MenuImage';

interface SpecialCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export function SpecialCard({ item, onSelect }: SpecialCardProps) {
  return (
    <section aria-labelledby="special-heading" className="mx-auto max-w-6xl safe-container">
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="group w-full text-right flex flex-col sm:flex-row items-stretch overflow-hidden rounded-2xl bg-cream-50 dark:bg-charcoal-800 border border-cream-200/90 dark:border-charcoal-700 shadow-[var(--shadow-soft)] dark:shadow-[var(--shadow-soft-dark)] hover:shadow-[var(--shadow-card-hover)] dark:hover:shadow-[var(--shadow-card-hover-dark)] transition-[box-shadow,border-color,background-color] duration-200 hover:border-narenj-500/35 dark:hover:border-narenj-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 dark:focus-visible:ring-offset-charcoal-900 cursor-pointer p-3.5 sm:p-4 gap-4 sm:gap-5"
      >
        <div className="w-full sm:w-52 md:w-60 lg:w-64 shrink-0 overflow-hidden rounded-xl self-center sm:self-stretch flex items-center">
          <MenuImage
            src={item.image}
            alt={item.name}
            emoji={item.emoji}
            eager
            className="rounded-xl max-h-[190px] sm:max-h-none"
            imgClassName="group-hover:scale-[1.03]"
            emojiClassName="text-4xl"
          />
        </div>

        <div className="flex flex-col flex-1 justify-center min-w-0 py-0.5 sm:py-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] font-medium text-narenj-600 dark:text-narenj-400 mb-1.5">
            <span>پیشنهاد امروز</span>
            <span aria-hidden="true" className="text-espresso-500/50 dark:text-stone-muted/50">·</span>
            <span className="font-normal text-espresso-500 dark:text-stone-muted">{item.category}</span>
          </div>

          <h2
            id="special-heading"
            className="text-xl sm:text-2xl font-extrabold text-espresso-900 dark:text-stone-light leading-snug mb-1.5 group-hover:text-narenj-700 dark:group-hover:text-narenj-400 transition-colors"
          >
            {item.name}
          </h2>

          <p className="text-sm sm:text-[15px] font-normal leading-relaxed text-espresso-600 dark:text-stone-body line-clamp-2 mb-3 max-w-2xl">
            {item.description}
          </p>

          {item.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-normal text-espresso-500 dark:text-stone-muted mb-3.5">
              {item.tags.map((tag, index) => (
                <span key={tag} className="inline-flex items-center gap-2">
                  {index > 0 && <span aria-hidden="true">·</span>}
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          )}

          <div className="mt-auto flex items-center justify-between gap-4 pt-3 border-t border-cream-200 dark:border-charcoal-700">
            <span className="text-base sm:text-lg font-bold text-espresso-900 dark:text-stone-light tabular-nums whitespace-nowrap shrink-0">
              {formatPersianPrice(item.price)}
            </span>

            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-narenj-600 dark:text-narenj-400 group-hover:text-narenj-700 dark:group-hover:text-narenj-100 transition-colors whitespace-nowrap shrink-0">
              <span>مشاهده</span>
              <ArrowLeft
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </button>
    </section>
  );
}
