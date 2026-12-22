import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (value: number) => void;
  hoverValue?: number | null;
  onHover?: (value: number | null) => void;
}

export function StarRating({
  rating,
  size = 'sm',
  interactive = false,
  onChange,
  hoverValue = null,
  onHover,
}: StarRatingProps) {
  const iconClass =
    size === 'lg' ? 'w-6 h-6' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  const activeValue = hoverValue ?? rating;

  if (interactive) {
    return (
      <div
        className="inline-flex items-center gap-1"
        role="radiogroup"
        aria-label="Valutazione da 1 a 5 stelle"
        onMouseLeave={() => onHover?.(null)}
      >
        {[1, 2, 3, 4, 5].map((value) => {
          const filled = value <= activeValue;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={value === rating}
              aria-label={`${value} ${value === 1 ? 'stella' : 'stelle'}`}
              onClick={() => onChange?.(value)}
              onMouseEnter={() => onHover?.(value)}
              className="p-1 transition-transform duration-150 hover:scale-110 cursor-pointer focus-visible:outline-offset-2"
            >
              <Star
                className={`${iconClass} transition-colors ${
                  filled
                    ? 'fill-[#007B88] text-[#007B88]'
                    : 'fill-transparent text-[#B8C2C5]'
                }`}
                strokeWidth={1.6}
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1 shrink-0"
      aria-label={`Valutazione ${rating.toFixed(1)} su 5`}
    >
      {[1, 2, 3, 4, 5].map((value) => {
        const filled = value <= Math.round(rating);
        return (
          <Star
            key={value}
            className={`${iconClass} ${
              filled
                ? 'fill-[#007B88] text-[#007B88]'
                : 'fill-transparent text-[#C7D0D2]'
            }`}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}
