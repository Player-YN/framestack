import type { MarketCopy } from "@/lib/markets";

const checked = "2026-12-11";

export const itArMarkets: MarketCopy[] = [
  {
    locale: "it",
    htmlLang: "it",
    ogLocale: "it_IT",
    path: "/it",
    nativeName: "Italiano",
    dir: "ltr",
    copyDay: checked,
    metaTitle: "Montaggio video AI per il mercato italiano: clip social, MCP e post-produzione",
    metaDescription:
      "Confronto operativo tra Klap, Vizard, DaVinci Resolve MCP, Kling AI e Captions (Mirage) basato sulle pagine ufficiali verificate il 2026-12-11. Nessuna classifica sponsorizzata.",
    heading: "Strumenti video AI per clip brevi, regia generativa e automazione in Italia",
    lede: "Estrarre clip verticali da un podcast, dirigere modifiche generative in cloud o collegare un agente AI alla timeline locale di DaVinci Resolve Studio sono flussi diversi con superfici di controllo differenti. Questa guida separa i casi d'uso reali senza stilare classifiche.",
    scenarioTitle: "Scenari coperti in questa pagina",
    scenario:
      "Redazioni, podcast studio e creatori italiani lavorano spesso su due binari distinti: trasformare registrazioni lunghe in clip verticali con sottotitoli e reframing automatico, oppure orchestrare montaggio, colore e generazione video tramite MCP, CLI e API.",
    criteriaTitle: "Criteri verificati",
    criteria: [
      "Punto di partenza del flusso: video parlato già girato, progetto DaVinci Resolve Studio locale o generazione/modifica tramite prompt.",
      "Superficie di controllo reale: editor web o mobile, REST API per pipeline automatiche, integrazioni no-code o server MCP per agenti AI.",
      "Piano gratuito vs costi a crediti o abbonamento: l'assenza di un prezzo pubblico nella scheda non equivale mai a gratuità.",
      "Separazione netta tra funzioni confermate nelle fonti ufficiali e aspetti non ancora verificati sul campo.",
    ],
    gapsTitle: "Limiti e dati non ancora coperti",
    gaps: [
      "Tutte le schede si basano su documentazione e pagine ufficiali dei produttori (in prevalenza in inglese), senza test comparativi su doppiaggio o dialetti regionali italiani.",
      "Non sono state verificate le condizioni IVA italiane, la fatturazione elettronica né i costi esatti in euro dei piani superiori.",
      "La presenza di un'API non implica automaticamente l'esistenza di un server MCP nativo: in questa selezione Klap, DaVinci Resolve MCP e Kling AI espongono MCP, mentre Vizard e Captions no.",
      "Questa sezione non è la traduzione di una pagina inglese o giapponese: raccoglie i cinque strumenti selezionati per questo mercato.",
    ],
    ui: {
      review: "Testi redatti a partire dalle pagine e dai repository ufficiali verificati il 2026-12-11. Revisione linguistica di un madrelingua non ancora eseguita.",
      sources: "Fonti ufficiali consultate",
      provenance: "Origine della verifica",
      query: "Ricerca",
      found: "Pagina individuata",
      verified: "Pagina ufficiale verificata",
      limits: "Limiti e aspetti non verificati",
      fits: "Flussi adatti",
      unfit: "Quando evitarlo",
      scenario: "Scenario d'uso",
      notRanking: "Questa non è una classifica: mette a confronto strumenti progettati per flussi e superfici di controllo diverse.",
      official: "Apri la pagina ufficiale",
      checked: `Verificato il ${checked}`,
      directoryEn: "Catalogo completo (EN)",
      directoryZh: "Catalogo completo (ZH)",
      menu: "Menu",
      choose: "Confronto e scelta",
      tools: "Strumenti analizzati in questo mercato",
      otherLocales: "Altri mercati",
      otherLocalesNote: "Ogni pagina di mercato è redatta in modo indipendente per il proprio contesto operativo, non come traduzione automatica.",
      home: "Panoramica",
    },
    tools: [
      {
        slug: "klap",
        brand: "Klap",
        officialUrl: "https://klap.app",
        metaTitle: "Klap per tagliare podcast e video lunghi in clip verticali con AI, API e MCP",
        metaDescription:
          "Analisi verificata di Klap: estrazione di TikTok, Reels e Shorts da video o URL con sottotitoli AI, smart reframing, API, server MCP e integrazioni no-code.",
        heading: "Klap: clip brevi da video lunghi con API, MCP e integrazioni no-code",
        lede: "Klap trasforma video lunghi, podcast e webinar in clip pronte per TikTok, Instagram Reels e YouTube Shorts, combinando sottotitoli automatici, reframing intelligente e un punteggio predittivo di viralità.",
        scenario:
          "Hai un'intervista o un webinar già registrato (file video o link) e vuoi ottenere in cloud estratti verticali con sottotitoli e inquadratura automatica sul parlante, collegando eventualmente il processo a Zapier, Make, n8n o a un agente MCP.",
        fits: [
          "Produzione ricorrente di Shorts, Reels e TikTok a partire da podcast, interviste o dirette lunghe.",
          "Flussi automatizzati che richiedono REST API, un server MCP dedicato o connettori no-code come Zapier, Make e n8n.",
          "Pipeline che necessitano export in MP4 o WebM (con supporto MOV documentato per l'API).",
        ],
        unfit: [
          "Montaggio multi-traccia di precisione o color grading professionale su timeline locale: in quel caso serve un NLE come DaVinci Resolve Studio.",
          "Progetti che richiedono la certezza di un piano gratuito permanente: nelle fonti verificate il modello è ad abbonamento e il free tier non risulta confermato.",
          "Generazione video da zero tramite prompt testuale o modifica generativa fotogramma per fotogramma.",
        ],
        facts: [
          {
            label: "Operazioni verificate",
            text: "Ritaglio automatico (clipping) da file video o URL, sottotitoli AI, smart reframing e indicatori di potenziale virale.",
          },
          {
            label: "Superfici di controllo",
            text: "Piattaforma cloud, REST API, server MCP e integrazioni no-code (Zapier, Make, n8n).",
          },
          {
            label: "Formati e output",
            text: "Export video in MP4 e WebM; la documentazione API cita anche il supporto MOV.",
          },
          {
            label: "Modello commerciale",
            text: "Abbonamento su klap.app/pricing. Nessun piano gratuito confermato nei dati raccolti; verificare le tariffe attuali prima dell'acquisto.",
          },
        ],
        limits: [
          "La qualità dei sottotitoli automatici sull'italiano parlato veloce o con termini tecnici va sempre rivista prima della pubblicazione.",
          "I dettagli sui costi per minuto dell'API e sugli eventuali limiti di durata non sono inclusi nei dati verificati del catalogo.",
        ],
        discovery: {
          query: "Klap clip verticali sottotitoli AI API MCP",
          queriedOn: checked,
          foundUrl: "https://klap.app",
          foundLabel: "Sito ufficiale Klap",
          foundNote: "La verifica è partita direttamente dal sito ufficiale del prodotto e dalla pagina prezzi, senza basarsi su classifiche affiliate di terze parti.",
          officialUrl: "https://klap.app/pricing",
          officialLabel: "Piani e prezzi ufficiali Klap",
          gap: "Non sono presenti recensioni editoriali indipendenti in italiano verificate in questa tornata; la valutazione resta ancorata alle specifiche ufficiali.",
        },
        sources: [
          {
            url: "https://klap.app",
            label: "Klap — Home ufficiale",
            note: "Ritaglio in un clic da video lunghi, podcast e webinar; sottotitoli AI, reframing, API, MCP e integrazioni Zapier/Make/n8n.",
          },
          {
            url: "https://klap.app/pricing",
            label: "Klap — Prezzi ufficiali",
            note: "Struttura ad abbonamento; nessuna conferma di piano gratuito nei dati verificati.",
          },
        ],
      },
      {
        slug: "vizard",
        brand: "Vizard",
        officialUrl: "https://vizard.ai",
        metaTitle: "Vizard per creare oltre 30 clip social da video lunghi via cloud, API e n8n",
        metaDescription:
          "Scheda verificata su Vizard: ritaglio automatico di video lunghi, sottotitoli AI, reframing, piano gratuito e workflow n8n preconfigurato via API.",
        heading: "Vizard: scomporre registrazioni lunghe in clip social e automazioni n8n",
        lede: "Vizard analizza video lunghi o URL per generare decine di clip verticali pronte per i social con sottotitoli automatici e reframing, offrendo anche un'API e un template n8n già pronto.",
        scenario:
          "Vuoi testare rapidamente l'estrazione automatica di clip da webinar o conferenze partendo da un piano gratuito, oppure integrare la generazione di Shorts in un flusso n8n tramite JSON.",
        fits: [
          "Team marketing che partono da registrazioni lunghe (file o URL) e puntano a produrre molte varianti brevi in pochi passaggi.",
          "Flussi no-code basati su n8n grazie al template preconfigurato e all'API dedicata alla generazione di Shorts.",
          "Chi desidera iniziare con un livello gratuito prima di passare a un abbonamento mensile o annuale.",
        ],
        unfit: [
          "Agenti AI che richiedono un endpoint MCP nativo: nei dati ufficiali verificati Vizard espone API e workflow n8n, non un server MCP.",
          "Scenari in cui serve modifica generativa della scena (rimozione oggetti, nuova illuminazione) o controllo locale di un NLE.",
          "Ambienti che impongono elaborazione on-premise su macchina locale.",
        ],
        facts: [
          {
            label: "Operazioni verificate",
            text: "Estrazione di 30+ clip da video lunghi o URL, sottotitoli automatici e reframing per formati social.",
          },
          {
            label: "Superfici di controllo",
            text: "Applicazione cloud, REST API ('Automate Social-ready Shorts Generation via API') e template n8n preconfigurato con payload JSON.",
          },
          {
            label: "Piano gratuito e tariffe",
            text: "Abbonamento su vizard.ai/pricing con disponibilità di piano gratuito e accesso iniziale gratuito all'API indicato nelle fonti ufficiali.",
          },
          {
            label: "MCP",
            text: "Non documentato nelle superfici di controllo verificate.",
          },
        ],
        limits: [
          "La matrice dei formati di export oltre al flusso JSON n8n non è dettagliata nel record del catalogo.",
          "L'accuratezza della punteggiatura e dello spezzettamento in italiano va verificata manualmente sui propri contenuti.",
        ],
        discovery: {
          query: "Vizard tagliare video lunghi in clip AI n8n API",
          queriedOn: checked,
          foundUrl: "https://vizard.ai",
          foundLabel: "Sito ufficiale Vizard",
          foundNote: "La verifica è stata effettuata direttamente sulle pagine ufficiali di Vizard e sulla sezione piani/API.",
          officialUrl: "https://vizard.ai/pricing",
          officialLabel: "Piani e prezzi ufficiali Vizard",
          gap: "Nessun benchmark indipendente in lingua italiana incluso in questa scheda; i limiti di minuti del piano gratuito vanno letti direttamente su vizard.ai/pricing.",
        },
        sources: [
          {
            url: "https://vizard.ai",
            label: "Vizard — Home ufficiale",
            note: "Oltre 30 clip da video lunghi, sottotitoli, reframing, API e template n8n preconfigurato.",
          },
          {
            url: "https://vizard.ai/pricing",
            label: "Vizard — Prezzi ufficiali",
            note: "Abbonamenti mensili/annuali e presenza di un piano gratuito.",
          },
        ],
      },
      {
        slug: "davinci-resolve-mcp",
        brand: "DaVinci Resolve MCP",
        officialUrl: "https://github.com/samuelgursky/davinci-resolve-mcp",
        metaTitle: "DaVinci Resolve MCP: server open source MIT per controllare Resolve Studio",
        metaDescription:
          "Scheda tecnica di DaVinci Resolve MCP: server MIT locale che espone timeline, media pool, marker, colore e render via scripting API di DaVinci Resolve Studio.",
        heading: "DaVinci Resolve MCP: automatizzare timeline, media pool e render in locale",
        lede: "DaVinci Resolve MCP è un server open source con licenza MIT che collega agenti AI compatibili con il Model Context Protocol direttamente a DaVinci Resolve Studio tramite la scripting API locale.",
        scenario:
          "Un montatore o colorist che già lavora su DaVinci Resolve Studio in locale vuole delegare a un assistente AI attività ripetitive su timeline, organizzazione del media pool, inserimento marker, correzioni colore e avvio dei render senza caricare i girati sul cloud.",
        fits: [
          "Post-produzione locale in cui i file originali devono restare su disco e dentro un progetto DaVinci Resolve Studio.",
          "Sviluppatori e studi tecnici che usano client MCP o CLI (`npx davinci-resolve-mcp setup`) su listener loopback autenticato.",
          "Chi preferisce codice aperto (licenza MIT) rispetto a piattaforme SaaS chiuse.",
        ],
        unfit: [
          "Chi cerca un editor cloud pronto all'uso nel browser senza installare DaVinci Resolve Studio in locale.",
          "Generazione automatica di sottotitoli social o reframing TikTok con un clic senza un NLE sottostante.",
          "Workflow su versione gratuita di DaVinci Resolve qualora le API di scripting richieste dipendano da Resolve Studio.",
        ],
        facts: [
          {
            label: "Licenza e codice",
            text: "Open source con licenza MIT (repository github.com/samuelgursky/davinci-resolve-mcp).",
          },
          {
            label: "Operazioni esposte",
            text: "Gestione timeline, media pool, marker, azioni colore e render tramite la scripting API di DaVinci Resolve Studio.",
          },
          {
            label: "Superfici di controllo",
            text: "Server MCP, CLI di configurazione (`npx davinci-resolve-mcp setup`), API/scripting API locale e applicazione desktop collegata (Bradford Post Assistant sviluppata dai maintainer).",
          },
          {
            label: "Esecuzione e costi",
            text: "Esecuzione locale (`local-desktop`), gratuito e open source come server MCP; richiede l'ambiente DaVinci Resolve Studio sul computer dell'utente.",
          },
        ],
        limits: [
          "Non è un prodotto commerciale Blackmagic Design: è un progetto open source indipendente ospitato su GitHub.",
          "Le prestazioni e la stabilità dipendono dalla versione locale di DaVinci Resolve Studio e dal client MCP collegato.",
        ],
        discovery: {
          query: "DaVinci Resolve MCP server automazione timeline open source",
          queriedOn: checked,
          foundUrl: "https://github.com/samuelgursky/davinci-resolve-mcp",
          foundLabel: "Repository GitHub DaVinci Resolve MCP",
          foundNote: "Individuato e verificato direttamente tramite il repository ufficiale su GitHub mantenuto dall'autore.",
          officialUrl: "https://github.com/samuelgursky/davinci-resolve-mcp",
          officialLabel: "Documentazione e codice su GitHub",
          gap: "Documentazione esclusivamente in inglese; non è presente un pacchetto o una guida dedicata in italiano.",
        },
        sources: [
          {
            url: "https://github.com/samuelgursky/davinci-resolve-mcp",
            label: "samuelgursky/davinci-resolve-mcp (GitHub)",
            note: "Licenza MIT, avvio rapido via npx, supporto timeline, media pool, colore, render e listener loopback autenticato.",
          },
        ],
      },
      {
        slug: "kling-o1",
        brand: "Kling AI",
        officialUrl: "https://kling.ai",
        metaTitle: "Kling AI (O1, Kling 4.0): generazione video, audio ed Elements via MCP e CLI",
        metaDescription:
          "Scheda verificata su Kling AI: modelli O1, Kling 4.0, Image 4.0 e Audio 1.0 con server MCP OAuth ufficiale, CLI npm e plugin per Claude e Cursor.",
        heading: "Kling AI: generazione video multimodale e soggetti riutilizzabili via MCP e CLI",
        lede: "Kling AI unisce i modelli O1, Kling 4.0, Image 4.0 e Audio 1.0 in uno studio cloud affiancato da un server MCP remoto ufficiale con OAuth, pacchetti CLI su npm e plugin per Claude e Cursor.",
        scenario:
          "Devi generare o modificare clip video, immagini, tracce audio e storyboard mantenendo la coerenza di un personaggio o oggetto (Elements), orchestrando i job dal browser oppure direttamente da Claude Code, Cursor o terminale.",
        fits: [
          "Workflow agentici che richiedono scoperta automatica dei modelli, controllo dei crediti prima dell'invio e tracciamento dei task via MCP.",
          "Team che lavorano con Claude o Cursor tramite i plugin ufficiali (`/kling-ai` e skill dedicate per immagine, video e audio) o via CLI (`@klingai/cli-global`).",
          "Progetti generativi multimodali con input combinati di testo, immagini, video e audio.",
        ],
        unfit: [
          "Taglio automatico di interviste lunghe con trascrizione e sottotitoli in italiano: non è uno strumento di clipping parlato.",
          "Budget che richiedono tariffe fisse illimitate senza sistema a crediti.",
          "Confondere account internazionali e account Cina: i due ambienti usano endpoint OAuth, crediti ed Elements separati.",
        ],
        facts: [
          {
            label: "Modelli e funzioni",
            text: "O1, Kling 4.0, Image 4.0 e Audio 1.0 per generazione, modifica generativa, audio-mix, storyboard e riutilizzo di soggetti (Elements).",
          },
          {
            label: "MCP e plugin ufficiali",
            text: "Endpoint MCP OAuth remoto per l'area Global (`https://kling.ai/mcp/plugin`), plugin ufficiali per Claude (`klingai-tech/claude-plugin`) e Cursor (`klingai-tech/cursor-plugin`).",
          },
          {
            label: "CLI e app web",
            text: "Pacchetto npm ufficiale `@klingai/cli-global` per il mercato internazionale e studio web su `kling.ai`.",
          },
          {
            label: "Separazione regionale e prezzi",
            text: "Modello a crediti (`kling.ai/dev/pricing`). L'area Global (`kling.ai`) e l'area Cina (`klingai.com`) hanno account, OAuth, crediti e cronologie separati.",
          },
        ],
        limits: [
          "Un piano gratuito permanente non è confermato nei dati verificati del catalogo (`freeTier: null`).",
          "La documentazione MCP e i pacchetti CLI sono mantenuti in inglese (e in versione separata per la Cina).",
        ],
        discovery: {
          query: "Kling AI O1 MCP plugin CLI generazione video crediti",
          queriedOn: checked,
          foundUrl: "https://kling.ai/app/mcp/guide",
          foundLabel: "Guida ufficiale Kling AI MCP & CLI (Global)",
          foundNote: "Verifica effettuata sulla guida ufficiale MCP/CLI internazionale, sulla pagina prezzi sviluppatori e sui repository plugin ufficiali.",
          officialUrl: "https://kling.ai",
          officialLabel: "Kling AI Global Studio",
          gap: "Nessuna guida ufficiale in italiano per i flussi MCP/CLI; gli utenti europei devono usare gli endpoint Global (`kling.ai`), distinti da quelli cinesi (`klingai.com`).",
        },
        sources: [
          {
            url: "https://kling.ai",
            label: "Kling AI — Portale Global",
            note: "Studio web per immagine, video, audio ed Elements.",
          },
          {
            url: "https://kling.ai/app/mcp/guide",
            label: "Kling AI — Guida MCP & CLI Global",
            note: "Configurazione server MCP remoto OAuth (`https://kling.ai/mcp/plugin`) e utilizzo CLI.",
          },
          {
            url: "https://kling.ai/dev/pricing",
            label: "Kling AI — Prezzi a crediti",
            note: "Listino a crediti per l'area Global.",
          },
          {
            url: "https://github.com/klingai-tech/claude-plugin",
            label: "klingai-tech/claude-plugin",
            note: "Plugin ufficiale Claude con skill `/kling-ai` per l'area Global.",
          },
          {
            url: "https://www.npmjs.com/org/klingai",
            label: "Organizzazione npm @klingai",
            note: "Pacchetti `@klingai/cli-global` e plugin ufficiali.",
          },
        ],
      },
      {
        slug: "captions",
        brand: "Captions (Mirage)",
        officialUrl: "https://www.captions.ai",
        metaTitle: "Captions (Mirage): editor video AI conversazionale per sottotitoli, B-roll e app",
        metaDescription:
          "Analisi verificata di Captions (Mirage): editing basato su chat, sottotitoli, B-roll, reframing, pulizia audio, app web/iOS/Android e Mirage API.",
        heading: "Captions (Mirage): montaggio conversazionale via chat tra app mobile, browser e API",
        lede: "Captions (Mirage) combina generazione video da prompt ed editing conversazionale su girato esistente: permette di aggiungere sottotitoli, B-roll, reframing e pulizia audio tramite chat su browser, App Store, Google Play o Mirage API.",
        scenario:
          "Un creator o un piccolo team italiano vuole rifinire rapidamente video parlati direttamente da smartphone o browser scrivendo istruzioni in chat, senza aprire un NLE complesso né configurare server locali.",
        fits: [
          "Creator che lavorano da iOS, Android o browser e cercano un assistente chat per sottotitoli, B-roll, reframing e pulizia audio.",
          "Progetti che partono sia da riprese esistenti sia da zero tramite prompt.",
          "Chi vuole provare una versione gratuita prima di valutare l'abbonamento a crediti.",
        ],
        unfit: [
          "Automazioni agentiche basate su MCP: nei dati verificati è presente la Mirage API, ma non un server MCP.",
          "Post-produzione locale su DaVinci Resolve Studio o controllo granulare della timeline tramite script Python/MCP.",
          "Flussi che richiedono garanzie esplicite sui formati di export professionali (nel catalogo la lista export non è popolata).",
        ],
        facts: [
          {
            label: "Operazioni verificate",
            text: "Editing via chat su girato esistente o da zero, sottotitoli, B-roll, reframing e pulizia audio (audio-cleanup).",
          },
          {
            label: "Superfici di controllo",
            text: "Editor conversazionale (chat), app browser, app mobile iOS/Android e Mirage API.",
          },
          {
            label: "Piano gratuito e costi",
            text: "Abbonamento con versione gratuita disponibile (`freeTier: true`) e utilizzo basato su crediti secondo le FAQ ufficiali.",
          },
          {
            label: "MCP",
            text: "Non presente tra le superfici di controllo verificate.",
          },
        ],
        limits: [
          "I dettagli completi sui formati di esportazione e sui limiti della Mirage API non sono esplicitati nelle schede riassuntive.",
          "La resa dei B-roll automatici e della trascrizione su parlato italiano misto a termini inglesi va testata sul caso specifico.",
        ],
        discovery: {
          query: "Captions Mirage editor video chat sottotitoli API",
          queriedOn: checked,
          foundUrl: "https://www.captions.ai",
          foundLabel: "Sito ufficiale Captions (Mirage)",
          foundNote: "Verificato direttamente sul sito ufficiale Captions e sulla pagina prezzi dedicata.",
          officialUrl: "https://www.captions.ai/pricing",
          officialLabel: "Piani e crediti ufficiali Captions",
          gap: "Nessun test indipendente su parlato italiano incluso in questa scheda; la disponibilità di piani e crediti fa fede esclusivamente su captions.ai/pricing.",
        },
        sources: [
          {
            url: "https://www.captions.ai",
            label: "Captions (Mirage) — Home ufficiale",
            note: "Editor video AI via chat, App Store, Google Play, browser e Mirage API.",
          },
          {
            url: "https://www.captions.ai/pricing",
            label: "Captions — Prezzi e versione gratuita",
            note: "Informazioni su versione gratuita, abbonamenti e funzionamento dei crediti.",
          },
        ],
      },
    ],
    compare: {
      slug: "klap-vs-vizard",
      left: "klap",
      right: "vizard",
      metaTitle: "Klap vs Vizard: confronto per clip social, API, n8n e MCP",
      metaDescription:
        "Confronto pratico tra Klap e Vizard per trasformare video lunghi in clip verticali: supporto MCP e formati in Klap contro piano gratuito e template n8n in Vizard.",
      heading: "Klap vs Vizard: due strade per trasformare video lunghi in clip brevi",
      lede: "Entrambi partono da video lunghi o URL per creare clip verticali con sottotitoli e reframing automatico, ma differiscono su endpoint MCP, template n8n pronti e disponibilità di un piano gratuito.",
      criteria: [
        {
          label: "Automazione e agenti (API / MCP / No-code)",
          left: "Espone REST API, server MCP e integrazioni con Zapier, Make e n8n.",
          right: "Espone REST API e un template n8n preconfigurato basato su JSON; nessun server MCP documentato.",
        },
        {
          label: "Funzioni di taglio e montaggio",
          left: "Ritaglio in un clic per TikTok, Reels e Shorts, sottotitoli AI, smart reframing e viral-score insights.",
          right: "Trasforma video lunghi in oltre 30 clip pronte per i social con sottotitoli AI e reframing.",
        },
        {
          label: "Formati di output verificati",
          left: "MP4 e WebM confermati; la documentazione API cita anche MOV.",
          right: "Output video cloud e scambio dati JSON nel workflow n8n; elenco completo dei codec non dettagliato.",
        },
        {
          label: "Piano gratuito e modello di prezzo",
          left: "Abbonamento su klap.app/pricing; piano gratuito non confermato nei dati verificati.",
          right: "Abbonamento su vizard.ai/pricing con piano gratuito e accesso iniziale gratuito all'API indicati.",
        },
        {
          label: "Contesto ideale",
          left: "Pipeline agentiche che devono richiamare il servizio via MCP o integrarsi su più orchestratori.",
          right: "Team che vogliono iniziare con un piano gratuito o avviare rapidamente un flusso su n8n.",
        },
      ],
      chooseLeft:
        "Scegli Klap se vuoi collegare agenti AI tramite server MCP, se lavori già con Zapier/Make/n8n e ti servono garanzie esplicite su MP4 e WebM.",
      chooseRight:
        "Scegli Vizard se vuoi partire da un piano gratuito per generare molte clip da un video lungo o se desideri il template n8n preconfigurato pronto all'importazione.",
      neither:
        "Non scegliere nessuno dei due se devi controllare una timeline locale multi-traccia (usa DaVinci Resolve MCP) o rigenerare scene video tramite prompt (valuta Kling AI).",
    },
  },
  {
    locale: "ar",
    htmlLang: "ar",
    ogLocale: "ar_SA",
    path: "/ar",
    nativeName: "العربية",
    dir: "rtl",
    copyDay: checked,
    metaTitle: "دليل أدوات تحرير الفيديو بالذكاء الاصطناعي باللغة العربية: الأفاتار، القص الآلي، وMCP",
    metaDescription:
      "مقارنة عملية بين HeyGen وKling AI وVizard وSubmagic وRunway استنادًا إلى الصفحات الرسمية الموثقة بتاريخ 2026-12-11، دون ترتيب دعائي.",
    heading: "أدوات الفيديو بالذكاء الاصطناعي لصنّاع المحتوى والفرق التقنية العربية",
    lede: "تتوزع احتياجات إنتاج الفيديو اليوم بين توليد مقدمين رقميين وترجمة الفيديو بالشفاه المتزامنة، وتقطيع البودكاست إلى مقاطع قصيرة ذات ترجمة نصية، والتحرير التوليدي داخل اللقطة عبر واجهات API وخوادم MCP. يفصل هذا الدليل كل مسار وفق قدراته الموثقة دون تصنيف دعائي.",
    scenarioTitle: "مسارات العمل التي يغطيها هذا الدليل",
    scenario:
      "تواجه الاستوديوهات والفرق العربية ثلاثة تحديات متميزة: توطين الفيديوهات التعليمية والتسويقية عبر الأفاتار والترجمة الصوتية، وتحويل الحلقات الطويلة إلى مقاطع عمودية سريعة الإيقاع، وربط نماذج التوليد والتحرير داخل اللقطة بعملاء الذكاء الاصطناعي عبر MCP وCLI.",
    criteriaTitle: "معايير التحقق والمقارنة",
    criteria: [
      "نقطة البداية في الإنتاج: نص برمجي أو سيناريو جاهز، تسجيل حواري طويل، أم لقطات تحتاج إلى تعديل توليدي وتغيير الإضاءة.",
      "واجهة التحكم المتاحة فعليًا: تطبيق ويب، واجهة REST API، قوالب أتمتة دون برمجة، أم خادم MCP رسمي للوكلاء البرمجيين.",
      "آلية التسعير والباقة المجانية: عدم ظهور السعر أو الخطة المجانية في البيانات الموثقة لا يعني أبدًا أن الأداة مجانية.",
      "الالتزام التام بما ورد في الوثائق والصفحات الرسمية لكل منصة دون افتراضات حول جودة النطق العربي أو الأسعار المحلية.",
    ],
    gapsTitle: "حدود التغطية وما لم يُتحقَّق منه",
    gaps: [
      "اعتمد التحقق على المواقع الرسمية ووثائق المطورين المعلنة؛ ولم تُجرَ اختبارات معيارية مستقلة لقياس دقة اللهجات العربية أو التشكيل الآلي.",
      "وجود واجهة API لا يعني توفر خادم MCP: في هذه القائمة يوفّر HeyGen وKling AI وRunway خوادم MCP رسمية، بينما تقتصر Vizard وSubmagic على الويب وAPI.",
      "لا تشمل هذه الصفحة أسعارًا محلية بعملات عربية أو ضرائب القيمة المضافة؛ يجب مراجعة صفحة الأسعار الرسمية قبل التعاقد.",
      "هذا الدليل محرَّر بشكل مستقل لاحتياجات السوق العربي وليس ترجمة حرفية لصفحات اللغات الأخرى.",
    ],
    ui: {
      review: "حُرِّر هذا الدليل استنادًا إلى الصفحات والوثائق الرسمية للأدوات بتاريخ 2026-12-11؛ لم تُجرَ مراجعة لغوية من مدقق متخصص بعد.",
      sources: "المصادر الرسمية المُراجَعة",
      provenance: "مصدر الاكتشاف والتحقق",
      query: "استعلام البحث",
      found: "الصفحة المكتشفة",
      verified: "الصفحة الرسمية المُتحقَّق منها",
      limits: "الحدود وما لم يُتحقَّق منه",
      fits: "الاستخدامات المناسبة",
      unfit: "متى لا يناسب",
      scenario: "سيناريو العمل",
      notRanking: "هذه ليست قائمة ترتيب للأفضلية؛ بل مقارنة عملية بين أدوات تختلف في مسار العمل وواجهة التحكم.",
      official: "فتح الموقع الرسمي",
      checked: `تاريخ التحقق: ${checked}`,
      directoryEn: "الدليل الكامل (بالإنجليزية)",
      directoryZh: "الدليل الكامل (بالصينية)",
      menu: "القائمة",
      choose: "المقارنة ومعايير الاختيار",
      tools: "الأدوات المشمولة في هذا الدليل",
      otherLocales: "أسواق ولغات أخرى",
      otherLocalesNote: "كل صفحة سوق مُعدّة بشكل مستقل وفق سياقها التشغيلي، وليست ترجمة آلية حرفية.",
      home: "نظرة عامة",
    },
    tools: [
      {
        slug: "heygen",
        brand: "HeyGen",
        officialUrl: "https://www.heygen.com",
        metaTitle: "HeyGen: الأفاتار الشخصي وترجمة الفيديو ومزامنة الشفاه مع API وMCP",
        metaDescription:
          "دليل موثق حول HeyGen: إنشاء فيديوهات بالأفاتار الشخصي، ترجمة الفيديو مع مزامنة الشفاه، التعليق الصوتي، وواجهات API وCLI وخادم MCP مدمج.",
        heading: "HeyGen: فيديوهات الأفاتار والترجمة متعددة اللغات مع دعم API وMCP",
        lede: "يتيح HeyGen إنتاج فيديوهات واضحة باستخدام أفاتار شخصي يحاكي الوجه والصوت دون إعادة التصوير، إضافة إلى ترجمة الفيديو مع الحفاظ على نبرة المتحدث ومزامنة حركة الشفاه، مع جاهزية كاملة للمطورين عبر API وMCP وCLI.",
        scenario:
          "لديك نص تسويقي أو محتوى تدريبي وتريد إخراجه على لسان متحدث رقمي أو ترجمة فيديو مسجل إلى لغات متعددة، سواء من الواجهة السحابية أو عبر ربط المنصة بأتمتة Make وZapier وHubSpot أو بوكيل ذكي عبر MCP.",
        fits: [
          "الفرق التعليمية والتسويقية التي تنتج فيديوهات شرح وعروضًا متكررة انطلاقًا من نص أو سيناريو (prompt / script).",
          "توطين المحتوى المرئي وترجمته مع الحفاظ على نبرة الصوت ومزامنة الشفاه وتوليد التسميات التوضيحية.",
          "المطورون ووكلاء الذكاء الاصطناعي بفضل توفر خادم MCP مدمج لكل نقطة نهاية، إضافة إلى CLI وREST API.",
        ],
        unfit: [
          "القص السريع للبودكاست أو الندوات الطويلة إلى عشرات المقاطع القصيرة: أدوات مثل Vizard أو Submagic مخصصة لهذا المسار.",
          "التحرير التوليدي داخل لقطات سينمائية مصورة (مثل إزالة عناصر أو تغيير زاوية الكاميرا): راجع Runway أو Kling AI.",
          "العمل المحلي دون اتصال سحابي، إذ تعمل المنصة بالكامل على السحابة.",
        ],
        facts: [
          {
            label: "القدرات الموثقة",
            text: "إنشاء أفاتار شخصي، التعليق الصوتي، ترجمة الفيديو مع مزامنة الشفاه، وإضافة الترجمة النصية (captions)، مع تصدير MP4.",
          },
          {
            label: "واجهات التحكم والأتمتة",
            text: "REST API للمطورين، خادم MCP مدمج مع نقاط النهاية، أداة CLI، وتكاملات دون برمجة مع Make وHubSpot وZapier.",
          },
          {
            label: "المدخلات والاستضافة",
            text: "يقبل الأوامر النصية (prompt) والنصوص المكتوبة (script)، ويعمل كخدمة سحابية (cloud).",
          },
          {
            label: "التسعير والخطة المجانية",
            text: "نموذج اشتراك عبر heygen.com/pricing مع توفر خطة مجانية مبدئية؛ تُضاف مقاعد الفريق بتكلفة شهرية إضافية وفق صفحة التسعير.",
          },
        ],
        limits: [
          "لا يغطي سجل التحقق اختبارًا مباشرًا لمستوى طبيعية النطق العربي في كل لهجة على حدة.",
          "حدود الاستهلاك الشهرية للخطة المجانية وأسعار خطط المطورين قابلة للتغيير ويجب مراجعتها في صفحة الأسعار الرسمية.",
        ],
        discovery: {
          query: "HeyGen أفاتار فيديو ترجمة مزامنة الشفاه API MCP",
          queriedOn: checked,
          foundUrl: "https://www.heygen.com",
          foundLabel: "الموقع الرسمي لـ HeyGen",
          foundNote: "تم التحقق مباشرة من الموقع الرسمي لـ HeyGen وصفحة الأسعار والوثائق التطويرية المعلن عنها.",
          officialUrl: "https://www.heygen.com/pricing",
          officialLabel: "خطط وأسعار HeyGen الرسمية",
          gap: "لا تتوفر مراجعة تقنية مستقلة باللغة العربية ضمن مصادر هذا السجل؛ تعتمد الحقائق على الصفحات الرسمية للمنتج.",
        },
        sources: [
          {
            url: "https://www.heygen.com",
            label: "HeyGen — الصفحة الرئيسية الرسمية",
            note: "الأفاتار الشخصي، ترجمة الفيديو مع مزامنة الشفاه، API، خادم MCP، وتكاملات Make وHubSpot وZapier.",
          },
          {
            url: "https://www.heygen.com/pricing",
            label: "HeyGen — صفحة التسعير الرسمية",
            note: "تفاصيل الاشتراك وتوفر الخطة المجانية.",
          },
        ],
      },
      {
        slug: "kling-o1",
        brand: "Kling AI",
        officialUrl: "https://kling.ai",
        metaTitle: "Kling AI (O1 وKling 4.0): توليد الفيديو والصوت وإعادة استخدام العناصر عبر MCP وCLI",
        metaDescription:
          "دليل موثق لمنظومة Kling AI: نماذج O1 وKling 4.0 وImage 4.0 وAudio 1.0 مع خادم MCP بعيد عبر OAuth وحزم CLI وإضافات Claude وCursor.",
        heading: "Kling AI: توليد وتحرير الفيديو متعدد الوسائط مع عناصر قابلة لإعادة الاستخدام عبر MCP",
        lede: "تجمع منصة Kling AI نماذج O1 وKling 4.0 وImage 4.0 وAudio 1.0 لتوليد الصور والفيديو والصوت والتحرير التوليدي وبناء لوحات القصة، مع إعادة استخدام العناصر (Elements) وتشغيلها عبر استوديو الويب أو خادم MCP بعيد أو CLI.",
        scenario:
          "تعمل على إعلانات بصرية أو مشاهد إبداعية تحتاج إلى الحفاظ على ثبات الشخصية أو المنتج عبر لقطات متعددة، وتفضّل إدارة المهام والتحقق من رصيد النقاط مباشرة من Claude أو Cursor أو سطر الأوامر.",
        fits: [
          "مسارات العمل الوكيلة (agentic) التي تبدأ باكتشاف النماذج المتاحة والتحقق من الرصيد ثم متابعة مهام التوليد عبر MCP.",
          "دمج مدخلات متعددة (نص، صورة، فيديو، صوت) في مهام التوليد والتحرير التوليدي ومزج الصوت ولوحات القصة.",
          "الفرق التي تعتمد على Claude أو Cursor عبر الإضافات الرسمية (`/kling-ai` ومهارات الصور والفيديو والصوت) أو حزمة `@klingai/cli-global`.",
        ],
        unfit: [
          "تقطيع البودكاست والمحاضرات الطويلة وإضافة ترجمة نصية آلية بالكلام العربي.",
          "المشاريع التي تشترط خطة اشتراك ثابتة غير محدودة بدلًا من نظام الرصيد (credits).",
          "الخلط بين حسابات المنطقة الدولية (`kling.ai`) والمنطقة الصينية (`klingai.com`): فالحسابات ونقاط OAuth والرصيد والعناصر منفصلة تمامًا.",
        ],
        facts: [
          {
            label: "النماذج والعمليات",
            text: "O1 وKling 4.0 وImage 4.0 وAudio 1.0 للتحرير التوليدي، والتوليد، ومزج الصوت، ولوحات القصة، وإعادة استخدام العناصر (Elements).",
          },
          {
            label: "MCP والإضافات الرسمية",
            text: "خادم MCP بعيد عبر OAuth للمنطقة الدولية (`https://kling.ai/mcp/plugin`)، وإضافات رسمية لـ Claude (`klingai-tech/claude-plugin`) وCursor (`klingai-tech/cursor-plugin`).",
          },
          {
            label: "CLI واستوديو الويب",
            text: "حزمة npm الرسمية `@klingai/cli-global` لسطر الأوامر، واستوديو الويب على `kling.ai`.",
          },
          {
            label: "نظام الرصيد وفصل المناطق",
            text: "تسعير بنظام الرصيد عبر `kling.ai/dev/pricing`. تعمل `kling.ai` (الدولية) و`klingai.com` (الصينية) كمنطقتين مستقلتين دون تشارك الرصيد أو سجل المهام.",
          },
        ],
        limits: [
          "لا يؤكد السجل الموثق وجود خطة مجانية دائمة؛ يجب مراجعة حزم الرصيد في `kling.ai/dev/pricing`.",
          "الوثائق الرسمية لخادم MCP وحزم CLI متاحة بالإنجليزية (ونسخة منفصلة للصينية)، ولا تتوفر توثيقات رسمية بالعربية.",
        ],
        discovery: {
          query: "Kling AI O1 MCP CLI توليد فيديو وتعديل العناصر",
          queriedOn: checked,
          foundUrl: "https://kling.ai/app/mcp/guide",
          foundLabel: "دليل Kling AI الرسمي لـ MCP وCLI (الدولي)",
          foundNote: "استند التحقق إلى دليل الإعداد الرسمي لـ MCP وCLI في المنطقة الدولية وصفحة تسعير المطورين ومستودعات الإضافات الرسمية.",
          officialUrl: "https://kling.ai",
          officialLabel: "استوديو Kling AI الدولي",
          gap: "يجب على المستخدمين خارج الصين اختيار حزم وإضافات المنطقة الدولية (`kling.ai`) حصريًا لعدم توافق نقاط OAuth مع المنطقة الصينية.",
        },
        sources: [
          {
            url: "https://kling.ai",
            label: "Kling AI — البوابة الدولية",
            note: "استوديو الويب لإنشاء وتعديل الصور والفيديو والصوت وإعادة استخدام العناصر.",
          },
          {
            url: "https://kling.ai/app/mcp/guide",
            label: "Kling AI — دليل MCP وCLI الدولي",
            note: "توثيق خادم MCP البعيد عبر OAuth (`https://kling.ai/mcp/plugin`) وتشغيل CLI.",
          },
          {
            url: "https://kling.ai/dev/pricing",
            label: "Kling AI — تسعير الرصيد للمطورين",
            note: "تفاصيل التسعير بنظام النقاط للمنطقة الدولية.",
          },
          {
            url: "https://github.com/klingai-tech/claude-plugin",
            label: "klingai-tech/claude-plugin",
            note: "إضافة Claude الرسمية مع مهارة `/kling-ai` للمنطقة الدولية.",
          },
          {
            url: "https://www.npmjs.com/org/klingai",
            label: "حزم @klingai على npm",
            note: "حزمة `@klingai/cli-global` وإضافات العملاء الرسمية.",
          },
        ],
      },
      {
        slug: "vizard",
        brand: "Vizard",
        officialUrl: "https://vizard.ai",
        metaTitle: "Vizard: تحويل الفيديوهات الطويلة إلى أكثر من 30 مقطعًا قصيرًا مع API وn8n",
        metaDescription:
          "مراجعة موثقة لمنصة Vizard: استخراج مقاطع قصيرة جاهزة للنشر، الترجمة النصية، إعادة التأطير، خطة مجانية، وقالب n8n جاهز عبر API.",
        heading: "Vizard: تقطيع الفيديوهات الطويلة إلى مقاطع اجتماعية مع API وقالب n8n",
        lede: "يحوّل Vizard الفيديوهات الطويلة أو الروابط إلى أكثر من 30 مقطعًا قصيرًا جاهزًا للنشر عبر التقطيع الآلي وإضافة التسميات التوضيحية وإعادة التأطير، مع توفير REST API وقالب جاهز لمنصة n8n.",
        scenario:
          "تُدير قناة بودكاست أو محتوى حواري طويل وتحتاج إلى استخراج عشرات المقاطع القصيرة بسرعة، إما عبر المنصة السحابية بدءًا من الخطة المجانية أو عبر أتمتة متكاملة في n8n.",
        fits: [
          "تحويل الحلقات والندوات الطويلة (ملف أو رابط URL) إلى دفعات كبيرة من المقاطع القصيرة.",
          "الفرق التي تعتمد على n8n بفضل وجود قالب سير عمل مُعدّ مسبقًا يعتمد على JSON وواجهة Vizard API.",
          "تجربة الأتمتة الأولية عبر الخطة المجانية والوصول المجاني المبدئي لواجهة API المذكور في الموقع.",
        ],
        unfit: [
          "خطوط العمل التي تتطلب خادم MCP مدمجًا للوكلاء البرمجيين: لا يظهر MCP ضمن واجهات التحكم الموثقة.",
          "التحرير التوليدي للمشاهد أو إزالة العناصر وتغيير الإضاءة.",
          "البحث عن مونتاج متعدد المسارات على الحاسوب الشخصي.",
        ],
        facts: [
          {
            label: "القدرات الموثقة",
            text: "استخراج 30+ مقطعًا من الفيديو الطويل أو الرابط، إضافة التسميات التوضيحية (captions)، وإعادة التأطير (reframe).",
          },
          {
            label: "واجهات التحكم",
            text: "تطبيق سحابي، واجهة REST API لأتمتة إنتاج المقاطع القصيرة، وقالب n8n جاهز بمخرجات JSON.",
          },
          {
            label: "التسعير والخطة المجانية",
            text: "خطط اشتراك شهرية وسنوية عبر vizard.ai/pricing مع توفر خطة مجانية وبداية مجانية لواجهة API.",
          },
          {
            label: "MCP",
            text: "غير موثق ضمن واجهات التحكم الحالية للمنصة.",
          },
        ],
        limits: [
          "لا يحدد سجل التحقق قائمة الصيغ التصديرية الكاملة خارج إطار التكامل عبر JSON في n8n.",
          "تحتاج التسميات التوضيحية العربية المولّدة آليًا إلى مراجعة يدوية قبل النشر لضبط الإملاء والأسماء.",
        ],
        discovery: {
          query: "Vizard تقطيع الفيديو الطويل مقاطع قصيرة API n8n",
          queriedOn: checked,
          foundUrl: "https://vizard.ai",
          foundLabel: "الموقع الرسمي لـ Vizard",
          foundNote: "تم فحص الموقع الرسمي لـ Vizard وقسم الأسعار وتوثيق سير عمل n8n مباشرة.",
          officialUrl: "https://vizard.ai/pricing",
          officialLabel: "خطط وأسعار Vizard الرسمية",
          gap: "لا يتضمن السجل قياسًا مستقلاً لدقة التفريغ الصوتي العربي؛ حدود الدقائق في الخطة المجانية تُراجع في vizard.ai/pricing.",
        },
        sources: [
          {
            url: "https://vizard.ai",
            label: "Vizard — الموقع الرسمي",
            note: "تقطيع الفيديو الطويل إلى 30+ مقطعًا، ترجمة آلية، إعادة تأطير، API وقالب n8n.",
          },
          {
            url: "https://vizard.ai/pricing",
            label: "Vizard — الأسعار والخطط",
            note: "الاشتراكات الشهرية والسنوية وتوفر الخطة المجانية.",
          },
        ],
      },
      {
        slug: "submagic",
        brand: "Submagic",
        officialUrl: "https://www.submagic.co",
        metaTitle: "Submagic: ترجمة ديناميكية وإضافة B-roll وحذف الصمت للمقاطع القصيرة مع API",
        metaDescription:
          "بطاقة تقنية موثقة لـ Submagic: التسميات التوضيحية الآلية، لقطات B-roll، حذف الصمت، التحرير عبر النص، تصدير 1080p، وواجهة API بنظام الرصيد.",
        heading: "Submagic: تحسين المقاطع القصيرة بالترجمة الآلية وB-roll وحذف الصمت",
        lede: "يركز Submagic على تلميع المقاطع القصيرة بسرعة عبر التسميات التوضيحية الجذابة، وإضافة لقطات B-roll، وحذف فترات الصمت، وإعادة التأطير، والقص المعتمد على النص، مع إتاحة واجهة API تعتمد على الرصيد.",
        scenario:
          "لديك مقطع قصير مصور مسبقًا وتريد رفع إيقاعه البصري بسرعة بإضافة ترجمة ديناميكية ولقطات مساعدة B-roll وإزالة السكتات قبل التصدير بدقة 1080p أو ربطه بخط إنتاج عبر API.",
        fits: [
          "صنّاع المحتوى القصير الذين يركزون على التسميات التوضيحية السريعة، وإدراج B-roll، وحذف الصمت، وإعادة التأطير.",
          "القص السريع عبر النص وتصدير MP4 بدقة 1080p ومعدل 30 إطارًا في الثانية وفق مواصفات صفحة التسعير.",
          "التكامل البرمجي البسيط عبر REST API يعتمد على الرصيد واستهلاك الدقائق.",
        ],
        unfit: [
          "المتطلبات التي تشترط خطة مجانية دائمة مؤكدة: يعتمد Submagic على اشتراكات مدفوعة وAPI بالرصيد دون تأكيد خطة مجانية دائمة في السجل.",
          "الوكلاء البرمجيون المعتمدون على خوادم MCP أو أوامر CLI؛ فالأداة توفر تطبيق ويب وواجهة API فقط.",
          "المونتاج التوليدي المتقدم أو الأفاتار الرقمي أو ترجمة الفيديو بمزامنة الشفاه.",
        ],
        facts: [
          {
            label: "القدرات الموثقة",
            text: "تسميات توضيحية آلية، إضافة B-roll، حذف الصمت، إعادة التأطير، وقص الفيديو اعتمادًا على النص.",
          },
          {
            label: "المخرجات والاستضافة",
            text: "خدمة سحابية بالكامل؛ تدعم التصدير بصيغة MP4 (بمواصفات 1080p و30 FPS المذكورة في صفحة الخطط).",
          },
          {
            label: "واجهات التحكم",
            text: "واجهة API وتكاملات تعتمد على حمولة JSON؛ لا يتوفر خادم MCP أو CLI موثق.",
          },
          {
            label: "نموذج التسعير",
            text: "اشتراك شهري وواجهة API بنظام الرصيد/الدقائق عبر submagic.co/pricing (تذكر صفحة الخطط مثال باقة Pro بسعر 39 دولارًا شهريًا للعضو مع 120 نقطة).",
          },
        ],
        limits: [
          "لم يُؤكَّد وجود باقة مجانية دائمة في البيانات الموثقة (`freeTier: null`).",
          "تعتمد جودة تنسيق النص العربي واتجاهه داخل القوالب الجاهزة على معاينة التصميم المختار قبل التصدير النهائي.",
        ],
        discovery: {
          query: "Submagic ترجمة ديناميكية B-roll حذف الصمت API",
          queriedOn: checked,
          foundUrl: "https://www.submagic.co",
          foundLabel: "الموقع الرسمي لـ Submagic",
          foundNote: "اعتمد التحقق على الموقع الرسمي لـ Submagic وصفحة الخطط والتسعير المنشورة فيه.",
          officialUrl: "https://www.submagic.co/pricing",
          officialLabel: "خطط وأسعار Submagic الرسمية",
          gap: "لا تتوفر تقارير اختبار عربية مستقلة في هذا السجل؛ تفاصيل الدقائق والرصيد تخضع لصفحة submagic.co/pricing.",
        },
        sources: [
          {
            url: "https://www.submagic.co",
            label: "Submagic — الموقع الرسمي",
            note: "التسميات التوضيحية الآلية، B-roll، حذف الصمت، والتحرير بنقرة واحدة.",
          },
          {
            url: "https://www.submagic.co/pricing",
            label: "Submagic — صفحة الخطط وAPI",
            note: "تفاصيل الاشتراكات، التصدير 1080p 30 FPS، ورصيد API.",
          },
        ],
      },
      {
        slug: "runway-aleph",
        brand: "Runway (Gen-4.5 & Aleph)",
        officialUrl: "https://runway.com",
        metaTitle: "Runway (Gen-4.5 وAleph): تحرير اللقطات بالأوامر النصية وواجهة API وMCP الرسمي",
        metaDescription:
          "دليل موثق لمنصة Runway (Gen-4.5 وAleph): إزالة العناصر، إعادة الإضاءة، تغيير زوايا الكاميرا، استوديو الويب، REST API، وخادم MCP مستضاف عبر OAuth.",
        heading: "Runway (Gen-4.5 وAleph): التحرير التوليدي داخل اللقطة مع خادم MCP مستضاف",
        lede: "تقدّم حزمة Runway التوليدية (Gen-4.5 وAleph للتحرير داخل اللقطة) أدوات دقيقة لإزالة العناصر وإعادة الإضاءة وتغيير حركة وزوايا الكاميرا عبر الأوامر النصية، من خلال استوديو الويب وREST API وخادم MCP رسمي مستضاف.",
        scenario:
          "لديك لقطة فيديو جاهزة وتريد تعديل عناصر داخل المشهد نفسه — مثل حذف جسم غير مرغوب فيه أو تغيير الإضاءة أو زاوية الكاميرا — عبر استوديو الويب أو عبر وكيل ذكاء اصطناعي يتصل مباشرة بخادم MCP الرسمي.",
        fits: [
          "التعديل التوليدي داخل اللقطة (in-shot editing): إزالة العناصر، إعادة الإضاءة، وتعديل زوايا الكاميرا انطلاقًا من فيديو ونص.",
          "الفرق البرمجية والوكيلة التي تحتاج إلى خادم MCP رسمي مستضاف عبر Streamable HTTP OAuth (`https://mcp.runwayml.com/mcp`) بجانب REST API.",
          "من يرغب في تجربة مجانية مبدئية (0 دولار شهريًا للاستكشاف) قبل الانتقال إلى شراء الرصيد.",
        ],
        unfit: [
          "تقطيع البودكاست وإضافة الترجمة النصية للمتحدثين أو بناء فيديوهات أفاتار ناطقة بالعربية.",
          "التشغيل المحلي الكامل دون اتصال بالإنترنت، نظرًا لاعتماد النماذج على السحابة.",
          "حالات الاستخدام التي تتطلب إنشاء شخصيات متكررة مع مسارات CLI جاهزة عبر npm: راجع مقارنة Kling AI.",
        ],
        facts: [
          {
            label: "النماذج والقدرات",
            text: "Gen-4.5 لتوليد الفيديو وAleph للتحرير داخل اللقطة: إزالة العناصر، إعادة الإضاءة، والتحكم بالزاوية والكاميرا مع تصدير MP4.",
          },
          {
            label: "MCP وواجهات المطورين",
            text: "خادم MCP مستضاف رسميًا عبر Streamable HTTP OAuth على `https://mcp.runwayml.com/mcp`، إلى جانب REST API واستوديو الويب.",
          },
          {
            label: "المدخلات والاستضافة",
            text: "فيديو وأوامر نصية (prompt)، مع استضافة سحابية كاملة.",
          },
          {
            label: "التسعير والرصيد",
            text: "خطة استكشاف مجانية بقيمة 0 دولار شهريًا على runway.com/pricing، وتُسعَّر واجهة المطورين بالرصيد (0.01 دولار لكل نقطة رصيد وفق وثائق التسعير).",
          },
        ],
        limits: [
          "تتفاوت تكلفة النقاط بحسب النموذج ودقة ومعدل البت المختار في واجهة API.",
          "الوثائق التقنية لـ API وخادم MCP منشورة بالإنجليزية فقط.",
        ],
        discovery: {
          query: "Runway Gen-4.5 Aleph تحرير اللقطات MCP API",
          queriedOn: checked,
          foundUrl: "https://runwayml.com/research/introducing-runway-aleph",
          foundLabel: "إعلان Runway Aleph الرسمي",
          foundNote: "تم التحقق عبر صفحة الإعلان البحثي لـ Aleph، والموقع الرئيسي، وصفحة التسعير، ونقطة نهاية MCP الرسمية.",
          officialUrl: "https://runway.com/pricing",
          officialLabel: "خطط وأسعار Runway الرسمية",
          gap: "تعتمد المراجعة على الوثائق الرسمية الموثقة دون قياس تجريبي محلي لزمن التوليد.",
        },
        sources: [
          {
            url: "https://runway.com",
            label: "Runway — الموقع الرسمي",
            note: "Gen-4.5 وتحرير Aleph داخل اللقطة وأدوات الاستوديو عبر الويب.",
          },
          {
            url: "https://runway.com/pricing",
            label: "Runway — التسعير وخطط API",
            note: "الخطة المجانية الاستكشافية (0 دولار/شهر) وتسعير رصيد المطورين (0.01 دولار/نقطة).",
          },
          {
            url: "https://runwayml.com/research/introducing-runway-aleph",
            label: "Runway — تقديم نموذج Aleph",
            note: "التفاصيل البحثية لقدرات التحرير داخل اللقطة وتاريخ الإتاحة.",
          },
        ],
      },
    ],
    compare: {
      slug: "kling-o1-vs-runway-aleph",
      left: "kling-o1",
      right: "runway-aleph",
      metaTitle: "مقارنة Kling AI مقابل Runway (Gen-4.5 وAleph): التوليد متعدد الوسائط أم التحرير داخل اللقطة",
      metaDescription:
        "مقارنة تقنية موثقة بين Kling AI وRunway (Gen-4.5 وAleph) من حيث خوادم MCP وCLI والمدخلات والتسعير وفصل المناطق.",
      heading: "Kling AI مقابل Runway (Gen-4.5 وAleph): أي مسار توليدي يناسب مشروعك؟",
      lede: "توفر المنصتان قدرات توليد وتحرير متقدمة مع دعم رسمي لبروتوكول MCP، لكنهما تختلفان في تركيز النماذج (عناصر متعددة الوسائط ولوحات قصة مقابل تحرير دقيق داخل اللقطة)، وأدوات المطورين، وبنية الحسابات.",
      criteria: [
        {
          label: "التخصص البصري ونطاق التوليد",
          left: "منظومة شاملة للصور والفيديو والصوت ولوحات القصة (O1 وKling 4.0 وImage 4.0 وAudio 1.0) مع إعادة استخدام العناصر (Elements).",
          right: "توليد الفيديو عبر Gen-4.5 وتحرير متقدم داخل اللقطة عبر Aleph يشمل إزالة العناصر وإعادة الإضاءة وتغيير زاوية الكاميرا.",
        },
        {
          label: "أدوات الوكلاء والمطورين (MCP / CLI / API)",
          left: "خادم MCP بعيد عبر OAuth، وحزمة CLI رسمية (`@klingai/cli-global`)، وإضافات ومهارات رسمية لـ Claude وCursor.",
          right: "خادم MCP مستضاف رسميًا عبر Streamable HTTP OAuth (`https://mcp.runwayml.com/mcp`) وواجهة REST API للمطورين، دون CLI مخصص منشور في السجل.",
        },
        {
          label: "المدخلات والمخرجات الموثقة",
          left: "يدعم مدخلات الفيديو والنص والصورة والصوت معًا.",
          right: "مدخلات فيديو ونص موثقة، مع تصدير MP4 موثق في السجل.",
        },
        {
          label: "الباقة المجانية وهيكل التسعير",
          left: "تسعير يعتمد على الرصيد عبر `kling.ai/dev/pricing`؛ لم تُؤكَّد خطة مجانية دائمة في البيانات الموثقة.",
          right: "باقة مجانية استكشافية بقيمة 0 دولار شهريًا، وشراء رصيد API بمعدل 0.01 دولار للنقطة وفق وثائق التسعير.",
        },
        {
          label: "الحسابات والمناطق التشغيلية",
          left: "فصل صارم بين المنطقة الدولية (`kling.ai`) والصينية (`klingai.com`) في الحسابات ونقاط OAuth والرصيد والعناصر.",
          right: "بيئة موحدة عبر `runway.com` ونقطة نهاية MCP الدولية `https://mcp.runwayml.com/mcp`.",
        },
      ],
      chooseLeft:
        "اختر Kling AI إذا كنت تبني مشاهد تعتمد على ثبات العناصر (Elements) عبر الصور والفيديو والصوت، أو إذا كان فريقك يستخدم Claude أو Cursor أو CLI (`@klingai/cli-global`) بشكل مباشر.",
      chooseRight:
        "اختر Runway (Gen-4.5 وAleph) إذا كان تركيزك على تعديل لقطات مصورة بالفعل — مثل حذف العناصر وإعادة الإضاءة وتغيير زاوية الكاميرا — مع رغبتك في البدء بخطة استكشافية مجانية وREST API قياسي.",
      neither:
        "لا يناسب أيٌّ منهما مهام تقطيع البودكاست وإضافة التسميات التوضيحية الآلية (اختر Vizard أو Submagic) أو إنتاج فيديوهات الأفاتار والترجمة بمزامنة الشفاه (اختر HeyGen).",
    },
  },
];
