import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { MenuItem, formatPersianPrice } from '../types/menu';
import { MenuImage } from './MenuImage';

interface ItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export function ItemModal({ item, onClose }: ItemModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-item-title"
    >
      <div
        className="fixed inset-0 bg-espresso-900/55 dark:bg-black/75 backdrop-blur-[3px] animate-overlay-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-cream-50 dark:bg-charcoal-800 border-t sm:border border-cream-200 dark:border-charcoal-700 shadow-[var(--shadow-modal)] animate-modal-in">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="بستن جزئیات"
          className="absolute top-3.5 left-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-cream-50/92 dark:bg-charcoal-900/85 text-espresso-900 dark:text-stone-light border border-cream-200/80 dark:border-charcoal-700 shadow-sm hover:bg-cream-50 dark:hover:bg-charcoal-750 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="px-4 pt-4 sm:px-5 sm:pt-5">
          <MenuImage
            src={item.image}
            alt={item.name}
            emoji={item.emoji}
            eager
            className="rounded-2xl max-h-[240px]"
            emojiClassName="text-5xl"
          />
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-normal text-espresso-500 dark:text-stone-muted mb-1.5">
            <span>{item.category}</span>
            {item.isSpecial && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-narenj-600 dark:text-narenj-400">پیشنهاد امروز</span>
              </>
            )}
          </div>

          <h2
            id="modal-item-title"
            className="text-xl sm:text-2xl font-extrabold text-espresso-900 dark:text-stone-light mb-2.5"
          >
            {item.name}
          </h2>

          <p className="text-sm sm:text-[15px] font-normal leading-7 text-espresso-700 dark:text-stone-body mb-4">
            {item.description}
          </p>

          {item.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-normal text-espresso-500 dark:text-stone-muted mb-5">
              {item.tags.map((tag, index) => (
                <span key={tag} className="inline-flex items-center gap-2.5">
                  {index > 0 && <span aria-hidden="true">·</span>}
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-cream-200 dark:border-charcoal-700">
            <div className="flex flex-col">
              <span className="text-xs font-normal text-espresso-500 dark:text-stone-muted mb-0.5">قیمت</span>
              <span className="text-lg sm:text-xl font-bold text-narenj-700 dark:text-narenj-400 tabular-nums">
                {formatPersianPrice(item.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 rounded-xl bg-espresso-800 dark:bg-narenj-500 text-cream-50 text-sm font-medium hover:bg-espresso-900 dark:hover:bg-narenj-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 dark:focus-visible:ring-offset-charcoal-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
