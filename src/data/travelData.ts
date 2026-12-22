export const HERO_IMAGE = '/src/assets/images/hero_venice_lagoon_1797936760761.jpg';

export type ContinentId =
  | 'europa'
  | 'africa'
  | 'asia'
  | 'america'
  | 'oceania'
  | 'medio-oriente';

export interface DestinationItem {
  id: ContinentId;
  name: string;
  regionSubtitle: string;
  image: string;
  shortDescription: string;
  fullDescription: string;
  signatureRoutes: string[];
  bestSeason: string;
  duration: string;
  sustainabilityNote: string;
}

export interface ExperienceItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  idealDestinations: string;
  duration: string;
  image: string;
}

export interface JourneyStep {
  number: string;
  title: string;
  description: string;
}

export interface ValueItem {
  title: string;
  description: string;
}

export const DESTINATIONS: DestinationItem[] = [
  {
    id: 'europa',
    name: 'Europa',
    regionSubtitle: 'Dolomiti, Costiera Amalfitana e isole mediterranee',
    image: '/src/assets/images/dest_europe_dolomites_1797935063991.jpg',
    shortDescription:
      'Dimore alpine silenziose, borghi costieri accessibili via mare e itinerari d’arte pensati fuori dai flussi ordinari.',
    fullDescription:
      'Dalle vette calcaree delle Dolomiti ai promontori mediterranei più riservati, disegniamo percorsi europei che uniscono architettura contemporanea, ospitalità familiare d’eccellenza e accessi privati a musei, cantine storiche e riserve naturali.',
    signatureRoutes: [
      'Rifugi d’autore nelle Dolomiti e laghi alpini',
      'Navigazione privata lungo la Costiera Amalfitana e Capri',
      'Dimore storiche tra Toscana, Provenza e isole Cicladi',
    ],
    bestSeason: 'Maggio — Ottobre',
    duration: '6 — 12 giorni',
    sustainabilityNote:
      'Collaboriamo con strutture certificate a basso impatto energetico e produttori agricoli locali a filiera corta.',
  },
  {
    id: 'africa',
    name: 'Africa',
    regionSubtitle: 'Botswana, Namibia, Tanzania e riserve private',
    image: '/src/assets/images/dest_africa_safari_1797935063645.jpg',
    shortDescription:
      'Campi tendati intimi nel cuore della savana, guide esperte di conservazione e albe silenziose lontane dalle rotte battute.',
    fullDescription:
      'L’Africa di FUTURA privilegia le concessioni private a bassissima densità turistica, dove il ritmo della natura detta ogni giornata. Ogni safari sostiene programmi concreti di tutela della fauna e formazione delle comunità locali.',
    signatureRoutes: [
      'Delta dell’Okavango e riserve private del Botswana',
      'Dune di Sossusvlei e costa remota in Namibia',
      'Grandi migrazioni tra Serengeti e cratere del Ngorongoro',
    ],
    bestSeason: 'Giugno — Ottobre',
    duration: '9 — 14 giorni',
    sustainabilityNote:
      'Oltre l’80% dei lodge partner finanzia direttamente progetti antibracconaggio e scuole rurali locali.',
  },
  {
    id: 'asia',
    name: 'Asia',
    regionSubtitle: 'Giappone, Bhutan, Sri Lanka e Indonesia',
    image: '/src/assets/images/dest_asia_kyoto_1797935061988.jpg',
    shortDescription:
      'Ryokan nascosti nei giardini di Kyoto, monasteri himalayani e incontri autentici con maestri artigiani e tradizioni millenarie.',
    fullDescription:
      'Un viaggio in Asia è un equilibrio delicato tra contemplazione e scoperta. Costruiamo itinerari che aprono porte riservate: cerimonie del tè private, soggiorni termali sulle Alpi giapponesi, attraversamenti lenti tra valli sacre e risaie terrazzate.',
    signatureRoutes: [
      'Kyoto segreta, Kanazawa e le valli termali di Hakone',
      'Santuari e trekking dolci nel regno del Bhutan',
      'Piantagioni di tè e riserve costiere in Sri Lanka',
    ],
    bestSeason: 'Marzo — Maggio · Ottobre — Novembre',
    duration: '10 — 16 giorni',
    sustainabilityNote:
      'Scegliamo esclusivamente attività etiche con la fauna e guide residenti per preservare il tessuto culturale locale.',
  },
  {
    id: 'america',
    name: 'America',
    regionSubtitle: 'Patagonia, Ande, Costa Rica e Alaska',
    image: '/src/assets/images/dest_america_patagonia_1797935731168.jpg',
    shortDescription:
      'Ghiacciai australi, deserti d’alta quota ed ecolodge immersi nella foresta pluviale, esplorati con assoluta cura logistica.',
    fullDescription:
      'Dal silenzio verticale di Torres del Paine alle stelle del deserto di Atacama, fino ai fiordi incontaminati dell’Alaska, l’America offre spazi primordiali rari. I nostri esperti gestiscono ogni trasferimento privato per garantire comfort costante anche negli angoli più remoti.',
    signatureRoutes: [
      'Estancias e ghiacciai della Patagonia cilena e argentina',
      'Altipiano di Atacama e valle sacra delle Ande',
      'Ecolodge sostenibili nella foresta pluviale del Costa Rica',
    ],
    bestSeason: 'Novembre — Marzo (Sud) · Giugno — Settembre (Nord)',
    duration: '11 — 18 giorni',
    sustainabilityNote:
      'Supportiamo programmi di riforestazione andina e compensiamo integralmente gli spostamenti interni ove possibile.',
  },
  {
    id: 'oceania',
    name: 'Oceania',
    regionSubtitle: 'Polinesia Francese, Nuova Zelanda e Figi',
    image: '/src/assets/images/dest_oceania_island_1797935063844.jpg',
    shortDescription:
      'Lagune turchesi protette, ville sospese sull’acqua e paesaggi vulcanici verdi da vivere con lentezza e rispetto marino.',
    fullDescription:
      'Oltre l’immaginario classico del mare cristallino, l’Oceania custodisce ecosistemi marini fragili e culture ospitali straordinarie. Selezioniamo atolli privati e proprietà in Nuova Zelanda che coniugano privacy totale e tutela delle barriere coralline.',
    signatureRoutes: [
      'Atolli riservati di Bora Bora, Tetiaroa e Tuamotu',
      'Fiordi dell’Isola del Sud e vigneti in Nuova Zelanda',
      'Isole remote delle Figi con biologi marini dedicati',
    ],
    bestSeason: 'Maggio — Ottobre',
    duration: '10 — 15 giorni',
    sustainabilityNote:
      'I resort partner adottano vivai di corallo, desalinizzazione solare e politiche rigide di zero plastica monouso.',
  },
  {
    id: 'medio-oriente',
    name: 'Medio Oriente',
    regionSubtitle: 'Oman, Giordania e oasi architettoniche del deserto',
    image: '/src/assets/images/dest_middle_east_desert_1797935062297.jpg',
    shortDescription:
      'Canyon di arenaria al crepuscolo, ospitalità ancestrale e rifugi minimalisti scolpiti tra rocce millenarie e cieli stellati.',
    fullDescription:
      'Dalle montagne del Jabal Akhdar in Oman alle valli silenziose del Wadi Rum in Giordania, il Medio Oriente regala atmosfere sospese nel tempo. Ogni sosta unisce architettura essenziale, sicurezza impeccabile e incontri autentici.',
    signatureRoutes: [
      'Montagne verdi, forti storici e deserto in Oman',
      'Petra all’alba e campi sotto le stelle nel Wadi Rum',
      'Canyon di AlUla e coste incontaminate del Mar Rosso',
    ],
    bestSeason: 'Ottobre — Aprile',
    duration: '7 — 11 giorni',
    sustainabilityNote:
      'Valorizziamo artigiani, cooperative femminili locali e architetture passive costruite con materiali autoctoni.',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'viaggi-di-lusso',
    index: '01',
    title: 'Viaggi di lusso',
    subtitle: 'Eleganza essenziale, privacy assoluta e tempi distesi',
    description:
      'Per noi il vero lusso non ostenta: si riconosce nella silenziosa perfezione di un trasferimento, in una terrazza riservata al tramonto, nella qualità di un incontro autentico e nella libertà di non doversi occupare di nulla.',
    highlights: [
      'Accesso a ville private, dimore storiche e boutique hotel esclusivi',
      'Trasferimenti dedicati via auto, barca privata o aviazione leggera',
      'Concierge personale reperibile in ogni fuso orario',
    ],
    idealDestinations: 'Europa · Asia · Medio Oriente',
    duration: 'Su misura',
    image: '/src/assets/images/hero_amalfi_luxury_1797935061558.jpg',
  },
  {
    id: 'safari-esplorazioni',
    index: '02',
    title: 'Safari ed esplorazioni',
    subtitle: 'Natura incontaminata e osservazione rispettosa',
    description:
      'Accompagnati da naturalisti esperti, attraversiamo concessioni private e aree protette con piccoli campi tendati integrati nell’ambiente. Ogni spedizione lascia il segno nei ricordi, non sul territorio.',
    highlights: [
      'Safari a piedi, in mokoro e osservazione fotografica privata',
      'Campi eco-sostenibili con poche suite e massima riservatezza',
      'Partecipazione facoltativa a progetti di conservazione faunistica',
    ],
    idealDestinations: 'Botswana · Tanzania · Namibia',
    duration: '9 — 14 giorni',
    image: '/src/assets/images/dest_africa_safari_1797935063645.jpg',
  },
  {
    id: 'mare-isole',
    index: '03',
    title: 'Mare e isole paradisiache',
    subtitle: 'Atolli protetti, acque cristalline e quiete marina',
    description:
      'Isole private, baie nascoste del Mediterraneo e lagune dell’Oceano Pacifico scelte per la purezza del mare, la tutela della barriera corallina e la distanza dal turismo di massa.',
    highlights: [
      'Ville sull’acqua e rifugi sulla spiaggia con accesso diretto al mare',
      'Escursioni in catamarano silenzioso e snorkeling con biologi marini',
      'Esperienze wellness ispirate alle tradizioni costiere locali',
    ],
    idealDestinations: 'Polinesia Francese · Maldive · Grecia',
    duration: '7 — 14 giorni',
    image: '/src/assets/images/dest_oceania_island_1797935063844.jpg',
  },
  {
    id: 'esperienze-culturali',
    index: '04',
    title: 'Esperienze culturali',
    subtitle: 'Arte, architettura e dialoghi con i custodi locali',
    description:
      'Apriamo le porte di botteghe artigiane, archivi privati, siti archeologici all’alba e dimore nobiliari. Ogni itinerario è raccontato da storici dell’arte, archeologi e guide che vivono quotidianamente la città.',
    highlights: [
      'Aperture straordinarie e visite serali a musei e palazzi storici',
      'Incontri privati con maestri ceramisti, calligrafi e architetti',
      'Percorsi letterari e musicali calibrati sulle vostre passioni',
    ],
    idealDestinations: 'Giappone · Italia · Giordania',
    duration: '6 — 12 giorni',
    image: '/src/assets/images/dest_asia_kyoto_1797935061988.jpg',
  },
  {
    id: 'natura-avventura',
    index: '05',
    title: 'Natura e avventura',
    subtitle: 'Grandi orizzonti vissuti con comfort e sicurezza',
    description:
      'Per chi desidera camminare su sentieri d’alta quota, attraversare ghiacciai australi o dormire sotto cieli limpidi senza rinunciare a rifugi curati e supporto logistico impeccabile.',
    highlights: [
      'Trekking panoramici guidati con attrezzatura tecnica selezionata',
      'Spedizioni dolci tra vette alpine, canyon e fiordi remoti',
      'Pernottamenti in ecolodge architettonici alimentati da energie rinnovabili',
    ],
    idealDestinations: 'Patagonia · Dolomiti · Nuova Zelanda',
    duration: '10 — 16 giorni',
    image: '/src/assets/images/dest_america_patagonia_1797935731168.jpg',
  },
  {
    id: 'viaggi-romantici',
    index: '06',
    title: 'Viaggi romantici',
    subtitle: 'Lune di miele e celebrazioni costruite intorno a voi',
    description:
      'Ogni anniversario o viaggio di nozze merita un ritmo intimo e indimenticabile. Alterniamo giornate di scoperta a pause riservate in luoghi di rara bellezza, curando ogni dettaglio con discrezione.',
    highlights: [
      'Cene private tra le dune, su terrazze alpine o in baie deserte',
      'Suite selezionate per panorama, silenzio e luce naturale',
      'Itinerari bilanciati senza ritmi frenetici né spostamenti superflui',
    ],
    idealDestinations: 'Oman · Costiera Amalfitana · Bora Bora',
    duration: '8 — 15 giorni',
    image: '/src/assets/images/dest_middle_east_desert_1797935062297.jpg',
  },
  {
    id: 'esperienze-gastronomiche',
    index: '07',
    title: 'Esperienze gastronomiche',
    subtitle: 'Sapori d’origine, cantine riservate e cucine d’autore',
    description:
      'Il territorio si conosce anche attraverso la tavola. Selezioniamo piccoli produttori vinicoli, tavole stellati essenziali, mercati all’alba e lezioni di cucina nelle dimore di chi custodisce le ricette locali.',
    highlights: [
      'Degustazioni verticali e incontri diretti con vignaioli indipendenti',
      'Tavoli riservati in ristoranti d’autore e osterie storiche autentiche',
      'Percorsi tra spezie, uliveti secolari e tradizioni gastronomiche locali',
    ],
    idealDestinations: 'Italia · Giappone · Francia',
    duration: '5 — 10 giorni',
    image: '/src/assets/images/dest_europe_dolomites_1797935063991.jpg',
  },
];

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    number: '01',
    title: 'Ascolto e visione',
    description:
      'Iniziamo con una conversazione dedicata per comprendere il vostro ritmo di viaggio, i desideri, le curiosità culturali e la stagione ideale.',
  },
  {
    number: '02',
    title: 'Progettazione sartoriale',
    description:
      'Disegniamo una proposta unica insieme ai nostri referenti locali, selezionando dimore, esperienze private e connessioni fluide senza tempi morti.',
  },
  {
    number: '03',
    title: 'Partenza senza pensieri',
    description:
      'Ricevete un dossier digitale e cartaceo chiaro e essenziale. Durante il viaggio il nostro team vigila con discrezione, disponibile 24 ore su 24.',
  },
  {
    number: '04',
    title: 'Rientro e memoria',
    description:
      'Al ritorno raccogliamo le vostre impressioni per affinare le future esplorazioni e confermare l’impatto positivo lasciato nelle comunità visitate.',
  },
];

export const BRAND_VALUES: ValueItem[] = [
  {
    title: 'Lusso discreto',
    description:
      'Rifuggiamo l’eccesso per celebrare il tempo di qualità, il silenzio, l’architettura autentica e l’ospitalità sincera.',
  },
  {
    title: 'Autenticità verificata',
    description:
      'Ogni struttura, guida ed esperienza viene conosciuta e selezionata personalmente dai nostri consulenti prima di entrare in un itinerario.',
  },
  {
    title: 'Affidabilità totale',
    description:
      'Protocolli di sicurezza chiari, coperture assicurative dedicate e assistenza diretta costante trasformano ogni imprevisto in serenità.',
  },
  {
    title: 'Cura dei dettagli',
    description:
      'Dal cuscino scelto in camera all’ora perfetta per la luce di un tramonto, progettiamo ogni momento con rigore artigianale.',
  },
];

export const SUSTAINABILITY_PILLARS: ValueItem[] = [
  {
    title: 'Sicurezza dei viaggiatori',
    description:
      'Monitoriamo costantemente condizioni locali, operatori aerei e standard sanitari. Ogni cliente dispone di una linea diretta di emergenza attiva 24/7 con referenti italiani e internazionali.',
  },
  {
    title: 'Tutela dell’ambiente',
    description:
      'Privilegiamo soggiorni alimentati da fonti rinnovabili, percorsi a basso impatto e iniziative che proteggono habitat marini, foreste e biodiversità.',
  },
  {
    title: 'Comunità locali al centro',
    description:
      'Lavoriamo con partner indipendenti, guide residenti e artigiani locali affinché il valore del viaggio rimanga stabilmente nei territori che ci ospitano.',
  },
  {
    title: 'Turismo responsabile e lento',
    description:
      'Incoraggiamo permanenze più lunghe, periodi di bassa stagionalità e itinerari rispettosi delle culture locali per contrastare il sovraffollamento turistico.',
  },
];
