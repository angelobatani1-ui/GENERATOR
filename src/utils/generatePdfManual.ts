import { jsPDF } from 'jspdf';

export function generateAndDownloadPdfManual(): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const drawHeaderFooter = () => {
    const pageNum = doc.getNumberOfPages();
    // Top banner line
    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(0.6);
    doc.line(margin, 12, pageWidth - margin, 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("GAME ARKADE GENERATOR - MANUALE D'USO & GUIDA TECNICA", margin, 10);
    doc.text(`Pagina ${pageNum}`, pageWidth - margin, 10, { align: 'right' });

    // Bottom banner line
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.4);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.text(
      'Snapshot degli 8 motori: Corsa, Bersaglio, Arkanoid, Shooter, Platform, Maze, Avventura Testuale & Flipper',
      margin,
      pageHeight - 8
    );
    doc.text('Game Arkade Generator', pageWidth - margin, pageHeight - 8, { align: 'right' });
  };

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 18) {
      doc.addPage();
      y = margin + 6;
      drawHeaderFooter();
    }
  };

  // ---------------- PAGE 1: COVER & CRITICAL WARNING ----------------
  drawHeaderFooter();

  // Header Title
  doc.setFillColor(15, 23, 42); // slate-900
  doc.roundedRect(margin, y, contentWidth, 26, 3, 3, 'F');

  doc.setTextColor(56, 189, 248); // cyan-400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('GAME ARKADE GENERATOR', margin + 6, y + 10);

  doc.setTextColor(248, 250, 252);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text("Manuale Ufficiale d'Uso, Oggetti, Sfondi per Livello & Architettura Dati", margin + 6, y + 18);

  y += 32;

  // CRITICAL WARNING CALLOUT BOX (HIGHLIGHTED IN BOLD RED/AMBER)
  doc.setFillColor(254, 242, 242); // red-50
  doc.setDrawColor(220, 38, 38); // red-600
  doc.setLineWidth(1.2);
  doc.roundedRect(margin, y, contentWidth, 58, 2, 2, 'FD');

  // Red accent tag
  doc.setFillColor(220, 38, 38);
  doc.rect(margin, y, 4, 58, 'F');

  doc.setTextColor(185, 28, 28); // red-700
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('AVVISO FONDAMENTALE: SALVATAGGIO & LOAD JSON', margin + 8, y + 8);
  doc.text('(FOTOGRAFIA ISTANTANEA DI TUTTI I 8 MOTORI DI GIOCO)', margin + 8, y + 14);

  doc.setTextColor(51, 65, 85); // slate-700
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);

  const warningText = [
    "In GAME ARCADE CREATOR, l'esportazione o l'importazione di un file JSON NON riguarda un solo gioco isolato!",
    'Il file JSON rappresenta una FOTOGRAFIA COMPLETA (SNAPSHOT) DI TUTTI E 8 I GIOCHI INSTALLATI:',
    '1. Corsa Notturna  •  2. Poligono Retrò  •  3. Arkanoid  •  4. Space Shooter',
    '5. Platform Dungeon  •  6. Maze Runner  •  7. Avventura Testuale  •  8. Flipper (Pinball)',
    '',
    'Quando salvi/esporti il JSON, congeli in quel momento esatto tutti i livelli disegnati a mano, le caselle',
    "dell'Avventura Testuale, i record, le velocità, le vite, gli sfondi per livello e le frequenze audio di TUTTI I GIOCHI.",
    "Caricando il file JSON ripristinerai l'intera sala giochi esattamente come si trovava in quello scatto!",
  ];

  let warningY = y + 20;
  for (const line of warningText) {
    if (line.includes('FOTOGRAFIA COMPLETA') || line.includes('TUTTI E 8 I GIOCHI')) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(153, 27, 27);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
    }
    doc.text(line, margin + 8, warningY);
    warningY += 4.3;
  }

  y += 64;

  // SECTION 1: PANORAMICA
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('1. Panoramica del Sistema Game Arcade Creator', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  const introP1 =
    "Game Arcade Creator è una suite completa per la creazione, personalizzazione ed esecuzione di videogiochi retrò direttamente nel browser e senza API esterne. Il sistema integra otto motori indipendenti (sette motori fisici arcade 2D su HTML5 Canvas e un motore narrativo per Avventura Testuale a caselle lineari con riquadro pixel 64x48) insieme a un sintetizzatore audio nativo Web Audio API.";
  const introLines = doc.splitTextToSize(introP1, contentWidth);
  doc.text(introLines, margin, y);
  y += introLines.length * 4.5 + 5;

  // SECTION 2: I 8 GIOCHI INCLUSI
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('2. Gli 8 Giochi Inclusi & Modalità di Controllo', margin, y);
  y += 6;

  const gamesList = [
    {
      title: 'A. Corsa Arcade (Road Fighter Style)',
      desc: "Guida a folle velocità su un'autostrada a più corsie schivando le auto nemiche.",
      controls: 'Tasti Freccia Sinistra / Destra per cambiare corsia e sterzare.',
    },
    {
      title: 'B. Tiro al Bersaglio (Shooting Gallery)',
      desc: 'Poligono con bersagli in movimento (papere, sagome, barattoli). Spara prima che svaniscano.',
      controls: 'Mouse per puntare il mirino laser; Click Sinistro per sparare.',
    },
    {
      title: 'C. Arkanoid / Brick Breaker',
      desc: 'Distruggi tutti i mattoni colorati facendo rimbalzare la sfera con la navetta spaziale.',
      controls: 'Mouse o Frecce SX/DX per muovere la barra; Barra Spaziatrice per lanciare la sfera.',
    },
    {
      title: 'D. Space Shooter (Invasione Cosmica)',
      desc: 'Combattimento spaziale a scorrimento verticale contro flotte di alieni o droni.',
      controls: '4 Tasti Freccia per il movimento; Barra Spaziatrice per fuoco continuo.',
    },
    {
      title: 'E. Platform 2D (Cavaliere dei Dungeon)',
      desc: "Salta tra piattaforme sospese, raccogli monete d'oro ed evita o sconfiggi i mostri.",
      controls: 'Frecce Sinistra/Destra per correre; Freccia Su o Spazio per saltare.',
    },
    {
      title: 'F. Maze Runner (Labirinto Cibernetico)',
      desc: 'Naviga attraverso labirinti geometrici, raccogli tutti i nodi dati ed eludi i guardiani.',
      controls: "4 Tasti Freccia Direzionali per guidare il protagonista all'interno dei corridoi.",
    },
    {
      title: 'G. Avventura Testuale (Percorso Lineare 0..10+)',
      desc: 'Esplora stanze numerate in sequenza, leggi il diario, raccogli oggetti, esamina indizi e combatti nemici.',
      controls: 'Frecce SX/DX o pulsanti -1/+1 per muoverti; pulsanti Raccogli, Combatti, Esamina.',
    },
    {
      title: 'H. Flipper (Pinball Elettrico)',
      desc: 'Tavolo da flipper arcade classico. Colpisci la pallina con le palette, colpisci i bumper e accumula punti prima che la sfera cada in basso.',
      controls: 'Tasto Z per la paletta sinistra; Tasto M (o Freccia Destra) per la paletta destra.',
    },
  ];

  for (const game of gamesList) {
    checkPageBreak(22);

    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, y, contentWidth, 18, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(game.title, margin + 4, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(game.desc, margin + 4, y + 10.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229);
    doc.text(`Comandi: ${game.controls}`, margin + 4, y + 15);

    y += 20.5;
  }

  // ---------------- PAGE 2: SEZIONE DEDICATA ALL'AVVENTURA TESTUALE ----------------
  doc.addPage();
  y = margin + 6;
  drawHeaderFooter();

  // Banner Sezione Dedicata Avventura Testuale
  doc.setFillColor(13, 148, 136); // teal-600
  doc.roundedRect(margin, y, contentWidth, 16, 2.5, 2.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('3. Sezione Dedicata: Avventura Testuale', margin + 5, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    'Motore narrativo a caselle lineari, meccaniche di gioco, riquadro pixel 64x48 ed Editor Caselle & Testi',
    margin + 5,
    y + 12.5
  );
  y += 21;

  // 3.1 Struttura dell'Interfaccia di Gioco
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text("3.1 Struttura dell'Interfaccia e Percorso Lineare", margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const taIntro =
    "L'Avventura Testuale si sviluppa lungo un percorso lineare di caselle numerate in sequenza (di default da 0 a 10, personalizzabili aggiungendo o rimuovendo stanze). L'interfaccia mostra costantemente la posizione corrente e tutti gli strumenti per orientarsi:";
  const taIntroLines = doc.splitTextToSize(taIntro, contentWidth);
  doc.text(taIntroLines, margin, y);
  y += taIntroLines.length * 4.3 + 3;

  const taUiParts = [
    {
      label: 'Mappa Lineare Superiore (0..N):',
      text: 'Barra interattiva con tutte le caselle del livello. Mostra la posizione attuale, gli elementi già risolti, i nemici attivi, gli oggetti da raccogliere e il portale di uscita finale.',
    },
    {
      label: 'Pannello Narrativo & Diario di Avventura:',
      text: 'Visualizza il titolo della stanza, il tipo di elemento (Libera, Oggetto, Nemico, Indizio, Uscita, Completata), la descrizione principale e il registro cronologico degli ultimi eventi.',
    },
    {
      label: 'Zaino (Inventario):',
      text: 'Barra compatta che conserva tutti gli oggetti raccolti durante la partita, mantenendoli anche nel passaggio da un livello al successivo.',
    },
    {
      label: 'Riquadro Grafico Pixel (64x48):',
      text: "Anteprima retrò pixellata animata in tempo reale che combina il tema di sfondo associato alla casella con l'elemento presente (forme geometriche procedurali oppure sprite del progetto).",
    },
  ];

  for (const part of taUiParts) {
    checkPageBreak(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 118, 110); // teal-700
    doc.text(`• ${part.label}`, margin + 2, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(part.text, contentWidth - 6);
    doc.text(lines, margin + 6, y + 4.3);
    y += lines.length * 4.2 + 5.5;
  }

  y += 2;

  // 3.2 Comandi & Regole Tattiche
  checkPageBreak(48);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3.2 Comandi di Movimento, Azioni & Vantaggio Tattico', margin, y);
  y += 5;

  // Callout tattico
  doc.setFillColor(240, 253, 250); // teal-50
  doc.setDrawColor(20, 184, 166); // teal-500
  doc.setLineWidth(0.7);
  doc.roundedRect(margin, y, contentWidth, 42, 2, 2, 'FD');

  const taActions = [
    {
      cmd: 'Movimento (-1 Indietro / +1 Avanti):',
      info: 'Usa i pulsanti sullo schermo oppure i tasti Freccia Sinistra / Freccia Destra. Premi Spazio o Invio per avviare o riavviare la partita.',
    },
    {
      cmd: 'Raccogli:',
      info: 'Prende gli oggetti presenti nella casella (Moneta, Gemma, Stella, Scudo, Cuore, Bonus), assegna i punti e li ripone nello Zaino.',
    },
    {
      cmd: 'Esamina:',
      info: "Rivela il testo nascosto della casella. Sugli Indizi assegna punti scoperta. CONSIGLIO TATTICO: esaminare una casella con un Nemico prima di combattere garantisce un vantaggio tattico ed evita di subire contrattacchi!",
    },
    {
      cmd: 'Combatti:',
      info: 'Attacca il nemico nella casella corrente. Senza aver esaminato prima, il nemico può contrattaccare (probabilità proporzionale alla Velocità di Gioco) togliendo 1 vita.',
    },
    {
      cmd: 'Uscita / Traguardo:',
      info: "Quando raggiungi una casella di tipo Uscita, premi Raccogli, Combatti o Esamina per attivare il portale e passare al livello successivo o vincere l'avventura.",
    },
  ];

  let ay = y + 5.5;
  for (const act of taActions) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(15, 118, 110);
    doc.text(act.cmd, margin + 4, ay);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const aLines = doc.splitTextToSize(act.info, contentWidth - 8);
    doc.text(aLines, margin + 6, ay + 3.6);
    ay += aLines.length * 3.6 + 4.3;
  }

  y = Math.max(y + 46, ay + 4);

  // 3.3 Editor Caselle & Testi dell'Avventura Testuale
  checkPageBreak(55);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text("3.3 L'Editor Caselle & Testi (Creazione Storie Personalizzate)", margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const taEditorIntro =
    'Selezionando "Avventura Testuale" nel pannello di sinistra, la sezione 2. EDITOR LIVELLI attiva il pulsante dedicato "Apri Editor Caselle & Testi". Al suo interno puoi costruire interi capitoli stanza per stanza:';
  const taEditorLines = doc.splitTextToSize(taEditorIntro, contentWidth);
  doc.text(taEditorLines, margin, y);
  y += taEditorLines.length * 4.3 + 3;

  const taEditorSteps = [
    {
      step: 'Selezione & Gestione Caselle (0..N):',
      info: 'Usa la barra numerata in alto per cliccare su qualsiasi casella. Premi "+ Casella" per aggiungere nuove stanze in coda o l\'icona Cestino per rimuovere la casella selezionata (minimo 2 caselle).',
    },
    {
      step: 'Titolo & Tipo Elemento:',
      info: 'Assegna un titolo e scegli il comportamento della casella tra 5 tipi: Vuota (solo passaggio), Oggetto (raccoglibile), Nemico (combattibile), Indizio (esaminabile) oppure Uscita / Traguardo.',
    },
    {
      step: 'Testi Narrativi & Punti:',
      info: 'Scrivi liberamente il Testo Principale (mostrato entrando nella casella) e il Testo Pulsante "Esamina" (dettaglio segreto). Imposta il Nome Elemento e i Punti Azione (da 0 a 5000).',
    },
    {
      step: 'Sfondo & Sprite del Riquadro Pixel:',
      info: "Per ogni singola casella puoi scegliere uno Sfondo dedicato (override tra tutti gli sfondi a tinta unica e i 9 temi animati, incluso Cielo Stellato Random (Spazio)) e associare Forme Geometriche Pixel oppure uno sprite del progetto (oggetti o nemici) con anteprima animata in tempo reale.",
    },
    {
      step: 'Campagne Multi-Livello & Modelli Rapidi:',
      info: 'Usa Liv 1, Liv 2, "+ Aggiungi" per creare più capitoli (es. Cripta Medievale, Stazione Orbitale) e i tasti "Svuota", "Standard" o "Casuale" per generare in un clic nuove storie complete.',
    },
  ];

  for (const s of taEditorSteps) {
    checkPageBreak(15);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 23, 42);
    doc.text(`• ${s.step}`, margin + 2, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const stepLines = doc.splitTextToSize(s.info, contentWidth - 6);
    doc.text(stepLines, margin + 6, y + 4.2);
    y += stepLines.length * 4.2 + 5.5;
  }

  // ---------------- PAGE 3: EDITOR ARCADE 2D & CUSTOMIZATION ----------------
  doc.addPage();
  y = margin + 6;
  drawHeaderFooter();

  // SECTION 4: L'EDITOR DEI LIVELLI (TUTTI GLI 8 GIOCHI)
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text("4. L'Editor Visuale dei Livelli & Parametri per Ciascuno degli 8 Giochi", margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const editorDesc =
    'Premi "Attiva Disegno Mappa" per abilitare l\'editor interattivo in tempo reale con salvataggio automatico e badge verde. Ogni gioco permette di configurare i Punti Nemico, i Punti Oggetto/Bonus, la scelta dell\'Oggetto Bonus e gli sfondi per livello. Ecco la guida analitica passo-passo per tutti gli 8 giochi:';
  const editorDescLines = doc.splitTextToSize(editorDesc, contentWidth);
  doc.text(editorDescLines, margin, y);
  y += editorDescLines.length * 4.5 + 4;

  const editorGamesDetailed = [
    {
      name: '1. Arkanoid (Sfida Galattica):',
      details: [
        '• Editor Mappa: Griglia a matrice 5x8 di mattoncini. Clicca per inserire, rimuovere o ricolorare i mattoni scegliendo tra i 6 colori della tavolozza.',
        '• Punti Nemico/Mattone & Bonus: Imposta i punti assegnati per la distruzione dei mattoni e i punti per la raccolta degli oggetti.',
        '• Scelta Oggetto Bonus: Seleziona l\'oggetto bonus rilasciato (Moneta, Stella, Gemma, Cuore, Scudo o Cubo Bonus).',
      ],
    },
    {
      name: '2. Space Shooter (Invasione Cosmica):',
      details: [
        '• Editor Mappa: Griglia tattica 4x8 di nemici alieni. Clicca per posizionare o rimuovere le navette nemiche.',
        '• Punti Nemico & Bonus: Configura i punti specifici per ogni invasore distrutto e per i power-up raccolti.',
        '• Scelta Oggetto Bonus: Scegli quale oggetto bonus compare quando elimini i droni speciali.',
      ],
    },
    {
      name: '3. Platform (Cavaliere dei Dungeon):',
      details: [
        '• Editor Mappa: Editor 2D libero per posizionare piattaforme, spine, monete, gemme, cuori, scudi e nemici.',
        '• Punti Nemico & Oggetto: Definisci i punti per ogni mostro sconfitto e per ogni moneta o gemma raccolta.',
        '• Scelta Oggetto Bonus: Scegli l\'oggetto bonus predefinito associato alle casse e ai bonus di livello.',
      ],
    },
    {
      name: '4. Maze Runner (Labirinto Cibernetico):',
      details: [
        '• Editor Mappa: Griglia a celle 40x40 per costruire muri cibernetici, pallini energetici e guardiani mecha.',
        '• Punti Nemico & Oggetto: Regola i punti per i nodi energetici e per l\'elusione o cattura dei guardiani.',
        '• Scelta Oggetto Bonus: Seleziona l\'oggetto bonus speciale nascosto nel labirinto.',
      ],
    },
    {
      name: '5. Corsa Arcade (Corsa Notturna):',
      details: [
        '• Editor Mappa: Posiziona le auto rivali nelle corsie della superstrada.',
        '• Punti & Bonus: Imposta i punti bonus per i sorpassi effettuati e l\'oggetto bonus stradale.',
      ],
    },
    {
      name: '6. Tiro al Bersaglio (Poligono Retrò):',
      details: [
        '• Editor Mappa: Posiziona bersagli e papere meccaniche sul poligono.',
        '• Punti & Bonus: Configura i punteggi di precisione e i bonus speciali al bersaglio.',
      ],
    },
    {
      name: '7. Avventura Testuale:',
      details: [
        '• Editor Caselle: Gestisci stanze 0..N, titoli, descrizioni, indizi, tipi di elemento e sfondi per casella.',
        '• Punti & Bonus: Imposta i punti azione e scegli l\'oggetto bonus assegnato completando le stanze.',
      ],
    },
    {
      name: '8. Flipper (Pinball Elettrico):',
      details: [
        '• Editor Mappa: Clicca sul tavolo da flipper per piazzare o rimuovere liberamente i bumper circolari.',
        '• Punti Nemico/Bumper & Bonus: Configura i punti assegnati colpendo i bumper e seleziona l\'oggetto bonus attivato dai trigger speciali.',
      ],
    },
  ];

  for (const eg of editorGamesDetailed) {
    checkPageBreak(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(eg.name, margin + 2, y);
    y += 4;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(71, 85, 105);
    for (const d of eg.details) {
      checkPageBreak(5);
      const dLines = doc.splitTextToSize(d, contentWidth - 6);
      doc.text(dLines, margin + 6, y);
      y += dLines.length * 3.8 + 0.8;
    }
    y += 3;
  }

  y += 5;

  // SECTION 5: ELENCO COMPLETO OGGETTI, SPRITE, SFONDI & AUDIO
  checkPageBreak(35);
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('5. Elenco Completo Oggetti, Sprite, Sfondi & Audio', margin, y);
  y += 6;

  // Callout evidenziato: Sfondo differente per ogni livello
  checkPageBreak(22);
  doc.setFillColor(238, 242, 255); // indigo-50
  doc.setDrawColor(99, 102, 241); // indigo-500
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'FD');
  doc.setTextColor(67, 56, 202); // indigo-700
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('SFONDO DIFFERENTE PER OGNI LIVELLO!', margin + 5, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    "Nella sezione '2. EDITOR LIVELLI', seleziona Liv 1, Liv 2, Liv 3... e usa 'Sfondo Livello X' (o il selettore Tinta): a ogni livello si può mettere uno sfondo differente!",
    margin + 5,
    y + 11.5,
    { maxWidth: contentWidth - 10 }
  );
  y += 20;

  // 5.1 Elenco Oggetti
  checkPageBreak(36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(180, 83, 9); // amber-700
  doc.text('5.1 Elenco Completo degli Oggetti & Elementi Piazzabili', margin + 2, y);
  y += 4.5;

  const objectsCatalog = [
    '• Moneta (coin): Oggetto collezionabile dorato che assegna punti bonus in Platform, Maze e Avventura Testuale.',
    '• Pallino (dot): Nodo energetico classico da raccogliere nei corridoi del Labirinto (Maze Runner).',
    '• Stella (star): Stella luminosa da collezione ad alto punteggio.',
    '• Gemma (gem): Cristallo sfaccettato ciano/smeraldo con punti bonus extra.',
    '• Cuore (heart_item): Power-up di energia che ripristina o aggiunge una vita.',
    '• Scudo (shield_item): Sfera protettiva difensiva piazzabile nella mappa o nelle caselle.',
    '• Cubo Bonus (bonus): Pacco misterioso Arcade per ricompense speciali.',
    '• Spine (spikes): Ostacolo pericoloso con punte metalliche da evitare.',
    '• Strutture (strumento Mattoni): Mattoncini colorati (Arkanoid), Piattaforme sospese (Platform) e Muri (Maze).',
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  for (const objLine of objectsCatalog) {
    checkPageBreak(6);
    const wrapped = doc.splitTextToSize(objLine, contentWidth - 6);
    doc.text(wrapped, margin + 4, y);
    y += wrapped.length * 4 + 0.8;
  }
  y += 3;

  // 5.2 Elenco Sfondi
  checkPageBreak(42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(79, 70, 229); // indigo-600
  doc.text('5.2 Elenco Completo degli Sfondi (Globali o per Singolo Livello)', margin + 2, y);
  y += 4.5;

  const backgroundsCatalog = [
    {
      group: 'Temi Animati (9 ambientazioni dinamiche):',
      items:
        '1. Poligono Spaziale (nebulose, pianeta ad anelli e stelle)  •  2. Cielo Stellato Random (Spazio) (campo stellare casuale profondo con stelle scintillanti e stelle cadenti)  •  3. Luna Park Retrò (orizzonte synthwave anni 80)  •  4. Castello Medievale (mura, luna e fiaccole)  •  5. Città Cyberpunk (skyline neon e pioggia digitale)  •  6. Vulcano & Magma (caverna lavica e braci)  •  7. Abissi Oceanici (fondale marino e bolle)  •  8. Foresta Incantata (alberi e lucciole)  •  9. Deserto & Piramidi (tramonto e dune).',
    },
    {
      group: 'Colori a Tinta Unica (13 preset + Selettore Tinta libero):',
      items:
        'Nero Assoluto, Grigio Ardesia, Grigio Grafite, Blu Notte, Blu Reale, Blu Petrolio, Verde Bosco, Verde Smeraldo, Rosso Cremisi, Viola Profondo, Magenta Scuro, Ambra Scuro, Bianco Ghiaccio + Selettore "Tinta" per qualsiasi colore esadecimale personalizzato.',
    },
    {
      group: 'Sfondo Personalizzato da PC (JPG / PNG):',
      items:
        'Caricamento locale di immagini personali dal computer tramite HTML5 e FileReader (zero server esterni, zero crediti). Per salvarlo nel livello desiderato, attiva "Attiva Disegno Mappa", seleziona il numero di livello (fino a un massimo di 10 livelli) e clicca "Carica Sfondo JPG/PNG (Salva nel Livello)". Il sistema applicherà automaticamente l\'effetto pixellato retrò.',
    },
  ];

  for (const bgCat of backgroundsCatalog) {
    checkPageBreak(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(15, 23, 42);
    doc.text(`• ${bgCat.group}`, margin + 4, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(51, 65, 85);
    const bgLines = doc.splitTextToSize(bgCat.items, contentWidth - 10);
    doc.text(bgLines, margin + 7, y);
    y += bgLines.length * 3.9 + 2.5;
  }

  y += 2;

  const features = [
    {
      title: '5.3 Sprite Giocatore (10) & Sprite Nemici (11):',
      text: 'Giocatore: Auto da Corsa, Astronave, Mirino Laser, Mirino Luna Park, Cavaliere, Ninja, Robot Mecha, Sottomarino, Mago delle Rune, Hoverbike Speeder. Nemici: Macchina da Corsa, Barattolo Spaziale, Papera Meccanica, Alieno Invader, Drago, Drone, Asteroide, Teschio Spettrale, Squalo Robotico, Ciclope Mostruoso, Bomba Meccanica.',
    },
    {
      title: '5.4 Skin Giocatore Personalizzata (Opzionale, 100% Locale, PNG o JPG):',
      text: "Puoi caricare un'immagine personale dal PC (file PNG con trasparenza nativa o file JPG a sfondo uniforme) per usarla come skin visiva alternativa del giocatore nei giochi arcade (Corsa, Bersaglio, Arkanoid, Space Shooter, Platform, Maze, Flipper). L'immagine viene convertita a 24x24 pixel con rendering non interpolato (pixel art). Con la casella 'Rimuovi sfondo automatico' (attiva di default), il sistema applica il Chroma Key (campionando il colore del pixel in alto a sinistra con tolleranza cromatica < 45) per eliminare lo sfondo bianco o a tinta unita del JPG preservando i PNG trasparenti. Il pulsante 'Usa Sprite Default' ripristina all'istante lo sprite originale senza alterare collisioni o hitbox.",
    },
    {
      title: '5.5 Sprite Nemico Personalizzato (Opzionale, 100% Locale, PNG o JPG):',
      text: "Puoi caricare un'immagine dal PC (PNG o JPG) per personalizzare visivamente i nemici e i bersagli nei giochi arcade (Corsa, Bersaglio, Shooter, Platform, Maze, Flipper). L'immagine viene ridimensionata a 24x24 pixel senza interpolazione, con rimozione automatica dello sfondo via Chroma Key (pixel 0,0) attiva di default e pulsante 'Usa Nemico Default'. Le hitbox, la velocità e le collisioni originali restano intatte.",
    },
    {
      title: '5.6 Sintetizzatore Web Audio & BGM Chiptune (100% Locale, Zero API):',
      text: "Sintetizzatore procedurale espanso con 10 effetti di Azione e 9 di Impatto con controllo Pitch (0.5x - 1.5x). Include inoltre 4 melodie BGM chiptune in loop (1. Spazio Retrò, 2. Avventura 8-Bit, 3. Azione Veloce, 4. Mistero Notturno) o 'Nessuna', attive SOLO durante la partita con slider 'Vol. Musica' indipendente (default discreto 15%) e stop automatico a fine partita.",
    },
  ];

  for (const f of features) {
    checkPageBreak(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(f.title, margin + 2, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const lines = doc.splitTextToSize(f.text, contentWidth - 4);
    doc.text(lines, margin + 2, y + 4.3);
    y += lines.length * 4.2 + 4;
  }

  // ---------------- PAGE 4: SALVATAGGIO, BACKUP & FAQ ----------------
  doc.addPage();
  y = margin + 6;
  drawHeaderFooter();

  // SECTION 6: SALVATAGGIO & BACKUP
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('6. Guida Approfondita al Salvataggio e Backup (Snapshot)', margin, y);
  y += 6;

  // Box highlighting
  doc.setFillColor(240, 249, 255); // sky-50
  doc.setDrawColor(14, 165, 233); // sky-500
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, y, contentWidth, 42, 2, 2, 'FD');

  doc.setTextColor(3, 105, 161);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Come funziona la Fotografia Istantanea (.json)?', margin + 6, y + 7);

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const jsonExplain = [
    '• Quando clicchi sul pulsante "JSON" nella barra superiore, il sistema crea un archivio JSON.',
    "• Il file contiene l'esatto stato di configurazione di TUTTI E 8 I GIOCHI: Road, Target, Arkanoid, Shooter, Platform, Maze, Avventura Testuale e Flipper (incluse tutte le caselle, i testi e gli sprite personalizzati).",
    '• Puoi inviare questo file via email, salvarlo su una chiavetta USB o su cloud drive.',
    '• Tramite il pulsante "Importa", qualsiasi utente può caricare quel file e ritrovarsi con la tua intera collezione di giochi, livelli e storie testuali.',
  ];
  let jy = y + 13;
  for (const jl of jsonExplain) {
    const jLines = doc.splitTextToSize(jl, contentWidth - 12);
    doc.text(jLines, margin + 6, jy);
    jy += jLines.length * 4.2 + 1.5;
  }

  y += 48;

  // Slot Locali
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Salvataggio Veloce negli Slot Locali del Browser', margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const slotText =
    'Il pulsante "Salva Slot" memorizza l\'intera configurazione degli 8 giochi (inclusa l\'Avventura Testuale e il Flipper) nel localStorage del tuo browser web. Attraverso il menu a tendina "Carica Slot..." potrai in ogni momento richiamare i tuoi salvataggi precedenti o creare nuovi slot personalizzati.';
  const slotLines = doc.splitTextToSize(slotText, contentWidth);
  doc.text(slotLines, margin, y);
  y += slotLines.length * 4.5 + 8;

  // FAQ / Domande Frequenti
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Domande Frequenti (FAQ)', margin, y);
  y += 6;

  const faqs = [
    {
      q: "Se modifico l'Avventura Testuale e poi passo ad Arkanoid o Flipper, perdo le modifiche?",
      a: "NO! Il sistema memorizza le modifiche di ciascun motore nel pacchetto generale. Puoi passare da un gioco all'altro in qualsiasi momento senza perdere né le mappe arcade né i testi delle caselle.",
    },
    {
      q: "Come posso evitare di perdere vite contro i nemici nell'Avventura Testuale?",
      a: 'Usa il pulsante "Esamina" prima di premere "Combatti"! Esaminando il nemico ottieni un vantaggio tattico che annulla la probabilità di subire un contrattacco.',
    },
    {
      q: 'Cosa accade se importo un file JSON creato con versioni precedenti?',
      a: 'Il motore di importazione intelligente riconosce se il file contiene un singolo gioco o uno snapshot completo, integrando le configurazioni senza causare conflitti o errori.',
    },
    {
      q: 'I suoni e la generazione del PDF richiedono connessione internet?',
      a: 'No. Il sintetizzatore Web Audio, tutti i motori di gioco e la generazione del manuale PDF operano interamente in locale nel browser.',
    },
    {
      q: 'Come funziona la modalità Schermo Intero?',
      a: "Un pulsantino discreto in alto a destra (⛶ Schermo Intero / ⤢ Vista Doppia) permette di passare liberamente a schermo intero mantenendo sempre visibile la barra HUD con punti, vite, livello e record, senza dipendere dal tasto ESC.",
    },
  ];

  for (const faq of faqs) {
    checkPageBreak(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(79, 70, 229);
    const qLines = doc.splitTextToSize(`D: ${faq.q}`, contentWidth);
    doc.text(qLines, margin, y);
    y += qLines.length * 4.2;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const alines = doc.splitTextToSize(`R: ${faq.a}`, contentWidth - 4);
    doc.text(alines, margin + 4, y + 0.5);
    y += alines.length * 4.3 + 4;
  }

  // Save the PDF
  doc.save('Manuale_Game_Arkade_Generator.pdf');
}
