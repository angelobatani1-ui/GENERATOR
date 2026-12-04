import { GameConfig, GameGenre, ArcadeSnapshot } from '../types';
import { getDefaultLevelsForConfig } from './defaultLevels';

export const INITIAL_GAMES: Record<GameGenre, GameConfig> = {
  road: {
    id: 'arcade_road',
    name: 'Corsa Notturna',
    genre: 'road',
    speed: 1.2,
    lives: 3,
    enemyCount: 2,
    playerSprite: 'car',
    playerColor: '#ef4444',
    enemySprite: 'racing_car',
    enemyColor: '#06b6d4',
    theme: 'cyberpunk',
    actionSound: 'motor',
    actionPitch: 1.0,
    impactSound: 'metallic',
    impactPitch: 0.9,
    highScore: 1800,
    levels: getDefaultLevelsForConfig('road'),
    currentEditingLevel: 1,
    isEditorActive: false,
    selectedColor: '#ef4444',
    selectedTool: 'enemy',
    enemiesShoot: true,
    enemyPoints: 100,
    bonusPoints: 50,
    selectedBonusItem: 'coin',
    bgmTrack: 'fast_action',
    bgmVolume: 0.15,
  },
  target: {
    id: 'arcade_target',
    name: 'Poligono Retrò',
    genre: 'target',
    speed: 1.0,
    lives: 3,
    enemyCount: 3,
    playerSprite: 'park_crosshair',
    playerColor: '#22c55e',
    enemySprite: 'duck',
    enemyColor: '#eab308',
    theme: 'retro',
    actionSound: 'gun',
    actionPitch: 1.1,
    impactSound: 'quack',
    impactPitch: 1.0,
    highScore: 950,
    levels: getDefaultLevelsForConfig('target'),
    currentEditingLevel: 1,
    isEditorActive: false,
    selectedColor: '#22c55e',
    selectedTool: 'enemy',
    enemiesShoot: true,
    enemyPoints: 100,
    bonusPoints: 50,
    selectedBonusItem: 'coin',
    bgmTrack: 'adventure_8bit',
    bgmVolume: 0.15,
  },
  arkanoid: {
    id: 'arcade_arkanoid',
    name: 'Sfida Galattica',
    genre: 'arkanoid',
    speed: 1.0,
    lives: 3,
    enemyCount: 2,
    playerSprite: 'spaceship',
    playerColor: '#3b82f6',
    enemySprite: 'jar',
    enemyColor: '#ef4444',
    theme: 'space',
    actionSound: 'laser',
    actionPitch: 1.0,
    impactSound: 'metallic',
    impactPitch: 1.0,
    highScore: 1250,
    levels: getDefaultLevelsForConfig('arkanoid'),
    currentEditingLevel: 1,
    isEditorActive: false,
    selectedColor: '#ef4444',
    selectedTool: 'brick',
    enemiesShoot: true,
    enemyPoints: 100,
    bonusPoints: 50,
    selectedBonusItem: 'coin',
    bgmTrack: 'retro_space',
    bgmVolume: 0.15,
  },
  shooter: {
    id: 'arcade_shooter',
    name: 'Invasione Cosmica',
    genre: 'shooter',
    speed: 1.1,
    lives: 3,
    enemyCount: 3,
    playerSprite: 'spaceship',
    playerColor: '#a855f7',
    enemySprite: 'alien',
    enemyColor: '#ef4444',
    theme: 'space',
    actionSound: 'laser',
    actionPitch: 1.2,
    impactSound: 'explosion',
    impactPitch: 0.8,
    highScore: 2100,
    levels: getDefaultLevelsForConfig('shooter'),
    currentEditingLevel: 1,
    isEditorActive: false,
    selectedColor: '#a855f7',
    selectedTool: 'enemy',
    enemiesShoot: true,
    enemyPoints: 100,
    bonusPoints: 50,
    selectedBonusItem: 'coin',
    bgmTrack: 'retro_space',
    bgmVolume: 0.15,
  },
  platform: {
    id: 'arcade_platform',
    name: 'Cavaliere dei Dungeon',
    genre: 'platform',
    speed: 1.0,
    lives: 4,
    enemyCount: 2,
    playerSprite: 'knight',
    playerColor: '#3b82f6',
    enemySprite: 'dragon',
    enemyColor: '#ef4444',
    theme: 'medieval',
    actionSound: 'jump',
    actionPitch: 1.0,
    impactSound: 'metallic',
    impactPitch: 1.1,
    highScore: 1600,
    levels: getDefaultLevelsForConfig('platform'),
    currentEditingLevel: 1,
    isEditorActive: false,
    selectedColor: '#3b82f6',
    selectedTool: 'brick',
    enemiesShoot: true,
    enemyPoints: 100,
    bonusPoints: 50,
    selectedBonusItem: 'coin',
    bgmTrack: 'adventure_8bit',
    bgmVolume: 0.15,
  },
  maze: {
    id: 'arcade_maze',
    name: 'Labirinto Cibernetico',
    genre: 'maze',
    speed: 1.0,
    lives: 3,
    enemyCount: 3,
    playerSprite: 'ninja',
    playerColor: '#22c55e',
    enemySprite: 'drone',
    enemyColor: '#f97316',
    theme: 'cyberpunk',
    actionSound: 'sword',
    actionPitch: 1.0,
    impactSound: 'electric',
    impactPitch: 1.0,
    highScore: 840,
    levels: getDefaultLevelsForConfig('maze'),
    currentEditingLevel: 1,
    isEditorActive: false,
    selectedColor: '#22c55e',
    selectedTool: 'brick',
    enemiesShoot: true,
    enemyPoints: 100,
    bonusPoints: 50,
    selectedBonusItem: 'coin',
    bgmTrack: 'night_mystery',
    bgmVolume: 0.15,
  },
  text_adventure: {
    id: 'arcade_text_adventure',
    name: 'Cronache della Cripta',
    genre: 'text_adventure',
    speed: 1.0,
    lives: 3,
    enemyCount: 2,
    playerSprite: 'knight',
    playerColor: '#3b82f6',
    enemySprite: 'skull',
    enemyColor: '#ef4444',
    theme: 'medieval',
    actionSound: 'sword',
    actionPitch: 1.0,
    impactSound: 'metallic',
    impactPitch: 1.0,
    highScore: 500,
    levels: getDefaultLevelsForConfig('text_adventure'),
    currentEditingLevel: 1,
    isEditorActive: false,
    selectedColor: '#3b82f6',
    selectedTool: 'object',
    enemiesShoot: true,
    enemyPoints: 100,
    bonusPoints: 50,
    selectedBonusItem: 'coin',
    bgmTrack: 'night_mystery',
    bgmVolume: 0.15,
  },
  flipper: {
    id: 'arcade_flipper',
    name: 'Flipper Elettrico',
    genre: 'flipper',
    speed: 1.0,
    lives: 3,
    enemyCount: 3,
    playerSprite: 'spaceship',
    playerColor: '#ec4899',
    enemySprite: 'bomb',
    enemyColor: '#eab308',
    theme: 'retro',
    actionSound: 'beep',
    actionPitch: 1.0,
    impactSound: 'boing',
    impactPitch: 1.0,
    highScore: 1500,
    levels: getDefaultLevelsForConfig('flipper'),
    currentEditingLevel: 1,
    isEditorActive: false,
    selectedColor: '#ec4899',
    selectedTool: 'enemy',
    enemiesShoot: false,
    enemyPoints: 100,
    bonusPoints: 50,
    selectedBonusItem: 'coin',
    bgmTrack: 'adventure_8bit',
    bgmVolume: 0.15,
  },
};

export function createDefaultAllGames(): Record<GameGenre, GameConfig> {
  return JSON.parse(JSON.stringify(INITIAL_GAMES));
}

export function createSnapshotFromGames(
  games: Record<GameGenre, GameConfig>,
  activeGenre: GameGenre,
  name?: string
): ArcadeSnapshot {
  return {
    app: 'ARCADE_CREATOR_PRO',
    version: '2.0',
    timestamp: new Date().toISOString(),
    snapshotName: name || `Fotografia Arcade ${new Date().toLocaleDateString('it-IT')}`,
    activeGenre,
    games: JSON.parse(JSON.stringify(games)),
  };
}

export function parseSnapshotOrConfig(
  jsonStr: string,
  fallbackGames: Record<GameGenre, GameConfig>,
  fallbackGenre: GameGenre
): {
  snapshot: ArcadeSnapshot;
  isFullSnapshot: boolean;
  message: string;
} {
  const parsed = JSON.parse(jsonStr);

  // Check if it's already a full 8-game snapshot
  if (parsed && parsed.games && typeof parsed.games === 'object') {
    const mergedGames = { ...createDefaultAllGames(), ...fallbackGames };
    const genres: GameGenre[] = [
      'road',
      'target',
      'arkanoid',
      'shooter',
      'platform',
      'maze',
      'text_adventure',
      'flipper',
    ];
    let count = 0;

    for (const g of genres) {
      if (parsed.games[g]) {
        mergedGames[g] = {
          ...INITIAL_GAMES[g],
          ...parsed.games[g],
          levels: parsed.games[g].levels && Object.keys(parsed.games[g].levels).length > 0
            ? parsed.games[g].levels
            : getDefaultLevelsForConfig(g),
          isEditorActive: false,
        };
        count++;
      }
    }

    const active = (parsed.activeGenre && genres.includes(parsed.activeGenre))
      ? parsed.activeGenre
      : fallbackGenre;

    return {
      snapshot: {
        app: 'ARCADE_CREATOR_PRO',
        version: '2.0',
        timestamp: parsed.timestamp || new Date().toISOString(),
        snapshotName: parsed.snapshotName || 'Snapshot Importato',
        activeGenre: active,
        games: mergedGames,
      },
      isFullSnapshot: true,
      message: `Fotografia completa ripristinata con successo! Tutti gli 8 giochi (${count}/8 configurati) sono stati aggiornati.`,
    };
  }

  // Backwards compatibility: Single GameConfig imported
  if (parsed && parsed.genre) {
    const genre = parsed.genre as GameGenre;
    const mergedGames = { ...fallbackGames };
    mergedGames[genre] = {
      ...INITIAL_GAMES[genre],
      ...parsed,
      levels: parsed.levels && Object.keys(parsed.levels).length > 0
        ? parsed.levels
        : getDefaultLevelsForConfig(genre),
      isEditorActive: false,
    };

    return {
      snapshot: {
        app: 'ARCADE_CREATOR_PRO',
        version: '2.0',
        timestamp: new Date().toISOString(),
        snapshotName: `Import singolo (${parsed.name || genre})`,
        activeGenre: genre,
        games: mergedGames,
      },
      isFullSnapshot: false,
      message: `Gioco singolo "${parsed.name || genre}" importato e integrato nella fotografia corrente degli 8 giochi.`,
    };
  }

  throw new Error('Formato JSON non riconosciuto.');
}
