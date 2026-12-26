import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Instagram,
  MapPin,
  Menu,
  Moon,
  Navigation,
  Phone,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  CATEGORY_ORDER,
  CATEGORY_SECTION_IDS,
  MenuCategory,
  MenuItem,
  normalizePersianText,
  toPersianDigits,
} from './types/menu';
import { SpecialCard } from './components/SpecialCard';
import { MenuCard } from './components/MenuCard';
import { ItemModal } from './components/ItemModal';
import { MobileDrawer } from './components/MobileDrawer';

const CAFE_INFO = {
  name: 'کافه نارنج',
  welcome: 'قهوه تازه‌برشته، نوشیدنی‌های خنک و دسرهای خانگی',
  hours: 'همه‌روزه ۸ تا ۲۳',
  phoneDisplay: '۰۲۱-۸۸۰۰۱۲۳۴',
  phoneHref: 'tel:+982188001234',
  address: 'تهران، خیابان نمونه، کوچه نارنج، پلاک ۱۲ (نشانی نمونه)',
  mapsHref: 'https://maps.google.com/?q=35.7219,51.3347',
  instagramHref: 'https://instagram.com/cafenarenj.sample',
};

const THEME_STORAGE_KEY = 'narenj-theme';

function getInitialDarkMode(): boolean {
  if (typeof window === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

export default function App() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkMode);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string>('همه');
  const [activeCategory, setActiveCategory] = useState<MenuCategory>(CATEGORY_ORDER[0]);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const tabRefs = useRef<Partial<Record<MenuCategory, HTMLButtonElement | null>>>({});
  const isManualScrollingRef = useRef(false);
  const manualScrollTimerRef = useRef<number | null>(null);

  // Sync theme class, localStorage persistence, and browser theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage restrictions
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#11100F' : '#FBF5EC');
    }
  }, [isDark]);

  const fetchMenu = async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/menu.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('خطا در دریافت اطلاعات منو');
      }
      const data: MenuItem[] = await response.json();
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setLoadError('دریافت اطلاعات منو ناموفق بود. لطفاً دوباره تلاش کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
    return () => {
      if (manualScrollTimerRef.current !== null) {
        window.clearTimeout(manualScrollTimerRef.current);
      }
    };
  }, []);

  const specialItem = useMemo(
    () => items.find((item) => item.isSpecial) ?? null,
    [items],
  );

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    items.forEach((item) => {
      item.tags.forEach((tag) => {
        const trimmed = tag.trim();
        if (trimmed) tagSet.add(trimmed);
      });
    });
    return ['همه', ...Array.from(tagSet)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = normalizePersianText(searchQuery);

    return items.filter((item) => {
      const matchesTag = activeTag === 'همه' || item.tags.includes(activeTag);
      if (!matchesTag) return false;

      if (!normalizedQuery) return true;

      const haystack = normalizePersianText(
        [item.name, item.description, item.category, ...item.tags].join(' '),
      );
      return haystack.includes(normalizedQuery);
    });
  }, [items, searchQuery, activeTag]);

  const groupedCategories = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      sectionId: CATEGORY_SECTION_IDS[category],
      items: filteredItems.filter((item) => item.category === category),
    })).filter((group) => group.items.length > 0);
  }, [filteredItems]);

  // Keep active category valid when filters change
  useEffect(() => {
    if (groupedCategories.length === 0) return;
    const stillVisible = groupedCategories.some(
      (group) => group.category === activeCategory,
    );
    if (!stillVisible) {
      setActiveCategory(groupedCategories[0].category);
    }
  }, [groupedCategories, activeCategory]);

  // Scroll the active tab horizontally into view inside the sticky bar
  useEffect(() => {
    const activeTabEl = tabRefs.current[activeCategory];
    if (activeTabEl) {
      activeTabEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeCategory]);

  // Update active category tab while scrolling through sections
  useEffect(() => {
    if (groupedCategories.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrollingRef.current) return;

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          const matched = groupedCategories.find(
            (group) => group.sectionId === visible[0].target.id,
          );
          if (matched) {
            setActiveCategory(matched.category);
          }
        }
      },
      {
        rootMargin: '-88px 0px -65% 0px',
        threshold: 0,
      },
    );

    groupedCategories.forEach((group) => {
      const element = document.getElementById(group.sectionId);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [groupedCategories]);

  const handleCategoryClick = (category: MenuCategory) => {
    setActiveCategory(category);
    const targetId = CATEGORY_SECTION_IDS[category];
    const targetElement = document.getElementById(targetId);
    if (!targetElement) return;

    isManualScrollingRef.current = true;
    if (manualScrollTimerRef.current !== null) {
      window.clearTimeout(manualScrollTimerRef.current);
    }
    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });

    manualScrollTimerRef.current = window.setTimeout(() => {
      isManualScrollingRef.current = false;
    }, 600);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setActiveTag('همه');
  };

  const handleDrawerCategoryNavigate = (category: MenuCategory) => {
    resetFilters();
    window.setTimeout(() => {
      handleCategoryClick(category);
    }, 60);
  };

  const handleDrawerItemNavigate = (itemId: string, category?: MenuCategory) => {
    resetFilters();
    const targetItem = items.find((item) => item.id === itemId);
    if (category) {
      window.setTimeout(() => {
        handleCategoryClick(category);
      }, 60);
    }
    if (targetItem) {
      window.setTimeout(() => {
        setSelectedItem(targetItem);
      }, 180);
    }
  };

  const handleDrawerSpecialNavigate = () => {
    resetFilters();
    window.setTimeout(() => {
      const el = document.getElementById('special-heading');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || activeTag !== 'همه';

  return (
    <div className="min-h-screen flex flex-col bg-cream-100 dark:bg-charcoal-900 text-espresso-900 dark:text-stone-light cafe-pattern-bg transition-colors duration-200">
      {/* Header */}
      <header className="pt-5 pb-5 sm:pt-8 sm:pb-6">
        <div className="mx-auto max-w-6xl safe-container">
          <div className="flex flex-col gap-3.5 border-b border-cream-300/80 dark:border-charcoal-700 pb-5 sm:pb-6">
            <div className="flex items-start justify-between gap-3 sm:gap-4">
              <div className="flex items-start gap-3 min-w-0">
                {/* Mobile Hamburger Menu Button */}
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  aria-label="باز کردن منوی دسته‌بندی‌ها"
                  aria-expanded={isDrawerOpen}
                  className="md:hidden inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-xl bg-cream-50 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700 text-espresso-800 dark:text-stone-light hover:border-narenj-500/50 dark:hover:border-narenj-400/50 hover:text-narenj-700 dark:hover:text-narenj-400 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer shrink-0 mt-0.5"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>

                <div className="min-w-0">
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-narenj-600 dark:text-narenj-400 leading-tight">
                    {CAFE_INFO.name}
                  </h1>
                  <p className="mt-1.5 text-sm sm:text-[15px] font-normal text-espresso-600 dark:text-stone-body leading-relaxed max-w-xl">
                    {CAFE_INFO.welcome}
                  </p>
                </div>
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
                title={isDark ? 'حالت روشن' : 'حالت تاریک'}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 rounded-xl bg-cream-50 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700 text-espresso-800 dark:text-stone-light text-xs sm:text-sm font-medium hover:border-narenj-500/50 dark:hover:border-narenj-400/50 hover:text-narenj-700 dark:hover:text-narenj-400 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer shrink-0 whitespace-nowrap mt-0.5"
              >
                {isDark ? (
                  <>
                    <Sun className="h-4 w-4 text-narenj-400 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">حالت روشن</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-espresso-700 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">حالت تاریک</span>
                  </>
                )}
              </button>
            </div>

            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-normal text-espresso-700 dark:text-stone-muted">
              <Clock className="h-4 w-4 text-narenj-600 dark:text-narenj-400 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">{CAFE_INFO.hours}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Loading State */}
        {isLoading && (
          <div
            className="mx-auto max-w-6xl safe-container py-5 space-y-6"
            aria-busy="true"
          >
            <div className="h-44 sm:h-48 rounded-2xl bg-cream-200/80 dark:bg-charcoal-800 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="h-28 rounded-2xl bg-cream-200/70 dark:bg-charcoal-800 animate-pulse"
                />
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && loadError && (
          <div className="mx-auto max-w-md safe-container py-16 text-center">
            <p className="text-base text-espresso-800 dark:text-stone-light mb-5">
              {loadError}
            </p>
            <button
              type="button"
              onClick={fetchMenu}
              className="min-h-[44px] px-6 rounded-xl bg-narenj-600 dark:bg-narenj-500 text-cream-50 text-sm hover:bg-narenj-700 dark:hover:bg-narenj-400 transition-colors cursor-pointer"
            >
              تلاش دوباره
            </button>
          </div>
        )}

        {/* Menu Content */}
        {!isLoading && !loadError && (
          <>
            {/* Today's Special */}
            {specialItem && (
              <div className="mb-6 sm:mb-8">
                <SpecialCard item={specialItem} onSelect={setSelectedItem} />
              </div>
            )}

            {/* Sticky Category Navigation */}
            <nav
              aria-label="دسته‌بندی منو"
              className="sticky top-0 z-30 bg-cream-100/92 dark:bg-charcoal-900/92 backdrop-blur-md border-y border-cream-300/70 dark:border-charcoal-700/80 transition-colors duration-200"
            >
              <div className="mx-auto max-w-6xl safe-container">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
                  {CATEGORY_ORDER.map((category) => {
                    const isAvailable = groupedCategories.some(
                      (group) => group.category === category,
                    );
                    const isActive = activeCategory === category && isAvailable;

                    return (
                      <button
                        key={category}
                        ref={(el) => {
                          tabRefs.current[category] = el;
                        }}
                        type="button"
                        disabled={!isAvailable}
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => handleCategoryClick(category)}
                        className={`min-h-[38px] sm:min-h-[40px] px-4 rounded-xl text-sm whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          isActive
                            ? 'bg-espresso-900 dark:bg-narenj-500 text-cream-50 font-semibold shadow-sm'
                            : 'font-medium text-espresso-700 dark:text-stone-body hover:bg-cream-200/80 dark:hover:bg-charcoal-750 hover:text-espresso-900 dark:hover:text-stone-light'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>
            </nav>

            {/* Search & Tag Filters */}
            <section
              aria-label="جست‌وجو و فیلتر منو"
              className="mx-auto max-w-6xl safe-container pt-6 pb-1 sm:pt-7"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-3.5 sm:gap-4">
                <div className="relative flex-1 md:max-w-sm">
                  <Search
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-espresso-500 dark:text-stone-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="جست‌وجو در منو..."
                    aria-label="جست‌وجو در منو"
                    className="w-full min-h-[42px] pr-10 pl-10 rounded-xl bg-cream-50 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700 text-sm font-normal text-espresso-900 dark:text-stone-light placeholder:text-espresso-500/80 dark:placeholder:text-stone-muted focus:outline-none focus:border-narenj-500 dark:focus:border-narenj-400 focus:ring-2 focus:ring-narenj-500/20 dark:focus:ring-narenj-400/20 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="پاک کردن جست‌وجو"
                      className="absolute left-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-espresso-500 dark:text-stone-muted hover:text-espresso-900 dark:hover:text-stone-light hover:bg-cream-200/60 dark:hover:bg-charcoal-700 transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 md:pb-0 md:flex-wrap"
                  role="group"
                  aria-label="فیلتر بر اساس برچسب"
                >
                  {availableTags.map((tag) => {
                    const isSelected = activeTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(tag)}
                        aria-pressed={isSelected}
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer ${
                          isSelected
                            ? 'bg-narenj-600 dark:bg-narenj-500 text-cream-50 shadow-sm'
                            : 'bg-cream-50 dark:bg-charcoal-800 text-espresso-700 dark:text-stone-body border border-cream-300/90 dark:border-charcoal-700 hover:border-narenj-500/50 dark:hover:border-narenj-400/50 hover:text-narenj-700 dark:hover:text-narenj-400'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Menu Categories & Cards */}
            <div className="mx-auto max-w-6xl safe-container py-7 sm:py-9 space-y-10 sm:space-y-12">
              {groupedCategories.length === 0 ? (
                <div className="rounded-2xl bg-cream-50 dark:bg-charcoal-800 border border-cream-200 dark:border-charcoal-700 shadow-[var(--shadow-soft)] dark:shadow-[var(--shadow-soft-dark)] px-6 py-12 text-center">
                  <p className="text-base sm:text-lg font-bold text-espresso-900 dark:text-stone-light mb-2">
                    آیتمی پیدا نشد
                  </p>
                  <p className="text-sm font-normal text-espresso-600 dark:text-stone-body mb-5">
                    عبارت دیگری امتحان کنید یا فیلترها را پاک کنید.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="min-h-[42px] px-5 rounded-xl bg-narenj-600 dark:bg-narenj-500 text-cream-50 text-sm font-medium hover:bg-narenj-700 dark:hover:bg-narenj-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-narenj-500 dark:focus-visible:ring-narenj-400 cursor-pointer"
                    >
                      نمایش همه
                    </button>
                  )}
                </div>
              ) : (
                groupedCategories.map((group) => (
                  <section
                    key={group.category}
                    id={group.sectionId}
                    aria-labelledby={`${group.sectionId}-title`}
                    className="scroll-mt-20"
                  >
                    <div className="flex items-baseline justify-between gap-4 pb-3 mb-4 sm:mb-5 border-b border-cream-300/75 dark:border-charcoal-700">
                      <h2
                        id={`${group.sectionId}-title`}
                        className="text-xl sm:text-2xl font-extrabold text-espresso-900 dark:text-stone-light"
                      >
                        {group.category}
                      </h2>
                      <span className="text-xs sm:text-sm font-normal text-espresso-500 dark:text-stone-muted tabular-nums whitespace-nowrap shrink-0">
                        {toPersianDigits(group.items.length)} آیتم
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                      {group.items.map((item) => (
                        <MenuCard
                          key={item.id}
                          item={item}
                          onSelect={setSelectedItem}
                        />
                      ))}
                    </div>
                  </section>
                ))
              )}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-8 bg-espresso-900 dark:bg-charcoal-950 text-cream-100 dark:text-stone-body border-t border-espresso-800 dark:border-charcoal-700/80 transition-colors duration-200">
        <div className="mx-auto max-w-6xl safe-container py-9 sm:py-11">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
            <div className="md:col-span-6">
              <div className="text-2xl font-extrabold text-cream-50 dark:text-stone-light mb-2.5">
                {CAFE_INFO.name}
              </div>
              <div className="flex items-start gap-2.5 text-sm font-normal leading-relaxed text-cream-200/90 dark:text-stone-body max-w-md mb-1.5">
                <MapPin
                  className="h-4 w-4 mt-1 text-narenj-400 shrink-0"
                  aria-hidden="true"
                />
                <span>{CAFE_INFO.address}</span>
              </div>
              <p className="text-xs font-normal text-cream-300/80 dark:text-stone-muted pr-6.5">
                اطلاعات تماس نمونه است.
              </p>
            </div>

            <div className="md:col-span-6 flex flex-wrap gap-2.5 sm:gap-3 md:justify-end">
              <a
                href={CAFE_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-narenj-600 dark:bg-narenj-500 text-cream-50 text-sm font-medium hover:bg-narenj-500 dark:hover:bg-narenj-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50 whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span dir="ltr" className="tabular-nums">
                  {CAFE_INFO.phoneDisplay}
                </span>
              </a>

              <a
                href={CAFE_INFO.mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-espresso-800 dark:bg-charcoal-800 text-cream-100 dark:text-stone-light border border-espresso-700 dark:border-charcoal-700 text-sm font-medium hover:bg-espresso-700 dark:hover:bg-charcoal-750 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50 whitespace-nowrap shrink-0"
              >
                <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>مسیریابی</span>
              </a>

              <a
                href={CAFE_INFO.instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-espresso-800 dark:bg-charcoal-800 text-cream-100 dark:text-stone-light border border-espresso-700 dark:border-charcoal-700 text-sm font-medium hover:bg-espresso-700 dark:hover:bg-charcoal-750 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50 whitespace-nowrap shrink-0"
              >
                <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>اینستاگرام</span>
              </a>
            </div>
          </div>

          <div className="mt-7 pt-5 border-t border-espresso-800 dark:border-charcoal-700/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs font-normal text-cream-300/80 dark:text-stone-muted">
            <span>{CAFE_INFO.name}</span>
            <span>تصاویر از Unsplash</span>
          </div>
        </div>
      </footer>

      {/* Mobile Hamburger Navigation Drawer */}
      <MobileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onNavigateCategory={handleDrawerCategoryNavigate}
        onNavigateItem={handleDrawerItemNavigate}
        onNavigateSpecial={handleDrawerSpecialNavigate}
        hasSpecialItem={Boolean(specialItem)}
      />

      {/* Item Detail Modal */}
      <ItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}
