import {
  AdventureTileData,
  CollectibleObjectType,
  EnemySpriteType,
  GameConfig,
  GameState,
  ThemeType,
} from '../types';
import { soundManager } from '../utils/audio';
import { getDefaultAdventureLevelData } from '../utils/textAdventureDefaults';
import {
  drawEnemySprite,
  drawObjectSprite,
  drawThemeBackground,
} from '../utils/sprites';

export interface AdventureRuntimeState {
  position: number;
  tiles: AdventureTileData[];
  collectedIndices: number[];
  defeatedIndices: number[];
  examinedIndices: number[];
  inventory: string[];
  log: string[];
  lastActionFeedback: string;
  score: number;
  lives: number;
  level: number;
  gameState: GameState;
}

export function resolveAdventureTilesForLevel(
  config: GameConfig,
  levelNum: number
): AdventureTileData[] {
  const lvl = config.levels?.[levelNum];
  if (lvl && Array.isArray(lvl.adventureTiles) && lvl.adventureTiles.length > 0) {
    return lvl.adventureTiles.map((t, idx) => ({
      ...t,
      index: idx,
    }));
  }
  return getDefaultAdventureLevelData(levelNum).adventureTiles || [];
}

export function createInitialAdventureState(
  config: GameConfig,
  levelNum: number = 1,
  initialGameState: GameState = 'start',
  carryScore: number = 0,
  carryLives?: number
): AdventureRuntimeState {
  const tiles = resolveAdventureTilesForLevel(config, levelNum);
  const startTile = tiles[0];
  const startLives = carryLives !== undefined ? carryLives : config.lives;

  const initialLog: string[] = [];
  if (startTile) {
    initialLog.push(`[Casella 0 - ${startTile.title}] ${startTile.description}`);
  } else {
    initialLog.push('Avventura iniziata dalla Casella 0.');
  }

  return {
    position: 0,
    tiles,
    collectedIndices: [],
    defeatedIndices: [],
    examinedIndices: [],
    inventory: [],
    log: initialLog,
    lastActionFeedback: startTile
      ? `Posizione 0/${Math.max(0, tiles.length - 1)}: usa Avanti (+1) o Indietro (-1).`
      : 'Percorso pronto.',
    score: carryScore,
    lives: startLives,
    level: levelNum,
    gameState: initialGameState,
  };
}

export function moveAdventureTile(
  state: AdventureRuntimeState,
  delta: -1 | 1,
  config: GameConfig
): AdventureRuntimeState {
  if (state.gameState !== 'playing') return state;

  const maxIndex = Math.max(0, state.tiles.length - 1);
  const nextPos = state.position + delta;

  if (nextPos < 0) {
    return {
      ...state,
      lastActionFeedback: 'Sei già alla Casella 0 (inizio del percorso).',
      log: [...state.log.slice(-14), 'Non puoi tornare più indietro della Casella 0.'],
    };
  }

  if (nextPos > maxIndex) {
    return {
      ...state,
      lastActionFeedback: `Sei già alla Casella ${maxIndex} (fine del percorso).`,
      log: [...state.log.slice(-14), `Hai raggiunto il limite alla Casella ${maxIndex}.`],
    };
  }

  soundManager.playAction(config.actionSound, config.actionPitch);

  const nextTile = state.tiles[nextPos];
  const entryMsg = nextTile
    ? `[Casella ${nextPos} - ${nextTile.title}] ${nextTile.description}`
    : `Ti sposti alla Casella ${nextPos}.`;

  const directionLabel = delta > 0 ? 'Avanti (+1)' : 'Indietro (-1)';
  const canShoot = config.enemiesShoot ?? true;

  if (canShoot && nextTile && nextTile.elementType === 'enemy' && !state.defeatedIndices.includes(nextPos)) {
    const nextLives = Math.max(0, state.lives - 1);
    soundManager.playImpact(config.impactSound, config.impactPitch);
    if (nextLives <= 0) {
      return {
        ...state,
        position: nextPos,
        lives: 0,
        gameState: 'gameover',
        lastActionFeedback: `💥 Imboscata a distanza! ${nextTile.elementName || 'Nemico'} ti spara ed esaurisci le vite!`,
        log: [
          ...state.log.slice(-14),
          entryMsg,
          `💥 IMBOSCATA: ${nextTile.elementName || 'Il nemico'} ti spara da lontano appena entri nella stanza! Vite esaurite.`,
        ],
      };
    }
    return {
      ...state,
      position: nextPos,
      lives: nextLives,
      lastActionFeedback: `💥 Imboscata! ${nextTile.elementName || 'Nemico'} ti spara a distanza (-1 vita)!`,
      log: [
        ...state.log.slice(-14),
        entryMsg,
        `💥 ATTENZIONE: ${nextTile.elementName || 'Il nemico'} ti spara a distanza con un dardo d'energia! (-1 vita)`,
      ],
    };
  }

  return {
    ...state,
    position: nextPos,
    lastActionFeedback: `${directionLabel} → Casella ${nextPos}/${maxIndex}`,
    log: [...state.log.slice(-14), entryMsg],
  };
}

function advanceOrWinAdventureLevel(
  state: AdventureRuntimeState,
  config: GameConfig,
  bonusPoints: number,
  reasonMsg: string
): AdventureRuntimeState {
  const maxLevels = Object.keys(config.levels || { 1: {} }).length || 1;
  const nextScore = state.score + bonusPoints;

  soundManager.playImpact(config.impactSound, config.impactPitch);

  if (state.level >= maxLevels) {
    return {
      ...state,
      score: nextScore,
      gameState: 'victory',
      lastActionFeedback: `${reasonMsg} Vittoria finale! (+${bonusPoints} pt)`,
      log: [
        ...state.log.slice(-14),
        `${reasonMsg} (+${bonusPoints} pt) — HAI COMPLETATO L'AVVENTURA!`,
      ],
    };
  }

  const nextLevel = state.level + 1;
  const nextLevelState = createInitialAdventureState(
    config,
    nextLevel,
    'playing',
    nextScore,
    state.lives
  );

  return {
    ...nextLevelState,
    inventory: [...state.inventory],
    lastActionFeedback: `Livello ${state.level} completato! Benvenuto al Livello ${nextLevel}.`,
    log: [
      `${reasonMsg} (+${bonusPoints} pt) → Passaggio al Livello ${nextLevel}!`,
      ...nextLevelState.log,
    ],
  };
}

export function performAdventureAction(
  state: AdventureRuntimeState,
  action: 'collect' | 'fight' | 'examine',
  config: GameConfig
): AdventureRuntimeState {
  if (state.gameState !== 'playing') return state;

  const tile = state.tiles[state.position];
  if (!tile) return state;

  const isCollected = state.collectedIndices.includes(state.position);
  const isDefeated = state.defeatedIndices.includes(state.position);
  const isExamined = state.examinedIndices.includes(state.position);

  if (action === 'examine') {
    soundManager.playAction(config.actionSound, config.actionPitch * 1.15);

    if (tile.elementType === 'exit') {
      return advanceOrWinAdventureLevel(
        state,
        config,
        tile.points || 500,
        `Attivi "${tile.elementName || 'Portale'}"`
      );
    }

    let addedPoints = 0;
    const nextExamined = isExamined
      ? state.examinedIndices
      : [...state.examinedIndices, state.position];

    if (!isExamined && tile.elementType === 'clue') {
      addedPoints = tile.points || 50;
    }

    const clueBonus = addedPoints > 0 ? ` (+${addedPoints} pt scoperta!)` : '';
    const detail = tile.examineText || 'Nulla di speciale da segnalare qui.';

    return {
      ...state,
      score: state.score + addedPoints,
      examinedIndices: nextExamined,
      lastActionFeedback: `Esamini ${tile.title}${clueBonus}`,
      log: [...state.log.slice(-14), `🔍 Esamina: ${detail}${clueBonus}`],
    };
  }

  if (action === 'collect') {
    if (tile.elementType === 'exit') {
      return advanceOrWinAdventureLevel(
        state,
        config,
        tile.points || 500,
        `Attraversi "${tile.elementName || 'Uscita'}"`
      );
    }

    if (tile.elementType !== 'item') {
      return {
        ...state,
        lastActionFeedback: 'Qui non ci sono oggetti da raccogliere.',
        log: [
          ...state.log.slice(-14),
          '✋ Raccogli: Non vedi nessun oggetto utile in questa casella.',
        ],
      };
    }

    if (isCollected) {
      return {
        ...state,
        lastActionFeedback: `Hai già raccolto "${tile.elementName}".`,
        log: [
          ...state.log.slice(-14),
          `✋ Raccogli: Hai già preso "${tile.elementName}" da questa stanza.`,
        ],
      };
    }

    soundManager.playImpact(config.impactSound, config.impactPitch * 1.1);
    const pts = tile.points || 100;
    const itemName = tile.elementName || 'Oggetto Misterioso';

    return {
      ...state,
      score: state.score + pts,
      collectedIndices: [...state.collectedIndices, state.position],
      inventory: [...state.inventory, itemName],
      lastActionFeedback: `Raccolto: ${itemName} (+${pts} pt)`,
      log: [
        ...state.log.slice(-14),
        `🎒 Hai raccolto "${itemName}"! (+${pts} punti)`,
      ],
    };
  }

  // action === 'fight'
  if (tile.elementType === 'exit') {
    return advanceOrWinAdventureLevel(
      state,
      config,
      tile.points || 500,
      `Sblocchi "${tile.elementName || 'Portale'}"`
    );
  }

  if (tile.elementType !== 'enemy') {
    return {
      ...state,
      lastActionFeedback: 'Nessun nemico presente in questa casella.',
      log: [
        ...state.log.slice(-14),
        '⚔️ Combatti: Colpisci l\'aria, ma qui non c\'è alcun nemico.',
      ],
    };
  }

  if (isDefeated) {
    return {
      ...state,
      lastActionFeedback: `"${tile.elementName}" è già stato sconfitto.`,
      log: [
        ...state.log.slice(-14),
        `⚔️ Combatti: "${tile.elementName}" giace già sconfitto al suolo.`,
      ],
    };
  }

  soundManager.playAction(config.actionSound, config.actionPitch);
  soundManager.playImpact(config.impactSound, config.impactPitch);

  const enemyName = tile.elementName || 'Nemico';
  const pts = tile.points || 200;

  // Se il giocatore ha esaminato prima il nemico, ottiene vantaggio tattico e non perde vite;
  // altrimenti subisce un contrattacco in base alla velocità configurata.
  const riskChance = Math.min(0.65, 0.25 * config.speed);
  const tookDamage = !isExamined && Math.random() < riskChance;
  const nextLives = tookDamage ? Math.max(0, state.lives - 1) : state.lives;

  if (nextLives <= 0) {
    return {
      ...state,
      lives: 0,
      gameState: 'gameover',
      lastActionFeedback: `Sconfitto da ${enemyName}! Vite esaurite.`,
      log: [
        ...state.log.slice(-14),
        `💀 ${enemyName} contrattacca con forza! Hai esaurito le vite.`,
      ],
    };
  }

  const combatNote = tookDamage
    ? `⚔️ Sconfiggi "${enemyName}" (+${pts} pt), ma subisci 1 colpo (-1 vita! Consiglio: usa Esamina prima!).`
    : `⚔️ Colpo perfetto! Hai sconfitto "${enemyName}" senza subire danni! (+${pts} pt)`;

  return {
    ...state,
    score: state.score + pts,
    lives: nextLives,
    defeatedIndices: [...state.defeatedIndices, state.position],
    lastActionFeedback: tookDamage
      ? `${enemyName} sconfitto (-1 vita, +${pts} pt)`
      : `${enemyName} sconfitto! (+${pts} pt)`,
    log: [...state.log.slice(-14), combatNote],
  };
}

/**
 * Disegna il piccolo riquadro grafico molto pixellato a forme geometriche retrò
 * (risoluzione interna 64x48 scalata via CSS con image-rendering: pixelated)
 * mostrando lo sfondo associato e SOLO l'elemento della casella corrente.
 */
export function renderAdventurePixelBox(
  ctx: CanvasRenderingContext2D,
  tile: AdventureTileData | undefined,
  config: GameConfig,
  options: {
    time: number;
    isCleared?: boolean;
    level?: number;
  }
) {
  const w = ctx.canvas.width; // es. 64
  const h = ctx.canvas.height; // es. 48
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);

  const levelTheme = options.level ? config.levels?.[options.level]?.theme : undefined;
  const activeTheme: ThemeType = tile?.themeOverride || levelTheme || config.theme;

  // 1. Disegna lo sfondo esistente nel progetto scalato a bassa risoluzione pixellata
  ctx.save();
  ctx.scale(w / 800, h / 600);
  drawThemeBackground(ctx, activeTheme, 800, 600, options.time);
  ctx.restore();

  // Leggero oscuramento inferiore tipo pavimento retrò per far risaltare la forma geometrica
  ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
  ctx.fillRect(0, h - 10, w, 10);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.fillRect(0, h - 10, w, 1);

  if (!tile) return;

  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2) - 1;
  const pulse = Math.sin(options.time * 0.005) > 0 ? 1 : 0;

  // Se l'elemento è già stato raccolto/sconfitto, mostra una sagoma geometrica spenta
  if (options.isCleared) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 7, cy - 7, 14, 14);
    ctx.fillStyle = '#4ade80';
    // Segno di spunta pixellato
    ctx.fillRect(cx - 4, cy, 2, 2);
    ctx.fillRect(cx - 2, cy + 2, 2, 2);
    ctx.fillRect(cx, cy, 2, 2);
    ctx.fillRect(cx + 2, cy - 2, 2, 2);
    ctx.fillRect(cx + 4, cy - 4, 2, 2);
    ctx.restore();
    return;
  }

  // 2. Se la casella associa uno sprite già esistente nel progetto, disegnalo pixellato
  const spriteSrc = tile.spriteSource || 'geometric';
  if (spriteSrc.startsWith('enemy:')) {
    const enemyType = spriteSrc.replace('enemy:', '') as EnemySpriteType;
    drawEnemySprite(ctx, enemyType, cx, cy, config.enemyColor, 22);
    return;
  }

  if (spriteSrc.startsWith('object:')) {
    const objType = spriteSrc.replace('object:', '') as CollectibleObjectType;
    drawObjectSprite(ctx, objType, cx, cy, 22);
    return;
  }

  // 3. Altrimenti disegna forme geometriche pure molto pixellate in stile retrò
  ctx.save();
  switch (tile.elementType) {
    case 'item': {
      // Gemma / Forziere a blocchi pixel geometrici
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cx - 8, cy - 5 + pulse, 16, 11);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 8, cy - 5 + pulse, 16, 2);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(cx - 8, cy + pulse, 16, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 2, cy - 1 + pulse, 4, 4);
      break;
    }

    case 'enemy': {
      // Mostro geometrico pixel-art
      ctx.fillStyle = config.enemyColor || '#ef4444';
      ctx.fillRect(cx - 8, cy - 6 - pulse, 16, 13);
      // Corna / punte
      ctx.fillRect(cx - 9, cy - 9 - pulse, 3, 3);
      ctx.fillRect(cx + 6, cy - 9 - pulse, 3, 3);
      // Occhi pixel
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 5, cy - 3 - pulse, 3, 3);
      ctx.fillRect(cx + 2, cy - 3 - pulse, 3, 3);
      ctx.fillStyle = '#020617';
      ctx.fillRect(cx - 4, cy - 2 - pulse, 2, 2);
      ctx.fillRect(cx + 3, cy - 2 - pulse, 2, 2);
      // Bocca zannuta
      ctx.fillStyle = '#020617';
      ctx.fillRect(cx - 5, cy + 2 - pulse, 10, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 4, cy + 2 - pulse, 2, 2);
      ctx.fillRect(cx + 2, cy + 2 - pulse, 2, 2);

      if (config.enemiesShoot ?? true) {
        const bulletPhase = Math.floor(options.time * 0.08) % 18;
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(cx - 10 - bulletPhase, cy + 3, 4, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx - 9 - bulletPhase, cy + 3, 2, 2);
      }
      break;
    }

    case 'clue': {
      // Stele / Pergamena geometrica a pixel
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx - 6, cy - 9, 12, 18);
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - 5, cy - 8, 10, 16);
      // Rune lampeggianti
      ctx.fillStyle = pulse ? '#38bdf8' : '#22d3ee';
      ctx.fillRect(cx - 3, cy - 5, 6, 2);
      ctx.fillRect(cx - 3, cy - 1, 4, 2);
      ctx.fillRect(cx - 3, cy + 3, 6, 2);
      break;
    }

    case 'exit': {
      // Portale geometrico a quadrati concentrici pixelati
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(cx - 10, cy - 11, 20, 22);
      ctx.fillStyle = pulse ? '#22d3ee' : '#a855f7';
      ctx.fillRect(cx - 7, cy - 8, 14, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 3, cy - 4, 6, 8);
      break;
    }

    case 'none':
    default: {
      // Monolite minimale / casella vuota geometrica
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 5, cy + 3, 10, 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cx - 2, cy - 2, 4, 5);
      break;
    }
  }
  ctx.restore();
}
