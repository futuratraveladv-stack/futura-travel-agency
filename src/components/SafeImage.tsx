import { useState } from 'react';
import { Compass } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#20292C] via-[#1C3B42] to-[#007B88] text-[#F7F7F4] p-6 text-center ${className}`}
      >
        <Compass className="w-7 h-7 opacity-70 mb-3" strokeWidth={1.25} />
        {fallbackTitle && (
          <span
            className="text-lg tracking-wide opacity-90"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
