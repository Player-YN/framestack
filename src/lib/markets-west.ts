import type { MarketCopy } from "@/lib/markets";

const COPY_DAY = "2026-12-11";

export const westMarkets: MarketCopy[] = [
  {
    locale: "es",
    htmlLang: "es",
    ogLocale: "es_ES",
    path: "/es",
    nativeName: "Español",
    dir: "ltr",
    copyDay: COPY_DAY,
    metaTitle: "Clips verticales, edición por texto y vídeo generativo en español",
    metaDescription:
      "Guía de criterio en español para separar herramientas de clips cortos, edición sobre transcripción, subtítulos dinámicos y flujos MCP/CLI según formato de entrega, API y límites verificados.",
    heading: "Clips verticales, edición por texto y vídeo generativo en español",
    lede: "Convertir un pódcast en Reels, limpiar muletillas sobre una transcripción o generar planos por MCP responden a fases distintas de producción. Aquí no hay clasificaciones ni notas numéricas: separamos cinco herramientas por superficie de control, exportación real y límites documentados.",
    scenarioTitle: "Qué flujos cubre esta guía",
    scenario:
      "Equipos editoriales, pódcasts y agencias que producen en español y necesitan decidir entre extracción automática de clips, subtítulos con B-roll, montaje sobre texto con exportación a NLE o generación multimodal conectada a agentes.",
    criteriaTitle: "Criterios antes de elegir",
    criteria: [
      "Si el punto de partida es un vídeo largo ya grabado (URL o archivo) o una escena generada desde prompt, imagen y audio.",
      "Si el flujo termina en MP4 listo para publicar o requiere XML/línea de tiempo para afinar en Premiere Pro, DaVinci Resolve o Final Cut Pro.",
      "Si necesitas automatización real por API REST, webhooks/no-code, CLI o servidor MCP oficial — y no solo interfaz web.",
      "Que una página no muestre un plan gratuito en su resumen no equivale a gratuidad ni incluye costes de créditos o asientos por defecto.",
    ],
    gapsTitle: "Qué queda fuera de esta comprobación",
    gaps: [
      "No hemos medido tasas de acierto de reconocimiento de voz en acentos regionales del español (España, México, Cono Sur o Caribe); toda transcripción requiere revisión humana antes de publicar.",
      "Los precios por minuto de API, límites de créditos mensuales y condiciones de equipo deben confirmarse directamente en cada página de tarifas antes de contratar.",
      "Esta guía no es una traducción de las ediciones en inglés, chino o japonés: evalúa una selección específica de herramientas para flujos en español.",
    ],
    ui: {
      review: "Texto editorial redactado a partir de documentación oficial verificada el 2026-12-11. Pendiente de revisión estilística final por editor nativo.",
      sources: "Páginas oficiales consultadas",
      provenance: "Registro de verificación",
      query: "Consulta de referencia",
      found: "Página de entrada consultada",
      verified: "Documentación oficial contrastada",
      limits: "Límites y aspectos no verificados",
      fits: "Cuándo encaja",
      unfit: "Cuándo evitarla",
      scenario: "Escenario de uso",
      notRanking: "Esto no es un ranking. Comparamos herramientas con arquitecturas y destinos de exportación distintos sin mezclar categorías.",
      official: "Abrir sitio oficial",
      checked: `Verificado el ${COPY_DAY}`,
      directoryEn: "Directorio en inglés",
      directoryZh: "Directorio en chino",
      menu: "Menú",
      choose: "Comparativa y criterio",
      tools: "Herramientas analizadas en español",
      otherLocales: "Otros mercados",
      otherLocalesNote: "Cada mercado tiene su propia selección y redacción independiente, no una traducción automática.",
      home: "Guía en español",
    },
    tools: [
      {
        slug: "klap",
        brand: "Klap",
        officialUrl: "https://klap.app",
        metaTitle: "Klap en español: clips verticales desde URL, API y servidor MCP",
        metaDescription:
          "Análisis de Klap para transformar vídeos largos, pódcasts y webinarios en Reels, TikToks y Shorts mediante web, API, no-code y MCP.",
        heading: "Klap: extracción automática de clips verticales con API y MCP",
        lede: "Klap parte de vídeos largos, pódcasts o enlaces para generar clips listos para TikTok, Reels y YouTube Shorts con reencuadre inteligente y subtítulos automáticos. Además de su flujo web, expone API, conectores no-code y servidor MCP.",
        scenario:
          "Canales y productoras en español que publican entrevistas o webinarios extensos y buscan automatizar la generación de piezas verticales en MP4 o WebM desde Zapier, Make, n8n o un agente conectado por MCP.",
        fits: [
          "Equipos que priorizan rapidez en piloto automático desde enlace o vídeo largo hasta MP4/WebM listo para redes.",
          "Flujos automatizados con Zapier, Make, n8n, API REST o servidor MCP sin necesidad de abrir un editor NLE.",
        ],
        unfit: [
          "Montaje fino que exija exportar XML o proyecto editable hacia Adobe Premiere Pro o DaVinci Resolve (en esta ficha no consta exportación a NLE).",
          "Presupuestos que dependan de un plan gratuito permanente no confirmado en la ficha pública resumida.",
        ],
        facts: [
          { label: "Superficie de control", text: "API REST, servidor MCP e integraciones no-code (Zapier, Make, n8n)." },
          { label: "Operaciones verificadas", text: "Recorte automático de momentos clave (clipping), subtítulos automáticos y reencuadre vertical." },
          { label: "Entradas y exportación", text: "Acepta vídeo o URL; la API documenta formatos estándar como MP4, MOV y WebM." },
          { label: "Modelo y tarifas", text: "Suscripción en la nube; las condiciones actuales y límites de minutos se consultan en klap.app/pricing." },
        ],
        limits: [
          "Las puntuaciones de potencial viral que muestra la herramienta son orientativas y no garantizan alcance en español.",
          "No consta exportación de línea de tiempo para NLE en los datos verificados.",
        ],
        discovery: {
          query: "Klap clips verticales API MCP",
          queriedOn: COPY_DAY,
          foundUrl: "https://klap.app/pricing",
          foundLabel: "Página de planes de Klap",
          foundNote: "Se contrastó la estructura de suscripción y el alcance de automatización frente a las capacidades declaradas en la página principal.",
          officialUrl: "https://klap.app",
          officialLabel: "Sitio oficial de Klap",
          gap: "La disponibilidad de prueba gratuita o cuotas concretas puede variar por plan y debe revisarse en la página de precios vigente.",
        },
        sources: [
          { url: "https://klap.app", label: "Klap — Sitio oficial", note: "Clips en un clic, subtítulos, reencuadre, API, MCP e integraciones." },
          { url: "https://klap.app/pricing", label: "Klap — Precios", note: "Planes de suscripción y condiciones de uso." },
        ],
      },
      {
        slug: "opus-clip",
        brand: "OpusClip",
        officialUrl: "https://www.opus.pro",
        metaTitle: "OpusClip en español: clips cortos, exportación XML a NLE, SDKs y MCP",
        metaDescription:
          "Ficha técnica de OpusClip: recorte de vídeos largos con B-roll, exportación XML a Premiere y Resolve, 6+ SDKs oficiales, OpenAPI y Video MCP.",
        heading: "OpusClip: clips en la nube con salida XML a Premiere/Resolve y Video MCP",
        lede: "OpusClip convierte grabaciones largas y enlaces en clips verticales con subtítulos y B-roll asistido por IA, pero destaca frente a alternativas cerradas por permitir exportar XML hacia Premiere Pro y DaVinci Resolve y exponer Video MCP y SDKs oficiales.",
        scenario:
          "Equipos híbridos en español donde un flujo automatizado o un agente selecciona los mejores fragmentos y genera un primer montaje en la nube, pero un editor humano quiere rematar ritmo o color en Premiere o Resolve.",
        fits: [
          "Equipos que necesitan salida doble: MP4 hasta 1080p sin marca de agua (según plan) y exportación XML para Premiere Pro o DaVinci Resolve.",
          "Desarrolladores que integran vídeo en agentes mediante Video MCP, OpenAPI + llms.txt o SDKs en Node, Python, Go, PHP, Ruby o Java.",
        ],
        unfit: [
          "Producciones que requieran edición destructiva multipista completa dentro del navegador o generación de escenas desde cero.",
          "Equipos que necesiten superar el límite de 60 créditos mensuales del plan gratuito sin pasar a suscripción.",
        ],
        facts: [
          { label: "Superficie de control", text: "Aplicación web, API REST, Video MCP, OpenAPI + llms.txt, más de 6 SDKs oficiales y conectores CMS/Zapier." },
          { label: "Operaciones verificadas", text: "Extracción de clips, subtítulos, reencuadre automático e inserción de B-roll con IA." },
          { label: "Entradas y exportación", text: "Vídeo o URL de entrada; exportación a MP4 y XML compatible con Adobe Premiere Pro y DaVinci Resolve." },
          { label: "Plan gratuito y modelo", text: "Suscripción por créditos con nivel gratuito permanente documentado (0 USD/mes, 60 créditos/mes, hasta 1080p con límite de caducidad de 3 días en exportación gratuita)." },
        ],
        limits: [
          "Las cifras promocionales de usuarios en portada no constituyen una métrica de rendimiento editorial en español.",
          "Los costes exactos de API y niveles de equipo deben comprobarse en opus.pro/pricing.",
        ],
        discovery: {
          query: "OpusClip XML Premiere Resolve Video MCP SDK",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.opus.pro/pricing",
          foundLabel: "Tarifas de OpusClip",
          foundNote: "Verificación de créditos del plan gratuito, exportación XML a Premiere/Resolve y acceso API/MCP.",
          officialUrl: "https://www.opus.pro",
          officialLabel: "Sitio oficial de OpusClip",
          gap: "El nivel gratuito aplica restricciones de retención temporal (3 días en clips) y cuota mensual de créditos.",
        },
        sources: [
          { url: "https://www.opus.pro", label: "OpusClip — Sitio oficial", note: "Video MCP, 6+ SDKs, OpenAPI, exportación XML y B-roll." },
          { url: "https://www.opus.pro/pricing", label: "OpusClip — Tarifas", note: "Detalle del plan gratuito de 60 créditos y suscripciones." },
        ],
      },
      {
        slug: "submagic",
        brand: "Submagic",
        officialUrl: "https://www.submagic.co",
        metaTitle: "Submagic en español: subtítulos dinámicos, B-roll y API para vídeo corto",
        metaDescription:
          "Evaluación de Submagic para añadir subtítulos animados, B-roll, eliminación de silencios y automatización por API en vídeos cortos.",
        heading: "Submagic: subtítulos dinámicos y acabado rápido para formato vertical",
        lede: "Submagic se centra en el pulido de piezas cortas: subtítulos dinámicos muy legibles, inserción de B-roll, corte de silencios y reencuadre en la nube, con soporte de API REST basada en créditos para producción en lote.",
        scenario:
          "Creadores y agencias de redes sociales que ya tienen un clip o reel grabado y buscan acelerar el estilo visual de subtítulos y B-roll en español sin depender de plantillas complejas en Premiere o After Effects.",
        fits: [
          "Piezas cortas habladas a cámara que necesitan subtítulos llamativos, limpieza de pausas y B-roll rápido.",
          "Automatizaciones puntuales mediante su API HTTP con cuerpo JSON y consumo por créditos/minutos.",
        ],
        unfit: [
          "Flujos agénticos conectados vía MCP oficial (no consta servidor MCP en la documentación verificada).",
          "Edición documental multicámara o exportación de proyecto nativo a DaVinci Resolve o Final Cut Pro.",
        ],
        facts: [
          { label: "Superficie de control", text: "Interfaz web en la nube y API REST basada en créditos." },
          { label: "Operaciones verificadas", text: "Subtítulos automáticos, inserción de B-roll, eliminación de silencios y reencuadre." },
          { label: "Entradas y exportación", text: "Entrada de vídeo; exportación en MP4 (la ficha de precios recoge salida en 1080p y 30 FPS en el plan indicado)." },
          { label: "Modelo y tarifas", text: "Suscripción en la nube con acceso API limitado por minutos/créditos (p. ej., referencia de plan Pro a 39 USD/miembro/mes con 120 créditos en el registro verificado)." },
        ],
        limits: [
          "No incluye nivel gratuito permanente confirmado en los datos verificados ni exportación XML/NLE.",
          "El acceso a API y límites de duración por minuto dependen del tramo contratado.",
        ],
        discovery: {
          query: "Submagic subtítulos dinámicos API precios",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.submagic.co/pricing",
          foundLabel: "Planes de Submagic",
          foundNote: "Comprobación de exportación 1080p/30 FPS, cuota de API y estructura por créditos.",
          officialUrl: "https://www.submagic.co",
          officialLabel: "Sitio oficial de Submagic",
          gap: "Sin servidor MCP ni exportación a líneas de tiempo NLE; pensado para entregar MP4 final.",
        },
        sources: [
          { url: "https://www.submagic.co", label: "Submagic — Sitio oficial", note: "Subtítulos IA, B-roll, música y edición vertical." },
          { url: "https://www.submagic.co/pricing", label: "Submagic — Precios", note: "Planes por créditos, 1080p 30 FPS y acceso API." },
        ],
      },
      {
        slug: "kling-o1",
        brand: "Kling AI",
        officialUrl: "https://kling.ai",
        metaTitle: "Kling AI en español: O1, Kling 4.0, MCP remoto, CLI y plugins oficiales",
        metaDescription:
          "Kling AI (O1, Kling 4.0, Image 4.0, Audio 1.0) para flujos generativos de vídeo, imagen, audio y Elements mediante MCP oficial, CLI y plugins para Claude/Cursor.",
        heading: "Kling AI: generación multimodal y Elements desde MCP remoto y CLI",
        lede: "Kling AI integra los modelos O1, Kling 4.0, Image 4.0 y Audio 1.0 en un entorno web y en una pila oficial para agentes: servidor MCP remoto con OAuth, paquetes CLI en npm y plugins para Claude y Cursor.",
        scenario:
          "Estudios y desarrolladores que generan planos de recurso, animaciones con coherencia de sujeto (Elements) y pistas de audio directamente desde un agente de código o terminal, además de la consola web.",
        fits: [
          "Flujos generativos que combinan texto, imagen, vídeo y audio reutilizando sujetos consistentes (Elements).",
          "Equipos técnicos que desean invocar tareas y consultar créditos mediante MCP remoto (https://kling.ai/mcp/plugin), CLI (@klingai/cli-global) o plugins oficiales en GitHub.",
        ],
        unfit: [
          "Cortar silencios o subtitular entrevistas largas ya rodadas (no es un editor de transcripción ni un NLE).",
          "Mezclar cuentas de la región Global (kling.ai) y China (klingai.com): sus endpoints OAuth, créditos y tareas están completamente separados.",
        ],
        facts: [
          { label: "Superficie de control", text: "Aplicación web, servidor MCP remoto con OAuth, CLI oficial (@klingai/cli-global) y plugins para Claude y Cursor." },
          { label: "Operaciones verificadas", text: "Edición generativa, generación de vídeo/imagen/audio, mezcla de audio, guion gráfico y reutilización de Elements." },
          { label: "Separación regional", text: "Región Global en kling.ai (MCP https://kling.ai/mcp/plugin) y región China en klingai.com (MCP https://klingai.com/mcp/plugin) con cuentas independientes." },
          { label: "Modelo y tarifas", text: "Sistema basado en créditos en la nube; precios para desarrolladores en kling.ai/dev/pricing." },
        ],
        limits: [
          "Las métricas de calidad visual o tiempos de renderizado varían según modelo y cola en la nube y no se comparan en esta ficha.",
          "No ofrece exportación de proyectos de línea de tiempo para Premiere o Resolve.",
        ],
        discovery: {
          query: "Kling AI MCP plugin CLI global guía oficial",
          queriedOn: COPY_DAY,
          foundUrl: "https://kling.ai/app/mcp/guide",
          foundLabel: "Guía oficial MCP y CLI de Kling AI",
          foundNote: "Documentación oficial de configuración OAuth remota, paquetes npm @klingai y repositorios de plugins.",
          officialUrl: "https://kling.ai",
          officialLabel: "Kling AI (Región Global)",
          gap: "Para equipos fuera de China debe utilizarse exclusivamente la documentación y endpoints de la región Global (kling.ai).",
        },
        sources: [
          { url: "https://kling.ai", label: "Kling AI — Sitio oficial Global", note: "Estudio web para O1, Kling 4.0, Image 4.0 y Audio 1.0." },
          { url: "https://kling.ai/app/mcp/guide", label: "Kling AI — Guía MCP & CLI", note: "Configuración OAuth MCP y paquetes CLI." },
          { url: "https://kling.ai/dev/pricing", label: "Kling AI — Tarifas API/Dev", note: "Estructura de créditos para desarrolladores." },
        ],
      },
      {
        slug: "descript",
        brand: "Descript",
        officialUrl: "https://www.descript.com",
        metaTitle: "Descript en español: edición de vídeo sobre texto, Underlord y MCP oficial",
        metaDescription:
          "Análisis de Descript para editar entrevistas y pódcasts como un documento, limpiar audio, quitar muletillas y conectar agentes por OAuth MCP.",
        heading: "Descript: edición de vídeo como texto con copiloto Underlord y MCP",
        lede: "Descript transcribe la grabación para cortar vídeo y audio borrando palabras del texto, eliminar pausas o muletillas y limpiar sonido. Además del editor en escritorio y navegador, ofrece el asistente Underlord y un endpoint remoto OAuth MCP.",
        scenario:
          "Equipos de pódcast en vídeo, formación o comunicación corporativa en español que necesitan hacer un primer montaje rápido sobre el guion transcrito y, si hace falta, entregar la línea de tiempo a un editor tradicional.",
        fits: [
          "Entrevistas, tutoriales y pódcasts donde el criterio de corte es narrativo y textual antes que visual.",
          "Flujos que necesitan exportar la línea de tiempo a Final Cut Pro, Adobe Premiere, Audition o Logic, o conectarse por MCP oficial (api.descript.com/v2/mcp).",
        ],
        unfit: [
          "Extracción masiva de decenas de clips verticales en un clic desde URL sin revisión editorial.",
          "Generación cinematográfica pura desde prompt de imagen y vídeo sin grabación previa.",
        ],
        facts: [
          { label: "Superficie de control", text: "Editor web y de escritorio, chat copiloto (Underlord) y servidor MCP remoto OAuth oficial (https://api.descript.com/v2/mcp)." },
          { label: "Operaciones verificadas", text: "Corte grueso sobre transcripción, eliminación de muletillas y silencios, subtítulos, limpieza de audio, multicámara y reencuadre." },
          { label: "Entradas y exportación", text: "Vídeo, audio y transcripción; exportación de línea de tiempo documentada hacia Final Cut Pro, Premiere Pro, Audition, Logic y Pro Tools." },
          { label: "Plan gratuito", text: "Suscripción con plan gratuito sin tarjeta de crédito documentado en la página oficial." },
        ],
        limits: [
          "La calidad de transcripción y detección de muletillas en español depende del ruido de sala y solapamiento de voces.",
          "No sustituye el etalonaje o acabado avanzado de DaVinci Resolve.",
        ],
        discovery: {
          query: "Descript MCP oficial Underlord exportación Premiere Final Cut",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.descript.com/pricing",
          foundLabel: "Planes de Descript",
          foundNote: "Verificación del plan gratuito sin tarjeta, acceso MCP y exportación de líneas de tiempo.",
          officialUrl: "https://www.descript.com",
          officialLabel: "Sitio oficial de Descript",
          gap: "El uso avanzado de minutos de transcripción, exportación en alta resolución y funciones de Underlord está sujeto a los límites del plan.",
        },
        sources: [
          { url: "https://www.descript.com", label: "Descript — Sitio oficial", note: "Edición por transcripción, Underlord y capacidades MCP." },
          { url: "https://www.descript.com/pricing", label: "Descript — Precios", note: "Plan gratuito sin tarjeta y suscripciones." },
        ],
      },
    ],
    compare: {
      slug: "opus-clip-vs-klap",
      left: "opus-clip",
      right: "klap",
      metaTitle: "OpusClip vs Klap en español: exportación XML a NLE frente a automatización directa",
      metaDescription:
        "Comparativa objetiva entre OpusClip y Klap: cuándo conviene exportar XML a Premiere/Resolve con SDKs y cuándo basta entregar MP4/WebM por API o no-code.",
      heading: "OpusClip y Klap, separados por destino de entrega y ecosistema",
      lede: "Ambos convierten vídeos largos y enlaces en clips verticales con subtítulos y reencuadre, y ambos ofrecen API y MCP. La diferencia práctica está en si tu equipo termina en un editor profesional (XML) o publica directo desde automatizaciones.",
      criteria: [
        {
          label: "Salida hacia edición profesional",
          left: "Exporta MP4 y proyecto XML compatible con Adobe Premiere Pro y DaVinci Resolve.",
          right: "Documenta formatos estándar MP4, MOV y WebM en API; sin exportación XML/NLE verificada.",
        },
        {
          label: "Herramientas para desarrolladores",
          left: "Video MCP, OpenAPI + llms.txt y más de 6 SDKs oficiales (Node, Python, Go, PHP, Ruby, Java).",
          right: "API REST, servidor MCP e integraciones listas para Zapier, Make y n8n.",
        },
        {
          label: "B-roll y acabado en el clip",
          left: "Incluye inserción de B-roll con IA además de recorte, subtítulos y reencuadre.",
          right: "Centrado en detección de momentos, subtítulos automáticos y reencuadre vertical.",
        },
        {
          label: "Plan gratuito de entrada",
          left: "Plan gratuito permanente documentado (0 USD/mes, 60 créditos, clips hasta 1080p con caducidad de 3 días).",
          right: "Suscripción sin nivel gratuito permanente confirmado en la ficha verificada.",
        },
        {
          label: "Enfoque de flujo",
          left: "Puente entre selección automática en la nube y refinamiento posterior en NLE o pipeline con SDK.",
          right: "Publicación directa desde web o flujos no-code sin pasar por mesa de edición.",
        },
      ],
      chooseLeft:
        "Elige OpusClip si necesitas abrir los clips seleccionados en Premiere Pro o DaVinci Resolve vía XML, probar antes con un plan gratuito documentado o integrar SDKs oficiales en varios lenguajes.",
      chooseRight:
        "Elige Klap si tu equipo entrega directamente MP4/WebM desde enlaces o grabaciones largas usando Make, Zapier, n8n o MCP sin volver a un editor NLE.",
      neither:
        "Si necesitas borrar muletillas sobre una transcripción de pódcast de una hora o generar escenas nuevas desde prompt, ninguna de estas dos es la herramienta adecuada: revisa Descript o Kling AI.",
    },
  },
  {
    locale: "pt",
    htmlLang: "pt-BR",
    ogLocale: "pt_BR",
    path: "/pt",
    nativeName: "Português",
    dir: "ltr",
    copyDay: COPY_DAY,
    metaTitle: "Cortes automáticos, legendas dinâmicas e vídeo por código em português",
    metaDescription:
      "Comparação técnica em português (Brasil) para escolher entre ferramentas de cortes de vídeo longo, legendas dinâmicas, geração multimodal e renderização programática em React.",
    heading: "Cortes automáticos, legendas dinâmicas e vídeo por código",
    lede: "No Brasil, quem opera cortes para Reels, TikTok e Shorts costuma misturar ferramentas de recorte, acabamento de legenda, geração de cena e vídeo programático no mesmo orçamento. Separamos cinco ferramentas pelo que realmente aceitam na entrada e entregam na saída.",
    scenarioTitle: "Que tipo de operação esta página atende",
    scenario:
      "Operações de conteúdo em português (podcasts, canais de corte, agências de tráfego e times de produto) que precisam decidir entre extrair clipes de vídeos longos, automatizar legendas via API/n8n, gerar cenas inéditas ou renderizar vídeos por código.",
    criteriaTitle: "Critérios para decidir primeiro",
    criteria: [
      "O ponto de partida é um vídeo longo já gravado (podcast, live, aula) ou código React/TypeScript e prompts?",
      "A entrega final exige integração com n8n, API REST, CLI ou servidor MCP oficial?",
      "Você precisa de plano gratuito verificável para validar fluxo antes de pagar por créditos ou assinatura?",
      "Licença de código aberto ou código-fonte disponível (source-available) não significa uso comercial irrestrito sem ler os termos.",
    ],
    gapsTitle: "O que não foi medido aqui",
    gaps: [
      "Não testamos precisão de transcrição em português brasileiro com gírias regionais ou áudio ruidoso; revisão humana continua indispensável.",
      "Valores em real (BRL), impostos e cotações de cartão não são convertidos aqui: confira sempre a página oficial de preços.",
      "Esta edição em português é independente das guias em inglês, espanhol ou japonês e foca nas 5 ferramentas abaixo.",
    ],
    ui: {
      review: "Conteúdo editorial elaborado com base nas páginas oficiais consultadas em 2026-12-11. Aguardando revisão final de editor nativo em PT-BR.",
      sources: "Fontes oficiais consultadas",
      provenance: "Rastreabilidade da verificação",
      query: "Consulta de verificação",
      found: "Página consultada primeiro",
      verified: "Documentação oficial confirmada",
      limits: "Limites e lacunas desta ficha",
      fits: "Quando faz sentido",
      unfit: "Quando não serve",
      scenario: "Cenário típico",
      notRanking: "Isto não é um ranking. As ferramentas abaixo pertencem a camadas diferentes de produção e automação.",
      official: "Abrir site oficial",
      checked: `Verificado em ${COPY_DAY}`,
      directoryEn: "Diretório em inglês",
      directoryZh: "Diretório em chinês",
      menu: "Menu",
      choose: "Como escolher",
      tools: "Ferramentas analisadas em português",
      otherLocales: "Outros mercados",
      otherLocalesNote: "Cada idioma apresenta uma curadoria própria de mercado, não uma tradução automática.",
      home: "Guia em português",
    },
    tools: [
      {
        slug: "vizard",
        brand: "Vizard",
        officialUrl: "https://vizard.ai",
        metaTitle: "Vizard em português: cortes de vídeos longos com fluxo pronto para n8n e API",
        metaDescription:
          "Ficha técnica do Vizard: transformação de podcasts e lives em clipes curtos com legendas, reenquadramento, API e template oficial de n8n.",
        heading: "Vizard: cortes em escala com API e template oficial de n8n",
        lede: "O Vizard transforma vídeos longos ou links em dezenas de clipes curtos com legendas automáticas e reenquadramento vertical. Seu diferencial operacional está na API de geração de shorts e no fluxo pré-configurado em JSON para n8n.",
        scenario:
          "Canais de podcast, infoprodutores e times de social media que recebem gravações longas semanais e querem automatizar o fatiamento com n8n sem programar integrações do zero.",
        fits: [
          "Operações que já usam n8n para automatizar publicação e buscam um template JSON pronto ligado à API do Vizard.",
          "Validação inicial sem custo imediato, já que a página oficial lista plano gratuito e acesso de teste à API.",
        ],
        unfit: [
          "Times que exigem servidor MCP nativo ou exportação direta de timeline XML para Premiere Pro e DaVinci Resolve.",
          "Edição de código ou controle quadro a quadro de motion graphics (papel de ferramentas como Remotion).",
        ],
        facts: [
          { label: "Superfície de controle", text: "API REST e automação no-code com template oficial para n8n em JSON." },
          { label: "Operações verificadas", text: "Corte automático de vídeos longos (clipping), legendas automáticas e reenquadramento vertical." },
          { label: "Entradas e saída", text: "Aceita upload de vídeo ou URL; saída focada em clipes curtos prontos para redes sociais." },
          { label: "Plano gratuito", text: "Plano gratuito e uso inicial de API documentados na página oficial de preços." },
        ],
        limits: [
          "Não consta servidor MCP oficial nem exportação de projeto para editores NLE nos dados verificados.",
          "Promessas de 'clipes virais em um clique' dependem do conteúdo original e da revisão das legendas em português.",
        ],
        discovery: {
          query: "Vizard cortes API n8n template plano gratuito",
          queriedOn: COPY_DAY,
          foundUrl: "https://vizard.ai/pricing",
          foundLabel: "Página de preços do Vizard",
          foundNote: "Verificação de plano gratuito, acesso de API e suporte de automação no-code.",
          officialUrl: "https://vizard.ai",
          officialLabel: "Site oficial do Vizard",
          gap: "Limites exatos de minutos mensais por plano devem ser confirmados antes de colocar fluxos de cliente em produção.",
        },
        sources: [
          { url: "https://vizard.ai", label: "Vizard — Site oficial", note: "Cortes automáticos, API e fluxo pré-configurado em n8n." },
          { url: "https://vizard.ai/pricing", label: "Vizard — Preços", note: "Planos mensais, anuais e nível gratuito." },
        ],
      },
      {
        slug: "submagic",
        brand: "Submagic",
        officialUrl: "https://www.submagic.co",
        metaTitle: "Submagic em português: legendas dinâmicas, B-roll e corte de silêncio por API",
        metaDescription:
          "Análise do Submagic para acabamento de Reels, TikToks e Shorts com legendas animadas, B-roll, remoção de silêncio e API baseada em créditos.",
        heading: "Submagic: acabamento visual de legendas e B-roll para vídeos curtos",
        lede: "Enquanto ferramentas de clipping focam em descobrir trechos dentro de uma hora de podcast, o Submagic concentra-se em dar ritmo ao vídeo curto: legendas dinâmicas, B-roll automático, remoção de silêncios e API REST por créditos.",
        scenario:
          "Criadores, editores freelancer e agências brasileiras que já receberam o trecho cortado e querem aplicar legendas de alta retenção e B-roll rápido em PT-BR sem montar keyframes manualmente.",
        fits: [
          "Vídeos curtos falados para câmera que precisam de legendas estilizadas, remoção de pausas e B-roll em minutos.",
          "Pipelines de produção que consomem a API REST (JSON) para processar vídeos curtos em 1080p.",
        ],
        unfit: [
          "Equipes que buscam servidor MCP oficial ou plano gratuito permanente garantido.",
          "Fatiamento de podcasts de 2 horas via n8n sem pré-seleção (onde Vizard ou Klap se encaixam melhor).",
        ],
        facts: [
          { label: "Superfície de controle", text: "Aplicação web na nuvem e API REST baseada em créditos." },
          { label: "Operações verificadas", text: "Legendas dinâmicas, B-roll, remoção de silêncios e reenquadramento." },
          { label: "Entradas e saída", text: "Entrada em vídeo; exportação em MP4 (a página de preços cita 1080p a 30 FPS no plano descrito)." },
          { label: "Modelo e tarifas", text: "Assinatura com API por créditos/minutos (referência verificada do plano Pro a 39 USD/membro/mês com 120 créditos)." },
        ],
        limits: [
          "Sem servidor MCP nem exportação XML para Premiere/Resolve nos dados verificados.",
          "A cota de API é restrita por minutos mensais conforme o plano escolhido.",
        ],
        discovery: {
          query: "Submagic legendas dinâmicas API créditos",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.submagic.co/pricing",
          foundLabel: "Página de preços do Submagic",
          foundNote: "Confirmação de exportação MP4 1080p 30 FPS, cota de API e cobrança por créditos.",
          officialUrl: "https://www.submagic.co",
          officialLabel: "Site oficial do Submagic",
          gap: "Ausência de plano gratuito permanente confirmado na documentação resumida.",
        },
        sources: [
          { url: "https://www.submagic.co", label: "Submagic — Site oficial", note: "Legendas automáticas, B-roll, música e efeitos." },
          { url: "https://www.submagic.co/pricing", label: "Submagic — Preços", note: "Detalhes de créditos, 1080p 30 FPS e integrações via API." },
        ],
      },
      {
        slug: "klap",
        brand: "Klap",
        officialUrl: "https://klap.app",
        metaTitle: "Klap em português: recortes de vídeo longo com MCP, Zapier, Make e n8n",
        metaDescription:
          "Visão técnica do Klap: geração de TikToks, Reels e Shorts a partir de URLs e vídeos longos com API, servidor MCP e conectores Zapier/Make/n8n.",
        heading: "Klap: fatiamento automático conectado a MCP, Zapier, Make e n8n",
        lede: "O Klap transforma vídeos longos, podcasts e webinars em peças verticais em um clique, combinando reenquadramento, legendas e automação tanto por API e conectores no-code quanto por servidor MCP.",
        scenario:
          "Times enxutos que já usam Make, Zapier, n8n ou agentes com MCP para receber um link do YouTube e devolver arquivos MP4 ou WebM prontos para aprovação.",
        fits: [
          "Automação ponta a ponta de vídeo longo para clipes verticais via MCP, API REST ou Zapier/Make/n8n.",
          "Fluxos que aceitam saída direta em MP4, MOV ou WebM via API sem etapa em editor NLE.",
        ],
        unfit: [
          "Quem depende de exportação XML para continuar editando cortes em Premiere Pro ou DaVinci Resolve.",
          "Operações que exigem plano gratuito contínuo sem assinatura.",
        ],
        facts: [
          { label: "Superfície de controle", text: "API REST, servidor MCP e integrações nativas com Zapier, Make e n8n." },
          { label: "Operações verificadas", text: "Extração de clipes (clipping), legendas automáticas e reenquadramento." },
          { label: "Entradas e saída", text: "Vídeo ou URL; API compatível com MP4, MOV e WebM." },
          { label: "Modelo e tarifas", text: "Assinatura na nuvem; valores vigentes em klap.app/pricing." },
        ],
        limits: [
          "Pontuação de viralidade exibida pela plataforma não garante desempenho orgânico no algoritmo brasileiro.",
          "Não documenta exportação para timeline NLE nem plano gratuito permanente na ficha verificada.",
        ],
        discovery: {
          query: "Klap MCP server Zapier Make n8n API",
          queriedOn: COPY_DAY,
          foundUrl: "https://klap.app/pricing",
          foundLabel: "Página de preços do Klap",
          foundNote: "Verificação de planos de assinatura frente às superfícies de API e MCP listadas no site.",
          officialUrl: "https://klap.app",
          officialLabel: "Site oficial do Klap",
          gap: "Verifique em klap.app/pricing se há cota de teste gratuita vigente antes de integrar em produção.",
        },
        sources: [
          { url: "https://klap.app", label: "Klap — Site oficial", note: "Clipes curtos, legendas, API, MCP e conectores no-code." },
          { url: "https://klap.app/pricing", label: "Klap — Preços", note: "Assinaturas e limites de processamento." },
        ],
      },
      {
        slug: "kling-o1",
        brand: "Kling AI",
        officialUrl: "https://kling.ai",
        metaTitle: "Kling AI em português: geração O1 e 4.0 com MCP remoto, CLI e plugins",
        metaDescription:
          "Kling AI (O1, Kling 4.0, Image 4.0, Audio 1.0) com fluxo de imagem, vídeo, áudio e Elements via servidor MCP oficial, pacotes npm CLI e plugins Claude/Cursor.",
        heading: "Kling AI: geração multimodal e Elements por MCP remoto e CLI",
        lede: "O Kling AI reúne os modelos O1, Kling 4.0, Image 4.0 e Audio 1.0 para gerar e editar cenas, áudio e personagens consistentes (Elements), oferecendo um ecossistema completo para agentes com MCP OAuth remoto, CLI oficial e plugins para Claude e Cursor.",
        scenario:
          "Estúdios criativos e desenvolvedores no Brasil que precisam gerar B-roll inédito, animar referências visuais mantendo consistência de sujeito ou acionar gerações direto pelo terminal ou IDE.",
        fits: [
          "Criação generativa multimodal (texto, imagem, vídeo e áudio) com reaproveitamento de Elements.",
          "Equipes que conectam agentes via MCP remoto Global (https://kling.ai/mcp/plugin), CLI (@klingai/cli-global) ou plugins oficiais no GitHub.",
        ],
        unfit: [
          "Cortar podcasts gravados ou gerar legendas de entrevista (não substitui Vizard, Submagic nem editores NLE).",
          "Confundir contas Global (kling.ai) com China (klingai.com): OAuth, créditos e tarefas não se comunicam entre regiões.",
        ],
        facts: [
          { label: "Superfície de controle", text: "Estúdio web, servidor MCP remoto com OAuth, CLI oficial (@klingai/cli-global) e plugins para Claude e Cursor." },
          { label: "Operações verificadas", text: "Edição generativa, geração de vídeo/imagem/áudio, mixagem de áudio, storyboard e Elements." },
          { label: "Região Global vs. China", text: "Usuários no Brasil devem usar a região Global em kling.ai (MCP https://kling.ai/mcp/plugin), separada de klingai.com." },
          { label: "Modelo e tarifas", text: "Consumo por créditos em nuvem; tabela de API e desenvolvedores em kling.ai/dev/pricing." },
        ],
        limits: [
          "Não exporta linha de tempo para Premiere, Resolve ou Final Cut Pro.",
          "Tempo de fila e custo por segundo variam por modelo e resolução escolhida.",
        ],
        discovery: {
          query: "Kling AI MCP CLI @klingai/cli-global documentação oficial",
          queriedOn: COPY_DAY,
          foundUrl: "https://kling.ai/app/mcp/guide",
          foundLabel: "Guia oficial MCP e CLI do Kling AI",
          foundNote: "Confirmação do endpoint OAuth Global, pacotes npm e repositórios oficiais de plugins.",
          officialUrl: "https://kling.ai",
          officialLabel: "Kling AI (Global)",
          gap: "É obrigatório alinhar conta, plugin e CLI à região Global para evitar falhas de autenticação OAuth.",
        },
        sources: [
          { url: "https://kling.ai", label: "Kling AI — Site oficial Global", note: "Estúdio web O1, Kling 4.0, Image 4.0 e Audio 1.0." },
          { url: "https://kling.ai/app/mcp/guide", label: "Kling AI — Guia MCP & CLI", note: "Integração OAuth MCP, CLI e clientes compatíveis." },
          { url: "https://kling.ai/dev/pricing", label: "Kling AI — Preços Dev", note: "Créditos para uso programático." },
        ],
      },
      {
        slug: "remotion",
        brand: "Remotion",
        officialUrl: "https://www.remotion.dev",
        metaTitle: "Remotion em português: vídeos programáticos em React com Agent Skills e MCP",
        metaDescription:
          "Remotion para gerar MP4 e motion graphics a partir de código React/TypeScript, com Skills oficiais para Claude/Codex/Cursor e servidor MCP de licença.",
        heading: "Remotion: vídeo programático em React para agentes e renderização em escala",
        lede: "O Remotion trata o vídeo como componente React e TypeScript: você escreve código determinístico para renderizar MP4 e motion graphics localmente ou em workers na nuvem (AWS Lambda / Cloud Run), agora apoiado por Agent Skills oficiais e servidor MCP.",
        scenario:
          "Times de engenharia, SaaS e automação no Brasil que geram retrospectivas personalizadas, vídeos de dados em lote ou motion graphics reproduzíveis direto de pipelines de código e agentes de programação.",
        fits: [
          "Vídeos orientados a dados, templates versionados em Git e renderização em massa via CLI ou Cloud Run / AWS Lambda.",
          "Agentes como Claude Code, Codex e Cursor equipados com as Skills oficiais (npx remotion skills add) e CLI (npx create-video).",
        ],
        unfit: [
          "Editores que não escrevem TypeScript/React e querem apenas clicar em cortes de podcast ou legendas rápidas.",
          "Empresas que assumem código-fonte aberto como licença MIT gratuita: a licença company source-available exige conferência em remotion.dev/license.",
        ],
        facts: [
          { label: "Superfície de controle", text: "CLI (npx create-video), SDK React/TypeScript, Agent Skills oficiais (npx remotion skills add) e servidor MCP oficial (https://remotion.dev/mcp)." },
          { label: "Operações verificadas", text: "Composição programática em React, legendas e renderização determinística de MP4 e gráficos animados." },
          { label: "Hospedagem", text: "Código-fonte disponível (source-available) para execução local ou distribuída em nuvem (AWS Lambda / Cloud Run)." },
          { label: "Licenciamento", text: "Termos específicos para indivíduos, pequenas equipes e empresas detalhados em remotion.dev/license." },
        ],
        limits: [
          "O SDK WebMCP mencionado na página ainda está sinalizado como recurso futuro ('Soon'), não devendo ser tratado como já disponível em produção.",
          "Exige infraestrutura de código e renderização, não sendo um editor visual tradicional.",
        ],
        discovery: {
          query: "Remotion Agent Skills MCP licença oficial",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.remotion.dev/docs/ai/skills",
          foundLabel: "Documentação oficial de Agent Skills do Remotion",
          foundNote: "Verificação do comando npx remotion skills add, endpoint MCP de licenciamento e termos de licença.",
          officialUrl: "https://www.remotion.dev",
          officialLabel: "Site oficial do Remotion",
          gap: "Avaliar previamente os critérios de faturamento e tamanho de equipe na página oficial de licença antes de uso corporativo.",
        },
        sources: [
          { url: "https://www.remotion.dev", label: "Remotion — Site oficial", note: "Framework React para vídeo programático." },
          { url: "https://www.remotion.dev/docs/ai/skills", label: "Remotion — Agent Skills", note: "Instalação de skills para Claude Code, Codex e Cursor." },
          { url: "https://www.remotion.dev/license", label: "Remotion — Licença e Preços", note: "Regras da licença source-available." },
        ],
      },
    ],
    compare: {
      slug: "submagic-vs-vizard",
      left: "submagic",
      right: "vizard",
      metaTitle: "Submagic vs Vizard em português: acabamento de legenda ou corte com n8n",
      metaDescription:
        "Comparativo prático entre Submagic e Vizard para operações no Brasil: quando usar cada um segundo entrada, automação n8n, API e plano gratuito.",
      heading: "Submagic e Vizard atuam em etapas diferentes do vídeo curto",
      lede: "Embora ambos entreguem vídeos verticais com legendas automáticas e possuam API, eles resolvem problemas distintos: o Vizard foca em fatiar vídeos longos com automação pronta para n8n; o Submagic foca no acabamento visual de clipes curtos com legendas estilizadas, B-roll e corte de silêncio.",
      criteria: [
        {
          label: "Ponto de partida ideal",
          left: "Clipes curtos já recortados que precisam de legendas dinâmicas, remoção de silêncio e B-roll.",
          right: "Vídeos longos ou links de podcast para fatiar automaticamente em dezenas de clipes.",
        },
        {
          label: "Automação e integrações",
          left: "API REST baseada em créditos (JSON), sem template oficial de n8n destacado nos dados.",
          right: "API REST e template oficial pré-configurado em JSON para automatizar fluxos no n8n.",
        },
        {
          label: "Operações de edição verificadas",
          left: "Legendas dinâmicas, B-roll, remoção de silêncios e reenquadramento.",
          right: "Clipping de vídeo longo, legendas automáticas e reenquadramento vertical.",
        },
        {
          label: "Plano gratuito inicial",
          left: "Sem plano gratuito permanente confirmado na ficha resumida.",
          right: "Plano gratuito e teste inicial de API documentados na página oficial.",
        },
        {
          label: "MCP e exportação NLE",
          left: "Sem servidor MCP nem exportação XML para Premiere/Resolve confirmados.",
          right: "Sem servidor MCP nem exportação XML para Premiere/Resolve confirmados.",
        },
      ],
      chooseLeft:
        "Escolha o Submagic quando você já tem o trecho curto selecionado e quer agilizar legendas chamativas, limpeza de silêncios e B-roll em 1080p via web ou API.",
      chooseRight:
        "Escolha o Vizard quando o gargalo é transformar gravações longas em vários cortes curtos automaticamente — especialmente se o seu time já roda fluxos no n8n e quer validar no plano gratuito.",
      neither:
        "Se você precisa montar vídeos totalmente por código React (Remotion) ou gerar cenas inéditas via MCP remoto (Kling AI), nenhuma dessas duas opções atende ao fluxo.",
    },
  },
  {
    locale: "de",
    htmlLang: "de",
    ogLocale: "de_DE",
    path: "/de",
    nativeName: "Deutsch",
    dir: "ltr",
    copyDay: COPY_DAY,
    metaTitle: "Programmatisches Video, lokale NLE-MCPs und Enterprise-Avatare",
    metaDescription:
      "Sachliche Einordnung auf Deutsch für Engineering-, Postproduktion- und L&D-Teams: Remotion, lokale MCP-Server für DaVinci Resolve und Premiere Pro sowie HeyGen und Synthesia.",
    heading: "Programmatisches Video, lokale NLE-MCPs und Enterprise-Avatare",
    lede: "Deutschsprachige Technik- und Produktionsteams stehen vor drei klar getrennten Architekturen: Code-basiertes Rendering mit React, lokale Agentensteuerung in DaVinci Resolve oder Premiere Pro über MCP sowie cloudbasierte Avatar- und Lokalisierungsstudios. Diese Übersicht vergleicht Fakten statt Werbeversprechen.",
    scenarioTitle: "Welche Arbeitsabläufe hier eingeordnet werden",
    scenario:
      "Softwareteams, Postproduktionshäuser und Unternehmenskommunikation im DACH-Raum, die entweder datengetriebene Videos aus Code rendern, bestehende NLE-Projekte per MCP ansprechen oder mehrsprachige Schulungs- und Produktvideos aus Skripten erstellen.",
    criteriaTitle: "Entscheidungskriterien vorab",
    criteria: [
      "Bleibt das Rohmaterial lokal in einer DaVinci-Resolve- oder Premiere-Pro-Timeline, oder läuft die Verarbeitung in einer Cloud-Plattform?",
      "Wird ein offizielles MCP- oder CLI-Interface vorausgesetzt, oder reicht eine klassische Web-Oberfläche mit REST-API?",
      "Handelt es sich um echte MIT-Open-Source-Software (mit lokalem NLE als Voraussetzung) oder um eine Source-Available-Firmenlizenz bzw. Cloud-Subskription?",
      "Datenschutz-, NDA- und Compliance-Anforderungen im DACH-Raum entscheiden oft zwischen lokalem Desktop-MCP und Cloud-Avatar-Dienst.",
    ],
    gapsTitle: "Was diese Übersicht bewusst offenlässt",
    gaps: [
      "Lokale MCP-Server sind keine eigenständigen Videoschnittprogramme: Sie setzen eine installierte NLE-Umgebung (Resolve Studio bzw. Premiere Pro mit UXP-Plugin) voraus.",
      "Preise pro Sitzplatz, Enterprise-Verträge und DSGVO-/AVV-Vereinbarungen wurden nicht vertraglich geprüft und müssen direkt beim Anbieter angefragt werden.",
      "Diese deutsche Auswahl ist keine Übersetzung der englischen oder französischen Seiten, sondern auf technische und betriebliche Workflows zugeschnitten.",
    ],
    ui: {
      review: "Redaktionell erstellt auf Basis offizieller Dokumentationen vom 2026-12-11. Muttersprachliches Fachlektorat steht noch aus.",
      sources: "Geprüfte Originalquellen",
      provenance: "Quellennachweis",
      query: "Referenzabfrage",
      found: "Zuerst geprüfte Seite",
      verified: "Abgeglichene Originaldokumentation",
      limits: "Grenzen und ungeprüfte Punkte",
      fits: "Wann es passt",
      unfit: "Wann es nicht passt",
      scenario: "Einsatzszenario",
      notRanking: "Dies ist kein Ranking. Programmatische Frameworks, lokale NLE-Bridges und Cloud-Avatar-Studios lösen grundverschiedene Aufgaben.",
      official: "Offizielle Seite öffnen",
      checked: `Geprüft am ${COPY_DAY}`,
      directoryEn: "Englisches Verzeichnis",
      directoryZh: "Chinesisches Verzeichnis",
      menu: "Menü",
      choose: "Vergleich & Auswahlhilfe",
      tools: "Analysierte Werkzeuge",
      otherLocales: "Weitere Märkte",
      otherLocalesNote: "Jede Sprachversion bildet einen eigenen Redaktionsfokus ohne automatische Übersetzung.",
      home: "Deutsche Übersicht",
    },
    tools: [
      {
        slug: "remotion",
        brand: "Remotion",
        officialUrl: "https://www.remotion.dev",
        metaTitle: "Remotion auf Deutsch: React-Videos per Code, Agent Skills und MCP",
        metaDescription:
          "Technische Einordnung von Remotion: MP4-Rendering aus TypeScript/React, offizielle Agent Skills (npx remotion skills add), Lizenz-MCP und Cloud-Worker.",
        heading: "Remotion: deterministische Videos aus React und TypeScript",
        lede: "Remotion ermöglicht es Entwicklerteams, Videos und Motion Graphics als React-Komponenten zu programmieren und reproduzierbar als MP4 zu rendern — lokal oder verteilt auf Cloud-Workern wie AWS Lambda und Cloud Run, ergänzt durch offizielle Agent Skills und einen Lizenz-MCP.",
        scenario:
          "Produkt- und Engineering-Teams, die personalisierte Produktclips, datengetriebene Reportings oder wiederverwendbare Design-System-Animationen direkt aus Git-Repositories und Coding-Agenten erzeugen.",
        fits: [
          "Teams mit TypeScript-/React-Kompetenz, die deterministische Video-Pipelines via CLI (npx create-video) oder Lambda/Cloud Run betreiben.",
          "Coding-Agenten wie Claude Code, Codex oder Cursor mit den offiziellen Agent Skills (npx remotion skills add).",
        ],
        unfit: [
          "Redaktionen ohne Entwicklerressourcen, die klassisches Timeline-Editing oder KI-Avatare im Browser suchen.",
          "Unternehmen, die 'Open Source' mit kostenfreier MIT-Lizenz verwechseln: Remotion nutzt eine Source-Available-Firmenlizenz (remotion.dev/license).",
        ],
        facts: [
          { label: "Steuerung", text: "CLI (npx create-video), React/TypeScript-SDK, offizielle Agent Skills (npx remotion skills add) und Konto-/Lizenz-MCP (https://remotion.dev/mcp)." },
          { label: "Verifizierte Funktionen", text: "Programmatische Videokomposition, Untertitel-Rendering und automatisierter Export." },
          { label: "Betriebsmodell", text: "Selbst gehostet auf eigener Hardware oder über Cloud-Render-Worker (AWS Lambda / Cloud Run)." },
          { label: "Lizenz", text: "Source-available Company License; kostenlose und kostenpflichtige Schwellenwerte sind unter remotion.dev/license geregelt." },
        ],
        limits: [
          "Das auf der Website angekündigte WebMCP-Integrations-SDK ist noch mit 'Soon' markiert und nicht als produktiv verifiziert.",
          "Kein klassischer NLE-Import oder Schnitt von Interview-Rohmaterial über Transkript.",
        ],
        discovery: {
          query: "Remotion Agent Skills MCP Lizenzbedingungen",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.remotion.dev/docs/ai/skills",
          foundLabel: "Remotion Dokumentation: Agent Skills",
          foundNote: "Überprüfung der offiziellen Skill-Installation, des Lizenz-MCPs und der Lizenzbedingungen.",
          officialUrl: "https://www.remotion.dev",
          officialLabel: "Offizielle Website von Remotion",
          gap: "Vor kommerziellem Einsatz in größeren Unternehmen muss die genaue Lizenzpflicht unter remotion.dev/license geprüft werden.",
        },
        sources: [
          { url: "https://www.remotion.dev", label: "Remotion — Offizielle Website", note: "React-basiertes Video-Framework und CLI." },
          { url: "https://www.remotion.dev/docs/ai/skills", label: "Remotion — Agent Skills", note: "Integration für Claude Code, Codex und Cursor." },
          { url: "https://www.remotion.dev/license", label: "Remotion — Lizenz & Preise", note: "Bedingungen für Einzelpersonen, kleine Teams und Unternehmen." },
        ],
      },
      {
        slug: "davinci-resolve-mcp",
        brand: "DaVinci Resolve MCP",
        officialUrl: "https://github.com/samuelgursky/davinci-resolve-mcp",
        metaTitle: "DaVinci Resolve MCP: lokaler MIT-MCP-Server für Resolve Studio",
        metaDescription:
          "Open-Source MIT-MCP-Server für DaVinci Resolve Studio: Steuerung von Timelines, Media Pool, Markern, Color und Render-Aktionen über die Scripting-API.",
        heading: "DaVinci Resolve MCP: lokale Timeline- und Media-Pool-Automation",
        lede: "Dieses unter MIT-Lizenz stehende Open-Source-Projekt verbindet KI-Agenten über den Model Context Protocol Standard mit einer lokal laufenden Instanz von DaVinci Resolve Studio — inklusive CLI-Setup und abgesichertem Loopback-Listener.",
        scenario:
          "Postproduktions- und Inhouse-Videoabteilungen, die mit DaVinci Resolve Studio arbeiten und wiederkehrende Aufgaben wie Media-Pool-Sortierung, Marker-Erstellung, Timeline-Aufbau oder Render-Triggers per Agent automatisieren möchten.",
        fits: [
          "Studios mit DaVinci Resolve Studio, die volle lokale Datenhoheit behalten und kein Videomaterial in die Cloud laden wollen.",
          "Entwickler und Editoren, die per npx davinci-resolve-mcp setup eine direkte Brücke zur Resolve-Scripting-API einrichten.",
        ],
        unfit: [
          "Nutzer ohne lokal geöffnetes DaVinci Resolve Studio oder Teams ohne Bereitschaft zur Einrichtung lokaler CLI-/MCP-Werkzeuge.",
          "Anforderungen an Cloud-Avatare, automatische B-Roll-Stockbibliotheken oder browserbasierte Teamfreigaben.",
        ],
        facts: [
          { label: "Steuerung", text: "MCP-Server, CLI (npx davinci-resolve-mcp setup), Resolve Scripting-API sowie die darauf aufbauende Desktop-App Bradford Post Assistant." },
          { label: "Verifizierte Funktionen", text: "Timeline-Bearbeitung, Marker-Verwaltung, Media-Pool-Operationen, Color- und Render-Aktionen." },
          { label: "Betrieb & Lizenz", text: "Lokaler Desktop-Betrieb; Open Source unter MIT-Lizenz (setzt DaVinci Resolve Studio voraus)." },
          { label: "Architektur", text: "Authentifizierter lokaler Loopback-Listener zur sicheren Ansteuerung der laufenden Resolve-Instanz." },
        ],
        limits: [
          "Es handelt sich um ein Community-/Open-Source-Projekt, nicht um ein offizielles Blackmagic-Design-Produkt.",
          "Die Resolve-Scripting-API erfordert in der Praxis eine laufende Resolve-Studio-Umgebung.",
        ],
        discovery: {
          query: "samuelgursky davinci-resolve-mcp MIT Scripting API",
          queriedOn: COPY_DAY,
          foundUrl: "https://github.com/samuelgursky/davinci-resolve-mcp",
          foundLabel: "GitHub-Repository davinci-resolve-mcp",
          foundNote: "Direkte Prüfung von README, Quick-Start-CLI, MIT-Lizenz und Funktionsumfang.",
          officialUrl: "https://github.com/samuelgursky/davinci-resolve-mcp",
          officialLabel: "GitHub-Repository (Quelle)",
          gap: "Funktionsumfang hängt von den jeweiligen Resolve-Studio-Versionen und Python-/Node-Umgebungen ab.",
        },
        sources: [
          { url: "https://github.com/samuelgursky/davinci-resolve-mcp", label: "davinci-resolve-mcp auf GitHub", note: "MIT-Lizenz, CLI-Setup, Resolve Scripting API." },
        ],
      },
      {
        slug: "premiere-mcp",
        brand: "Premiere Pro MCP (adb-mcp)",
        officialUrl: "https://github.com/mikechambers/adb-mcp",
        metaTitle: "Premiere Pro MCP (adb-mcp): MIT-Bridge über UXP-Plugin und Proxy",
        metaDescription:
          "Open-Source MCP-Server adb-mcp für Adobe Premiere Pro: steuert Timelines, Clips, Übergänge, Effekte und Audio über einen lokalen Proxy und ein UXP-Plugin.",
        heading: "Premiere Pro MCP (adb-mcp): Agenten-Zugriff via UXP-Plugin",
        lede: "adb-mcp ist ein unter MIT-Lizenz veröffentlichter Proof-of-Concept- und Open-Source-MCP-Server, mit dem Agenten wie Claude neue Premiere-Pro-Projekte anlegen und Sequenzen mit Clips, Übergängen, Effekten und Audio bestücken können.",
        scenario:
          "Agenturen und Editoren mit bestehender Adobe-Creative-Cloud-Infrastruktur, die automatisierte Rohschnitte oder Sequenz-Befüllungen direkt in Premiere Pro testen möchten.",
        fits: [
          "Premiere-Pro-Workflows, in denen ein lokales UXP-Plugin und ein Command-Proxy-Server zwischen Agent und Schnittprogramm vermitteln dürfen.",
          "Technisch versierte Editoren, die MIT-Open-Source-Code selbst hosten und anpassen können.",
        ],
        unfit: [
          "Produktionsumgebungen, die offiziellen Adobe-Enterprise-Support oder garantierte SLAs voraussetzen (laut Repository ausdrücklich weder von Adobe unterstützt noch autorisiert).",
          "Vollautomatische Cloud-Renderpipelines ohne laufende Desktop-Instanz von Premiere Pro.",
        ],
        facts: [
          { label: "Steuerung", text: "MCP-Server, lokaler Command-Proxy-Server und Premiere-UXP-Plugin." },
          { label: "Verifizierte Funktionen", text: "Timeline-Editing: Erstellung von Premiere-Projekten mit Clips, Übergängen, Effekten und Audiospuren." },
          { label: "Betrieb & Lizenz", text: "Open Source unter MIT-Lizenz, selbst gehostet neben lokal installiertem Adobe Premiere Pro." },
          { label: "Statushinweis", text: "Im Repository explizit als Proof of Concept beschrieben; nicht von Adobe endorsed oder supported." },
        ],
        limits: [
          "Erfordert zusätzlich zum MCP-Client einen laufenden Proxy-Server sowie das UXP-Plugin in Premiere Pro.",
          "Kein dediziertes Farb- oder Render-Management wie in DaVinci Resolve Studio.",
        ],
        discovery: {
          query: "mikechambers adb-mcp Premiere Pro UXP Plugin",
          queriedOn: COPY_DAY,
          foundUrl: "https://github.com/mikechambers/adb-mcp",
          foundLabel: "GitHub-Repository adb-mcp",
          foundNote: "Prüfung der Proxy-Architektur (MCP <-> Proxy <-> UXP-Plugin), der MIT-Lizenz und des Adobe-Disclaimers.",
          officialUrl: "https://github.com/mikechambers/adb-mcp",
          officialLabel: "GitHub-Repository adb-mcp",
          gap: "Als Proof of Concept sollten Produktiv-Timelines vor Automatisierungsläufen stets gesichert werden.",
        },
        sources: [
          { url: "https://github.com/mikechambers/adb-mcp", label: "mikechambers/adb-mcp auf GitHub", note: "UXP-Bridge, Proxy-Server, MIT-Lizenz." },
        ],
      },
      {
        slug: "heygen",
        brand: "HeyGen",
        officialUrl: "https://www.heygen.com",
        metaTitle: "HeyGen auf Deutsch: KI-Avatare, Video-Übersetzung, API und MCP",
        metaDescription:
          "HeyGen im Überblick: persönliche Avatare, lippensynchrone Video-Übersetzung, No-Code-Integrationen und Entwickler-API mit MCP-Server pro Endpunkt.",
        heading: "HeyGen: Avatare, lippensynchrone Übersetzung und API mit MCP",
        lede: "HeyGen erstellt aus Text oder Skripten Moderator-Videos mit persönlichen Avataren und übersetzt bestehende Videos unter Beibehaltung von Stimme und Lippenbewegung. Für Entwickler und Agenten liefert jeder API-Endpunkt laut Hersteller standardmäßig einen MCP-Server mit.",
        scenario:
          "Marketing-, Sales- und Trainingsteams, die deutsch- und englischsprachige Produktvideos skalieren oder aus CRM-/Automatisierungstools wie HubSpot, Make oder Zapier heraus generieren möchten.",
        fits: [
          "Lokalisierung bestehender Sprecher-Videos mit Lippensynchronisation und automatischem Avatar-Output als MP4.",
          "Automatisierte Workflows über API, CLI, Make/Zapier/HubSpot oder die standardmäßig bereitgestellten MCP-Server.",
        ],
        unfit: [
          "Klassischer Videoschnitt von realem Kameramaterial, Multicam-Schnitt oder lokale Datenhaltung ohne Cloud-Upload.",
          "Verwendung als vertraglich zugesicherte Enterprise-Compliance-Lösung ohne Prüfung der genauen Plan- und Datenschutzbedingungen.",
        ],
        facts: [
          { label: "Steuerung", text: "Web-Plattform, Entwickler-API, CLI, MCP-Server pro API-Endpunkt sowie No-Code-Konnektoren (Make, HubSpot, Zapier)." },
          { label: "Verifizierte Funktionen", text: "Avatar-Videogenerierung, Voiceover, lippensynchrone Video-Übersetzung und Untertitel." },
          { label: "Export & Hosting", text: "Cloud-Dienst mit MP4-Export." },
          { label: "Preise & Einstieg", text: "Abo-Modell mit kostenlosem Plan zum Testen (in der geprüften Quelle wird zudem ein Team-Zuschlag von 20 USD/Sitzplatz/Monat erwähnt)." },
        ],
        limits: [
          "Echte Sprachqualität und Natürlichkeit deutscher Fachbegriffe bei Video-Übersetzung sollten im kostenlosen Test vorab geprüft werden.",
          "Konkrete API-Volumenpreise hängen vom gewählten Entwickler- oder Team-Tarif ab.",
        ],
        discovery: {
          query: "HeyGen Entwickler API MCP Server Video Translation Preise",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.heygen.com/pricing",
          foundLabel: "HeyGen Preisübersicht",
          foundNote: "Abgleich von kostenlosem Plan, Entwickler-API, MCP-Unterstützung und No-Code-Anbindungen.",
          officialUrl: "https://www.heygen.com",
          officialLabel: "Offizielle HeyGen-Website",
          gap: "Sitzplatzpreise und Kreditgrenzen im jeweiligen Abrechnungszyklus direkt vor Buchung auf heygen.com/pricing gegenprüfen.",
        },
        sources: [
          { url: "https://www.heygen.com", label: "HeyGen — Offizielle Website", note: "Avatare, Video-Übersetzung, Entwickler-API und MCP." },
          { url: "https://www.heygen.com/pricing", label: "HeyGen — Preise", note: "Free-Plan und kostenpflichtige Tarife." },
        ],
      },
      {
        slug: "synthesia",
        brand: "Synthesia",
        officialUrl: "https://www.synthesia.io",
        metaTitle: "Synthesia auf Deutsch: Enterprise-Avatare, Folien-zu-Video und Video-API",
        metaDescription:
          "Sachliche Einordnung von Synthesia für Unternehmensschulungen und Produktvideos: Web-Studio, Folien-Import, Lokalisierung und programmatische Video-API.",
        heading: "Synthesia: Schulungs- und Produktvideos aus Skripten und Folien",
        lede: "Synthesia richtet sich an Unternehmen, die Schulungen, Onboarding und Produktkommunikation aus Textskripten oder Präsentationsfolien in mehrsprachige Avatar-Videos überführen — über ein Web-Studio und eine Video-API.",
        scenario:
          "L&D-, HR- und Produktdokumentations-Teams im Mittelstand oder Konzern, die standardisierte Erklärvideos auf Deutsch und in weiteren Konzernsprachen regelmäßig aktualisieren müssen.",
        fits: [
          "Umwandlung von Skripten und Folien in vorlagenbasierte Avatar-Trainingsvideos mit Untertiteln und Sprachversionen.",
          "Anbindung an Unternehmens-Workflows über die offizielle Video-API und Evaluierung über den kostenlosen Einstiegsplan.",
        ],
        unfit: [
          "Agenten-Steuerung über ein dokumentiertes MCP-Interface (in dieser Datenbasis ist für Synthesia kein MCP-Server verzeichnet).",
          "Kreativer NLE-Schnitt oder generatives Filmmaterial abseits von Moderator-Avataren und Vorlagen.",
        ],
        facts: [
          { label: "Steuerung", text: "Web-Studio und Video-API für programmatische Avatar-Generierung." },
          { label: "Verifizierte Funktionen", text: "KI-Avatare, Voiceover, mehrsprachige Übersetzung, Untertitel und Video-Vorlagen." },
          { label: "Eingabe & Export", text: "Skripte, Folien (Slides) und Prompts; Export als MP4 aus der Cloud." },
          { label: "Preise & Modell", text: "Freemium-, Abo- und Enterprise-Tarife inklusive dokumentiertem Free-Plan auf synthesia.io/pricing." },
        ],
        limits: [
          "Kein MCP-Server und kein lokaler Desktop-Betrieb dokumentiert.",
          "Enterprise-Konditionen (SSO, individuelle Avatare, API-Kontingente) erfordern direkte Vertriebsanfrage.",
        ],
        discovery: {
          query: "Synthesia Video API Enterprise Free Plan",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.synthesia.io/pricing",
          foundLabel: "Synthesia Preisübersicht",
          foundNote: "Prüfung von Free-Plan, Video-API-Fähigkeiten und Vorlagen-Workflow für Schulungen.",
          officialUrl: "https://www.synthesia.io",
          officialLabel: "Offizielle Synthesia-Website",
          gap: "Im Unterschied zu HeyGen ist in unseren verifizierten Quellen kein MCP-Endpunkt dokumentiert.",
        },
        sources: [
          { url: "https://www.synthesia.io", label: "Synthesia — Offizielle Website", note: "Web-Studio, Video-API und Lokalisierung." },
          { url: "https://www.synthesia.io/pricing", label: "Synthesia — Preise", note: "Free-Plan, Standard-Abos und Enterprise-Optionen." },
        ],
      },
    ],
    compare: {
      slug: "davinci-resolve-mcp-vs-premiere-mcp",
      left: "davinci-resolve-mcp",
      right: "premiere-mcp",
      metaTitle: "DaVinci Resolve MCP vs. Premiere Pro MCP (adb-mcp) im Vergleich",
      metaDescription:
        "Technischer Vergleich zweier MIT-Open-Source-MCP-Server für lokale NLEs: Resolve Scripting-API vs. Premiere UXP-Plugin-Bridge mit Proxy.",
      heading: "DaVinci Resolve MCP und Premiere Pro MCP im Architekturvergleich",
      lede: "Beide Projekte stehen unter MIT-Lizenz, laufen lokal auf dem Rechner des Editors und übergeben die Steuerung von NLE-Timelines an KI-Agenten via MCP. Die Wahl hängt fast vollständig von der vorhandenen Schnittumgebung und der gewünschten Tiefe bei Color und Render ab.",
      criteria: [
        {
          label: "Ziel-NLE & technische Brücke",
          left: "DaVinci Resolve Studio über die offizielle Scripting-API und einen authentifizierten Loopback-Listener.",
          right: "Adobe Premiere Pro über einen lokalen Command-Proxy-Server und ein Premiere-UXP-Plugin.",
        },
        {
          label: "Verifizierte Schnitt-Operationen",
          left: "Timeline-Editing, Marker, Media-Pool-Verwaltung sowie Color- und Render-Aktionen.",
          right: "Timeline-Editing: Anlegen von Projekten mit Clips, Übergängen, Effekten und Audio.",
        },
        {
          label: "Zusätzliche Oberflächen",
          left: "CLI-Quick-Start (npx davinci-resolve-mcp setup) und Desktop-App Bradford Post Assistant der Maintainer.",
          right: "Vorgefertigte Proxy-Executables und UXP-Plugin für lokale Entwicklung und Agenten.",
        },
        {
          label: "Lizenz & Herstellerstatus",
          left: "MIT-Lizenz, Community-/Open-Source-Projekt auf GitHub.",
          right: "MIT-Lizenz, ausdrücklich als Proof of Concept markiert und nicht von Adobe unterstützt.",
        },
        {
          label: "Datenschutz & Cloud-Upload",
          left: "Volle lokale Verarbeitung im eigenen Resolve-Projekt ohne Upload auf Fremdserver.",
          right: "Lokaler Proxy und lokales UXP-Plugin; nur der gewählte LLM-Host sieht Prompt-Kontexte.",
        },
      ],
      chooseLeft:
        "Wähle DaVinci Resolve MCP, wenn dein Studio ohnehin auf DaVinci Resolve Studio setzt und neben Timeline-Aufbau und Markern auch Media-Pool-, Color- oder Render-Befehle per Agent ansteuern will.",
      chooseRight:
        "Wähle Premiere Pro MCP (adb-mcp), wenn deine Projekte in Adobe Premiere Pro liegen und du eine offene UXP-Bridge für automatisierte Sequenz-Vorbereitungen testen möchtest.",
      neither:
        "Wenn überhaupt keine lokale Desktop-NLE eingesetzt werden soll, sondern Videos aus React-Code gerendert oder als Avatar-Clips in der Cloud erzeugt werden müssen, sind Remotion, HeyGen oder Synthesia die passenden Kategorien.",
    },
  },
  {
    locale: "fr",
    htmlLang: "fr",
    ogLocale: "fr_FR",
    path: "/fr",
    nativeName: "Français",
    dir: "ltr",
    copyDay: COPY_DAY,
    metaTitle: "Sous-titres rapides, montage par transcription et vidéo générative en français",
    metaDescription:
      "Repères techniques en français pour distinguer sous-titrage social, montage sur transcription avec MCP, retouche générative in-shot et dérushage d'entretiens vers NLE.",
    heading: "Sous-titrage court, montage sur texte et vidéo générative",
    lede: "Entre habiller un Reel avec des sous-titres dynamiques, couper un entretien en modifiant sa transcription, retoucher un plan déjà tourné ou piloter un modèle génératif par MCP, les outils ne jouent pas sur le même terrain. Voici cinq fiches factuelles sans classement artificiel.",
    scenarioTitle: "À quels besoins répond cette page",
    scenario:
      "Studios indépendants, équipes podcast, créateurs et monteurs francophones qui doivent choisir entre finition verticale rapide, ours documentaire sur transcription avec export NLE ou retouche et génération vidéo pilotées par agent.",
    criteriaTitle: "Critères à vérifier avant de choisir",
    criteria: [
      "Travaillez-vous à partir de rushes d'entretien ou d'une génération/retouche de plan par prompt ?",
      "Le livrable final est-il un MP4 prêt pour les réseaux sociaux ou un projet exportable vers Premiere Pro, DaVinci Resolve ou Final Cut Pro ?",
      "Avez-vous besoin d'un point d'accès MCP officiel (OAuth distant ou CLI) ou d'une API REST classique ?",
      "L'absence de mention d'offre gratuite sur une fiche résumée ne signifie pas gratuité ; vérifiez toujours le coût réel en crédits ou par siège.",
    ],
    gapsTitle: "Ce qui reste hors périmètre ici",
    gaps: [
      "Nous n'avons pas mesuré la qualité de transcription sur les accents francophones (France, Québec, Belgique, Suisse, Afrique francophone) ; une relecture humaine reste indispensable.",
      "Les tarifs exacts en euros (HT/TTC), délais de rendu cloud et quotas de crédits sont à confirmer sur chaque page tarifaire officielle.",
      "Cette sélection française est autonome et ne recopie pas les listes des autres éditions linguistiques.",
    ],
    ui: {
      review: "Fiche rédigée à partir des documentations officielles vérifiées le 2026-12-11. Relecture finale par un éditeur natif à prévoir.",
      sources: "Sources officielles consultées",
      provenance: "Traçabilité de la vérification",
      query: "Requête de référence",
      found: "Page consultée en premier",
      verified: "Documentation officielle confirmée",
      limits: "Limites et points non vérifiés",
      fits: "Quand cet outil convient",
      unfit: "Quand l'écarter",
      scenario: "Cas d'usage",
      notRanking: "Ceci n'est pas un palmarès. Chaque outil répond à une étape et à un format de sortie précis.",
      official: "Ouvrir le site officiel",
      checked: `Vérifié le ${COPY_DAY}`,
      directoryEn: "Répertoire en anglais",
      directoryZh: "Répertoire en chinois",
      menu: "Menu",
      choose: "Comparatif et choix",
      tools: "Outils analysés en français",
      otherLocales: "Autres marchés",
      otherLocalesNote: "Chaque édition linguistique propose une analyse dédiée et non une traduction littérale.",
      home: "Guide en français",
    },
    tools: [
      {
        slug: "submagic",
        brand: "Submagic",
        officialUrl: "https://www.submagic.co",
        metaTitle: "Submagic en français : sous-titres dynamiques, B-roll et API par crédits",
        metaDescription:
          "Présentation factuelle de Submagic : sous-titres animés, B-roll, suppression des silences, recadrage vertical et API REST en 1080p.",
        heading: "Submagic : finition rapide de formats courts avec sous-titres et B-roll",
        lede: "Submagic cible l'habillage rapide des vidéos courtes : génération de sous-titres dynamiques, ajout de B-roll, coupure des silences et recadrage en nuage, avec une API JSON à crédits pour automatiser des séries.",
        scenario:
          "Créateurs et agences social media en France ou au Québec qui ont déjà un clip court et veulent produire des Reels/TikToks lisibles sans passer du temps dans After Effects.",
        fits: [
          "Habillage vertical rapide avec sous-titres stylisés, suppression des blancs et B-roll.",
          "Appels automatisés via API REST (corps JSON) pour sortir des MP4 en 1080p à 30 FPS.",
        ],
        unfit: [
          "Pilotage d'agent via serveur MCP (non présent dans la fiche technique vérifiée).",
          "Dérushage d'entretiens longs destiné à être réouvert dans Premiere Pro, Resolve ou Final Cut Pro.",
        ],
        facts: [
          { label: "Surface de contrôle", text: "Application web cloud et API REST facturée par crédits/minutes." },
          { label: "Opérations vérifiées", text: "Sous-titres automatiques, B-roll, suppression des silences et recadrage." },
          { label: "Entrées et sortie", text: "Vidéo en entrée ; export MP4 (référence 1080p et 30 FPS documentée sur la page tarifs)." },
          { label: "Tarification", text: "Abonnement avec accès API à quota mensuel (ex. formule Pro citée à 39 USD/membre/mois avec 120 crédits dans la source vérifiée)." },
        ],
        limits: [
          "Pas de niveau gratuit permanent confirmé ni d'export XML/NLE dans les éléments vérifiés.",
          "Le quota de minutes API dépend du palier d'abonnement souscrit.",
        ],
        discovery: {
          query: "Submagic sous-titres API crédits tarifs",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.submagic.co/pricing",
          foundLabel: "Page tarifs de Submagic",
          foundNote: "Vérification de la sortie 1080p 30 FPS, du quota API et du fonctionnement par crédits.",
          officialUrl: "https://www.submagic.co",
          officialLabel: "Site officiel de Submagic",
          gap: "Absence de serveur MCP ou d'export vers un logiciel de montage traditionnel.",
        },
        sources: [
          { url: "https://www.submagic.co", label: "Submagic — Site officiel", note: "Sous-titres IA, B-roll, musique et effets." },
          { url: "https://www.submagic.co/pricing", label: "Submagic — Tarifs", note: "Plans par crédits, 1080p 30 FPS et API." },
        ],
      },
      {
        slug: "descript",
        brand: "Descript",
        officialUrl: "https://www.descript.com",
        metaTitle: "Descript en français : montage vidéo par transcription, Underlord et MCP",
        metaDescription:
          "Fiche technique de Descript : édition audio/vidéo comme un texte, nettoyage audio, assistant Underlord, export NLE et serveur MCP OAuth officiel.",
        heading: "Descript : monter l'audio et la vidéo par le texte avec Underlord et MCP",
        lede: "Descript permet d'éditer un enregistrement en supprimant directement des mots dans la transcription, d'enlever les hésitations et silences, et de nettoyer la prise de son. L'outil associe ses applications web/desktop au copilote Underlord et à un point d'accès MCP OAuth officiel.",
        scenario:
          "Podcasts filmés, vidéos pédagogiques et entretiens d'entreprise où la structure du propos prime sur les effets visuels, avant éventuelle reprise dans un logiciel NLE.",
        fits: [
          "Dérushage éditorial par le texte, suppression des tics de langage et nettoyage audio dans un seul environnement.",
          "Export de timeline vers Final Cut Pro, Adobe Premiere, Audition ou Logic, ou automatisation via le MCP distant officiel (https://api.descript.com/v2/mcp).",
        ],
        unfit: [
          "Génération de plans purement synthétiques à partir d'un prompt d'image ou de caméra.",
          "Transformation en un clic d'une URL YouTube en dizaines de Shorts avec score viral sans relecture.",
        ],
        facts: [
          { label: "Surface de contrôle", text: "Application desktop et web, chat copilote (Underlord) et endpoint MCP OAuth distant officiel (https://api.descript.com/v2/mcp)." },
          { label: "Opérations vérifiées", text: "Ours par transcription, suppression des hésitations et silences, sous-titres, nettoyage audio, multicam et recadrage." },
          { label: "Entrées et exports", text: "Vidéo, audio et transcription ; export de timeline documenté vers Final Cut Pro, Premiere Pro, Audition, Logic et Pro Tools." },
          { label: "Offre gratuite", text: "Abonnement avec formule gratuite sans carte bancaire mentionnée sur la page officielle." },
        ],
        limits: [
          "La reconnaissance des hésitations en français reste sensible aux chevauchements de parole.",
          "Ne remplace pas un outil d'étalonnage ou de compositing avancé.",
        ],
        discovery: {
          query: "Descript MCP OAuth officiel Underlord export Final Cut Premiere",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.descript.com/pricing",
          foundLabel: "Tarifs de Descript",
          foundNote: "Confirmation du plan gratuit sans carte bancaire, de l'endpoint MCP et des exports de timeline.",
          officialUrl: "https://www.descript.com",
          officialLabel: "Site officiel de Descript",
          gap: "Les quotas mensuels de transcription et la résolution d'export dépendent du palier choisi.",
        },
        sources: [
          { url: "https://www.descript.com", label: "Descript — Site officiel", note: "Montage par transcription, Underlord et MCP." },
          { url: "https://www.descript.com/pricing", label: "Descript — Tarifs", note: "Formule gratuite sans carte et abonnements." },
        ],
      },
      {
        slug: "runway-aleph",
        brand: "Runway (Gen-4.5 & Aleph)",
        officialUrl: "https://runway.com",
        metaTitle: "Runway (Gen-4.5 & Aleph) en français : retouche in-shot, API et MCP hébergé",
        metaDescription:
          "Runway Gen-4.5 et Aleph pour l'édition vidéo générative dans le plan (suppression d'objets, rééclairage, mouvements de caméra), avec API REST et MCP OAuth hébergé.",
        heading: "Runway Gen-4.5 & Aleph : retouche vidéo in-shot et MCP hébergé",
        lede: "La suite Runway combine la génération vidéo Gen-4.5 et le modèle Aleph dédié à l'édition dans le plan : suppression d'objets, changement d'éclairage ou de point de vue caméra par prompt, accessibles via le studio web, l'API REST et un serveur MCP OAuth officiel hébergé.",
        scenario:
          "Post-production créative, publicité et direction artistique ayant besoin de modifier un plan filmé existant (objet gênant, ambiance lumineuse, angle) ou de générer des séquences pilotes depuis un workflow d'agent.",
        fits: [
          "Retouche générative sur vidéo existante (object-remove, relighting, angle caméra) plutôt que simple génération à partir de zéro.",
          "Intégration directe via REST API à crédits (0,01 USD/crédit indiqué pour l'API développeur) ou via le serveur MCP officiel Streamable HTTP OAuth (https://mcp.runwayml.com/mcp).",
        ],
        unfit: [
          "Montage d'interviews longues, suppression de silences ou export de timelines multipistes vers Premiere Pro.",
          "Projets exigeant une exécution 100 % locale hors cloud.",
        ],
        facts: [
          { label: "Surface de contrôle", text: "Studio web, API REST développeur et serveur MCP hébergé officiel (https://mcp.runwayml.com/mcp)." },
          { label: "Opérations vérifiées", text: "Édition générative in-shot (Aleph), rééclairage (relight), suppression d'objets et modification d'angle caméra." },
          { label: "Entrées et sortie", text: "Vidéo et prompt en entrée ; export MP4 depuis le cloud." },
          { label: "Modèle et tarifs", text: "Facturation par crédits avec palier d'exploration gratuit à 0 USD/mois et crédits API à 0,01 USD/crédit selon la documentation tarifs." },
        ],
        limits: [
          "Le coût en crédits par génération dépend du modèle (Gen-4.5, Aleph, etc.) et de la durée demandée.",
          "Pas de montage audio/sous-titrage conversationnel intégré comparable à Descript.",
        ],
        discovery: {
          query: "Runway Aleph Gen-4.5 MCP officiel mcp.runwayml.com API crédits",
          queriedOn: COPY_DAY,
          foundUrl: "https://runwayml.com/research/introducing-runway-aleph",
          foundLabel: "Présentation technique de Runway Aleph",
          foundNote: "Vérification des capacités in-shot d'Aleph, du point de terminaison MCP OAuth et de la grille tarifaire API.",
          officialUrl: "https://runway.com",
          officialLabel: "Site officiel de Runway",
          gap: "Les limites exactes de durée et de résolution par requête doivent être vérifiées dans la console développeur avant mise en production.",
        },
        sources: [
          { url: "https://runway.com", label: "Runway — Site officiel", note: "Studio web Gen-4.5 & Aleph." },
          { url: "https://runway.com/pricing", label: "Runway — Tarifs & API", note: "Formule 0 USD/mois et tarification par crédits API." },
          { url: "https://runwayml.com/research/introducing-runway-aleph", label: "Runway Research — Aleph", note: "Détails de l'édition vidéo in-shot." },
        ],
      },
      {
        slug: "kling-o1",
        brand: "Kling AI",
        officialUrl: "https://kling.ai",
        metaTitle: "Kling AI en français : O1, Kling 4.0, Elements, MCP OAuth et CLI officiel",
        metaDescription:
          "Kling AI (O1, Kling 4.0, Image 4.0, Audio 1.0) pour la création multimodale avec réutilisation de sujets (Elements), MCP distant Global et paquets CLI npm.",
        heading: "Kling AI : création multimodale et Elements via MCP distant et CLI",
        lede: "Kling AI regroupe O1, Kling 4.0, Image 4.0 et Audio 1.0 dans un studio web et une chaîne d'outils pensée pour les agents : serveur MCP OAuth distant, CLI npm officiel et plugins pour Claude et Cursor avec gestion d'Elements réutilisables.",
        scenario:
          "Équipes créatives et développeurs qui orchestrent des plans générés, des visuels de référence et des pistes audio depuis Claude, Cursor ou le terminal tout en gardant la cohérence d'un personnage ou objet (Elements).",
        fits: [
          "Workflows multimodaux complets combinant image, vidéo, audio et storyboard avec persistance d'Elements.",
          "Automatisation par agents via MCP distant Global (https://kling.ai/mcp/plugin), CLI (@klingai/cli-global) ou plugins GitHub officiels.",
        ],
        unfit: [
          "Nettoyage d'interviews tournées ou export de projet vers un logiciel de montage NLE.",
          "Confusion entre région Global (kling.ai) et région Chine (klingai.com) : comptes, OAuth, crédits et historiques de tâches sont strictement séparés.",
        ],
        facts: [
          { label: "Surface de contrôle", text: "Application web, serveur MCP OAuth distant, CLI officiel (@klingai/cli-global) et plugins Claude/Cursor." },
          { label: "Opérations vérifiées", text: "Édition générative, génération vidéo/image/audio, mixage audio, storyboard et gestion d'Elements." },
          { label: "Séparation régionale", text: "En Europe et à l'international, utiliser la région Global kling.ai (MCP https://kling.ai/mcp/plugin), distincte de klingai.com." },
          { label: "Modèle de prix", text: "Facturation à crédits dans le cloud ; détails développeur sur kling.ai/dev/pricing." },
        ],
        limits: [
          "Aucune exportation de timeline NLE ni garantie de latence fixe sur les générations complexes.",
          "Pas de niveau gratuit permanent confirmé dans la fiche synthétique.",
        ],
        discovery: {
          query: "Kling AI Global MCP plugin guide CLI npm",
          queriedOn: COPY_DAY,
          foundUrl: "https://kling.ai/app/mcp/guide",
          foundLabel: "Guide officiel MCP & CLI de Kling AI",
          foundNote: "Contrôle de la configuration OAuth Global, des paquets @klingai et des plugins Claude/Cursor.",
          officialUrl: "https://kling.ai",
          officialLabel: "Kling AI (Région Global)",
          gap: "Toujours installer le plugin ou CLI correspondant à la région du compte (Global vs China).",
        },
        sources: [
          { url: "https://kling.ai", label: "Kling AI — Site officiel Global", note: "Studio O1, Kling 4.0, Image 4.0, Audio 1.0." },
          { url: "https://kling.ai/app/mcp/guide", label: "Kling AI — Guide MCP & CLI", note: "Documentation OAuth MCP et CLI." },
          { url: "https://kling.ai/dev/pricing", label: "Kling AI — Tarifs Dev", note: "Grille de crédits pour développeurs." },
        ],
      },
      {
        slug: "eddie",
        brand: "Eddie AI",
        officialUrl: "https://www.heyeddie.ai",
        metaTitle: "Eddie AI en français : dérushage d'interviews par LLM et export NLE via MCP",
        metaDescription:
          "Eddie AI pour transformer des interviews filmées en pré-montages structurés avec B-roll via chat, API REST, CLI ou serveur MCP et export Premiere, Resolve et FCP.",
        heading: "Eddie AI : dérushage narratif d'interviews avec MCP et export NLE",
        lede: "Eddie AI s'adresse aux monteurs d'interviews et de documentaires : il analyse les rushes, propose une structure narrative avec extraits choisis et B-roll via chat, CLI ou serveur MCP (compatible Claude et ChatGPT), puis génère des projets pour Premiere, Resolve ou Final Cut Pro.",
        scenario:
          "Sociétés de production, journalistes et monteurs en France qui reçoivent des heures d'entretiens multicaméras et veulent obtenir un premier ours structuré directement ouvrable dans leur NLE habituel.",
        fits: [
          "Dérushage d'interviews et sélections narratives pilotés par LLM ou MCP avant montage final.",
          "Export direct côté serveur vers Adobe Premiere, DaVinci Resolve, Final Cut Pro ou MP4 (1080p jusqu'à 4K selon la source), avec 500 crédits gratuits au démarrage.",
        ],
        unfit: [
          "Génération d'effets spéciaux ou de scènes synthétiques à partir de prompts (rôle de Runway ou Kling AI).",
          "Workflows Avid Media Composer immédiats sans passer par la liste d'attente bêta.",
        ],
        facts: [
          { label: "Surface de contrôle", text: "Application web/mobile/desktop, API REST du workspace, CLI et serveur MCP compatible ChatGPT, Claude et Codex." },
          { label: "Opérations vérifiées", text: "Pré-montage (rough-cut), sélection d'extraits, multicam et placement de B-roll guidé par LLM." },
          { label: "Entrées et exports", text: "Vidéo et interviews en entrée ; export MP4 (1080p ou source jusqu'à 4K), Premiere, DaVinci Resolve et Final Cut Pro (Avid en bêta sur liste d'attente)." },
          { label: "Crédits de départ", text: "Abonnement avec 500 crédits gratuits offerts aux nouveaux comptes pour tester sur un vrai projet." },
        ],
        limits: [
          "Les chiffres de professionnels utilisateurs affichés sur la page d'accueil ne constituent pas une validation indépendante.",
          "Le support d'Avid Media Composer reste en bêta sur liste d'attente.",
        ],
        discovery: {
          query: "Eddie AI MCP Premiere Resolve Final Cut 500 credits",
          queriedOn: COPY_DAY,
          foundUrl: "https://www.heyeddie.ai/pricing",
          foundLabel: "Tarifs d'Eddie AI",
          foundNote: "Vérification des 500 crédits gratuits de démarrage, des exports NLE côté serveur et de la connexion MCP/CLI.",
          officialUrl: "https://www.heyeddie.ai",
          officialLabel: "Site officiel d'Eddie AI",
          gap: "Tester la pertinence du découpage narratif sur un entretien en français grâce aux 500 crédits initiaux avant de s'abonner.",
        },
        sources: [
          { url: "https://www.heyeddie.ai", label: "Eddie AI — Site officiel", note: "Pré-montage d'interviews, MCP, CLI et exports NLE." },
          { url: "https://www.heyeddie.ai/pricing", label: "Eddie AI — Tarifs", note: "Plans d'abonnement et crédits de départ." },
        ],
      },
    ],
    compare: {
      slug: "runway-aleph-vs-kling-o1",
      left: "runway-aleph",
      right: "kling-o1",
      metaTitle: "Runway (Gen-4.5 & Aleph) vs Kling AI : retouche in-shot ou suite MCP/CLI",
      metaDescription:
        "Comparaison technique entre Runway Gen-4.5/Aleph et Kling AI : édition dans le plan, Elements multimodaux, endpoints MCP OAuth et CLI.",
      heading: "Runway Aleph et Kling AI, comparés par type de transformation et outillage agent",
      lede: "Tous deux fournissent des capacités vidéo génératives cloud facturées à crédits et un serveur MCP OAuth officiel. Runway Aleph se démarque par l'édition précise dans un plan vidéo existant, tandis que Kling AI met l'accent sur la génération multimodale complète (image, vidéo, audio), la réutilisation d'Elements et ses paquets CLI/plugins.",
      criteria: [
        {
          label: "Spécialité générative vérifiée",
          left: "Édition in-shot avec Aleph (suppression d'objets, rééclairage, angle caméra) en complément de Gen-4.5.",
          right: "Chaîne multimodale unifiée (O1, Kling 4.0, Image 4.0, Audio 1.0), storyboard et réutilisation d'Elements.",
        },
        {
          label: "Accès MCP, CLI et plugins",
          left: "Serveur MCP OAuth hébergé officiel (https://mcp.runwayml.com/mcp) et API REST développeur.",
          right: "Serveur MCP OAuth distant (https://kling.ai/mcp/plugin), CLI npm officiel (@klingai/cli-global) et plugins Claude/Cursor.",
        },
        {
          label: "Entrées et contraintes d'accès",
          left: "Vidéo et prompt en entrée avec export MP4 ; une seule région globale.",
          right: "Vidéo, prompt, image et audio en entrée ; séparation stricte entre comptes Global (kling.ai) et Chine (klingai.com).",
        },
        {
          label: "Transparence de démarrage",
          left: "Palier d'exploration gratuit à 0 USD/mois documenté et coût API affiché à 0,01 USD/crédit.",
          right: "Modèle à crédits documenté sur kling.ai/dev/pricing ; pas d'offre gratuite permanente vérifiée dans cette fiche.",
        },
        {
          label: "Édition traditionnelle (NLE)",
          left: "Aucun export de timeline NLE ; pensé pour livrer des plans MP4.",
          right: "Aucun export de timeline NLE ; pensé pour livrer des médias génératifs.",
        },
      ],
      chooseLeft:
        "Choisissez Runway (Gen-4.5 & Aleph) si vous devez retoucher des rushes réels (retirer un objet, rééclairer, changer d'axe caméra) ou tester d'abord avec une formule 0 USD/mois et un tarif API explicite par crédit.",
      chooseRight:
        "Choisissez Kling AI si vous orchestrez image, vidéo, audio et personnages récurrents (Elements) depuis Claude Code, Cursor ou un CLI npm officiel sur un compte Global.",
      neither:
        "Si votre besoin réel consiste à dérusher des interviews filmées pour les ouvrir dans Premiere, Resolve ou Final Cut Pro, orientez-vous plutôt vers Eddie AI ou Descript.",
    },
  },
];
