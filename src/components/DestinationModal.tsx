import { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { DestinationItem } from '../data/travelData';
import { SafeImage } from './SafeImage';

interface DestinationModalProps {
  destination: DestinationItem | null;
  onClose: () => void;
  onPlanDestination: (destinationName: string) => void;
}

export function DestinationModal({
  destination,
  onClose,
  onPlanDestination,
}: DestinationModalProps) {
  useEffect(() => {
    if (!destination) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [destination, onClose]);

  if (!destination) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#131A1D]/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="destination-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#F7F7F4] text-[#20292C] grid grid-cols-1 md:grid-cols-12 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi dettagli destinazione"
          className="absolute top-4 right-4 z-10 w-10 h-10 inline-flex items-center justify-center bg-[#F7F7F4]/90 text-[#20292C] hover:bg-white rounded-sm transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        {/* Left visual panel */}
        <div className="md:col-span-5 relative min-h-[240px] md:min-h-full">
          <SafeImage
            src={destination.image}
            alt={`${destination.name} — ${destination.regionSubtitle}`}
            fallbackTitle={destination.name}
            className="w-full h-full object-cover min-h-[260px]"
          />
        </div>

        {/* Right editorial details */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-7">
          <div>
            <p className="text-[12.5px] text-[#007B88] font-medium tracking-[0.04em] mb-2">
              {destination.regionSubtitle}
            </p>
            <h3
              id="destination-modal-title"
              className="text-4xl font-normal text-[#20292C] leading-[1.1] mb-4"
            >
              {destination.name}
            </h3>
            <p className="text-[15px] leading-[1.7] text-[#3F4A4E] mb-6">
              {destination.fullDescription}
            </p>

            {/* Unboxed metadata row */}
            <div className="grid grid-cols-2 gap-6 py-4 border-y border-[#E2E5E1] mb-6 text-[13px]">
              <div>
                <span className="block text-[#5E6A6E] mb-1">Stagione consigliata</span>
                <span className="font-medium text-[#20292C]">{destination.bestSeason}</span>
              </div>
              <div>
                <span className="block text-[#5E6A6E] mb-1">Durata suggerita</span>
                <span className="font-medium text-[#20292C] tabular-nums">
                  {destination.duration}
                </span>
              </div>
            </div>

            <div className="mb-6">
              <h4
                className="text-lg font-medium text-[#20292C] mb-3"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                Itinerari di firma
              </h4>
              <ul className="space-y-2.5 text-[14.5px] text-[#3F4A4E]">
                {destination.signatureRoutes.map((route) => (
                  <li key={route} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 w-3 h-[1px] bg-[#007B88] shrink-0"
                    />
                    <span>{route}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-[13.5px] leading-[1.6] text-[#525E62] pt-4 border-t border-[#E2E5E1]">
              <strong className="font-medium text-[#007B88]">Impegno responsabile:</strong>{' '}
              {destination.sustainabilityNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onPlanDestination(destination.name)}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#007B88] text-white text-[13.5px] font-medium rounded-sm hover:bg-[#00616B] transition-colors whitespace-nowrap cursor-pointer"
            >
              Progetta un viaggio in {destination.name}
              <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-[13.5px] font-medium text-[#525E62] hover:text-[#20292C] transition-colors px-2 py-2 cursor-pointer"
            >
              Torna alla selezione
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
