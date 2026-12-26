import { useEffect, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { DRAWER_GROUPS, DrawerSubItem } from '../data/drawerCategories';
import { MenuCategory } from '../types/menu';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateCategory: (category: MenuCategory) => void;
  onNavigateItem: (itemId: string, category?: MenuCategory) => void;
  onNavigateSpecial: () => void;
  hasSpecialItem: boolean;
}

export function MobileDrawer({
  isOpen,
  onClose,
  onNavigateCategory,
  onNavigateItem,
  onNavigateSpecial,
  hasSpecialItem,
}: MobileDrawerProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>(['hot-drinks']);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, onClose]);

  const toggleGroup = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubItemClick = (subItem: DrawerSubItem) => {
    if (subItem.targetSpecial && hasSpecialItem) {
      onClose();
      onNavigateSpecial();
      return;
    }

    if (subItem.itemId) {
      onClose();
      onNavigateItem(subItem.itemId, subItem.category);
      return;
    }

    if (subItem.category) {
      onClose();
      onNavigateCategory(subItem.category);
    }
  };

  const handleViewCategory = (category: MenuCategory) => {
    onClose();
    onNavigateCategory(category);
  };

  return (
    <div
      className={`fixed inset-0 z-50 md:hidden transition-[visibility] duration-250 ${
        isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-espresso-900/55 dark:bg-black/75 backdrop-blur-[2px] transition-opacity duration-200 ease-out ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      />

      {/* Slide-over Panel (from right edge in RTL) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="منوی دسته‌بندی کافه نارنج"
        className={`fixed inset-y-0 right-0 z-10 flex w-[86%] max-w-[330px] flex-col bg-cream-50 dark:bg-charcoal-800 border-l border-cream-200 dark:border-charcoal-700 shadow-[var(--shadow-modal)] transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-cream-200 dark:border-charcoal-700 shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-narenj-600 dark:text-narenj-400 leading-tight">
              کافه نارنج
            </h2>
            <p className="text-xs font-normal text-espresso-500 dark:text-stone-muted mt-0.5">
              دسته‌بندی منو
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="بستن منو"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream-100 dark:bg-charcoal-750 text-espresso-800 dark:text-stone-light border border-cream-200 dark:border-charcoal-700 hover:border-narenj-500/40 dark:hover:border-narenj-400/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Accordion Categories */}
        <nav
          aria-label="فهرست کامل دسته‌بندی‌ها"
          className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5"
        >
          {DRAWER_GROUPS.map((group) => {
            const Icon = group.icon;
            const isExpanded = expandedIds.includes(group.id);
            const panelId = `drawer-group-${group.id}`;

            return (
              <div
                key={group.id}
                className="rounded-xl overflow-hidden border border-transparent transition-colors duration-200"
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  className={`flex w-full items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-right transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer ${
                    isExpanded
                      ? 'bg-cream-200/70 dark:bg-charcoal-750 text-espresso-900 dark:text-stone-light'
                      : 'text-espresso-800 dark:text-stone-light hover:bg-cream-100 dark:hover:bg-charcoal-750/60'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className="h-4.5 w-4.5 text-narenj-600 dark:text-narenj-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-bold truncate">{group.title}</span>
                  </span>

                  <ChevronDown
                    className={`h-4 w-4 text-espresso-500 dark:text-stone-muted shrink-0 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isExpanded && (
                  <div
                    id={panelId}
                    className="pr-5 pl-2 pt-1.5 pb-2 space-y-0.5"
                  >
                    {group.category && (
                      <button
                        type="button"
                        onClick={() => handleViewCategory(group.category!)}
                        className="flex w-full items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-narenj-700 dark:text-narenj-400 hover:bg-narenj-50 dark:hover:bg-charcoal-700/60 transition-colors cursor-pointer"
                      >
                        <span>مشاهده همه {group.title}</span>
                      </button>
                    )}

                    {group.items.map((subItem) => {
                      const isActive = Boolean(
                        (subItem.targetSpecial && hasSpecialItem) ||
                          subItem.itemId ||
                          subItem.category,
                      );

                      if (!isActive) {
                        return (
                          <div
                            key={subItem.label}
                            aria-disabled="true"
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] font-normal text-espresso-500/75 dark:text-stone-muted/75"
                          >
                            <span className="truncate">{subItem.label}</span>
                            <span className="text-[11px] text-espresso-500/65 dark:text-stone-muted/65 whitespace-nowrap shrink-0">
                              به‌زودی
                            </span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={subItem.label}
                          type="button"
                          onClick={() => handleSubItemClick(subItem)}
                          className="flex w-full items-center justify-between gap-2 px-3 py-2 rounded-lg text-right text-[13px] font-medium text-espresso-700 dark:text-stone-body hover:bg-cream-200/70 dark:hover:bg-charcoal-700 hover:text-espresso-900 dark:hover:text-stone-light transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer"
                        >
                          <span className="truncate">{subItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Drawer Footer */}
        <div className="px-5 py-3.5 border-t border-cream-200 dark:border-charcoal-700 text-xs font-normal text-espresso-500 dark:text-stone-muted shrink-0">
          همه‌روزه ۸ تا ۲۳
        </div>
      </aside>
    </div>
  );
}
