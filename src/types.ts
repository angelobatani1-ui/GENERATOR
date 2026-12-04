export type GameGenre =
  | 'road'
  | 'target'
  | 'arkanoid'
  | 'shooter'
  | 'platform'
  | 'maze'
  | 'text_adventure'
  | 'flipper';

export type PlayerSpriteType =
  | 'car'
  | 'laser_crosshair'
  | 'park_crosshair'
  | 'knight'
  | 'spaceship'
  | 'ninja'
  | 'robot'
  | 'submarine'
  | 'wizard'
  | 'hoverbike';

export type EnemySpriteType =
  | 'duck'
  | 'jar'
  | 'alien'
  | 'dragon'
  | 'drone'
  | 'asteroid'
  | 'racing_car'
  | 'skull'
  | 'shark'
  | 'cyclops'
  | 'bomb';

export type ThemeType =
  | 'black'
  | 'solid_slate'
  | 'solid_gray'
  | 'solid_blue'
  | 'solid_cobalt'
  | 'solid_cyan'
  | 'solid_green'
  | 'solid_emerald'
  | 'solid_red'
  | 'solid_purple'
  | 'solid_magenta'
  | 'solid_amber'
  | 'solid_white'
  | `solid:${string}`
  | 'space'
  | 'starry_sky'
  | 'retro'
  | 'medieval'
  | 'cyberpunk'
  | 'volcano'
  | 'ocean'
  | 'forest'
  | 'desert';

export type SoundActionType =
  | 'motor'
  | 'laser'
  | 'gun'
  | 'jump'
  | 'sword'
  | 'powerup'
  | 'teleport'
  | 'beep'
  | 'blaster'
  | 'whistle';

export type SoundImpactType =
  | 'explosion'
  | 'metallic'
  | 'quack'
  | 'electric'
  | 'crash'
  | 'coin_drop'
  | 'glass_break'
  | 'boing'
  | 'laser_hit';

export type BgmTrackType =
  | 'none'
  | 'retro_space'
  | 'adventure_8bit'
  | 'fast_action'
  | 'night_mystery';

export interface BrickData {
  r: number;
  c: number;
  color: string;
}

export interface EnemyPlaceData {
  id?: string;
  x: number;
  y: number;
  r?: number;
  c?: number;
  type?: string;
  color?: string;
}

export type CollectibleObjectType =
  | 'coin'
  | 'dot'
  | 'platform'
  | 'wall'
  | 'bonus'
  | 'star'
  | 'gem'
  | 'heart_item'
  | 'shield_item'
  | 'spikes';

export interface ObjectPlaceData {
  id?: string;
  x: number;
  y: number;
  type: CollectibleObjectType;
  w?: number;
  h?: number;
}

export type AdventureElementType = 'none' | 'item' | 'enemy' | 'clue' | 'exit';

export type AdventureSpriteSource =
  | 'geometric'
  | `enemy:${EnemySpriteType}`
  | `object:${CollectibleObjectType}`;

export interface AdventureTileData {
  index: number;
  title: string;
  description: string;
  examineText: string;
  elementType: AdventureElementType;
  elementName: string;
  points: number;
  themeOverride?: ThemeType;
  spriteSource?: AdventureSpriteSource;
}

export interface LevelData {
  bricks?: BrickData[];
  enemies?: EnemyPlaceData[];
  objects?: ObjectPlaceData[];
  adventureTiles?: AdventureTileData[];
  theme?: ThemeType;
}

export interface GameConfig {
  id: string;
  name: string;
  genre: GameGenre;
  speed: number; // 0.5 to 2.0
  lives: number; // 1 to 10
  enemyCount: number; // 1 to 5 (density/frequency)
  playerSprite: PlayerSpriteType;
  playerColor: string; // hex
  enemySprite: EnemySpriteType;
  enemyColor: string; // hex
  theme: ThemeType;
  actionSound: SoundActionType;
  actionPitch: number; // 0.5 to 1.5
  impactSound: SoundImpactType;
  impactPitch: number; // 0.5 to 1.5
  highScore: number;
  levels: { [levelNum: number]: LevelData };
  currentEditingLevel: number;
  isEditorActive: boolean;
  selectedColor: string;
  selectedTool: 'brick' | 'enemy' | 'object' | 'erase';
  selectedObjectType?: CollectibleObjectType;
  customPlayerSkin?: string;
  autoRemoveBg?: boolean;
  customEnemySprite?: string;
  autoRemoveEnemyBg?: boolean;
  enemiesShoot?: boolean;
  enemyPoints?: number;
  bonusPoints?: number;
  selectedBonusItem?: CollectibleObjectType;
  introBackground?: string;
  bgmTrack?: BgmTrackType;
  bgmVolume?: number;
}

export type GameState = 'start' | 'playing' | 'gameover' | 'victory';

export interface ArcadeSnapshot {
  app: 'ARCADE_CREATOR_PRO';
  version: '2.0';
  timestamp: string;
  snapshotName: string;
  activeGenre: GameGenre;
  games: Record<GameGenre, GameConfig>;
}

export interface SavedSlot {
  name: string;
  date: string;
  snapshot: ArcadeSnapshot;
}
