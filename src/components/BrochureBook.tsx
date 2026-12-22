import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BROCHURE_PDF_URL,
  loadBrochurePages,
  type BrochureDocument,
  type BrochurePage,
} from '../lib/pdfBrochure';

interface BookLeaf {
  index: number;
  front: BrochurePage;
  back: BrochurePage | null;
}

function detect3DSupport(): boolean {
  if (typeof window === 'undefined') return true;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return false;
  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
    return CSS.supports('transform-style', 'preserve-3d');
  }
  return true;
}

export function BrochureBook() {
  const [doc, setDoc] = useState<BrochureDocument | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Desktop 3D spread state: currentLeaf ∈ [0 .. leafCount]
  // 0 = libro chiuso sulla copertina; leafCount = libro chiuso sul retro
  const [currentLeaf, setCurrentLeaf] = useState(0);
  const [turningLeaf, setTurningLeaf] = useState<number | null>(null);
  const turningTimerRef = useRef<number | null>(null);

  // Mobile single-page state: mobilePage ∈ [0 .. totalPages - 1]
  const [mobilePage, setMobilePage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1280);
  const [supports3D, setSupports3D] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const sectionRef = useRef<HTMLElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const swipeStartY = useRef<number | null>(null);

  // Responsive viewport & 3D capability detection
  useEffect(() => {
    const updateEnv = () => {
      setViewportWidth(window.innerWidth);
      setIsMobile(window.innerWidth < 768);
      setSupports3D(detect3DSupport());
    };
    updateEnv();
    window.addEventListener('resize', updateEnv);
    return () => window.removeEventListener('resize', updateEnv);
  }, []);

  // Load PDF dynamically from public/brochure/futura-brochure.pdf
  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    loadBrochurePages(BROCHURE_PDF_URL, controller.signal)
      .then((loaded) => {
        if (!controller.signal.aborted) {
          setDoc(loaded);
          setCurrentLeaf(0);
          setMobilePage(0);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Impossibile aprire la brochure digitale in questo momento.'
        );
        setIsLoading(false);
      });

    return () => {
      controller.abort();
      if (turningTimerRef.current !== null) {
        window.clearTimeout(turningTimerRef.current);
      }
    };
  }, []);

  const leaves = useMemo<BookLeaf[]>(() => {
    if (!doc) return [];
    const pairs: BookLeaf[] = [];
    for (let i = 0; i < doc.pages.length; i += 2) {
      pairs.push({
        index: pairs.length,
        front: doc.pages[i],
        back: doc.pages[i + 1] ?? null,
      });
    }
    return pairs;
  }, [doc]);

  const leafCount = leaves.length;
  const totalPages = doc?.pages.length ?? 0;
  const isClosedFront = isMobile ? mobilePage === 0 : currentLeaf === 0;
  const isClosedBack = isMobile
    ? mobilePage === totalPages - 1
    : leafCount > 0 && currentLeaf === leafCount;

  const scheduleTurnClear = useCallback((leafIdx: number) => {
    setTurningLeaf(leafIdx);
    if (turningTimerRef.current !== null) {
      window.clearTimeout(turningTimerRef.current);
    }
    turningTimerRef.current = window.setTimeout(() => {
      setTurningLeaf(null);
    }, 840);
  }, []);

  const goNext = useCallback(() => {
    if (!doc) return;
    if (isMobile) {
      setMobilePage((prev) => Math.min(totalPages - 1, prev + 1));
      return;
    }
    if (currentLeaf < leafCount) {
      scheduleTurnClear(currentLeaf);
      setCurrentLeaf((prev) => Math.min(leafCount, prev + 1));
    }
  }, [currentLeaf, doc, isMobile, leafCount, scheduleTurnClear, totalPages]);

  const goPrev = useCallback(() => {
    if (!doc) return;
    if (isMobile) {
      setMobilePage((prev) => Math.max(0, prev - 1));
      return;
    }
    if (currentLeaf > 0) {
      scheduleTurnClear(currentLeaf - 1);
      setCurrentLeaf((prev) => Math.max(0, prev - 1));
    }
  }, [currentLeaf, doc, isMobile, scheduleTurnClear]);

  const openBook = useCallback(() => {
    if (!doc) return;
    if (isMobile) {
      setMobilePage(totalPages > 1 ? 1 : 0);
      return;
    }
    if (currentLeaf === 0 && leafCount > 0) {
      scheduleTurnClear(0);
      setCurrentLeaf(1);
    } else if (currentLeaf === leafCount) {
      scheduleTurnClear(0);
      setCurrentLeaf(0);
    }
  }, [currentLeaf, doc, isMobile, leafCount, scheduleTurnClear, totalPages]);

  const closeBook = useCallback(() => {
    if (!doc) return;
    if (isMobile) {
      setMobilePage(0);
      return;
    }
    if (currentLeaf > 0) {
      scheduleTurnClear(0);
      setCurrentLeaf(0);
    }
  }, [currentLeaf, doc, isMobile, scheduleTurnClear]);

  // Supporto frecce tastiera ed Esc quando il focus è nella sezione brochure
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'Escape' && !isClosedFront) {
      e.preventDefault();
      closeBook();
    }
  };

  // Gestione swipe touch / pointer su smartphone e tablet
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = e.clientX;
    swipeStartY.current = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null || swipeStartY.current === null) return;
    const dx = e.clientX - swipeStartX.current;
    const dy = e.clientY - swipeStartY.current;
    swipeStartX.current = null;
    swipeStartY.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  // Etichetta elegante della pagina corrente
  const statusLabel = useMemo(() => {
    if (!doc || totalPages === 0) return '';
    if (isMobile) {
      const page = doc.pages[mobilePage];
      if (!page) return '';
      if (mobilePage === 0) return `Copertina · 1 di ${totalPages}`;
      if (mobilePage === totalPages - 1) return `Retro · ${totalPages} di ${totalPages}`;
      return `Pagina ${mobilePage + 1} di ${totalPages}`;
    }
    if (currentLeaf === 0) return `Copertina · ${totalPages} pagine`;
    if (currentLeaf === leafCount) return `Retro · ${totalPages} pagine`;
    const leftNum = currentLeaf * 2;
    const rightNum = Math.min(totalPages, currentLeaf * 2 + 1);
    return leftNum === rightNum
      ? `Pagina ${leftNum} di ${totalPages}`
      : `Pagine ${leftNum}–${rightNum} di ${totalPages}`;
  }, [currentLeaf, doc, isMobile, leafCount, mobilePage, totalPages]);

  // Dimensioni ottiche generose basate sull'aspect ratio reale del PDF caricato
  // così ogni testo risulta subito leggibile anche senza aprire lo zoom
  const pageAspect = doc?.pageAspect ?? 0.47; // tri-fold A4: ~0.47 (verticale elegante)
  const availableSpreadWidth = Math.max(540, Math.min(920, viewportWidth - 150));
  const maxPageWidth = Math.floor(availableSpreadWidth / 2);
  const targetHeight = Math.round(
    Math.min(760, Math.max(560, maxPageWidth / Math.max(0.42, pageAspect)))
  );
  const pageWidthDesktop = Math.min(maxPageWidth, Math.round(targetHeight * pageAspect));
  const bookHeightDesktop = Math.round(pageWidthDesktop / pageAspect);

  // Calcolo traslazione orizzontale per centrare il libro chiuso o aperto
  const desktopBookTranslate =
    currentLeaf === 0
      ? 'translateX(-25%)'
      : currentLeaf === leafCount
        ? 'translateX(25%)'
        : 'translateX(0%)';

  const canGoPrev = isMobile ? mobilePage > 0 : currentLeaf > 0;
  const canGoNext = isMobile ? mobilePage < totalPages - 1 : currentLeaf < leafCount;

  // Fallback pulito se 3D non è supportato o prefers-reduced-motion è attivo
  const activeLeftPage =
    currentLeaf > 0 ? leaves[currentLeaf - 1]?.back ?? null : null;
  const activeRightPage =
    currentLeaf < leafCount ? leaves[currentLeaf]?.front ?? null : null;

  const openExpanded = useCallback(() => {
    setZoomLevel(1);
    setIsExpanded(true);
  }, []);

  const closeExpanded = useCallback(() => {
    setIsExpanded(false);
    setZoomLevel(1);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(2.2, Number((prev + 0.3).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => Math.max(1, Number((prev - 0.3).toFixed(2))));
  }, []);

  useEffect(() => {
    if (!isExpanded) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeExpanded();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomIn();
      } else if (e.key === '-') {
        e.preventDefault();
        handleZoomOut();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [closeExpanded, goNext, goPrev, handleZoomIn, handleZoomOut, isExpanded]);

  return (
    <section
      id="futura-book"
      ref={sectionRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="py-24 md:py-32 bg-[#FFFFFF] border-t border-[#E2E5E1] focus:outline-none overflow-x-clip"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10">
        {/* Intestazione editoriale */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <p className="text-[12.5px] font-medium text-[#007B88] tracking-[0.06em] mb-3">
            Brochure digitale interattiva
          </p>
          <h2 className="text-[clamp(2.2rem,3.8vw,3.35rem)] font-normal leading-[1.08] tracking-[0.06em] text-[#20292C] mb-4">
            THE FUTURA BOOK
          </h2>
          <p className="text-[16px] md:text-[17px] leading-[1.65] text-[#525E62]">
            Scopri il mondo FUTURA. Clicca sulla copertina per aprire il libro e sfogliare
            liberamente la nostra visione di viaggio.
          </p>
        </div>

        {/* Palcoscenico del libro */}
        <div
          className="relative rounded-sm bg-gradient-to-b from-[#F7F7F4] via-[#F2F4F2] to-[#ECEFE9] border border-[#E2E5E1] px-4 sm:px-8 py-12 md:py-16 select-none"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          {/* Pulsante Ingrandisci discreto in alto a destra */}
          {!isLoading && !error && doc && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openExpanded();
              }}
              aria-label="Ingrandisci brochure a schermo intero"
              className="absolute top-4 right-4 z-20 inline-flex items-center gap-2 px-3.5 py-2 bg-white/95 hover:bg-white text-[#20292C] hover:text-[#007B88] border border-[#D2D8D5] hover:border-[#007B88] rounded-sm text-[12.5px] font-medium shadow-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.7} />
              <span>Ingrandisci</span>
            </button>
          )}
          {/* Stato caricamento */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 md:py-24">
              <div
                className="relative bg-[#153C42] rounded-r-[4px] shadow-[0_24px_55px_rgba(20,30,34,0.22)] animate-pulse"
                style={{ width: 250, height: 420 }}
              >
                <div className="absolute inset-y-2 right-0 w-2 bg-[#F7F7F4]/80 rounded-r-[2px]" />
              </div>
              <p className="mt-6 text-[13.5px] text-[#525E62]">
                Preparazione della brochure interattiva...
              </p>
            </div>
          )}

          {/* Stato errore (con accesso garantito al PDF originale) */}
          {!isLoading && error && (
            <div className="max-w-lg mx-auto text-center py-12">
              <BookOpen className="w-8 h-8 text-[#007B88] mx-auto mb-4" strokeWidth={1.4} />
              <h3 className="text-[1.75rem] font-normal text-[#20292C] mb-2">
                Anteprima interattiva non disponibile
              </h3>
              <p className="text-[14.5px] text-[#525E62] mb-7">
                Puoi comunque consultare o scaricare la versione originale della brochure in PDF.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <a
                  href={BROCHURE_PDF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#007B88] text-white text-[13.5px] font-medium rounded-sm hover:bg-[#00616B] transition-colors"
                >
                  Apri PDF
                  <ExternalLink className="w-4 h-4" strokeWidth={1.6} />
                </a>
                <a
                  href={BROCHURE_PDF_URL}
                  download="FUTURA-Brochure.pdf"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#007B88] text-[#007B88] text-[13.5px] font-medium rounded-sm hover:bg-[#007B88] hover:text-white transition-colors"
                >
                  Scarica PDF
                  <Download className="w-4 h-4" strokeWidth={1.6} />
                </a>
              </div>
            </div>
          )}

          {/* Brochure pronta */}
          {!isLoading && !error && doc && (
            <div className="flex flex-col items-center">
              {/* --- VERSIONE MOBILE / TABLET (< 768px): pagina singola nitida con swipe --- */}
              {isMobile ? (
                <div className="w-full flex flex-col items-center">
                  <div className="relative w-full max-w-[400px]">
                    <div
                      onClick={() => (isClosedFront ? openBook() : goNext())}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isClosedFront) openBook();
                          else goNext();
                        }
                      }}
                      aria-label={
                        isClosedFront
                          ? 'Apri la brochure FUTURA'
                          : `Sfoglia brochure — ${statusLabel}`
                      }
                      className="relative w-full overflow-hidden rounded-[3px] bg-white shadow-[0_22px_50px_rgba(20,30,34,0.24)] border border-[#D9DFDC] cursor-pointer transition-transform duration-300 active:scale-[0.99]"
                      style={{ aspectRatio: `${pageAspect}` }}
                    >
                      <img
                        key={doc.pages[mobilePage]?.index}
                        src={doc.pages[mobilePage]?.dataUrl}
                        alt={doc.pages[mobilePage]?.label ?? 'Pagina brochure FUTURA'}
                        draggable={false}
                        className="w-full h-full object-cover animate-fade-up"
                      />
                      {/* Sottile bordo dorso a sinistra per effetto rilegatura */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-4 brochure-spine-shadow-right opacity-70"
                      />
                      {isClosedFront && (
                        <div className="absolute inset-x-0 bottom-5 flex justify-center pointer-events-none">
                          <span className="px-4 py-2 bg-[#20292C]/85 backdrop-blur-sm text-[#F7F7F4] text-[12px] font-medium tracking-[0.04em] rounded-sm shadow-md">
                            Tocca per aprire
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : supports3D ? (
                /* --- VERSIONE DESKTOP 3D REALISTICA --- */
                <div className="brochure-stage w-full flex justify-center items-center py-4">
                  <div
                    className="brochure-book relative"
                    style={{
                      width: pageWidthDesktop * 2,
                      height: bookHeightDesktop,
                      transform: desktopBookTranslate,
                    }}
                  >
                    {/* Ombra ambientale realistica proiettata dal libro sul piano */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-7 transition-all duration-700"
                      style={{
                        left: currentLeaf === 0 ? '52%' : currentLeaf === leafCount ? '4%' : '4%',
                        right: currentLeaf === 0 ? '4%' : currentLeaf === leafCount ? '52%' : '4%',
                        height: 36,
                        background:
                          'radial-gradient(ellipse at center, rgba(20, 30, 34, 0.30) 0%, rgba(20, 30, 34, 0.12) 48%, transparent 75%)',
                        filter: 'blur(8px)',
                      }}
                    />

                    {/* Spessore carta stack destro (quando ci sono pagine ancora da sfogliare) */}
                    {currentLeaf < leafCount && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[5px] bottom-[5px] rounded-r-[2px] border-y border-r border-[#CFD5D2] bg-gradient-to-l from-[#E8EBE7] via-[#F7F7F4] to-[#E2E6E2] transition-all duration-500"
                        style={{
                          left: '50%',
                          width: pageWidthDesktop + Math.max(4, (leafCount - currentLeaf) * 3.2),
                          zIndex: 0,
                        }}
                      />
                    )}

                    {/* Spessore carta stack sinistro (quando ci sono pagine già sfogliate) */}
                    {currentLeaf > 0 && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[5px] bottom-[5px] rounded-l-[2px] border-y border-l border-[#CFD5D2] bg-gradient-to-r from-[#E8EBE7] via-[#F7F7F4] to-[#E2E6E2] transition-all duration-500"
                        style={{
                          right: '50%',
                          width: pageWidthDesktop + Math.max(4, currentLeaf * 3.2),
                          zIndex: 0,
                        }}
                      />
                    )}

                    {/* Pagine / Fogli 3D sfogliabili */}
                    {leaves.map((leaf) => {
                      const isFlipped = leaf.index < currentLeaf;
                      const isTurning = turningLeaf === leaf.index;
                      const isFrontCoverClosed = leaf.index === 0 && currentLeaf === 0;

                      // Layering dinamico z-index per evitare intersezioni durante la rotazione
                      let zIndex = 1;
                      if (isTurning) {
                        zIndex = leafCount + 25;
                      } else if (isFlipped) {
                        zIndex = leaf.index + 1;
                      } else {
                        zIndex = leafCount - leaf.index + 1;
                      }

                      return (
                        <div
                          key={leaf.index}
                          className={`brochure-leaf absolute top-0 left-1/2 h-full ${
                            isFrontCoverClosed ? 'brochure-closed-cover' : ''
                          }`}
                          style={{
                            width: pageWidthDesktop,
                            transform: isFlipped ? 'rotateY(-180deg)' : 'rotateY(0deg)',
                            zIndex,
                          }}
                        >
                          {/* Faccia FRONTALE (pagina destra quando non girata) */}
                          <div
                            onClick={() => {
                              if (isFrontCoverClosed) openBook();
                              else goNext();
                            }}
                            role="button"
                            tabIndex={isFlipped ? -1 : 0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                if (isFrontCoverClosed) openBook();
                                else goNext();
                              }
                            }}
                            aria-label={
                              isFrontCoverClosed
                                ? 'Clicca per aprire la brochure FUTURA'
                                : `Pagina successiva (${leaf.front.label})`
                            }
                            className="brochure-face group absolute inset-0 overflow-hidden bg-white rounded-r-[3px] border border-[#DCE1DE] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25),0_4px_18px_rgba(20,30,34,0.12)] cursor-pointer"
                          >
                            <img
                              src={leaf.front.dataUrl}
                              alt={leaf.front.label}
                              draggable={false}
                              className="w-full h-full object-cover"
                            />

                            {/* Ombra piega dorsale sul lato sinistro */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-0 w-14 brochure-spine-shadow-right"
                            />

                            {/* Sottile riflesso carta */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/0 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            />

                            {/* Rilievo dorso rilegatura per copertina chiusa */}
                            {leaf.index === 0 && (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 left-0 w-[6px] bg-gradient-to-r from-[#0E262A]/55 via-[#1C474E]/20 to-transparent"
                              />
                            )}

                            {/* Discreto invito all'apertura sulla copertina chiusa */}
                            {isFrontCoverClosed && (
                              <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
                                <span className="inline-flex items-center gap-2 px-4 py-2 bg-[#F7F7F4]/95 text-[#20292C] text-[12px] font-medium tracking-[0.04em] rounded-sm shadow-lg transition-transform duration-300 group-hover:-translate-y-0.5">
                                  <BookOpen className="w-3.5 h-3.5 text-[#007B88]" strokeWidth={1.7} />
                                  Clicca per aprire
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Faccia POSTERIORE (pagina sinistra quando girata) */}
                          <div
                            onClick={goPrev}
                            role="button"
                            tabIndex={isFlipped ? 0 : -1}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                goPrev();
                              }
                            }}
                            aria-label={
                              leaf.back
                                ? `Pagina precedente (${leaf.back.label})`
                                : 'Pagina precedente'
                            }
                            className="brochure-face brochure-face-back group absolute inset-0 overflow-hidden bg-[#F7F7F4] rounded-l-[3px] border border-[#DCE1DE] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25),0_4px_18px_rgba(20,30,34,0.12)] cursor-pointer"
                          >
                            {leaf.back ? (
                              <img
                                src={leaf.back.dataUrl}
                                alt={leaf.back.label}
                                draggable={false}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-[#F7F7F4]" />
                            )}

                            {/* Ombra piega dorsale sul lato destro */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 right-0 w-14 brochure-spine-shadow-left"
                            />

                            {/* Sottile riflesso carta */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-tl from-transparent via-white/0 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* --- FALLBACK ELEGANTE 2D (no 3D / prefers-reduced-motion) --- */
                <div className="flex items-stretch justify-center gap-0 max-w-4xl mx-auto shadow-[0_18px_46px_rgba(20,30,34,0.18)] border border-[#DCE1DE] bg-white">
                  {activeLeftPage && (
                    <button
                      type="button"
                      onClick={goPrev}
                      className="relative overflow-hidden cursor-pointer border-r border-[#E2E5E1]"
                      style={{ width: pageWidthDesktop, height: bookHeightDesktop }}
                      aria-label={`Pagina precedente (${activeLeftPage.label})`}
                    >
                      <img
                        src={activeLeftPage.dataUrl}
                        alt={activeLeftPage.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  )}
                  {activeRightPage && (
                    <button
                      type="button"
                      onClick={() => (isClosedFront ? openBook() : goNext())}
                      className="relative overflow-hidden cursor-pointer"
                      style={{ width: pageWidthDesktop, height: bookHeightDesktop }}
                      aria-label={
                        isClosedFront
                          ? 'Apri la brochure FUTURA'
                          : `Pagina successiva (${activeRightPage.label})`
                      }
                    >
                      <img
                        src={activeRightPage.dataUrl}
                        alt={activeRightPage.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  )}
                </div>
              )}

              {/* Barra controlli intuitiva */}
              <div className="mt-12 md:mt-14 w-full max-w-3xl flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#DCE1DE]">
                {/* Azione apri/chiudi */}
                <div className="flex items-center gap-2 shrink-0">
                  {isClosedFront ? (
                    <button
                      type="button"
                      onClick={openBook}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#007B88] text-white text-[13px] font-medium rounded-sm hover:bg-[#00616B] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" strokeWidth={1.6} />
                      Apri il libro
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={closeBook}
                      className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#007B88] text-[#007B88] bg-white text-[13px] font-medium rounded-sm hover:bg-[#007B88] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.7} />
                      Chiudi libro
                    </button>
                  )}
                </div>

                {/* Navigazione pagine */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={!canGoPrev}
                    aria-label="Pagina precedente"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#D2D8D5] bg-white text-[#20292C] hover:border-[#007B88] hover:text-[#007B88] disabled:opacity-35 disabled:hover:border-[#D2D8D5] disabled:hover:text-[#20292C] transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
                  </button>

                  <span className="min-w-[148px] text-center text-[13px] font-medium text-[#20292C] tabular-nums">
                    {statusLabel}
                  </span>

                  <button
                    type="button"
                    onClick={goNext}
                    disabled={!canGoNext}
                    aria-label="Pagina successiva"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-full border border-[#D2D8D5] bg-white text-[#20292C] hover:border-[#007B88] hover:text-[#007B88] disabled:opacity-35 disabled:hover:border-[#D2D8D5] disabled:hover:text-[#20292C] transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={1.7} />
                  </button>
                </div>

                {/* Visualizza / Scarica PDF originale */}
                <div className="flex items-center gap-4 shrink-0">
                  <a
                    href={BROCHURE_PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link text-[13px] font-medium text-[#394549] hover:text-[#007B88] transition-colors whitespace-nowrap"
                  >
                    Visualizza PDF
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </a>
                  <span aria-hidden="true" className="text-[#C7CECB]">
                    ·
                  </span>
                  <a
                    href={BROCHURE_PDF_URL}
                    download="FUTURA-Brochure.pdf"
                    className="editorial-link text-[13px] font-medium text-[#007B88] hover:text-[#0488D9] transition-colors whitespace-nowrap"
                  >
                    Scarica PDF
                    <Download className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </a>
                </div>
              </div>

              <p className="mt-4 text-[12px] text-[#667378] text-center">
                {isMobile
                  ? 'Scorri lateralmente o tocca la pagina per sfogliare la brochure'
                  : 'Clicca sulle pagine o usa le frecce della tastiera per sfogliare · Esc per chiudere'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal di lettura ingrandita con zoom */}
      {isExpanded && doc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visualizzazione ingrandita THE FUTURA BOOK"
          className="fixed inset-0 z-50 flex flex-col bg-[#141B1E]/95 backdrop-blur-sm text-[#F7F7F4]"
          onClick={closeExpanded}
        >
          {/* Barra superiore */}
          <div
            className="flex items-center justify-between gap-4 px-4 sm:px-8 py-3.5 border-b border-white/10 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <span
                className="block text-[1.1rem] sm:text-[1.25rem] tracking-[0.06em] text-[#F7F7F4] truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                THE FUTURA BOOK
              </span>
              <span className="block text-[12px] text-[#C8D4D8] tabular-nums">
                {statusLabel}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoomLevel <= 1}
                aria-label="Riduci zoom"
                className="w-9 h-9 inline-flex items-center justify-center rounded-sm border border-white/20 text-[#F7F7F4] hover:border-[#38B6C4] hover:text-[#38B6C4] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomOut className="w-4 h-4" strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                title="Ripristina zoom al 100%"
                className="min-w-[54px] h-9 px-2 inline-flex items-center justify-center rounded-sm border border-white/15 text-[12.5px] font-medium tabular-nums text-[#F7F7F4] hover:border-[#38B6C4] transition-colors cursor-pointer"
              >
                {Math.round(zoomLevel * 100)}%
              </button>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoomLevel >= 2.2}
                aria-label="Aumenta zoom"
                className="w-9 h-9 inline-flex items-center justify-center rounded-sm border border-white/20 text-[#F7F7F4] hover:border-[#38B6C4] hover:text-[#38B6C4] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomIn className="w-4 h-4" strokeWidth={1.6} />
              </button>

              <a
                href={BROCHURE_PDF_URL}
                download="FUTURA-Brochure.pdf"
                aria-label="Scarica PDF"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-sm bg-[#007B88] hover:bg-[#0488D9] text-white text-[12.5px] font-medium transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={1.7} />
                Scarica PDF
              </a>

              <button
                type="button"
                onClick={closeExpanded}
                aria-label="Chiudi vista ingrandita"
                className="ml-1 w-9 h-9 inline-flex items-center justify-center rounded-sm border border-white/20 text-[#F7F7F4] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          {/* Area di lettura ingrandita con scorrimento quando zoom > 100% */}
          <div
            className="flex-1 overflow-auto flex p-4 sm:p-8"
            onClick={closeExpanded}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="m-auto shrink-0 flex items-stretch justify-center shadow-[0_24px_70px_rgba(0,0,0,0.45)] transition-all duration-200"
              style={{
                height: `calc(76vh * ${zoomLevel})`,
              }}
            >
              {isMobile ? (
                <img
                  key={`zoom-mobile-${mobilePage}`}
                  src={doc.pages[mobilePage]?.dataUrl}
                  alt={doc.pages[mobilePage]?.label ?? 'Pagina brochure'}
                  className="h-full w-auto max-w-none bg-white rounded-[2px]"
                  draggable={false}
                />
              ) : (
                <>
                  {activeLeftPage && (
                    <img
                      key={`zoom-left-${activeLeftPage.index}`}
                      src={activeLeftPage.dataUrl}
                      alt={activeLeftPage.label}
                      className="h-full w-auto max-w-none bg-white border-r border-[#DCE1DE]"
                      draggable={false}
                    />
                  )}
                  {activeRightPage && (
                    <img
                      key={`zoom-right-${activeRightPage.index}`}
                      src={activeRightPage.dataUrl}
                      alt={activeRightPage.label}
                      className="h-full w-auto max-w-none bg-white"
                      draggable={false}
                    />
                  )}
                </>
              )}
            </div>
          </div>

          {/* Barra inferiore di navigazione */}
          <div
            className="flex items-center justify-center gap-5 px-4 py-3.5 border-t border-white/10 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={goPrev}
              disabled={!canGoPrev}
              aria-label="Pagina precedente"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-white/20 text-[13px] font-medium text-[#F7F7F4] hover:border-[#38B6C4] hover:text-[#38B6C4] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
              Precedente
            </button>

            <span className="text-[13px] text-[#C8D4D8] tabular-nums hidden sm:inline">
              Frecce per sfogliare · + / − per zoom · Esc per chiudere
            </span>

            <button
              type="button"
              onClick={goNext}
              disabled={!canGoNext}
              aria-label="Pagina successiva"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-white/20 text-[13px] font-medium text-[#F7F7F4] hover:border-[#38B6C4] hover:text-[#38B6C4] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Successiva
              <ChevronRight className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
