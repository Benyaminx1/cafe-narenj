import { MenuItem, formatPersianPrice } from '../types/menu';
import { MenuImage } from './MenuImage';

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export function MenuCard({ item, onSelect }: MenuCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group flex flex-row items-center gap-3.5 sm:gap-4 h-full w-full text-right rounded-2xl bg-cream-50 dark:bg-charcoal-800 border border-cream-200/90 dark:border-charcoal-700 p-3 sm:p-3.5 shadow-[var(--shadow-soft)] dark:shadow-[var(--shadow-soft-dark)] hover:shadow-[var(--shadow-card-hover)] dark:hover:shadow-[var(--shadow-card-hover-dark)] hover:border-narenj-500/35 dark:hover:border-narenj-400/40 transition-[transform,box-shadow,border-color,background-color] duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 dark:focus-visible:ring-offset-charcoal-900 cursor-pointer"
    >
      <div className="w-[100px] sm:w-[116px] shrink-0 overflow-hidden rounded-xl">
        <MenuImage
          src={item.image}
          alt={item.name}
          emoji={item.emoji}
          className="rounded-xl"
          imgClassName="group-hover:scale-[1.05]"
          emojiClassName="text-3xl"
        />
      </div>

      <div className="flex flex-col flex-1 self-stretch min-w-0 py-0.5">
        <h3 className="text-[15px] sm:text-base font-bold text-espresso-900 dark:text-stone-light leading-snug mb-1 group-hover:text-narenj-700 dark:group-hover:text-narenj-400 transition-colors truncate">
          {item.name}
        </h3>

        <p className="text-xs sm:text-[13px] font-normal text-espresso-600 dark:text-stone-body leading-relaxed line-clamp-2 mb-2">
          {item.description}
        </p>

        <div className="mt-auto pt-2 border-t border-cream-200/75 dark:border-charcoal-700/80 flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-normal text-espresso-500 dark:text-stone-muted truncate min-w-0">
            {item.tags.length > 0 ? item.tags.join(' · ') : item.category}
          </span>

          <span className="text-sm sm:text-[15px] font-bold text-narenj-700 dark:text-narenj-400 tabular-nums whitespace-nowrap shrink-0">
            {formatPersianPrice(item.price)}
          </span>
        </div>
      </div>
    </button>
  );
}
