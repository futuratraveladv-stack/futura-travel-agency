import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, PenLine, X } from 'lucide-react';
import { StarRating } from './StarRating';
import { DESTINATIONS } from '../data/travelData';

export interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  destination: string;
  dateLabel: string;
}

interface ReviewsSectionProps {
  reviews: ReviewItem[];
  averageRating: number;
  onAddReview: (review: Omit<ReviewItem, 'id' | 'dateLabel'>) => void;
}

export function getRatingLabel(average: number): string {
  if (average >= 4.6) return 'Eccellente';
  if (average >= 4.0) return 'Ottimo';
  if (average >= 3.2) return 'Molto buono';
  return 'Buono';
}

export function ReviewsSection({
  reviews,
  averageRating,
  onAddReview,
}: ReviewsSectionProps) {
  const [startIndex, setStartIndex] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [destination, setDestination] = useState('Giappone');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const visibleDesktop = 3;
  const maxStart = Math.max(0, reviews.length - visibleDesktop);
  const safeStart = Math.min(startIndex, maxStart);

  const handlePrev = () => setStartIndex((prev) => Math.max(0, prev - 1));
  const handleNext = () => setStartIndex((prev) => Math.min(maxStart, prev + 1));

  const validate = () => {
    const next: Record<string, string> = {};
    if (!author.trim() || author.trim().length < 2) {
      next.author = 'Inserisci il tuo nome.';
    }
    if (!title.trim() || title.trim().length < 3) {
      next.title = 'Aggiungi un breve titolo.';
    }
    if (!comment.trim() || comment.trim().length < 12) {
      next.comment = 'Racconta brevemente la tua esperienza.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onAddReview({
      author: author.trim(),
      rating,
      destination: destination.trim() || 'Viaggio su misura',
      title: title.trim(),
      comment: comment.trim(),
    });

    setAuthor('');
    setRating(5);
    setHoverRating(null);
    setTitle('');
    setComment('');
    setErrors({});
    setSubmittedSuccess(true);
    setStartIndex(0);
    setIsFormOpen(false);
  };

  const visibleReviews = reviews.slice(safeStart, safeStart + visibleDesktop);

  return (
    <section
      id="recensioni"
      className="py-24 md:py-32 bg-[#F7F7F4] border-t border-[#E2E5E1]"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        {/* Header row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <p className="text-[12.5px] font-medium text-[#007B88] tracking-[0.04em] mb-3">
              Recensioni dei viaggiatori
            </p>
            <h2 className="text-[clamp(2.15rem,3.6vw,3.15rem)] font-normal leading-[1.1] text-[#20292C]">
              La parola a chi è già partito con noi
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3 pr-6 border-r border-[#D6DBD6]">
              <span
                className="text-[2rem] font-normal text-[#20292C] leading-none tabular-nums"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {averageRating.toFixed(1)}
              </span>
              <div className="flex flex-col gap-1">
                <StarRating rating={averageRating} size="sm" />
                <span className="text-[12.5px] text-[#525E62] tabular-nums">
                  {getRatingLabel(averageRating)} · {reviews.length}{' '}
                  {reviews.length === 1 ? 'recensione' : 'recensioni'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSubmittedSuccess(false);
                setIsFormOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#007B88] text-white text-[13.5px] font-medium rounded-sm hover:bg-[#00616B] transition-colors whitespace-nowrap cursor-pointer"
            >
              {isFormOpen ? (
                <>
                  <X className="w-4 h-4" strokeWidth={1.6} />
                  Chiudi modulo
                </>
              ) : (
                <>
                  <PenLine className="w-4 h-4" strokeWidth={1.6} />
                  Lascia una recensione
                </>
              )}
            </button>
          </div>
        </div>

        {/* Success feedback after adding a review */}
        {submittedSuccess && !isFormOpen && (
          <div className="mb-10 px-5 py-4 bg-white border border-[#007B88]/30 flex items-center gap-3 text-[14px] text-[#20292C] animate-fade-up">
            <Check className="w-4 h-4 text-[#007B88] shrink-0" strokeWidth={2} />
            <span>
              Grazie per aver condiviso la tua esperienza: la recensione è stata pubblicata ed è
              visibile qui sotto.
            </span>
          </div>
        )}

        {/* Inline review submission panel */}
        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mb-14 bg-[#FFFFFF] border border-[#E2E5E1] p-7 sm:p-9 animate-fade-up"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E2E5E1]">
              <div>
                <h3 className="text-[1.75rem] font-normal text-[#20292C] leading-tight">
                  Racconta il tuo viaggio con FUTURA
                </h3>
                <p className="text-[13.5px] text-[#525E62] mt-1">
                  La tua opinione aiuta altri viaggiatori a scegliere in serenità.
                </p>
              </div>
              <div className="flex flex-col sm:items-end gap-1">
                <span className="text-[12px] text-[#5E6A6E]">La tua valutazione</span>
                <StarRating
                  rating={rating}
                  hoverValue={hoverRating}
                  onHover={setHoverRating}
                  onChange={setRating}
                  size="lg"
                  interactive
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label
                  htmlFor="review-author"
                  className="block text-[13px] font-medium text-[#20292C] mb-2"
                >
                  Nome e cognome *
                </label>
                <input
                  id="review-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Es. Lorenzo Bellini"
                  className={`w-full px-4 py-2.5 bg-[#F7F7F4] border text-[14.5px] text-[#20292C] rounded-sm ${
                    errors.author
                      ? 'border-[#B42318]'
                      : 'border-[#D5DAD5] focus:border-[#007B88]'
                  }`}
                />
                {errors.author && (
                  <p className="mt-1 text-[12px] text-[#B42318]">{errors.author}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="review-destination"
                  className="block text-[13px] font-medium text-[#20292C] mb-2"
                >
                  Destinazione
                </label>
                <select
                  id="review-destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F7F7F4] border border-[#D5DAD5] focus:border-[#007B88] text-[14.5px] text-[#20292C] rounded-sm"
                >
                  {DESTINATIONS.map((dest) => (
                    <option key={dest.id} value={dest.name}>
                      {dest.name}
                    </option>
                  ))}
                  <option value="Giappone">Giappone</option>
                  <option value="Oman">Oman</option>
                  <option value="Polinesia Francese">Polinesia Francese</option>
                  <option value="Botswana">Botswana</option>
                  <option value="Patagonia">Patagonia</option>
                  <option value="Dolomiti">Dolomiti</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="review-title"
                  className="block text-[13px] font-medium text-[#20292C] mb-2"
                >
                  Titolo recensione *
                </label>
                <input
                  id="review-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Es. Cura impeccabile in ogni dettaglio"
                  className={`w-full px-4 py-2.5 bg-[#F7F7F4] border text-[14.5px] text-[#20292C] rounded-sm ${
                    errors.title
                      ? 'border-[#B42318]'
                      : 'border-[#D5DAD5] focus:border-[#007B88]'
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-[12px] text-[#B42318]">{errors.title}</p>
                )}
              </div>
            </div>

            <div className="mb-6">
              <label
                htmlFor="review-comment"
                className="block text-[13px] font-medium text-[#20292C] mb-2"
              >
                La tua esperienza *
              </label>
              <textarea
                id="review-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Cosa ti è rimasto impresso del viaggio, dell’organizzazione o dell’assistenza?"
                className={`w-full px-4 py-3 bg-[#F7F7F4] border text-[14.5px] text-[#20292C] rounded-sm resize-y ${
                  errors.comment
                    ? 'border-[#B42318]'
                    : 'border-[#D5DAD5] focus:border-[#007B88]'
                }`}
              />
              {errors.comment && (
                <p className="mt-1 text-[12px] text-[#B42318]">{errors.comment}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-4">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2.5 text-[13.5px] font-medium text-[#525E62] hover:text-[#20292C] transition-colors cursor-pointer"
              >
                Annulla
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#007B88] text-white text-[13.5px] font-medium rounded-sm hover:bg-[#00616B] transition-colors cursor-pointer"
              >
                Pubblica recensione
              </button>
            </div>
          </form>
        )}

        {/* Carousel cards with subtle prev/next controls */}
        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleReviews.map((review) => (
              <article
                key={review.id}
                className="bg-[#FFFFFF] border border-[#E2E5E1] p-7 flex flex-col justify-between min-h-[235px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <StarRating rating={review.rating} size="sm" />
                    <span className="text-[12px] text-[#667378] truncate">
                      {review.destination}
                    </span>
                  </div>
                  <h3
                    className="text-[1.15rem] font-semibold text-[#20292C] leading-snug mb-2.5"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {review.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.65] text-[#525E62]">
                    {review.comment}
                  </p>
                </div>

                <footer className="mt-6 pt-4 border-t border-[#ECEEEB] flex items-center justify-between gap-3 text-[12.5px]">
                  <span className="font-medium text-[#20292C] truncate">{review.author}</span>
                  <span className="text-[#667378] shrink-0">{review.dateLabel}</span>
                </footer>
              </article>
            ))}
          </div>

          {/* Bottom navigation & quiet rating summary */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-5">
            <p className="text-[13px] text-[#525E62] tabular-nums">
              Valutazione media{' '}
              <strong className="font-medium text-[#20292C]">
                {averageRating.toFixed(1)} su 5
              </strong>{' '}
              basata su {reviews.length}{' '}
              {reviews.length === 1 ? 'esperienza condivisa' : 'esperienze condivise'}.
            </p>

            {reviews.length > visibleDesktop && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={safeStart === 0}
                  aria-label="Recensioni precedenti"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#D5DAD5] bg-white text-[#20292C] hover:border-[#007B88] hover:text-[#007B88] disabled:opacity-35 disabled:hover:border-[#D5DAD5] disabled:hover:text-[#20292C] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={safeStart >= maxStart}
                  aria-label="Recensioni successive"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#D5DAD5] bg-white text-[#20292C] hover:border-[#007B88] hover:text-[#007B88] disabled:opacity-35 disabled:hover:border-[#D5DAD5] disabled:hover:text-[#20292C] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
