import { useEffect, useState } from 'react';
import { ArrowRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import { DESTINATIONS, EXPERIENCES } from '../data/travelData';

interface SavedInquiry {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  destination: string;
  experience: string;
  period: string;
  travelers: string;
  message?: string;
  createdAt: string;
}

interface ContactSectionProps {
  prefillDestination: string;
  prefillExperience: string;
  prefillNote?: string;
}

const STORAGE_KEY = 'futura_saved_inquiries_v1';

export function ContactSection({
  prefillDestination,
  prefillExperience,
  prefillNote,
}: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState('Da definire insieme');
  const [experience, setExperience] = useState('Viaggi di lusso');
  const [period, setPeriod] = useState('');
  const [travelers, setTravelers] = useState('2 viaggiatori');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRecord, setSubmittedRecord] = useState<SavedInquiry | null>(null);
  const [recentInquiries, setRecentInquiries] = useState<SavedInquiry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedInquiry[];
        if (Array.isArray(parsed)) setRecentInquiries(parsed.slice(0, 3));
      }
    } catch {
      // Ignore storage access errors in restricted sandboxes
    }
  }, []);

  useEffect(() => {
    if (prefillDestination) {
      setDestination(prefillDestination);
      setSubmittedRecord(null);
    }
  }, [prefillDestination]);

  useEffect(() => {
    if (prefillExperience) {
      setExperience(prefillExperience);
      setSubmittedRecord(null);
    }
  }, [prefillExperience]);

  useEffect(() => {
    if (prefillNote) {
      setMessage(prefillNote);
      setDestination('Da definire insieme');
      setSubmittedRecord(null);
    }
  }, [prefillNote]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Inserisci il tuo nome e cognome.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailPattern.test(email.trim())) {
      nextErrors.email = 'Inserisci un indirizzo email valido.';
    }
    if (phone.trim() && !/^[+\d\s().-]{6,24}$/.test(phone.trim())) {
      nextErrors.phone = 'Verifica il formato del numero di telefono.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Raccontaci in poche righe che tipo di viaggio immagini.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const entry: SavedInquiry = {
      id: `FUT-${String(Date.now()).slice(-5)}`,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      destination,
      experience,
      period: period.trim() || 'Periodo flessibile',
      travelers,
      message: message.trim(),
      createdAt: new Date().toLocaleDateString('it-IT', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
    };

    setSubmittedRecord(entry);
    const updated = [entry, ...recentInquiries].slice(0, 3);
    setRecentInquiries(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage access errors
    }

    setFullName('');
    setEmail('');
    setPhone('');
    setPeriod('');
    setMessage('');
    setErrors({});
  };

  return (
    <section id="contatti" className="py-24 md:py-32 bg-[#FFFFFF] border-t border-[#E2E5E1]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left editorial intro */}
          <div className="lg:col-span-5">
            <p className="text-[12.5px] font-medium text-[#007B88] tracking-[0.04em] mb-4">
              Contatti e consulenza privata
            </p>
            <h2 className="text-[clamp(2.15rem,3.6vw,3.1rem)] font-normal leading-[1.1] text-[#20292C] mb-6">
              Iniziamo a disegnare il vostro prossimo orizzonte
            </h2>
            <p className="text-[15.5px] leading-[1.7] text-[#525E62] max-w-[46ch] mb-10">
              Ogni viaggio nasce da un dialogo personale. Condividete una prima idea: un nostro
              consulente dedicato vi ricontatterà entro 24 ore lavorative per approfondire ogni
              desiderio con la massima riservatezza.
            </p>

            <div className="space-y-6 pt-8 border-t border-[#E2E5E1]">
              <div className="flex items-start gap-4">
                <Mail className="w-4 h-4 text-[#007B88] mt-1 shrink-0" strokeWidth={1.6} />
                <div>
                  <span className="block text-[12.5px] text-[#5E6A6E] mb-0.5">Email diretta</span>
                  <a
                    href="mailto:futuratraveladv@gmail.com"
                    className="editorial-link text-[15px] font-medium text-[#20292C] hover:text-[#007B88] transition-colors"
                  >
                    futuratraveladv@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Phone className="w-4 h-4 text-[#007B88] mt-1 shrink-0" strokeWidth={1.6} />
                <div>
                  <span className="block text-[12.5px] text-[#5E6A6E] mb-0.5">
                    Consulenza su appuntamento
                  </span>
                  <span className="text-[15px] text-[#20292C] tabular-nums">
                    Lunedì — Sabato · 09:00 — 19:30
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="w-4 h-4 text-[#007B88] mt-1 shrink-0" strokeWidth={1.6} />
                <div>
                  <span className="block text-[12.5px] text-[#5E6A6E] mb-0.5">Riferimento</span>
                  <span className="text-[15px] text-[#20292C]">
                    Italia &amp; Concierge internazionale 24/7
                  </span>
                </div>
              </div>
            </div>

            {recentInquiries.length > 0 && (
              <div className="mt-12 pt-8 border-t border-[#E2E5E1]">
                <p className="text-[12.5px] font-medium text-[#5E6A6E] mb-4">
                  Richieste recenti salvate su questo dispositivo
                </p>
                <div className="space-y-3">
                  {recentInquiries.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 text-[13px] py-2 border-b border-[#ECEEEB]"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-[#20292C] truncate block">
                          {item.destination}
                        </span>
                        <span className="text-[#5E6A6E]">
                          {item.experience} · {item.createdAt}
                        </span>
                      </div>
                      <span className="text-[12px] text-[#007B88] font-medium tabular-nums shrink-0">
                        {item.id}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right bespoke inquiry form */}
          <div className="lg:col-span-7 bg-[#F7F7F4] p-7 sm:p-10 md:p-12 border border-[#E2E5E1]">
            {submittedRecord ? (
              <div className="py-6 animate-fade-up">
                <div className="inline-flex items-center gap-2 text-[#007B88] text-[13px] font-medium mb-4">
                  <Check className="w-4 h-4" strokeWidth={2} />
                  Richiesta registrata con successo
                </div>
                <h3 className="text-3xl font-normal text-[#20292C] mb-4">
                  Grazie, {submittedRecord.fullName}
                </h3>
                <p className="text-[15px] leading-[1.7] text-[#525E62] max-w-[56ch] mb-8">
                  Abbiamo ricevuto il vostro progetto di viaggio (riferimento{' '}
                  <strong className="font-medium text-[#20292C] tabular-nums">
                    {submittedRecord.id}
                  </strong>
                  ). Il nostro team analizzerà ogni dettaglio e vi risponderà all’indirizzo{' '}
                  <strong className="font-medium text-[#20292C]">{submittedRecord.email}</strong>.
                </p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 py-6 border-y border-[#E2E5E1] text-[14px] mb-8">
                  <div>
                    <dt className="text-[#5E6A6E] text-[12.5px] mb-0.5">Destinazione</dt>
                    <dd className="font-medium text-[#20292C]">{submittedRecord.destination}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5E6A6E] text-[12.5px] mb-0.5">Esperienza</dt>
                    <dd className="font-medium text-[#20292C]">{submittedRecord.experience}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5E6A6E] text-[12.5px] mb-0.5">Periodo indicativo</dt>
                    <dd className="font-medium text-[#20292C]">{submittedRecord.period}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5E6A6E] text-[12.5px] mb-0.5">Viaggiatori</dt>
                    <dd className="font-medium text-[#20292C]">{submittedRecord.travelers}</dd>
                  </div>
                  {submittedRecord.phone && (
                    <div className="sm:col-span-2">
                      <dt className="text-[#5E6A6E] text-[12.5px] mb-0.5">Telefono</dt>
                      <dd className="font-medium text-[#20292C]">{submittedRecord.phone}</dd>
                    </div>
                  )}
                  {submittedRecord.message && (
                    <div className="sm:col-span-2">
                      <dt className="text-[#5E6A6E] text-[12.5px] mb-0.5">
                        Desideri di viaggio e note aggiuntive
                      </dt>
                      <dd className="font-medium text-[#20292C] whitespace-pre-line">
                        {submittedRecord.message}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={`mailto:futuratraveladv@gmail.com?subject=${encodeURIComponent(
                      `Richiesta viaggio su misura — ${submittedRecord.destination} (${submittedRecord.id})`
                    )}&body=${encodeURIComponent(
                      [
                        'Buongiorno FUTURA,',
                        '',
                        `Riferimento: ${submittedRecord.id}`,
                        `Nome e cognome: ${submittedRecord.fullName}`,
                        `Email: ${submittedRecord.email}`,
                        `Telefono: ${submittedRecord.phone || 'Non indicato'}`,
                        `Destinazione: ${submittedRecord.destination}`,
                        `Esperienza: ${submittedRecord.experience}`,
                        `Periodo indicativo: ${submittedRecord.period}`,
                        `Viaggiatori: ${submittedRecord.travelers}`,
                        '',
                        'Desideri di viaggio e note aggiuntive:',
                        submittedRecord.message || 'Nessuna nota aggiuntiva',
                      ].join('\n')
                    )}`}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#007B88] text-white text-[13.5px] font-medium rounded-sm hover:bg-[#00616B] transition-colors whitespace-nowrap"
                  >
                    Invia copia via email
                    <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="px-4 py-3 text-[13.5px] font-medium text-[#20292C] hover:text-[#007B88] transition-colors cursor-pointer"
                  >
                    Nuova richiesta
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[13px] font-medium text-[#20292C] mb-2"
                    >
                      Nome e cognome *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Es. Chiara Lombardi"
                      autoComplete="name"
                      className={`w-full px-4 py-3 bg-white border text-[14.5px] text-[#20292C] placeholder:text-[#8E989B] rounded-sm transition-colors ${
                        errors.fullName
                          ? 'border-[#B42318]'
                          : 'border-[#D5DAD5] focus:border-[#007B88]'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-[12.5px] text-[#B42318]">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[13px] font-medium text-[#20292C] mb-2"
                    >
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nome@dominio.it"
                      autoComplete="email"
                      className={`w-full px-4 py-3 bg-white border text-[14.5px] text-[#20292C] placeholder:text-[#8E989B] rounded-sm transition-colors ${
                        errors.email
                          ? 'border-[#B42318]'
                          : 'border-[#D5DAD5] focus:border-[#007B88]'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-[12.5px] text-[#B42318]">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-[13px] font-medium text-[#20292C] mb-2"
                    >
                      Telefono (opzionale)
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+39 333 000 0000"
                      autoComplete="tel"
                      className={`w-full px-4 py-3 bg-white border text-[14.5px] text-[#20292C] placeholder:text-[#8E989B] rounded-sm transition-colors ${
                        errors.phone
                          ? 'border-[#B42318]'
                          : 'border-[#D5DAD5] focus:border-[#007B88]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-[12.5px] text-[#B42318]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-destination"
                      className="block text-[13px] font-medium text-[#20292C] mb-2"
                    >
                      Destinazione d’interesse
                    </label>
                    <select
                      id="contact-destination"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#D5DAD5] focus:border-[#007B88] text-[14.5px] text-[#20292C] rounded-sm transition-colors"
                    >
                      <option value="Da definire insieme">Da definire insieme</option>
                      {DESTINATIONS.map((item) => (
                        <option key={item.id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="sm:col-span-1">
                    <label
                      htmlFor="contact-experience"
                      className="block text-[13px] font-medium text-[#20292C] mb-2"
                    >
                      Tipo di esperienza
                    </label>
                    <select
                      id="contact-experience"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#D5DAD5] focus:border-[#007B88] text-[14.5px] text-[#20292C] rounded-sm transition-colors"
                    >
                      {EXPERIENCES.map((item) => (
                        <option key={item.id} value={item.title}>
                          {item.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-1">
                    <label
                      htmlFor="contact-period"
                      className="block text-[13px] font-medium text-[#20292C] mb-2"
                    >
                      Periodo indicativo
                    </label>
                    <input
                      id="contact-period"
                      type="text"
                      value={period}
                      onChange={(e) => setPeriod(e.target.value)}
                      placeholder="Es. Settembre 2027"
                      className="w-full px-4 py-3 bg-white border border-[#D5DAD5] focus:border-[#007B88] text-[14.5px] text-[#20292C] placeholder:text-[#8E989B] rounded-sm transition-colors"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label
                      htmlFor="contact-travelers"
                      className="block text-[13px] font-medium text-[#20292C] mb-2"
                    >
                      Viaggiatori
                    </label>
                    <select
                      id="contact-travelers"
                      value={travelers}
                      onChange={(e) => setTravelers(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#D5DAD5] focus:border-[#007B88] text-[14.5px] text-[#20292C] rounded-sm transition-colors"
                    >
                      <option value="1 viaggiatore">1 viaggiatore</option>
                      <option value="2 viaggiatori">2 viaggiatori</option>
                      <option value="3 — 4 viaggiatori">3 — 4 viaggiatori</option>
                      <option value="5+ viaggiatori / famiglia">5+ viaggiatori / famiglia</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[13px] font-medium text-[#20292C] mb-2"
                  >
                    I vostri desideri di viaggio *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Raccontateci il ritmo che preferite, eventuali occasioni speciali, passioni o tappe irrinunciabili..."
                    className={`w-full px-4 py-3 bg-white border text-[14.5px] text-[#20292C] placeholder:text-[#8E989B] rounded-sm transition-colors resize-y ${
                      errors.message
                        ? 'border-[#B42318]'
                        : 'border-[#D5DAD5] focus:border-[#007B88]'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-[12.5px] text-[#B42318]">{errors.message}</p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <p className="text-[12.5px] text-[#5E6A6E]">
                    Le informazioni sono trattate con la massima riservatezza.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#007B88] text-white text-[13.5px] font-medium tracking-[0.02em] rounded-sm hover:bg-[#00616B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Invia richiesta su misura
                    <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
