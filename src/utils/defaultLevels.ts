import { GameGenre, LevelData, BrickData, EnemyPlaceData, ObjectPlaceData } from '../types';
import {
  getDefaultAdventureLevelData,
  generateRandomAdventureLevel,
  getEmptyAdventureLevel,
} from './textAdventureDefaults';

export const PALETTE_COLORS = [
  '#ef4444', // Red
  '#3b82f6', // Blue
  '#22c55e', // Green
  '#eab308', // Yellow
  '#a855f7', // Purple
  '#ffffff', // White
];

export function getDefaultLevelData(genre: GameGenre, levelNum: number): LevelData {
  switch (genre) {
    case 'arkanoid': {
      const bricks: BrickData[] = [];
      const rows = 5;
      const cols = 8;
      const colors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'];

      if (levelNum === 1) {
        // Standard full rainbow grid
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            bricks.push({ r, c, color: colors[r % colors.length] });
          }
        }
      } else if (levelNum === 2) {
        // Checkerboard / pyramid
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 8; c++) {
            if ((r + c) % 2 === 0) {
              bricks.push({ r, c, color: colors[(r + 1) % colors.length] });
            }
          }
        }
      } else {
        // Castle / Fortress style
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 8; c++) {
            if (c === 0 || c === 7 || r === 0 || r === 4 || (r === 2 && (c >= 2 && c <= 5))) {
              bricks.push({ r, c, color: colors[(r * 2) % colors.length] });
            }
          }
        }
      }
      return { bricks };
    }

    case 'shooter': {
      const enemies: EnemyPlaceData[] = [];
      const cols = 6;
      const rows = Math.min(4, 2 + levelNum);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (levelNum === 2 && (r + c) % 2 === 1) continue;
          enemies.push({
            x: 140 + c * 95,
            y: 80 + r * 55,
            r,
            c,
          });
        }
      }
      return { enemies };
    }

    case 'platform': {
      const objects: ObjectPlaceData[] = [
        { type: 'platform', x: 0, y: 540, w: 800, h: 60 },
        { type: 'platform', x: 100, y: 430, w: 200, h: 20 },
        { type: 'platform', x: 350, y: 340, w: 220, h: 20 },
        { type: 'platform', x: 150, y: 230, w: 180, h: 20 },
        { type: 'platform', x: 550, y: 180, w: 200, h: 20 },
        { type: 'coin', x: 180, y: 390 },
        { type: 'coin', x: 450, y: 300 },
        { type: 'coin', x: 220, y: 190 },
        { type: 'coin', x: 650, y: 140 },
        { type: 'coin', x: 700, y: 500 },
      ];
      const enemies: EnemyPlaceData[] = [
        { x: 380, y: 310 },
        { x: 180, y: 200 },
      ];
      if (levelNum > 1) {
        enemies.push({ x: 580, y: 150 });
        objects.push({ type: 'coin', x: 400, y: 480 });
      }
      return { objects, enemies };
    }

    case 'maze': {
      const objects: ObjectPlaceData[] = [
        { type: 'wall', x: 0, y: 0, w: 800, h: 40 },
        { type: 'wall', x: 0, y: 560, w: 800, h: 40 },
        { type: 'wall', x: 0, y: 0, w: 40, h: 600 },
        { type: 'wall', x: 760, y: 0, w: 40, h: 600 },
        { type: 'wall', x: 120, y: 120, w: 120, h: 80 },
        { type: 'wall', x: 320, y: 80, w: 160, h: 80 },
        { type: 'wall', x: 560, y: 120, w: 120, h: 160 },
        { type: 'wall', x: 120, y: 280, w: 200, h: 80 },
        { type: 'wall', x: 400, y: 280, w: 80, h: 160 },
        { type: 'wall', x: 160, y: 440, w: 160, h: 80 },
        { type: 'wall', x: 520, y: 380, w: 160, h: 80 },
      ];

      // Dots in free space
      for (let x = 80; x < 720; x += 60) {
        for (let y = 80; y < 520; y += 60) {
          const inWall = objects.some(
            (w) => w.type === 'wall' && w.w && w.h && x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h
          );
          if (!inWall) {
            objects.push({ type: 'dot', x, y });
          }
        }
      }

      const enemies: EnemyPlaceData[] = [
        { x: 700, y: 100 },
        { x: 100, y: 500 },
        { x: 400, y: 300 },
      ];
      return { objects, enemies };
    }

    case 'road': {
      const enemies: EnemyPlaceData[] = [
        { x: 260, y: 100 },
        { x: 440, y: 220 },
        { x: 350, y: 340 },
        { x: 530, y: 460 },
      ];
      return { enemies };
    }

    case 'target': {
      const enemies: EnemyPlaceData[] = [
        { x: 150, y: 200 },
        { x: 300, y: 280 },
        { x: 500, y: 180 },
        { x: 650, y: 250 },
      ];
      return { enemies };
    }

    case 'flipper': {
      const enemies: EnemyPlaceData[] = [
        { x: 300, y: 220 },
        { x: 500, y: 220 },
        { x: 400, y: levelNum === 1 ? 150 : levelNum === 2 ? 180 : 200 },
      ];
      return { enemies };
    }

    case 'text_adventure':
      return getDefaultAdventureLevelData(levelNum);

    default:
      return {};
  }
}

export function getDefaultLevelsForConfig(genre: GameGenre): { [levelNum: number]: LevelData } {
  return {
    1: getDefaultLevelData(genre, 1),
    2: getDefaultLevelData(genre, 2),
    3: getDefaultLevelData(genre, 3),
  };
}

export function generateRandomLevel(genre: GameGenre): LevelData {
  switch (genre) {
    case 'arkanoid': {
      const bricks: BrickData[] = [];
      const rows = 5;
      const cols = 8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() > 0.3) {
            const col = PALETTE_COLORS[Math.floor(Math.random() * PALETTE_COLORS.length)];
            bricks.push({ r, c, color: col });
          }
        }
      }
      return { bricks };
    }

    case 'shooter': {
      const enemies: EnemyPlaceData[] = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 7; c++) {
          if (Math.random() > 0.4) {
            enemies.push({
              x: 120 + c * 85,
              y: 70 + r * 55,
              r,
              c,
            });
          }
        }
      }
      return { enemies };
    }

    case 'platform': {
      const objects: ObjectPlaceData[] = [
        { type: 'platform', x: 0, y: 540, w: 800, h: 60 },
      ];
      const enemies: EnemyPlaceData[] = [];

      for (let i = 0; i < 5; i++) {
        const px = 80 + i * 130 + Math.random() * 40;
        const py = 180 + Math.random() * 250;
        const pw = 120 + Math.random() * 80;
        objects.push({ type: 'platform', x: px, y: py, w: pw, h: 20 });
        objects.push({ type: 'coin', x: px + pw / 2, y: py - 30 });
        if (Math.random() > 0.5) {
          enemies.push({ x: px + pw / 2, y: py - 20 });
        }
      }
      return { objects, enemies };
    }

    case 'maze': {
      return getDefaultLevelData('maze', 1);
    }

    case 'text_adventure':
      return generateRandomAdventureLevel();

    case 'flipper': {
      const enemies: EnemyPlaceData[] = [
        { x: 250 + Math.random() * 100, y: 180 + Math.random() * 50 },
        { x: 450 + Math.random() * 100, y: 180 + Math.random() * 50 },
        { x: 350 + Math.random() * 100, y: 120 + Math.random() * 40 },
      ];
      return { enemies };
    }

    default:
      return getDefaultLevelData(genre, 1);
  }
}

export function getEmptyLevel(genre: GameGenre): LevelData {
  switch (genre) {
    case 'arkanoid':
      return { bricks: [] };
    case 'shooter':
      return { enemies: [] };
    case 'platform':
      return {
        objects: [{ type: 'platform', x: 0, y: 540, w: 800, h: 60 }],
        enemies: [],
      };
    case 'maze':
      return {
        objects: [
          { type: 'wall', x: 0, y: 0, w: 800, h: 40 },
          { type: 'wall', x: 0, y: 560, w: 800, h: 40 },
          { type: 'wall', x: 0, y: 0, w: 40, h: 600 },
          { type: 'wall', x: 760, y: 0, w: 40, h: 600 },
        ],
        enemies: [],
      };
    case 'text_adventure':
      return getEmptyAdventureLevel();
    case 'flipper':
      return { enemies: [] };
    default:
      return { enemies: [], objects: [] };
  }
}
