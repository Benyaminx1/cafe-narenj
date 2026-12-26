import { useState, useEffect } from 'react';

interface MenuImageProps {
  src: string;
  alt: string;
  emoji: string;
  className?: string;
  imgClassName?: string;
  emojiClassName?: string;
  eager?: boolean;
}

export function MenuImage({
  src,
  alt,
  emoji,
  className = '',
  imgClassName = '',
  emojiClassName = 'text-3xl sm:text-4xl',
  eager = false,
}: MenuImageProps) {
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    setHasError(!src);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`aspect-[4/3] w-full flex flex-col items-center justify-center bg-gradient-to-br from-narenj-100 via-cream-200 to-narenj-50 dark:from-charcoal-700 dark:via-charcoal-750 dark:to-charcoal-800 select-none ${className}`}
      >
        <span className={`${emojiClassName} leading-none drop-shadow-sm`} aria-hidden="true">
          {emoji || '☕'}
        </span>
      </div>
    );
  }

  return (
    <div className={`aspect-[4/3] w-full overflow-hidden bg-cream-200 dark:bg-charcoal-750 ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover transition-transform duration-300 ease-out ${imgClassName}`}
      />
    </div>
  );
}
