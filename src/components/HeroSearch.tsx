import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, MapPin, Search, X } from 'lucide-react';
import {
  DESTINATIONS,
  EXPERIENCES,
  type DestinationItem,
  type ExperienceItem,
} from '../data/travelData';

interface SearchResult {
  key: string;
  kind: 'destination' | 'experience';
  title: string;
  subtitle: string;
  searchText: string;
  destination?: DestinationItem;
  experience?: ExperienceItem;
}

interface HeroSearchProps {
  onSelectDestination: (destination: DestinationItem) => void;
  onSelectExperience: (experienceId: string) => void;
  onRequestCustomDestination: (query: string) => void;
}

// Curated destination & country keywords mapped to each continent so searches like "Giappone", "Maldive", "Petra" resolve immediately.
const EXTRA_KEYWORDS: Record<string, string[]> = {
  europa: [
    'italia',
    'francia',
    'grecia',
    'dolomiti',
    'costiera amalfitana',
    'amalfi',
    'capri',
    'toscana',
    'provenza',
    'cicladi',
    'santorini',
    'mediterraneo',
    'alpi',
    'montagna',
    'mare',
  ],
  africa: [
    'botswana',
    'okavango',
    'namibia',
    'sossusvlei',
    'tanzania',
    'serengeti',
    'ngorongoro',
    'savana',
    'safari',
    'zanzibar',
    'kenya',
    'sudafrica',
  ],
  asia: [
    'giappone',
    'kyoto',
    'tokyo',
    'kanazawa',
    'hakone',
    'bhutan',
    'himalaya',
    'sri lanka',
    'indonesia',
    'bali',
    'ryokan',
    'templi',
    'cultura',
  ],
  america: [
    'patagonia',
    'cile',
    'argentina',
    'torres del paine',
    'ande',
    'atacama',
    'costa rica',
    'alaska',
    'perù',
    'peru',
    'usa',
    'canada',
    'ghiacciai',
    'natura',
  ],
  oceania: [
    'polinesia',
    'polinesia francese',
    'bora bora',
    'tetiaroa',
    'tuamotu',
    'nuova zelanda',
    'figi',
    'fiji',
    'maldive',
    'atolli',
    'isole',
    'laguna',
    'mare',
  ],
  'medio-oriente': [
    'oman',
    'giordania',
    'petra',
    'wadi rum',
    'alula',
    'mar rosso',
    'jabal akhdar',
    'deserto',
    'dune',
    'arabia',
    'dubai',
    'qatar',
  ],
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function HeroSearch({
  onSelectDestination,
  onSelectExperience,
  onRequestCustomDestination,
}: HeroSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const catalog = useMemo<SearchResult[]>(() => {
    const destEntries: SearchResult[] = DESTINATIONS.map((dest) => ({
      key: `dest-${dest.id}`,
      kind: 'destination',
      title: dest.name,
      subtitle: dest.regionSubtitle,
      searchText: normalizeText(
        [
          dest.name,
          dest.regionSubtitle,
          dest.shortDescription,
          dest.signatureRoutes.join(' '),
          ...(EXTRA_KEYWORDS[dest.id] ?? []),
        ].join(' ')
      ),
      destination: dest,
    }));

    const expEntries: SearchResult[] = EXPERIENCES.map((exp) => ({
      key: `exp-${exp.id}`,
      kind: 'experience',
      title: exp.title,
      subtitle: exp.idealDestinations,
      searchText: normalizeText(
        [exp.title, exp.subtitle, exp.idealDestinations, exp.description].join(' ')
      ),
      experience: exp,
    }));

    return [...destEntries, ...expEntries];
  }, []);

  const results = useMemo(() => {
    const normalized = normalizeText(query);
    if (!normalized) {
      return catalog.slice(0, 6);
    }
    return catalog.filter((item) => item.searchText.includes(normalized)).slice(0, 7);
  }, [catalog, query]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const triggerResult = (item: SearchResult) => {
    setIsOpen(false);
    setQuery('');
    if (item.kind === 'destination' && item.destination) {
      onSelectDestination(item.destination);
    } else if (item.kind === 'experience' && item.experience) {
      onSelectExperience(item.experience.id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0 && query.trim()) {
      const selected = results[highlightedIndex] ?? results[0];
      triggerResult(selected);
      return;
    }
    if (!query.trim()) {
      setIsOpen(true);
      inputRef.current?.focus();
      return;
    }
    setIsOpen(false);
    onRequestCustomDestination(query.trim());
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        results.length ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const trimmedQuery = query.trim();

  return (
    <div ref={containerRef} className="relative w-full max-w-[780px] mx-auto text-left">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Cerca una destinazione o un’esperienza"
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 bg-[#FFFFFF] p-2 sm:pl-5 sm:pr-2 sm:py-2 rounded-md shadow-[0_18px_48px_rgba(16,24,27,0.28)] border border-white/60 transition-shadow focus-within:shadow-[0_20px_52px_rgba(0,123,136,0.28)]"
      >
        <div className="flex items-center flex-1 min-w-0 gap-3 px-2.5 sm:px-0 py-1.5 sm:py-0">
          <Search className="w-[18px] h-[18px] text-[#007B88] shrink-0" strokeWidth={1.8} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Cerca una destinazione, un paese o un'esperienza..."
            aria-label="Cerca una destinazione, un paese o un'esperienza"
            aria-expanded={isOpen}
            aria-controls="hero-search-listbox"
            autoComplete="off"
            className="w-full bg-transparent text-[15px] text-[#20292C] placeholder:text-[#667378] focus:outline-none truncate"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Cancella ricerca"
              className="p-1.5 text-[#738084] hover:text-[#20292C] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.8} />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#007B88] text-white text-[13.5px] font-medium tracking-[0.02em] rounded-sm hover:bg-[#0488D9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Cerca destinazione
        </button>
      </form>

      {/* Live suggestion dropdown */}
      {isOpen && (
        <div
          id="hero-search-listbox"
          role="listbox"
          aria-label="Suggerimenti di ricerca"
          className="absolute left-0 right-0 top-[calc(100%+10px)] z-30 bg-[#FFFFFF] border border-[#E2E5E1] rounded-md shadow-[0_22px_54px_rgba(16,24,27,0.22)] overflow-hidden animate-fade-up"
        >
          {results.length > 0 ? (
            <>
              <div className="px-5 py-2.5 bg-[#F7F7F4] border-b border-[#E2E5E1] text-[12px] font-medium text-[#5E6A6E]">
                {trimmedQuery
                  ? `Risultati per “${trimmedQuery}”`
                  : 'Destinazioni in evidenza'}
              </div>
              <ul className="max-h-[310px] overflow-y-auto divide-y divide-[#ECEEEB]">
                {results.map((item, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <li key={item.key} role="option" aria-selected={isHighlighted}>
                      <button
                        type="button"
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => triggerResult(item)}
                        className={`w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                          isHighlighted ? 'bg-[#F0F7F8]' : 'bg-white hover:bg-[#F7F7F4]'
                        }`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          {item.kind === 'destination' ? (
                            <MapPin
                              className="w-4 h-4 text-[#007B88] mt-1 shrink-0"
                              strokeWidth={1.6}
                            />
                          ) : (
                            <Compass
                              className="w-4 h-4 text-[#0488D9] mt-1 shrink-0"
                              strokeWidth={1.6}
                            />
                          )}
                          <div className="min-w-0">
                            <span className="block text-[14.5px] font-medium text-[#20292C] truncate">
                              {item.title}
                            </span>
                            <span className="block text-[12.5px] text-[#5E6A6E] truncate">
                              {item.kind === 'destination' ? 'Destinazione' : 'Esperienza'} ·{' '}
                              {item.subtitle}
                            </span>
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isHighlighted
                              ? 'text-[#007B88] translate-x-0.5'
                              : 'text-[#A0ACAF]'
                          }`}
                          strokeWidth={1.6}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-[14.5px] text-[#20292C] mb-1.5">
                Non abbiamo trovato un itinerario predefinito per{' '}
                <strong className="font-medium">“{trimmedQuery}”</strong>.
              </p>
              <p className="text-[13px] text-[#5E6A6E] mb-4">
                Ogni viaggio FUTURA è progettato da zero: possiamo realizzarlo su misura per voi.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onRequestCustomDestination(trimmedQuery);
                  setQuery('');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#007B88] text-white text-[13px] font-medium rounded-sm hover:bg-[#00616B] transition-colors cursor-pointer"
              >
                Richiedi un viaggio su misura
                <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
