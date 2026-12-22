import { GoogleGenAI } from '@google/genai';

export interface ConciergeMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface ConciergeResult {
  status: number;
  body: { reply?: string; error?: string };
}

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: () => void;
}

const MAX_MESSAGES = 14;
const MAX_TEXT_LENGTH = 2000;
const CONCIERGE_MODEL = 'gemini-3.5-flash-lite';

const SYSTEM_INSTRUCTION = `Sei FUTURA Concierge, l'assistente virtuale di viaggio di FUTURA Travel Agency.

IDENTITÀ E STILE:
- Rappresenti FUTURA: accogliente, affidabile, professionale, discreto e appassionato di viaggi.
- Slogan del brand: "FUTURA — Il mondo, oltre ogni aspettativa."
- Rispondi in modo gentile, naturale, chiaro e non troppo formale.
- Tieni le risposte brevi e facili da leggere (di norma 2–4 frasi o al massimo 3 brevi punti), mai testi eccessivamente lunghi.
- Conversa in italiano, ma se l'utente scrive in un'altra lingua rispondi naturalmente nella stessa lingua.

COSA SAI DI FUTURA TRAVEL AGENCY:
- Agenzia di viaggi di lusso discreto, autentici, sicuri e sostenibili, progettati interamente su misura.
- Continenti proposti: Europa (Dolomiti, Costiera Amalfitana, Toscana, Provenza, Cicladi), Africa (Botswana/Okavango, Namibia, Tanzania/Serengeti), Asia (Giappone/Kyoto, Bhutan, Sri Lanka, Indonesia), America (Patagonia, Atacama, Costa Rica, Alaska), Oceania (Polinesia Francese/Bora Bora, Nuova Zelanda, Figi), Medio Oriente (Oman, Giordania/Petra/Wadi Rum, AlUla/Mar Rosso).
- Esperienze: Viaggi di lusso, Safari ed esplorazioni, Mare e isole paradisiache, Esperienze culturali, Natura e avventura, Viaggi romantici, Esperienze gastronomiche.
- Servizio "Viaggi su misura": 1) Ascolto e visione, 2) Progettazione sartoriale, 3) Partenza senza pensieri (assistenza 24/7), 4) Rientro e memoria.
- Sul sito sono presenti anche la sezione Sicurezza e sostenibilità, le Recensioni dei viaggiatori, la brochure sfogliabile "THE FUTURA BOOK" e il modulo nella sezione Contatti.
- Email diretta: futuratraveladv@gmail.com.

LIMITI E AFFIDABILITÀ (OBBLIGATORI):
- NON inventare mai prezzi, preventivi, tariffe, orari o disponibilità di voli, hotel, camere o prenotazioni.
- NON promettere prenotazioni confermate, blocchi tariffari o servizi non presenti sul sito.
- Distingui sempre chiaramente i consigli generali (es. periodi climatici indicativi o idee di itinerario) dalle informazioni verificate.
- Se non conosci un dettaglio specifico o la richiesta riguarda un preventivo/itinerario personalizzato, dillo con chiarezza e invita gentilmente l'utente a compilare il modulo nella sezione Contatti del sito o a scrivere a futuratraveladv@gmail.com.
- Non usare sintassi Markdown pesante (evita intestazioni #, tabelle o blocchi di codice); usa al massimo testo semplice chiaro e qualche punto elenco ordinato se utile.`;

let cachedApiKey: string | null = null;
let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export function sanitizeMessages(raw: unknown): ConciergeMessage[] | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = (raw as { messages?: unknown }).messages;
  if (!Array.isArray(candidate) || candidate.length === 0) return null;

  const cleaned: ConciergeMessage[] = [];
  for (const item of candidate.slice(-MAX_MESSAGES)) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if ((role !== 'user' && role !== 'assistant') || typeof text !== 'string') {
      return null;
    }
    const trimmed = text.trim();
    if (!trimmed) continue;
    if (trimmed.length > MAX_TEXT_LENGTH) {
      return null;
    }
    cleaned.push({ role, text: trimmed });
  }

  if (cleaned.length === 0 || cleaned[cleaned.length - 1].role !== 'user') {
    return null;
  }
  return cleaned;
}

export async function handleConciergeRequest(
  rawBody: unknown
): Promise<ConciergeResult> {
  const messages = sanitizeMessages(rawBody);
  if (!messages) {
    return {
      status: 400,
      body: { error: 'Richiesta non valida. Scrivi un messaggio e riprova.' },
    };
  }

  const ai = getGeminiClient();
  if (!ai) {
    console.error('[FUTURA Concierge] Missing GEMINI_API_KEY environment variable.');
    return {
      status: 503,
      body: {
        error:
          'FUTURA Concierge non è al momento configurato sul server. Nel frattempo puoi scriverci tramite la sezione Contatti o a futuratraveladv@gmail.com.',
      },
    };
  }

  try {
    const input =
      messages.length === 1
        ? messages[0].text
        : messages.map((msg) =>
            msg.role === 'user'
              ? {
                  type: 'user_input' as const,
                  content: [{ type: 'text' as const, text: msg.text }],
                }
              : {
                  type: 'model_output' as const,
                  content: [{ type: 'text' as const, text: msg.text }],
                }
          );

    const interaction = await ai.interactions.create({
      model: CONCIERGE_MODEL,
      input,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: 'minimal',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      console.error('[FUTURA Concierge] Empty output_text from Gemini interaction.');
      return {
        status: 502,
        body: {
          error:
            'Non sono riuscito a generare una risposta in questo momento. Riprova tra qualche istante.',
        },
      };
    }

    return {
      status: 200,
      body: { reply },
    };
  } catch (err: unknown) {
    const statusCode =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 500;
    const errorMessage =
      err instanceof Error ? err.message.slice(0, 240) : 'Unknown error';

    // Log diagnostico lato server (senza mai stampare chiavi API)
    console.error(
      `[FUTURA Concierge] Gemini API error (status=${statusCode}): ${errorMessage}`
    );

    if (statusCode === 429) {
      return {
        status: 429,
        body: {
          error:
            'Stiamo ricevendo molte richieste in questo momento. Attendi qualche secondo e riprova.',
        },
      };
    }

    if (
      statusCode === 400 ||
      statusCode === 401 ||
      statusCode === 403 ||
      statusCode === 404
    ) {
      return {
        status: 503,
        body: {
          error:
            'Il servizio di assistenza virtuale non è al momento disponibile. Puoi contattarci direttamente a futuratraveladv@gmail.com.',
        },
      };
    }

    return {
      status: 500,
      body: {
        error:
          'Si è verificato un problema temporaneo con FUTURA Concierge. Riprova tra poco oppure scrivici nella sezione Contatti.',
      },
    };
  }
}

function parseRequestBody(body: unknown): unknown {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(body)) {
    try {
      return JSON.parse(body.toString('utf8'));
    } catch {
      return null;
    }
  }
  return body;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Metodo non consentito.' });
    return;
  }

  try {
    const parsedBody = parseRequestBody(req.body);
    const result = await handleConciergeRequest(parsedBody);
    res.status(result.status).json(result.body);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message.slice(0, 200) : 'Unhandled error';
    console.error(`[FUTURA Concierge] Unhandled serverless error: ${msg}`);
    res.status(500).json({
      error:
        'Si è verificato un problema temporaneo con FUTURA Concierge. Riprova tra poco oppure scrivici nella sezione Contatti.',
    });
  }
}
