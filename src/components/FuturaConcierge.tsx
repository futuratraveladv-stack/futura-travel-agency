import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  MessageCircle,
  Minus,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { FuturaLogo } from './FuturaLogo';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const INITIAL_GREETING: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Ciao! Sono FUTURA Concierge, il tuo assistente virtuale di viaggio. 🌍 Hai già una destinazione in mente oppure vuoi qualche consiglio per il tuo prossimo viaggio?',
};

const QUICK_PROMPTS = [
  'Dove andare ad ottobre?',
  'Consigliami un safari',
  'Come funziona un viaggio su misura?',
];

export function FuturaConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isMinimized, isOpen, isLoading, messages]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      const timer = window.setTimeout(() => textareaRef.current?.focus(), 140);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, isMinimized]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    // Esclude eventuali messaggi di errore precedenti e il saluto iniziale dalla cronologia API
    const apiMessages = nextMessages
      .filter((msg) => !msg.isError && msg.id !== 'welcome')
      .map((msg) => ({ role: msg.role, text: msg.text }));

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 28000);

    try {
      const response = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text:
              data.error ||
              'Il servizio non è momentaneamente disponibile. Puoi riprovare tra poco oppure contattarci a futuratraveladv@gmail.com.',
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply!,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Connessione momentaneamente non disponibile. Riprova tra qualche istante o scrivici nella sezione Contatti.',
          isError: true,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleResetChat = () => {
    setMessages([INITIAL_GREETING]);
    setInput('');
    textareaRef.current?.focus();
  };

  const handleGoToContact = () => {
    setIsMinimized(true);
    const el = document.getElementById('contatti');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');

  // Pulsante compatto in basso a destra quando chiuso o ridotto
  if (!isOpen || isMinimized) {
    return (
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40">
        {isOpen && isMinimized ? (
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            aria-label="Riapri FUTURA Concierge"
            className="inline-flex items-center gap-2.5 h-12 px-4 rounded-md bg-[#20292C] hover:bg-[#007B88] text-[#F7F7F4] shadow-[0_12px_30px_rgba(20,30,34,0.28)] border border-white/10 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#4CB1F0]" strokeWidth={1.8} />
            <span className="text-[13px] font-medium whitespace-nowrap">
              FUTURA Concierge
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setIsMinimized(false);
            }}
            aria-label="Apri la chat FUTURA Concierge"
            title="FUTURA Concierge"
            className="w-13 h-13 inline-flex items-center justify-center rounded-md bg-[#007B88] hover:bg-[#0488D9] text-white shadow-[0_12px_28px_rgba(0,123,136,0.32)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Chat FUTURA Concierge"
      className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-50 w-auto sm:w-[384px] h-[min(76vh,540px)] flex flex-col bg-[#F7F7F4] text-[#20292C] border border-[#D4DAD6] rounded-md shadow-[0_22px_58px_rgba(16,24,27,0.28)] overflow-hidden animate-fade-up"
    >
      {/* Intestazione elegante FUTURA */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#20292C] text-[#F7F7F4] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <FuturaLogo variant="light" showMarkOnly size="sm" />
          <div className="min-w-0">
            <h2
              className="text-[1.1rem] font-medium tracking-[0.03em] leading-none text-[#F7F7F4] truncate"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              FUTURA Concierge
            </h2>
            <p className="text-[11.5px] text-[#C8D4D8] mt-0.5 truncate">
              Assistente virtuale di viaggio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hasUserMessages && (
            <button
              type="button"
              onClick={handleResetChat}
              title="Nuova conversazione"
              aria-label="Avvia nuova conversazione"
              className="w-8 h-8 inline-flex items-center justify-center rounded-sm text-[#C8D4D8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.7} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            title="Riduci finestra"
            aria-label="Riduci chat"
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm text-[#C8D4D8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" strokeWidth={1.7} />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setIsMinimized(false);
            }}
            title="Chiudi chat"
            aria-label="Chiudi chat"
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm text-[#C8D4D8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>
      </div>

      {/* Area messaggi */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-3.5 py-2.5 text-[13.5px] leading-[1.58] whitespace-pre-line rounded-sm ${
                msg.role === 'user'
                  ? 'bg-[#007B88] text-white'
                  : msg.isError
                    ? 'bg-[#FFF5F4] border border-[#F0C7C2] text-[#7A271A]'
                    : 'bg-[#FFFFFF] border border-[#E2E5E1] text-[#20292C]'
              }`}
            >
              {msg.text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
                  <strong key={idx} className="font-semibold">
                    {part.slice(2, -2)}
                  </strong>
                ) : (
                  part
                )
              )}
            </div>
          </div>
        ))}

        {/* Suggerimenti rapidi iniziali */}
        {!hasUserMessages && !isLoading && (
          <div className="pt-1 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessage(prompt)}
                className="px-3 py-1.5 bg-white border border-[#D4DAD6] hover:border-[#007B88] text-[12px] text-[#394549] hover:text-[#007B88] rounded-sm transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Indicatore attesa risposta */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="px-3.5 py-2.5 bg-white border border-[#E2E5E1] text-[13px] text-[#5E6A6E] rounded-sm">
              Sto preparando un consiglio...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input messaggio */}
      <form
        onSubmit={handleFormSubmit}
        className="px-3.5 pt-3 pb-2.5 bg-white border-t border-[#E2E5E1] shrink-0"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Scrivi una domanda o un'idea di viaggio..."
            aria-label="Messaggio per FUTURA Concierge"
            disabled={isLoading}
            className="flex-1 max-h-24 px-3 py-2.5 bg-[#F7F7F4] border border-[#D5DAD5] focus:border-[#007B88] text-[13.5px] text-[#20292C] placeholder:text-[#738084] rounded-sm resize-none focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Invia messaggio"
            className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-sm bg-[#007B88] hover:bg-[#0488D9] text-white disabled:opacity-40 disabled:hover:bg-[#007B88] transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#667378]">
          <span>Consigli indicativi · AI</span>
          <button
            type="button"
            onClick={handleGoToContact}
            className="inline-flex items-center gap-1 text-[#007B88] hover:text-[#0488D9] font-medium transition-colors cursor-pointer"
          >
            Contatta l’agenzia
            <ArrowRight className="w-3 h-3" strokeWidth={1.7} />
          </button>
        </div>
      </form>
    </div>
  );
}
