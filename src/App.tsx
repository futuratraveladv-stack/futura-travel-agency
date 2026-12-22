import { useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  BRAND_VALUES,
  DESTINATIONS,
  EXPERIENCES,
  HERO_IMAGE,
  JOURNEY_STEPS,
  SUSTAINABILITY_PILLARS,
  type ContinentId,
  type DestinationItem,
} from './data/travelData';
import { Header } from './components/Header';
import { FuturaLogo } from './components/FuturaLogo';
import { SafeImage } from './components/SafeImage';
import { DestinationModal } from './components/DestinationModal';
import { ContactSection } from './components/ContactSection';
import { HeroSearch } from './components/HeroSearch';
import {
  ReviewsSection,
  getRatingLabel,
  type ReviewItem,
} from './components/ReviewsSection';
import { StarRating } from './components/StarRating';
import { BrochureBook } from './components/BrochureBook';
import { FuturaConcierge } from './components/FuturaConcierge';

const REVIEWS_STORAGE_KEY = 'futura_reviews_v1';

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Chiara Moretti',
    rating: 5,
    destination: 'Giappone',
    title: 'Silenzio, bellezza e organizzazione impeccabile',
    comment:
      'Ogni tappa tra Kyoto e le Alpi giapponesi è stata pensata con una sensibilità rara. I ryokan scelti ci hanno fatto sentire accolti lontano dai percorsi affollati.',
    dateLabel: 'Novembre 2026',
  },
  {
    id: 'rev-2',
    author: 'Matteo Ferretti',
    rating: 5,
    destination: 'Botswana',
    title: 'Un safari autentico oltre ogni aspettativa',
    comment:
      'Guide naturalistiche straordinarie e campi tendati perfettamente integrati nella savana. L’assistenza discreta prima e durante il viaggio ci ha dato totale serenità.',
    dateLabel: 'Ottobre 2026',
  },
  {
    id: 'rev-3',
    author: 'Elena e Davide Conti',
    rating: 5,
    destination: 'Polinesia Francese',
    title: 'Il viaggio di nozze che sognavamo',
    comment:
      'Ritmo rilassato, privacy assoluta e attenzione sincera all’ambiente marino. Ogni trasferimento era coordinato al minuto senza mai percepire fretta.',
    dateLabel: 'Settembre 2026',
  },
  {
    id: 'rev-4',
    author: 'Federico Santoro',
    rating: 5,
    destination: 'Oman',
    title: 'Consulenza sartoriale dall’inizio al rientro',
    comment:
      'Dalle montagne del Jabal Akhdar alle notti nel deserto, abbiamo vissuto un Medio Oriente luminoso, sicuro e sorprendente. Ripartiremmo con FUTURA domani.',
    dateLabel: 'Agosto 2026',
  },
  {
    id: 'rev-5',
    author: 'Sofia Rinaldi',
    rating: 4,
    destination: 'Patagonia',
    title: 'Paesaggi grandiosi e grande cura logistica',
    comment:
      'Spostarsi tra ghiacciai ed estancias con connessioni private e rifugi caldi e sostenibili ha reso un itinerario impegnativo piacevole e fluido.',
    dateLabel: 'Luglio 2026',
  },
];

type ContinentFilter = 'tutte' | ContinentId;

const CONTINENT_FILTERS: { id: ContinentFilter; label: string }[] = [
  { id: 'tutte', label: 'Tutte' },
  { id: 'europa', label: 'Europa' },
  { id: 'africa', label: 'Africa' },
  { id: 'asia', label: 'Asia' },
  { id: 'america', label: 'America' },
  { id: 'oceania', label: 'Oceania' },
  { id: 'medio-oriente', label: 'Medio Oriente' },
];

export default function App() {
  const [continentFilter, setContinentFilter] = useState<ContinentFilter>('tutte');
  const [selectedDestination, setSelectedDestination] = useState<DestinationItem | null>(null);
  const [activeExperienceId, setActiveExperienceId] = useState<string>(EXPERIENCES[0].id);

  const [prefillDestination, setPrefillDestination] = useState<string>('');
  const [prefillExperience, setPrefillExperience] = useState<string>('');
  const [prefillNote, setPrefillNote] = useState<string>('');
  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    try {
      const saved = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ReviewItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage access errors
    }
    return INITIAL_REVIEWS;
  });

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
      : 5;

  const handleAddReview = (payload: Omit<ReviewItem, 'id' | 'dateLabel'>) => {
    const newReview: ReviewItem = {
      ...payload,
      id: `rev-${Date.now()}`,
      dateLabel: new Date().toLocaleDateString('it-IT', {
        month: 'long',
        year: 'numeric',
      }),
    };
    const nextReviews = [newReview, ...reviews];
    setReviews(nextReviews);
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(nextReviews));
    } catch {
      // Ignore storage access errors
    }
  };

  const filteredDestinations =
    continentFilter === 'tutte'
      ? DESTINATIONS
      : DESTINATIONS.filter((item) => item.id === continentFilter);

  const activeExperience =
    EXPERIENCES.find((exp) => exp.id === activeExperienceId) ?? EXPERIENCES[0];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePlanDestination = (destinationName: string) => {
    setSelectedDestination(null);
    setPrefillDestination(destinationName);
    setTimeout(() => scrollToSection('contatti'), 80);
  };

  const handlePlanExperience = (experienceTitle: string) => {
    setPrefillExperience(experienceTitle);
    scrollToSection('contatti');
  };

  const handleSelectExperienceFromSearch = (experienceId: string) => {
    setActiveExperienceId(experienceId);
    scrollToSection('esperienze');
  };

  const handleRequestCustomDestination = (query: string) => {
    setPrefillNote(
      `Vorrei ricevere una proposta di viaggio su misura per: ${query}.`
    );
    scrollToSection('contatti');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#20292C]">
      <Header onNavigateContact={() => scrollToSection('contatti')} />

      <main>
        {/* 1. HOME / HERO */}
        <section
          id="home"
          className="relative min-h-[86svh] lg:min-h-[92svh] flex items-center justify-center bg-[#182124] z-20"
        >
          {/* Background media clipped independently so search dropdown is never clipped */}
          <div className="absolute inset-0 overflow-hidden">
            <SafeImage
              src={HERO_IMAGE}
              alt="Laguna di Venezia all’alba con la Basilica di Santa Maria della Salute, taxi d’acqua in legno e gondola"
              fallbackTitle="FUTURA Travel Agency"
              loading="eager"
              className="w-full h-full object-cover object-center"
            />
            {/* Measured editorial gradient scrim ensuring WCAG AA contrast */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#131A1D]/55 via-[#131A1D]/38 to-[#131A1D]/72"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1160px] mx-auto px-6 md:px-10 pt-28 pb-16 text-center">
            <div className="animate-fade-up">
              <p className="text-[13px] font-medium tracking-[0.06em] text-[#E6F2F4] mb-4">
                FUTURA Travel Agency · Viaggi su misura nel mondo
              </p>
              <h1 className="text-[clamp(2.6rem,5.4vw,4.5rem)] font-normal text-[#F7F7F4] leading-[1.06] tracking-[-0.01em] max-w-3xl mx-auto mb-4">
                Dove vuoi andare?
              </h1>
              <p className="text-[16px] md:text-[17.5px] leading-[1.6] text-[#F7F7F4]/92 max-w-[54ch] mx-auto mb-9 font-normal">
                Il mondo, oltre ogni aspettativa. Esperienze esclusive, autentiche e responsabili
                progettate con cura nei sei continenti.
              </p>

              <HeroSearch
                onSelectDestination={(dest) => setSelectedDestination(dest)}
                onSelectExperience={handleSelectExperienceFromSearch}
                onRequestCustomDestination={handleRequestCustomDestination}
              />

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[13.5px] font-medium">
                <button
                  type="button"
                  onClick={() => scrollToSection('contatti')}
                  className="editorial-link text-[#F7F7F4] hover:text-white py-1.5 whitespace-nowrap cursor-pointer"
                >
                  Ti aiutiamo a scegliere
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
                <span aria-hidden="true" className="hidden sm:inline text-white/40">
                  ·
                </span>
                <a
                  href="#destinazioni"
                  className="editorial-link text-[#E6F2F4] hover:text-white py-1.5 whitespace-nowrap"
                >
                  Esplora i continenti
                  <ArrowDownRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SLIM HERO TRUST & RATING STRIP */}
        <div className="bg-[#FFFFFF] border-b border-[#E2E5E1]">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-4 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-8 text-[13.5px] text-[#394549]">
            <a
              href="#destinazioni"
              className="editorial-link hover:text-[#007B88] transition-colors whitespace-nowrap"
            >
              6 continenti · Oltre 40 partner locali verificati
            </a>

            <a
              href="#recensioni"
              className="inline-flex items-center gap-2.5 hover:text-[#007B88] transition-colors whitespace-nowrap"
            >
              <span className="font-semibold text-[#20292C]">
                {getRatingLabel(averageRating)}
              </span>
              <span className="tabular-nums text-[#525E62]">
                {averageRating.toFixed(1)} su 5
              </span>
              <StarRating rating={averageRating} size="sm" />
              <span className="hidden sm:inline text-[#667378] tabular-nums">
                ({reviews.length})
              </span>
            </a>

            <a
              href="#sostenibilita"
              className="editorial-link hover:text-[#007B88] transition-colors whitespace-nowrap"
            >
              Assistenza 24/7 &amp; viaggi su misura
            </a>
          </div>
        </div>

        {/* 2. DESTINAZIONI */}
        <section id="destinazioni" className="py-24 md:py-32 bg-[#F7F7F4]">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 md:mb-14">
              <div className="max-w-xl">
                <p className="text-[12.5px] font-medium text-[#007B88] tracking-[0.04em] mb-3">
                  Destinazioni nei sei continenti
                </p>
                <h2 className="text-[clamp(2.15rem,3.6vw,3.15rem)] font-normal leading-[1.1] text-[#20292C]">
                  Luoghi scelti per autenticità, luce e silenzio
                </h2>
              </div>

              {/* Clean interactive continent filter bar */}
              <div
                role="tablist"
                aria-label="Filtra destinazioni per continente"
                className="flex flex-wrap items-center gap-1 border-b border-[#E2E5E1] pb-2"
              >
                {CONTINENT_FILTERS.map((filter) => {
                  const isActive = continentFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setContinentFilter(filter.id)}
                      className={`relative px-3.5 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#007B88]'
                          : 'text-[#525E62] hover:text-[#20292C]'
                      }`}
                    >
                      {filter.label}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-3.5 right-3.5 -bottom-[9px] h-[2px] bg-[#007B88]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`grid gap-x-8 gap-y-12 ${
                filteredDestinations.length === 1
                  ? 'grid-cols-1 max-w-2xl'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {filteredDestinations.map((item) => (
                <article
                  key={item.id}
                  onClick={() => setSelectedDestination(item)}
                  className="group cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E7EAE6] mb-5">
                    <SafeImage
                      src={item.image}
                      alt={`${item.name} — ${item.regionSubtitle}`}
                      fallbackTitle={item.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  <p className="text-[12.5px] text-[#5E6A6E] mb-1.5">
                    {item.regionSubtitle}
                  </p>
                  <div className="flex items-baseline justify-between gap-4 mb-2.5">
                    <h3 className="text-[1.95rem] font-normal text-[#20292C] leading-[1.15] group-hover:text-[#007B88] transition-colors">
                      {item.name}
                    </h3>
                    <span className="text-[12.5px] text-[#5E6A6E] tabular-nums shrink-0">
                      {item.duration}
                    </span>
                  </div>
                  <p className="text-[14.5px] leading-[1.65] text-[#525E62] mb-4 flex-1">
                    {item.shortDescription}
                  </p>

                  <div className="pt-3 border-t border-[#E2E5E1] flex items-center justify-between text-[13px] font-medium text-[#007B88]">
                    <span className="editorial-link">Scopri gli itinerari</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.6}
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. ESPERIENZE — Interactive Editorial Atelier */}
        <section
          id="esperienze"
          className="py-24 md:py-32 bg-[#FFFFFF] border-y border-[#E2E5E1]"
        >
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="max-w-2xl mb-14">
              <p className="text-[12.5px] font-medium text-[#007B88] tracking-[0.04em] mb-3">
                Le nostre esperienze
              </p>
              <h2 className="text-[clamp(2.15rem,3.6vw,3.15rem)] font-normal leading-[1.1] text-[#20292C] mb-4">
                Sette modi di abitare il mondo con profondità
              </h2>
              <p className="text-[15.5px] leading-[1.68] text-[#525E62]">
                Ogni itinerario combina stili diversi per adattarsi al vostro momento di vita: dal
                silenzio di un atollo remoto alle emozioni di un safari guidato da biologi.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              {/* Left 7 selectable themes */}
              <div
                role="tablist"
                aria-label="Tipologie di esperienza"
                className="lg:col-span-5 flex flex-col divide-y divide-[#E2E5E1] border-y border-[#E2E5E1]"
              >
                {EXPERIENCES.map((exp) => {
                  const isActive = exp.id === activeExperience.id;
                  return (
                    <button
                      key={exp.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActiveExperienceId(exp.id)}
                      className={`group py-5 flex items-baseline justify-between gap-4 text-left transition-colors cursor-pointer ${
                        isActive ? 'text-[#007B88]' : 'text-[#20292C] hover:text-[#007B88]'
                      }`}
                    >
                      <span className="flex items-baseline gap-4 min-w-0">
                        <span
                          className={`text-[12.5px] font-medium tabular-nums shrink-0 ${
                            isActive ? 'text-[#0488D9]' : 'text-[#738084]'
                          }`}
                        >
                          {exp.index}.
                        </span>
                        <span
                          className="text-[1.45rem] md:text-[1.6rem] font-normal leading-tight truncate"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {exp.title}
                        </span>
                      </span>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isActive
                            ? 'translate-x-0 opacity-100 text-[#007B88]'
                            : '-translate-x-1 opacity-0 group-hover:opacity-60 group-hover:translate-x-0'
                        }`}
                        strokeWidth={1.6}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Right editorial spotlight */}
              <div
                key={activeExperience.id}
                role="tabpanel"
                className="lg:col-span-7 flex flex-col justify-between bg-[#F7F7F4] border border-[#E2E5E1] animate-fade-up"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1D2629]">
                  <SafeImage
                    src={activeExperience.image}
                    alt={activeExperience.title}
                    fallbackTitle={activeExperience.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-7 sm:p-10 flex flex-col flex-1 justify-between gap-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#5E6A6E] mb-3">
                      <span className="text-[#007B88] font-medium">
                        {activeExperience.idealDestinations}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{activeExperience.duration}</span>
                    </div>

                    <h3 className="text-[2rem] md:text-[2.3rem] font-normal text-[#20292C] leading-[1.12] mb-2">
                      {activeExperience.title}
                    </h3>
                    <p className="text-[15px] italic text-[#007B88] mb-4" style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
                      {activeExperience.subtitle}
                    </p>
                    <p className="text-[15px] leading-[1.7] text-[#525E62] mb-6 max-w-[60ch]">
                      {activeExperience.description}
                    </p>

                    <ul className="space-y-2.5 text-[14px] text-[#3F4A4E]">
                      {activeExperience.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-2.5 w-3 h-[1px] bg-[#0488D9] shrink-0"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => handlePlanExperience(activeExperience.title)}
                      className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#007B88] text-white text-[13.5px] font-medium rounded-sm hover:bg-[#00616B] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Richiedi questa esperienza
                      <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. VIAGGI SU MISURA */}
        <section id="su-misura" className="py-24 md:py-32 bg-[#F7F7F4]">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-20">
              <div className="lg:col-span-5">
                <p className="text-[12.5px] font-medium text-[#007B88] tracking-[0.04em] mb-3">
                  Viaggi su misura
                </p>
                <h2 className="text-[clamp(2.15rem,3.6vw,3.15rem)] font-normal leading-[1.1] text-[#20292C] mb-6">
                  Dalla prima idea al rientro, un percorso interamente vostro
                </h2>
                <p className="text-[15.5px] leading-[1.7] text-[#525E62] max-w-[44ch] mb-8">
                  Non proponiamo pacchetti preconfezionati. Ogni itinerario prende forma come un
                  abito sartoriale: equilibrato, irripetibile e accompagnato da una cura umana
                  costante.
                </p>
                <button
                  type="button"
                  onClick={() => scrollToSection('contatti')}
                  className="inline-flex items-center gap-2.5 px-6 py-3 border border-[#007B88] text-[#007B88] text-[13.5px] font-medium rounded-sm hover:bg-[#007B88] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  Prenota una consulenza
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-12">
                {JOURNEY_STEPS.map((step) => (
                  <div key={step.number} className="pt-6 border-t border-[#D6DBD6]">
                    <span
                      className="block text-[2.25rem] font-normal text-[#0488D9] leading-none mb-4 tabular-nums"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {step.number}
                    </span>
                    <h3 className="text-[1.45rem] font-normal text-[#20292C] mb-2.5 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[14.5px] leading-[1.68] text-[#525E62]">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quiet full-width boutique benchmark strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-10 border-t border-[#E2E5E1]">
              <div>
                <p
                  className="text-[2.4rem] md:text-[2.85rem] font-normal text-[#20292C] leading-none mb-2 tabular-nums"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  6
                </p>
                <p className="text-[13px] text-[#525E62]">Continenti esplorati con referenti diretti</p>
              </div>
              <div>
                <p
                  className="text-[2.4rem] md:text-[2.85rem] font-normal text-[#20292C] leading-none mb-2 tabular-nums"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  24/7
                </p>
                <p className="text-[13px] text-[#525E62]">Assistenza concierge in ogni fuso orario</p>
              </div>
              <div>
                <p
                  className="text-[2.4rem] md:text-[2.85rem] font-normal text-[#20292C] leading-none mb-2 tabular-nums"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  100%
                </p>
                <p className="text-[13px] text-[#525E62]">Proposte ideate da zero su misura</p>
              </div>
              <div>
                <p
                  className="text-[2.4rem] md:text-[2.85rem] font-normal text-[#20292C] leading-none mb-2 tabular-nums"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  40+
                </p>
                <p className="text-[13px] text-[#525E62]">Partner locali indipendenti e verificati</p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. CHI SIAMO */}
        <section
          id="chi-siamo"
          className="py-24 md:py-32 bg-[#20292C] text-[#F7F7F4]"
        >
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between bg-[#F7F7F4] text-[#20292C] p-10 md:p-12">
                <div>
                  <FuturaLogo variant="dark" size="lg" />
                  <p
                    className="mt-8 text-[1.65rem] md:text-[1.95rem] font-normal leading-[1.32] text-[#20292C]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    “Non vendiamo destinazioni: custodiamo il tempo prezioso di chi sceglie di
                    scoprire il mondo con rispetto e meraviglia.”
                  </p>
                </div>
                <div className="mt-10 pt-6 border-t border-[#E2E5E1] text-[13px] text-[#525E62]">
                  La nostra filosofia · FUTURA Travel Agency
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-[12.5px] font-medium text-[#4CB1F0] tracking-[0.04em] mb-3">
                    Chi siamo
                  </p>
                  <h2 className="text-[clamp(2.15rem,3.5vw,3rem)] font-normal leading-[1.12] text-[#F7F7F4] mb-6">
                    Una boutique internazionale nata per un viaggio più consapevole
                  </h2>
                  <p className="text-[15.5px] leading-[1.75] text-[#D7E0E3] max-w-[60ch] mb-12">
                    FUTURA unisce l’eleganza della consulenza privata alla concretezza di una rete
                    globale costruita negli anni. Mettiamo le persone al centro di ogni scelta,
                    selezionando luoghi capaci di emozionare in modo genuino e lasciando che ogni
                    partenza diventi un incontro duraturo con la bellezza del pianeta.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 pt-8 border-t border-white/15">
                  {BRAND_VALUES.map((val) => (
                    <div key={val.title}>
                      <h3 className="text-[1.3rem] font-normal text-white mb-2">
                        {val.title}
                      </h3>
                      <p className="text-[14px] leading-[1.65] text-[#C8D4D8]">
                        {val.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* THE FUTURA BOOK — Brochure digitale 3D interattiva */}
        <BrochureBook />

        {/* 6. SICUREZZA E SOSTENIBILITÀ */}
        <section id="sostenibilita" className="py-24 md:py-32 bg-[#F7F7F4]">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 pb-8 border-b border-[#E2E5E1]">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#007B88] tracking-[0.04em] mb-3">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.6} />
                  Sicurezza e sostenibilità
                </div>
                <h2 className="text-[clamp(2.15rem,3.6vw,3.15rem)] font-normal leading-[1.1] text-[#20292C]">
                  Viaggiare sicuri, lasciare solo tracce leggere
                </h2>
              </div>
              <p className="text-[15px] leading-[1.68] text-[#525E62] max-w-[44ch]">
                La serenità di chi parte e l’integrità dei luoghi che ci accolgono sono due facce
                dello stesso impegno.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
              {SUSTAINABILITY_PILLARS.map((pillar, idx) => (
                <article key={pillar.title} className="flex flex-col justify-between pt-2">
                  <div>
                    <span className="block text-[12px] font-medium text-[#0488D9] tabular-nums mb-3">
                      0{idx + 1}.
                    </span>
                    <h3 className="text-[1.45rem] font-normal text-[#20292C] leading-snug mb-3">
                      {pillar.title}
                    </h3>
                    <p className="text-[14.5px] leading-[1.68] text-[#525E62]">
                      {pillar.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. RECENSIONI */}
        <ReviewsSection
          reviews={reviews}
          averageRating={averageRating}
          onAddReview={handleAddReview}
        />

        {/* 8. CONTATTI */}
        <ContactSection
          prefillDestination={prefillDestination}
          prefillExperience={prefillExperience}
          prefillNote={prefillNote}
        />
      </main>

      {/* QUIET LUXURY FOOTER */}
      <footer className="bg-[#20292C] text-[#F7F7F4] py-16 border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5">
              <FuturaLogo variant="light" size="md" />
              <p className="mt-4 text-[14.5px] leading-[1.65] text-[#C8D4D8] max-w-[38ch]">
                FUTURA — Il mondo, oltre ogni aspettativa. Viaggi di lusso discreto, autentici e
                responsabili progettati su misura.
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-[12.5px] font-medium text-[#4CB1F0] mb-4">Esplora</p>
              <nav aria-label="Collegamenti footer" className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-[13.5px] text-[#D7E0E3]">
                <a href="#destinazioni" className="hover:text-white transition-colors">
                  Destinazioni
                </a>
                <a href="#chi-siamo" className="hover:text-white transition-colors">
                  Chi siamo
                </a>
                <a href="#esperienze" className="hover:text-white transition-colors">
                  Esperienze
                </a>
                <a href="#sostenibilita" className="hover:text-white transition-colors">
                  Sostenibilità
                </a>
                <a href="#su-misura" className="hover:text-white transition-colors">
                  Viaggi su misura
                </a>
                <a href="#recensioni" className="hover:text-white transition-colors">
                  Recensioni
                </a>
                <a href="#contatti" className="hover:text-white transition-colors">
                  Contatti
                </a>
              </nav>
            </div>

            <div className="md:col-span-3">
              <p className="text-[12.5px] font-medium text-[#4CB1F0] mb-4">Contatto diretto</p>
              <a
                href="mailto:futuratraveladv@gmail.com"
                className="editorial-link text-[14px] text-[#F7F7F4] hover:text-[#4CB1F0] transition-colors mb-2"
              >
                futuratraveladv@gmail.com
              </a>
              <p className="text-[13px] text-[#B6C4C9] mt-2">
                Consulenza privata su appuntamento · Assistenza clienti 24/7
              </p>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12.5px] text-[#A8B7BC]">
            <span>© {new Date().getFullYear()} FUTURA Travel Agency. Tutti i diritti riservati.</span>
            <span>Turismo autentico, sicuro e responsabile</span>
          </div>
        </div>
      </footer>

      <DestinationModal
        destination={selectedDestination}
        onClose={() => setSelectedDestination(null)}
        onPlanDestination={handlePlanDestination}
      />

      <FuturaConcierge />
    </div>
  );
}
