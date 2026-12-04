import {
  AdventureTileData,
  AdventureElementType,
  AdventureSpriteSource,
  LevelData,
  ThemeType,
} from '../types';

export const DEFAULT_ADVENTURE_TILE_COUNT = 11; // Caselle da 0 a 10

export function getDefaultAdventureLevelData(levelNum: number): LevelData {
  if (levelNum === 1) {
    const tiles: AdventureTileData[] = [
      {
        index: 0,
        title: 'Soglia della Cripta',
        description:
          'Sei all\'ingresso di un antico corridoio sotterraneo. Le torce tremolano sulle pareti umide.',
        examineText:
          'Sulla pietra è inciso un avvertimento: "Solo chi avanza con astuzia raggiungerà la Casella 10".',
        elementType: 'clue',
        elementName: 'Iscrizione Antica',
        points: 50,
        themeOverride: 'medieval',
        spriteSource: 'geometric',
      },
      {
        index: 1,
        title: 'Atrio Polveroso',
        description:
          'Un piccolo scrigno socchiuso brilla nell\'angolo tra le ombre della stanza.',
        examineText:
          'Lo scrigno non ha trappole. All\'interno scintilla una moneta d\'oro antico.',
        elementType: 'item',
        elementName: 'Moneta Antica',
        points: 100,
        spriteSource: 'object:coin',
      },
      {
        index: 2,
        title: 'Corridoio delle Ombre',
        description:
          'Uno spettro guardiano blocca il passaggio con occhi rossi fiammeggianti!',
        examineText:
          'Lo spettro sembra vulnerabile a un attacco rapido diretto prima che possa colpirti.',
        elementType: 'enemy',
        elementName: 'Teschio Guardiano',
        points: 150,
        spriteSource: 'enemy:skull',
      },
      {
        index: 3,
        title: 'Sala degli Specchi',
        description:
          'Specchi incrinati riflettono la tua sagoma all\'infinito. Al centro posa una gemma azzurra.',
        examineText:
          'La gemma pulsa di energia fredda ma innocua. Puoi raccoglierla in sicurezza.',
        elementType: 'item',
        elementName: 'Gemma Lunare',
        points: 150,
        spriteSource: 'object:gem',
      },
      {
        index: 4,
        title: 'Ponte di Pietra',
        description:
          'Un ponte stretto sospeso sul vuoto. L\'aria è calma e silenziosa.',
        examineText:
          'Sotto il ponte si intravedono vecchi ingranaggi arrugginiti ormai fermi da secoli.',
        elementType: 'none',
        elementName: 'Passaggio Vuoto',
        points: 0,
        spriteSource: 'geometric',
      },
      {
        index: 5,
        title: 'Altare della Stella',
        description:
          'Un piedistallo luminoso emana una scia dorata al centro della stanza.',
        examineText:
          'Sembra un talismano di buona sorte lasciato dai vecchi esploratori.',
        elementType: 'item',
        elementName: 'Stella Astrale',
        points: 200,
        spriteSource: 'object:star',
      },
      {
        index: 6,
        title: 'Fucina Infuocata',
        description:
          'Il calore aumenta improvvisamente! Un Drago Meccanico sorveglia l\'incudine.',
        examineText:
          'Le sue scaglie sono calde, ma il nucleo centrale è esposto per un attacco frontale.',
        elementType: 'enemy',
        elementName: 'Drago della Fucina',
        points: 250,
        themeOverride: 'volcano',
        spriteSource: 'enemy:dragon',
      },
      {
        index: 7,
        title: 'Archivio Dimenticato',
        description:
          'Vecchi rotoli e mappe geometriche sono sparsi su un tavolo di legno scuro.',
        examineText:
          'Leggi la mappa: "Il guardiano finale teme i colpi decisi. Raccogli lo scudo se lo trovi".',
        elementType: 'clue',
        elementName: 'Mappa Segreta',
        points: 100,
        spriteSource: 'geometric',
      },
      {
        index: 8,
        title: 'Armeria Segreta',
        description:
          'Su un supporto di ferro riposa uno Scudo Energetico ancora carico.',
        examineText:
          'Questo scudo ti conferisce punti extra e rinforza il morale per lo scontro finale.',
        elementType: 'item',
        elementName: 'Scudo Energetico',
        points: 200,
        spriteSource: 'object:shield_item',
      },
      {
        index: 9,
        title: 'Anticamera del Boss',
        description:
          'Un Ciclope gigante si para davanti al portale finale ruggendo minaccioso!',
        examineText:
          'Il suo unico occhio è enorme: un colpo preciso lo metterà fuori combattimento.',
        elementType: 'enemy',
        elementName: 'Ciclope Guardiano',
        points: 350,
        spriteSource: 'enemy:cyclops',
      },
      {
        index: 10,
        title: 'Portale della Vittoria',
        description:
          'Hai raggiunto l\'uscita del livello! Un arco luminoso conduce alla prossima avventura.',
        examineText:
          'Il portale è attivo e stabile. Premi Combatti o Esamina per attivare l\'uscita, oppure avanza al traguardo!',
        elementType: 'exit',
        elementName: 'Portale Uscita',
        points: 500,
        themeOverride: 'space',
        spriteSource: 'geometric',
      },
    ];
    return { adventureTiles: tiles };
  }

  if (levelNum === 2) {
    const tiles: AdventureTileData[] = [
      {
        index: 0,
        title: 'Attracco Stazione Orbitale',
        description:
          'Il portellone della stazione spaziale si apre su un corridoio illuminato al neon.',
        examineText:
          'Un terminale lampeggia: "Settore 0-10 in allarme rosso. Droni ostili rilevati".',
        elementType: 'clue',
        elementName: 'Terminale di Bordo',
        points: 75,
        themeOverride: 'cyberpunk',
        spriteSource: 'geometric',
      },
      {
        index: 1,
        title: 'Modulo di Ricerca',
        description:
          'Un Drone pattuglia il corridoio emettendo segnali acustici.',
        examineText:
          'I suoi sensori ruotano lentamente: puoi colpirlo con precisione!',
        elementType: 'enemy',
        elementName: 'Drone Sentinella',
        points: 180,
        spriteSource: 'enemy:drone',
      },
      {
        index: 2,
        title: 'Deposito Cristalli',
        description:
          'Un contenitore aperto mostra un cristallo energetico intatto.',
        examineText:
          'Cristallo puro ad alta densità, perfetto per ricaricare il punteggio.',
        elementType: 'item',
        elementName: 'Gemma Quantica',
        points: 180,
        spriteSource: 'object:gem',
      },
      {
        index: 3,
        title: 'Ponte di Osservazione',
        description:
          'Attraverso l\'oblò vedi stelle lontane e nebulose violette.',
        examineText:
          'Nessun pericolo qui, solo il silenzio dello spazio profondo.',
        elementType: 'none',
        elementName: 'Spazio Vuoto',
        points: 0,
        themeOverride: 'space',
        spriteSource: 'geometric',
      },
      {
        index: 4,
        title: 'Baia Cargo',
        description:
          'Tra le casse metalliche trovi una scatola bonus sigillata.',
        examineText:
          'Contiene rifornimenti preziosi della flotta galattica.',
        elementType: 'item',
        elementName: 'Cassa Bonus',
        points: 200,
        spriteSource: 'object:bonus',
      },
      {
        index: 5,
        title: 'Sala Reattore',
        description:
          'Un Alieno Invader sta sabotando i circuiti principali!',
        examineText:
          'Sembra distratto dai cavi elettrici: è il momento giusto per combattere.',
        elementType: 'enemy',
        elementName: 'Alieno Sabotatore',
        points: 250,
        spriteSource: 'enemy:alien',
      },
      {
        index: 6,
        title: 'Infermeria Automatica',
        description:
          'Una capsula medica rilascia un modulo Cuore brillante.',
        examineText:
          'Un recupero energetico vitale prima delle ultime caselle.',
        elementType: 'item',
        elementName: 'Modulo Cuore',
        points: 220,
        spriteSource: 'object:heart_item',
      },
      {
        index: 7,
        title: 'Archivio Dati',
        description:
          'Un ologramma proietta lo schema dell\'ultima sezione.',
        examineText:
          'Messaggio cifrato: "Una mina meccanica blocca la casella 9. Disinnescala in combattimento!"',
        elementType: 'clue',
        elementName: 'Ologramma Dati',
        points: 120,
        themeOverride: 'cyberpunk',
        spriteSource: 'geometric',
      },
      {
        index: 8,
        title: 'Corridoio Gravità Zero',
        description:
          'Fluttui leggermente mentre una stella d\'oro orbita davanti a te.',
        examineText:
          'Una stella magnetica facile da afferrare al volo.',
        elementType: 'item',
        elementName: 'Stella Orbitale',
        points: 250,
        spriteSource: 'object:star',
      },
      {
        index: 9,
        title: 'Camera di Lancio',
        description:
          'Una Bomba Meccanica intelligente sbarra l\'accesso alla capsula di fuga!',
        examineText:
          'Dispone di spuntoni esterni, ma il timer è bloccato: colpiscila al centro!',
        elementType: 'enemy',
        elementName: 'Mina Spaziale',
        points: 350,
        spriteSource: 'enemy:bomb',
      },
      {
        index: 10,
        title: 'Capsula di Salvataggio',
        description:
          'La navetta di uscita è pronta al decollo verso la vittoria!',
        examineText:
          'Motori accesi al 100%. Avanza o attiva l\'uscita per completare la missione!',
        elementType: 'exit',
        elementName: 'Capsula Fuga',
        points: 600,
        themeOverride: 'space',
        spriteSource: 'geometric',
      },
    ];
    return { adventureTiles: tiles };
  }

  // Level 3 or higher: Tempio degli Abissi / Vulcano
  const tiles: AdventureTileData[] = Array.from({ length: DEFAULT_ADVENTURE_TILE_COUNT }, (_, idx) => {
    if (idx === 0) {
      return {
        index: 0,
        title: `Base Livello ${levelNum}`,
        description:
          'Un nuovo sentiero misterioso si apre davanti a te. Controlla ogni casella da 0 a 10.',
        examineText:
          'Il terreno vibra leggermente. Preparati ad esplorare e raccogliere risorse.',
        elementType: 'clue',
        elementName: 'Segnale Iniziale',
        points: 80,
        themeOverride: 'forest',
        spriteSource: 'geometric',
      };
    }
    if (idx === 10) {
      return {
        index: 10,
        title: 'Altare Finale',
        description:
          'Sei giunto alla fine del percorso lineare! Il portale dorato attende.',
        examineText:
          'Tutto è pronto per completare questa avventura.',
        elementType: 'exit',
        elementName: 'Portale Finale',
        points: 700,
        themeOverride: 'retro',
        spriteSource: 'geometric',
      };
    }
    if (idx % 3 === 0) {
      return {
        index: idx,
        title: `Tana del Nemico #${idx}`,
        description:
          'Un avversario feroce emerge dall\'ombra per bloccarti il cammino!',
        examineText:
          'Osservi i suoi movimenti ripetitivi: puoi affrontarlo con coraggio.',
        elementType: 'enemy',
        elementName: idx === 9 ? 'Squalo Robotico' : 'Guardiano Ombra',
        points: 200 + idx * 20,
        themeOverride: idx === 9 ? 'ocean' : 'volcano',
        spriteSource: idx === 9 ? 'enemy:shark' : 'enemy:dragon',
      };
    }
    if (idx % 2 === 1) {
      return {
        index: idx,
        title: `Stanza del Tesoro #${idx}`,
        description:
          'Un oggetto brillante giace su un piedistallo geometrico.',
        examineText:
          'Nessuna trappola rilevata. Puoi raccogliere l\'oggetto senza rischi.',
        elementType: 'item',
        elementName: idx === 5 ? 'Gemma Preziosa' : 'Moneta Antica',
        points: 150 + idx * 15,
        themeOverride: 'desert',
        spriteSource: idx === 5 ? 'object:gem' : 'object:coin',
      };
    }
    return {
      index: idx,
      title: `Passaggio #${idx}`,
      description:
        'Un tratto tranquillo del percorso tra antiche colonne illuminate.',
      examineText:
        'L\'aria è calma. Puoi proseguire verso la casella successiva.',
      elementType: 'none',
      elementName: 'Sentiero Libero',
      points: 0,
      spriteSource: 'geometric',
    };
  });

  return { adventureTiles: tiles };
}

export function generateRandomAdventureLevel(): LevelData {
  const themes: ThemeType[] = [
    'space',
    'retro',
    'medieval',
    'cyberpunk',
    'volcano',
    'ocean',
    'forest',
    'desert',
  ];
  const enemySprites: AdventureSpriteSource[] = [
    'enemy:skull',
    'enemy:dragon',
    'enemy:alien',
    'enemy:drone',
    'enemy:cyclops',
    'enemy:shark',
    'enemy:bomb',
  ];
  const itemSprites: AdventureSpriteSource[] = [
    'object:coin',
    'object:gem',
    'object:star',
    'object:bonus',
    'object:heart_item',
    'object:shield_item',
  ];

  const tiles: AdventureTileData[] = Array.from({ length: DEFAULT_ADVENTURE_TILE_COUNT }, (_, idx) => {
    const themeOverride = themes[Math.floor(Math.random() * themes.length)];
    if (idx === 0) {
      return {
        index: 0,
        title: 'Casella 0 - Partenza',
        description: 'Inizi il viaggio da una nuova zona generata casualmente.',
        examineText: 'Le tracce conducono verso destra (+1).',
        elementType: 'clue',
        elementName: 'Bussola Retrò',
        points: 50,
        themeOverride,
        spriteSource: 'geometric',
      };
    }
    if (idx === DEFAULT_ADVENTURE_TILE_COUNT - 1) {
      return {
        index: idx,
        title: `Casella ${idx} - Traguardo`,
        description: 'Il portale di uscita brilla alla fine del corridoio!',
        examineText: 'Interagisci per completare il livello.',
        elementType: 'exit',
        elementName: 'Portale di Uscita',
        points: 500,
        themeOverride,
        spriteSource: 'geometric',
      };
    }

    const roll = Math.random();
    let elementType: AdventureElementType = 'none';
    let elementName = 'Area Vuota';
    let spriteSource: AdventureSpriteSource = 'geometric';
    let description = 'Una stanza silenziosa lungo il percorso.';
    let examineText = 'Non noti nulla di insolito sulle pareti.';
    let points = 0;

    if (roll < 0.35) {
      elementType = 'enemy';
      elementName = 'Creatura Ostile';
      spriteSource = enemySprites[Math.floor(Math.random() * enemySprites.length)];
      description = 'Un nemico blocca questa casella e ringhia verso di te!';
      examineText = 'Sembra pronto a scattare. Usa Combatti per superarlo.';
      points = 200;
    } else if (roll < 0.72) {
      elementType = 'item';
      elementName = 'Reliquia Lucente';
      spriteSource = itemSprites[Math.floor(Math.random() * itemSprites.length)];
      description = 'Un oggetto prezioso luccica al centro della casella.';
      examineText = 'Sembra un manufatto raro. Usa Raccogli per prenderlo.';
      points = 150;
    } else if (roll < 0.88) {
      elementType = 'clue';
      elementName = 'Stele Misteriosa';
      spriteSource = 'geometric';
      description = 'Una stele luminosa emette un ronzio costante.';
      examineText = 'Contiene dati utili per orientarti nelle prossime caselle.';
      points = 80;
    }

    return {
      index: idx,
      title: `Casella ${idx}`,
      description,
      examineText,
      elementType,
      elementName,
      points,
      themeOverride,
      spriteSource,
    };
  });

  return { adventureTiles: tiles };
}

export function getEmptyAdventureLevel(): LevelData {
  const tiles: AdventureTileData[] = Array.from({ length: DEFAULT_ADVENTURE_TILE_COUNT }, (_, idx) => {
    if (idx === 0) {
      return {
        index: 0,
        title: 'Casella 0 - Inizio',
        description: 'Punto di partenza della tua nuova avventura personalizzata.',
        examineText: 'Modifica questo testo nell\'editor per raccontare la storia.',
        elementType: 'none',
        elementName: 'Partenza',
        points: 0,
        spriteSource: 'geometric',
      };
    }
    if (idx === DEFAULT_ADVENTURE_TILE_COUNT - 1) {
      return {
        index: idx,
        title: `Casella ${idx} - Uscita`,
        description: 'Traguardo finale del livello.',
        examineText: 'Raggiungi questa casella per completare il livello.',
        elementType: 'exit',
        elementName: 'Uscita',
        points: 300,
        spriteSource: 'geometric',
      };
    }
    return {
      index: idx,
      title: `Casella ${idx}`,
      description: `Stanza numero ${idx} ancora da personalizzare.`,
      examineText: 'Nessun dettaglio aggiuntivo impostato.',
      elementType: 'none',
      elementName: 'Vuota',
      points: 0,
      spriteSource: 'geometric',
    };
  });

  return { adventureTiles: tiles };
}
