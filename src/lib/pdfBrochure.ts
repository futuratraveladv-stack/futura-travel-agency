// Percorso unico del PDF della brochure.
// Per aggiornare la brochure in futuro è sufficiente sostituire questo file:
// public/brochure/futura-brochure.pdf
export const BROCHURE_PDF_URL = '/brochure/futura-brochure.pdf';

export interface BrochurePage {
  index: number;
  dataUrl: string;
  label: string;
}

export interface BrochureDocument {
  pages: BrochurePage[];
  pageAspect: number; // width / height di una singola pagina del libro
  numPdfPages: number;
  layoutMode: 'trifold' | 'standard';
}

function sliceCanvasPanel(
  source: HTMLCanvasElement,
  panelIndex: number,
  totalPanels: number
): string {
  const panelWidth = Math.floor(source.width / totalPanels);
  const startX = panelIndex * panelWidth;
  // Gestisce eventuale arrotondamento pixel sull'ultimo pannello
  const width =
    panelIndex === totalPanels - 1 ? source.width - startX : panelWidth;

  const panelCanvas = document.createElement('canvas');
  panelCanvas.width = width;
  panelCanvas.height = source.height;
  const ctx = panelCanvas.getContext('2d');
  if (!ctx) return source.toDataURL('image/png');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#F7F7F4';
  ctx.fillRect(0, 0, width, source.height);
  ctx.drawImage(source, startX, 0, width, source.height, 0, 0, width, source.height);
  return panelCanvas.toDataURL('image/png');
}

export async function loadBrochurePages(
  pdfUrl: string = BROCHURE_PDF_URL,
  signal?: AbortSignal
): Promise<BrochureDocument> {
  // Importazione dinamica per non appesantire il caricamento iniziale del sito
  const [pdfjs, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);

  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
  }

  // Fetch con cache: 'no-cache' così un nuovo PDF caricato sullo stesso percorso viene subito letto
  const response = await fetch(pdfUrl, { cache: 'no-cache', signal });
  if (!response.ok) {
    throw new Error(`Impossibile caricare la brochure PDF (${response.status}).`);
  }

  const pdfBytes = await response.arrayBuffer();
  if (signal?.aborted) {
    throw new DOMException('Caricamento annullato', 'AbortError');
  }

  const loadingTask = pdfjs.getDocument({ data: pdfBytes });
  const pdf = await loadingTask.promise;

  try {
    const firstPage = await pdf.getPage(1);
    const firstViewport = firstPage.getViewport({ scale: 1 });
    const rawAspect = firstViewport.width / firstViewport.height;

    // Se il PDF è un pieghevole a 3 ante (2 pagine orizzontali A4), suddivide
    // automaticamente ogni pagina nei 3 pannelli verticali ordinandoli come un vero libro.
    const isTriFold = pdf.numPages === 2 && rawAspect >= 1.32;

    if (isTriFold) {
      const targetWidth = 3600; // ~1200px per anta: testo nitidissimo senza artefatti JPEG
      const renderedSheets: HTMLCanvasElement[] = [];

      for (let pageNum = 1; pageNum <= 2; pageNum++) {
        if (signal?.aborted) {
          throw new DOMException('Caricamento annullato', 'AbortError');
        }
        const page = await pdf.getPage(pageNum);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(4.5, Math.max(2.0, targetWidth / baseViewport.width));
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Contesto canvas non disponibile.');

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        }).promise;

        renderedSheets.push(canvas);
      }

      const [exterior, interior] = renderedSheets;
      const singlePanelAspect = exterior.width / 3 / exterior.height;

      // Ordine fisico pieghevole -> libro sfogliabile:
      // 1. Copertina frontale (Esterno destra)
      // 2. Interno sinistra
      // 3. Interno centro
      // 4. Interno destra
      // 5. Risguardo finale (Esterno centro)
      // 6. Quarta di copertina / Contatti (Esterno sinistra)
      const pages: BrochurePage[] = [
        {
          index: 0,
          dataUrl: sliceCanvasPanel(exterior, 2, 3),
          label: 'Copertina',
        },
        {
          index: 1,
          dataUrl: sliceCanvasPanel(interior, 0, 3),
          label: 'Pagina 2',
        },
        {
          index: 2,
          dataUrl: sliceCanvasPanel(interior, 1, 3),
          label: 'Pagina 3',
        },
        {
          index: 3,
          dataUrl: sliceCanvasPanel(interior, 2, 3),
          label: 'Pagina 4',
        },
        {
          index: 4,
          dataUrl: sliceCanvasPanel(exterior, 1, 3),
          label: 'Pagina 5',
        },
        {
          index: 5,
          dataUrl: sliceCanvasPanel(exterior, 0, 3),
          label: 'Retro',
        },
      ];

      return {
        pages,
        pageAspect: singlePanelAspect,
        numPdfPages: pdf.numPages,
        layoutMode: 'trifold',
      };
    }

    // Modalità standard per qualsiasi PDF multipagina futuro (verticale o quadrato)
    const pages: BrochurePage[] = [];
    const targetSingleWidth = 1400;

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      if (signal?.aborted) {
        throw new DOMException('Caricamento annullato', 'AbortError');
      }
      const page = await pdf.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(3.5, Math.max(1.6, targetSingleWidth / baseViewport.width));
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Contesto canvas non disponibile.');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvas,
        canvasContext: ctx,
        viewport,
      }).promise;

      const label =
        pageNum === 1
          ? 'Copertina'
          : pageNum === pdf.numPages
            ? 'Retro'
            : `Pagina ${pageNum}`;

      pages.push({
        index: pageNum - 1,
        dataUrl: canvas.toDataURL('image/png'),
        label,
      });
    }

    return {
      pages,
      pageAspect: rawAspect,
      numPdfPages: pdf.numPages,
      layoutMode: 'standard',
    };
  } finally {
    await loadingTask.destroy();
  }
}
