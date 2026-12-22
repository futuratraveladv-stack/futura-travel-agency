import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { FuturaLogo } from './FuturaLogo';

interface HeaderProps {
  onNavigateContact: () => void;
}

const NAV_LINKS = [
  { href: '#destinazioni', label: 'Destinazioni' },
  { href: '#esperienze', label: 'Esperienze' },
  { href: '#su-misura', label: 'Su misura' },
  { href: '#chi-siamo', label: 'Chi siamo' },
  { href: '#sostenibilita', label: 'Sostenibilità' },
];

export function Header({ onNavigateContact }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const headerClasses = scrolled
    ? 'bg-[#F7F7F4]/95 backdrop-blur-md border-b border-[#E2E5E1] text-[#20292C]'
    : 'bg-gradient-to-b from-[#13191B]/65 via-[#13191B]/25 to-transparent text-[#F7F7F4] border-b border-transparent';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${headerClasses}`}
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-offset-4"
          aria-label="FUTURA Travel Agency Home"
        >
          <FuturaLogo variant={scrolled ? 'dark' : 'light'} size="sm" />
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigazione principale"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`editorial-link text-[13.5px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors ${
                scrolled
                  ? 'text-[#394549] hover:text-[#007B88]'
                  : 'text-[#F7F7F4]/90 hover:text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA (plus accessible mobile menu toggle) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateContact}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-[13px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 rounded-sm transition-colors cursor-pointer ${
              scrolled
                ? 'bg-[#007B88] text-white hover:bg-[#00616B]'
                : 'bg-[#F7F7F4] text-[#20292C] hover:bg-white'
            }`}
          >
            Progetta il viaggio
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm cursor-pointer transition-colors ${
              scrolled
                ? 'text-[#20292C] hover:bg-[#20292C]/5'
                : 'text-white hover:bg-white/10'
            }`}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Chiudi menu' : 'Apri menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F7F7F4] border-b border-[#E2E5E1] text-[#20292C] px-6 pb-6 pt-3 shadow-lg">
          <nav aria-label="Menu mobile" className="flex flex-col divide-y divide-[#E2E5E1]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 text-[15px] font-medium text-[#20292C] hover:text-[#007B88] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateContact();
            }}
            className="mt-5 w-full py-3.5 px-5 bg-[#007B88] text-white text-[14px] font-medium rounded-sm hover:bg-[#00616B] transition-colors cursor-pointer"
          >
            Progetta il viaggio
          </button>
        </div>
      )}
    </header>
  );
}
