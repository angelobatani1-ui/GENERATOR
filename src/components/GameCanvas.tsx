import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameConfig, GameState, BrickData, EnemyPlaceData, ObjectPlaceData } from '../types';
import { RoadEngine } from '../engines/roadEngine';
import { TargetEngine } from '../engines/targetEngine';
import { ArkanoidEngine } from '../engines/arkanoidEngine';
import { ShooterEngine } from '../engines/shooterEngine';
import { PlatformEngine } from '../engines/platformEngine';
import { MazeEngine } from '../engines/mazeEngine';
import { FlipperEngine } from '../engines/flipperEngine';
import { drawEnemySprite, drawThemeBackground, drawObjectSprite } from '../utils/sprites';
import { TextAdventureView } from './TextAdventureView';
import { TextAdventureEditor } from './TextAdventureEditor';
import { soundManager } from '../utils/audio';
import { Trophy, Heart, Play, Pencil, Eraser, Check, Gamepad2 } from 'lucide-react';

interface GameGenreIntro {
  badge: string;
  badgeColor: string;
  objective: string;
  controls: {
    label: string;
    badges: string[];
    description: string;
  }[];
}

const ARCADE_INTRO_DATA: Record<string, GameGenreIntro> = {
  road: {
    badge: 'CORSA ARCADE RETRÒ',
    badgeColor: 'border-cyan-500/50 text-cyan-400 bg-cyan-950/60',
    objective: 'Schiva il traffico e le auto nemiche correndo a tutta velocità lungo la carreggiata!',
    controls: [
      {
        label: 'Sterzata',
        badges: ['◀', '▶'],
        description: 'oppure [A] [D] per cambiare corsia',
      },
      {
        label: 'Laser & Bonus',
        badges: ['SPAZIO'],
        description: 'Distruggi i veicoli rivali o raccogli monete',
      },
    ],
  },
  target: {
    badge: 'TIRO AL BERSAGLIO',
    badgeColor: 'border-fuchsia-500/50 text-fuchsia-400 bg-fuchsia-950/60',
    objective: 'Punta il mirino e colpisci tutti i bersagli in movimento prima che scada il tempo!',
    controls: [
      {
        label: 'Puntamento',
        badges: ['MOUSE'],
        description: 'Muovi il cursore per mirare con precisione',
      },
      {
        label: 'Fuoco',
        badges: ['CLIC SX', 'SPAZIO'],
        description: 'Premi per sparare e distruggere i bersagli',
      },
    ],
  },
  arkanoid: {
    badge: 'ARKANOID CLASSIC',
    badgeColor: 'border-amber-500/50 text-amber-400 bg-amber-950/60',
    objective: 'Fai rimbalzare la sfera, distruggi tutti i mattoncini e non far cadere la palla nel vuoto!',
    controls: [
      {
        label: 'Paddle',
        badges: ['◀', '▶'],
        description: 'oppure [A] [D] / [MOUSE] per muovere la barra',
      },
      {
        label: 'Lancio Sfera',
        badges: ['SPAZIO', 'CLIC'],
        description: 'Lancia la sfera iniziale verso il muro',
      },
    ],
  },
  shooter: {
    badge: 'SPACE INVADER SHOOTER',
    badgeColor: 'border-emerald-500/50 text-emerald-400 bg-emerald-950/60',
    objective: 'Annienta le formazioni aliene nello spazio profondo ed evita i loro proiettili!',
    controls: [
      {
        label: 'Movimento',
        badges: ['◀', '▶'],
        description: 'oppure [A] [D] per spostare l\'astronave',
      },
      {
        label: 'Cannone Laser',
        badges: ['SPAZIO'],
        description: 'Spara raffiche laser verso i nemici',
      },
    ],
  },
  platform: {
    badge: 'PLATFORM 2D RUNNER',
    badgeColor: 'border-indigo-500/50 text-indigo-400 bg-indigo-950/60',
    objective: 'Salta tra le piattaforme, raccogli monete preziose ed elimina i mostri per vincere!',
    controls: [
      {
        label: 'Corsa',
        badges: ['◀', '▶'],
        description: 'oppure [A] [D] per correre sui livelli',
      },
      {
        label: 'Salto',
        badges: ['▲', 'W', 'SPAZIO'],
        description: 'Salta su piattaforme ed eludi le trappole',
      },
    ],
  },
  maze: {
    badge: 'LABIRINTO CIBERNETICO',
    badgeColor: 'border-rose-500/50 text-rose-400 bg-rose-950/60',
    objective: 'Esplora i cunicoli, raccogli tutti i punti luminosi ed eludi i guardiani mecha!',
    controls: [
      {
        label: 'Movimento 4 Vie',
        badges: ['▲', '◀', '▼', '▶'],
        description: 'oppure [W] [A] [S] [D] per muoverti nei corridoi',
      },
      {
        label: 'Obiettivo',
        badges: ['PUNTI'],
        description: 'Raccogli ogni sfera dorata per vincere',
      },
    ],
  },
  flipper: {
    badge: 'FLIPPER PINBALL RETRO',
    badgeColor: 'border-pink-500/50 text-pink-400 bg-pink-950/60',
    objective: 'Usa le alette per mantenere in gioco la pallina e colpisci i bumper circolari per fare punti!',
    controls: [
      {
        label: 'Alette Flipper',
        badges: ['Z', 'M'],
        description: 'Z = Aletta Sinistra, M = Aletta Destra',
      },
      {
        label: 'Lancio Pallina',
        badges: ['SPAZIO', '▲'],
        description: 'Lancia la pallina dalla corsia di lancio',
      },
    ],
  },
};

interface GameCanvasProps {
  config: GameConfig;
  setConfig: React.Dispatch<React.SetStateAction<GameConfig>>;
  onUpdateHighScore: (score: number) => void;
  launchSignal?: number;
  muted?: boolean;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  config,
  setConfig,
  onUpdateHighScore,
  launchSignal = 0,
  muted = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(config.lives);
  const [level, setLevel] = useState<number>(1);
  const [gameState, setGameState] = useState<GameState>('start');
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => config.genre !== 'text_adventure');

  const toggleFullScreen = () => {
    const nextState = !isFullScreen;
    setIsFullScreen(nextState);
    if (nextState) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 50);
  };

  // Mouse coordinates for editor
  const [editorMouse, setEditorMouse] = useState<{ x: number; y: number } | null>(null);
  const [isMouseDown, setIsMouseDown] = useState<boolean>(false);

  const engineRef = useRef<any>(null);
  const pendingStartLevelRef = useRef<number | null>(null);

  const totalLevels = Object.keys(config.levels || { 1: {} }).length || 3;

  const onUpdateHighScoreRef = useRef(onUpdateHighScore);
  onUpdateHighScoreRef.current = onUpdateHighScore;

  const highScoreRef = useRef(config.highScore);
  highScoreRef.current = config.highScore;

  const handleUpdateStats = useCallback(
    (newScore: number, newLives: number, newLevel: number, newState: GameState) => {
      setScore(newScore);
      setLives(newLives);
      setLevel(newLevel);
      setGameState(newState);
      if (newScore > highScoreRef.current) {
        highScoreRef.current = newScore;
        onUpdateHighScoreRef.current(newScore);
      }
    },
    []
  );

  // Keep engine config synchronized without restarting the loop
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.updateConfig(config);
    }
  }, [config]);

  // When not in editor mode: instantiate the active game engine ONLY on genre/editor toggle
  useEffect(() => {
    if (config.isEditorActive || config.genre === 'text_adventure') {
      if (engineRef.current) {
        engineRef.current.stop();
        engineRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    if (engineRef.current) {
      engineRef.current.stop();
    }

    switch (config.genre) {
      case 'road':
        engineRef.current = new RoadEngine(canvas, config, handleUpdateStats);
        break;
      case 'target':
        engineRef.current = new TargetEngine(canvas, config, handleUpdateStats);
        break;
      case 'arkanoid':
        engineRef.current = new ArkanoidEngine(canvas, config, handleUpdateStats);
        break;
      case 'shooter':
        engineRef.current = new ShooterEngine(canvas, config, handleUpdateStats);
        break;
      case 'platform':
        engineRef.current = new PlatformEngine(canvas, config, handleUpdateStats);
        break;
      case 'maze':
        engineRef.current = new MazeEngine(canvas, config, handleUpdateStats);
        break;
      case 'flipper':
        engineRef.current = new FlipperEngine(canvas, config, handleUpdateStats);
        break;
    }

    engineRef.current.start();

    if (pendingStartLevelRef.current !== null) {
      const targetLevel = pendingStartLevelRef.current;
      pendingStartLevelRef.current = null;
      engineRef.current.setState('playing', targetLevel);
    }

    return () => {
      if (engineRef.current) {
        engineRef.current.stop();
      }
    };
  }, [config.isEditorActive, config.genre, handleUpdateStats]);

  // When in Editor mode: render interactive grid & items directly on canvas
  useEffect(() => {
    if (!config.isEditorActive || config.genre === 'text_adventure') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const renderEditor = () => {
      const w = canvas.width;
      const h = canvas.height;
      const curLvl = config.currentEditingLevel || 1;
      const levelData = config.levels?.[curLvl] || {};

      ctx.clearRect(0, 0, w, h);
      const activeTheme = levelData.theme || config.theme;
      drawThemeBackground(ctx, activeTheme, w, h, performance.now() * 0.5);

      // Blueprint overlay (light enough to preview level background clearly)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(0, 0, w, h);

      // Top Editor Badge
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, 44);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `✏️ MODALITÀ DISEGNO: LIVELLO ${curLvl} | STRUMENTO: ${config.selectedTool.toUpperCase()}`,
        24,
        28
      );
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '12px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('Clicca per piazzare o rimuovere oggetti', w - 24, 28);

      // Render based on genre
      if (config.genre === 'arkanoid') {
        const rows = 6;
        const cols = 8;
        const bw = 85;
        const bh = 25;
        const startX = 55;
        const startY = 80;

        const bricks = levelData.bricks || [];

        // Draw slots
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const bx = startX + c * (bw + 10);
            const by = startY + r * (bh + 8);
            const brick = bricks.find((b) => b.r === r && b.c === c);

            if (brick) {
              ctx.fillStyle = brick.color;
              ctx.fillRect(bx, by, bw, bh);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.5;
              ctx.strokeRect(bx, by, bw, bh);
              // 3D bevel top
              ctx.fillStyle = 'rgba(255,255,255,0.3)';
              ctx.fillRect(bx, by, bw, 4);
            } else {
              // Empty slot
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
              ctx.lineWidth = 1;
              ctx.strokeRect(bx, by, bw, bh);
              ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
              ctx.font = '12px monospace';
              ctx.textAlign = 'center';
              ctx.fillText('+', bx + bw / 2, by + bh / 2 + 4);
            }

            // Hover preview
            if (
              editorMouse &&
              editorMouse.x >= bx &&
              editorMouse.x <= bx + bw &&
              editorMouse.y >= by &&
              editorMouse.y <= by + bh
            ) {
              if (config.selectedTool === 'erase') {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
                ctx.fillRect(bx, by, bw, bh);
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 2;
                ctx.strokeRect(bx, by, bw, bh);
              } else {
                ctx.fillStyle = config.selectedColor;
                ctx.globalAlpha = 0.6;
                ctx.fillRect(bx, by, bw, bh);
                ctx.globalAlpha = 1.0;
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.strokeRect(bx, by, bw, bh);
              }
            }
          }
        }
      } else if (config.genre === 'shooter') {
        const rows = 4;
        const cols = 8;
        const startX = 70;
        const startY = 70;
        const colW = 85;
        const rowH = 55;

        const enemies = levelData.enemies || [];

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const ex = startX + c * colW;
            const ey = startY + r * rowH;
            const enemy = enemies.find(
              (e) => (e.r === r && e.c === c) || Math.hypot(e.x - ex, e.y - ey) < 25
            );

            if (enemy) {
              drawEnemySprite(ctx, config.enemySprite, ex, ey, enemy.color || config.enemyColor, 40, config.customEnemySprite);
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
              ctx.strokeRect(ex - 22, ey - 22, 44, 44);
            } else {
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
              ctx.strokeRect(ex - 20, ey - 20, 40, 40);
            }

            if (
              editorMouse &&
              Math.hypot(editorMouse.x - ex, editorMouse.y - ey) < 25
            ) {
              if (config.selectedTool === 'erase') {
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 2;
                ctx.strokeRect(ex - 22, ey - 22, 44, 44);
              } else {
                ctx.globalAlpha = 0.6;
                drawEnemySprite(ctx, config.enemySprite, ex, ey, config.enemyColor, 40, config.customEnemySprite);
                ctx.globalAlpha = 1.0;
              }
            }
          }
        }
      } else if (config.genre === 'platform') {
        // Draw Ground
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 540, w, 60);
        ctx.strokeStyle = '#64748b';
        ctx.strokeRect(0, 540, w, 60);

        // Draw Platforms
        const objects = levelData.objects || [];
        objects
          .filter((o) => o.type === 'platform')
          .forEach((p) => {
            ctx.fillStyle = '#475569';
            ctx.fillRect(p.x, p.y, p.w || 140, p.h || 20);
            ctx.strokeStyle = '#94a3b8';
            ctx.strokeRect(p.x, p.y, p.w || 140, p.h || 20);
          });

        // Draw Collectible Objects & Obstacles
        objects
          .filter((o) => o.type !== 'platform' && o.type !== 'wall')
          .forEach((c) => {
            drawObjectSprite(ctx, c.type, c.x, c.y, 22);
          });

        // Draw Enemies
        (levelData.enemies || []).forEach((e) => {
          drawEnemySprite(ctx, config.enemySprite, e.x, e.y, config.enemyColor, 40, config.customEnemySprite);
        });

        // Hover Tool Preview
        if (editorMouse) {
          if (config.selectedTool === 'brick') {
            const px = Math.floor(editorMouse.x / 20) * 20 - 70;
            const py = Math.floor(editorMouse.y / 20) * 20 - 10;
            ctx.fillStyle = 'rgba(71, 85, 105, 0.6)';
            ctx.fillRect(px, py, 140, 20);
            ctx.strokeStyle = '#38bdf8';
            ctx.strokeRect(px, py, 140, 20);
          } else if (config.selectedTool === 'object') {
            ctx.globalAlpha = 0.7;
            drawObjectSprite(ctx, config.selectedObjectType || 'coin', editorMouse.x, editorMouse.y, 22);
            ctx.globalAlpha = 1.0;
          } else if (config.selectedTool === 'enemy') {
            ctx.globalAlpha = 0.6;
            drawEnemySprite(ctx, config.enemySprite, editorMouse.x, editorMouse.y, config.enemyColor, 40, config.customEnemySprite);
            ctx.globalAlpha = 1.0;
          } else if (config.selectedTool === 'erase') {
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(editorMouse.x, editorMouse.y, 20, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      } else if (config.genre === 'maze') {
        const objects = levelData.objects || [];
        // Walls
        objects
          .filter((o) => o.type === 'wall')
          .forEach((wl) => {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(wl.x, wl.y, wl.w || 40, wl.h || 40);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.strokeRect(wl.x, wl.y, wl.w || 40, wl.h || 40);
          });

        // Dots & Collectible Objects
        objects
          .filter((o) => o.type !== 'wall' && o.type !== 'platform')
          .forEach((d) => {
            if (d.type === 'dot') {
              ctx.fillStyle = '#facc15';
              ctx.beginPath();
              ctx.arc(d.x, d.y, 6, 0, Math.PI * 2);
              ctx.fill();
            } else {
              drawObjectSprite(ctx, d.type, d.x, d.y, 18);
            }
          });

        // Ghosts
        (levelData.enemies || []).forEach((g) => {
          drawEnemySprite(ctx, config.enemySprite, g.x, g.y, config.enemyColor, 40, config.customEnemySprite);
        });

        // Hover
        if (editorMouse) {
          const gx = Math.floor(editorMouse.x / 40) * 40;
          const gy = Math.floor(editorMouse.y / 40) * 40;
          if (config.selectedTool === 'object') {
            ctx.globalAlpha = 0.7;
            drawObjectSprite(ctx, config.selectedObjectType || 'dot', gx + 20, gy + 20, 18);
            ctx.globalAlpha = 1.0;
          }
          ctx.strokeStyle = config.selectedTool === 'erase' ? '#ef4444' : '#38bdf8';
          ctx.lineWidth = 2;
          ctx.strokeRect(gx, gy, 40, 40);
        }
      } else if (config.genre === 'road') {
        // Draw Road lanes
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(180, 0, 440, h);
        const lanes = [260, 350, 440, 530];
        lanes.forEach((lx) => {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
          ctx.beginPath();
          ctx.moveTo(lx, 0);
          ctx.lineTo(lx, h);
          ctx.stroke();
        });

        // Enemies placed
        (levelData.enemies || []).forEach((e) => {
          drawEnemySprite(ctx, config.enemySprite, e.x, e.y, config.enemyColor, 45, config.customEnemySprite);
        });

        if (editorMouse) {
          ctx.globalAlpha = 0.6;
          drawEnemySprite(ctx, config.enemySprite, editorMouse.x, editorMouse.y, config.enemyColor, 45, config.customEnemySprite);
          ctx.globalAlpha = 1.0;
        }
      } else if (config.genre === 'target') {
        (levelData.enemies || []).forEach((t) => {
          drawEnemySprite(ctx, config.enemySprite, t.x, t.y, config.enemyColor, 50, config.customEnemySprite);
        });

        if (editorMouse) {
          ctx.globalAlpha = 0.6;
          drawEnemySprite(ctx, config.enemySprite, editorMouse.x, editorMouse.y, config.enemyColor, 50, config.customEnemySprite);
          ctx.globalAlpha = 1.0;
        }
      } else if (config.genre === 'flipper') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(140, 70);
        ctx.lineTo(140, 500);
        ctx.lineTo(260, 560);
        ctx.moveTo(660, 70);
        ctx.lineTo(660, 500);
        ctx.lineTo(540, 560);
        ctx.stroke();

        (levelData.enemies || []).forEach((e) => {
          ctx.fillStyle = e.color || config.enemyColor || '#eab308';
          ctx.beginPath();
          ctx.arc(e.x, e.y, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        });

        if (editorMouse) {
          ctx.globalAlpha = 0.6;
          ctx.fillStyle = config.enemyColor || '#eab308';
          ctx.beginPath();
          ctx.arc(editorMouse.x, editorMouse.y, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1.0;
        }
      }

      animId = requestAnimationFrame(renderEditor);
    };

    animId = requestAnimationFrame(renderEditor);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [config, editorMouse]);

  // Click & Drag Placement on Canvas
  const handleCanvasInteraction = (clientX: number, clientY: number) => {
    if (!config.isEditorActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const curLvl = config.currentEditingLevel || 1;
    const levelData = { ...(config.levels?.[curLvl] || {}) };

    if (config.genre === 'arkanoid') {
      const rows = 6;
      const cols = 8;
      const bw = 85;
      const bh = 25;
      const startX = 55;
      const startY = 80;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = startX + c * (bw + 10);
          const by = startY + r * (bh + 8);
          if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) {
            let bricks = [...(levelData.bricks || [])];
            const existingIdx = bricks.findIndex((b) => b.r === r && b.c === c);

            if (config.selectedTool === 'erase') {
              if (existingIdx >= 0) {
                bricks.splice(existingIdx, 1);
              }
            } else {
              if (existingIdx >= 0) {
                if (bricks[existingIdx].color === config.selectedColor) {
                  // Toggle off if same color
                  bricks.splice(existingIdx, 1);
                } else {
                  bricks[existingIdx].color = config.selectedColor;
                }
              } else {
                bricks.push({ r, c, color: config.selectedColor });
              }
            }
            levelData.bricks = bricks;
            setConfig({
              ...config,
              levels: {
                ...config.levels,
                [curLvl]: levelData,
              },
            });
            return;
          }
        }
      }
    } else if (config.genre === 'shooter') {
      const rows = 4;
      const cols = 8;
      const startX = 70;
      const startY = 70;
      const colW = 85;
      const rowH = 55;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ex = startX + c * colW;
          const ey = startY + r * rowH;
          if (Math.hypot(x - ex, y - ey) < 30) {
            let enemies = [...(levelData.enemies || [])];
            const existingIdx = enemies.findIndex(
              (e) => (e.r === r && e.c === c) || Math.hypot(e.x - ex, e.y - ey) < 25
            );

            if (config.selectedTool === 'erase') {
              if (existingIdx >= 0) enemies.splice(existingIdx, 1);
            } else {
              if (existingIdx >= 0) {
                enemies.splice(existingIdx, 1);
              } else {
                enemies.push({ x: ex, y: ey, r, c, color: config.enemyColor });
              }
            }
            levelData.enemies = enemies;
            setConfig({
              ...config,
              levels: {
                ...config.levels,
                [curLvl]: levelData,
              },
            });
            return;
          }
        }
      }
    } else if (config.genre === 'platform') {
      let objects = [...(levelData.objects || [])];
      let enemies = [...(levelData.enemies || [])];

      if (config.selectedTool === 'brick') {
        const px = Math.floor(x / 20) * 20 - 70;
        const py = Math.floor(y / 20) * 20 - 10;
        objects.push({ type: 'platform', x: px, y: py, w: 140, h: 20 });
      } else if (config.selectedTool === 'object') {
        objects.push({ type: config.selectedObjectType || 'coin', x, y });
      } else if (config.selectedTool === 'enemy') {
        enemies.push({ x, y, color: config.enemyColor });
      } else if (config.selectedTool === 'erase') {
        // Remove closest object or enemy
        const objIdx = objects.findIndex((o) => Math.hypot(o.x - x, o.y - y) < 40);
        if (objIdx >= 0) {
          objects.splice(objIdx, 1);
        } else {
          const enIdx = enemies.findIndex((e) => Math.hypot(e.x - x, e.y - y) < 40);
          if (enIdx >= 0) enemies.splice(enIdx, 1);
        }
      }

      levelData.objects = objects;
      levelData.enemies = enemies;
      setConfig({
        ...config,
        levels: {
          ...config.levels,
          [curLvl]: levelData,
        },
      });
    } else if (config.genre === 'maze') {
      const gx = Math.floor(x / 40) * 40;
      const gy = Math.floor(y / 40) * 40;
      let objects = [...(levelData.objects || [])];
      let enemies = [...(levelData.enemies || [])];

      if (config.selectedTool === 'brick') {
        const existingIdx = objects.findIndex(
          (o) => o.type === 'wall' && o.x === gx && o.y === gy
        );
        if (existingIdx >= 0) objects.splice(existingIdx, 1);
        else objects.push({ type: 'wall', x: gx, y: gy, w: 40, h: 40 });
      } else if (config.selectedTool === 'object') {
        objects.push({ type: config.selectedObjectType || 'dot', x: gx + 20, y: gy + 20 });
      } else if (config.selectedTool === 'enemy') {
        enemies.push({ x: gx + 20, y: gy + 20 });
      } else if (config.selectedTool === 'erase') {
        objects = objects.filter((o) => !(o.x === gx && o.y === gy));
        enemies = enemies.filter((e) => Math.hypot(e.x - (gx + 20), e.y - (gy + 20)) > 25);
      }

      levelData.objects = objects;
      levelData.enemies = enemies;
      setConfig({
        ...config,
        levels: {
          ...config.levels,
          [curLvl]: levelData,
        },
      });
    } else if (config.genre === 'road' || config.genre === 'target' || config.genre === 'flipper') {
      let enemies = [...(levelData.enemies || [])];
      if (config.selectedTool === 'erase') {
        enemies = enemies.filter((e) => Math.hypot(e.x - x, e.y - y) > 35);
      } else {
        enemies.push({ x, y, color: config.enemyColor });
      }
      levelData.enemies = enemies;
      setConfig({
        ...config,
        levels: {
          ...config.levels,
          [curLvl]: levelData,
        },
      });
    }
  };

  // Show intro overlay whenever active genre changes or launchSignal changes
  useEffect(() => {
    if (config.genre !== 'text_adventure') {
      setShowIntro(true);
      if (engineRef.current) {
        engineRef.current.setState('start');
      }
    } else {
      setShowIntro(false);
    }
  }, [config.genre]);

  const prevLaunchSignalRef = useRef(launchSignal);
  useEffect(() => {
    if (launchSignal !== prevLaunchSignalRef.current) {
      prevLaunchSignalRef.current = launchSignal;
      if (config.genre !== 'text_adventure') {
        setShowIntro(true);
        if (engineRef.current) {
          engineRef.current.setState('start');
        }
      }
    }
  }, [launchSignal, config.genre]);

  const handleStartGame = () => {
    soundManager.unlock();
    setShowIntro(false);
    if (config.isEditorActive) {
      setConfig({ ...config, isEditorActive: false });
    }
    if (engineRef.current) {
      engineRef.current.setState('playing');
    }
  };

  // Suona la melodia chiptune BGM SOLO durante la partita in corso
  useEffect(() => {
    const isPlaying = !config.isEditorActive && !showIntro && gameState === 'playing' && !muted;
    if (isPlaying) {
      soundManager.playBGM(config.bgmTrack || 'none', config.bgmVolume ?? 0.15);
    } else {
      soundManager.stopBGM();
    }
    return () => {
      soundManager.stopBGM();
    };
  }, [config.isEditorActive, showIntro, gameState, muted, config.bgmTrack, config.bgmVolume]);

  // Keyboard shortcut listener for Enter and Space to launch the game when Intro is open
  useEffect(() => {
    if (!showIntro || config.genre === 'text_adventure' || config.isEditorActive) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isInput) return;

      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleStartGame();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showIntro, config.genre, config.isEditorActive]);

  const getControlsDescription = () => {
    switch (config.genre) {
      case 'road':
        return 'Controlli: Frecce Sinistra / Destra per sterzare';
      case 'target':
        return 'Controlli: Mouse per mirare / Clicca per sparare';
      case 'arkanoid':
        return 'Controlli: Mouse o Frecce / Spazio per lanciare';
      case 'shooter':
        return 'Controlli: Frecce per muoverti / Spazio per sparare';
      case 'platform':
        return 'Controlli: Frecce per correre / Freccia Su o Spazio per saltare';
      case 'maze':
        return 'Controlli: 4 Frecce Direzionali per muoverti';
      case 'text_adventure':
        return 'Controlli: Frecce SX / DX (o -1 / +1) per muoverti • Raccogli, Combatti, Esamina';
      case 'flipper':
        return 'Controlli: Z = Aletta Sinistra, M = Aletta Destra / Spazio per lanciare';
    }
  };

  return (
    <div
      ref={containerRef}
      className={
        isFullScreen
          ? 'fixed inset-0 w-screen h-screen z-[9999] bg-black flex flex-col items-center justify-center p-4 overflow-y-auto select-none'
          : 'flex-1 bg-black flex flex-col items-center justify-center p-4 lg:p-6 overflow-y-auto select-none'
      }
    >
      {/* HUD Header */}
      <div className="w-full max-w-[800px] bg-zinc-950 border border-zinc-800 rounded-t-2xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-white shadow-lg z-30">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-zinc-400 font-semibold tracking-wide">PUNTI:</span>
          <span className="text-xl font-black font-mono text-cyan-400">
            {score.toString().padStart(4, '0')}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-zinc-400 font-semibold tracking-wide">VITE:</span>
          <div className="flex items-center space-x-1">
            {Array.from({ length: Math.max(0, lives) }).map((_, i) => (
              <Heart key={i} className="w-5 h-5 fill-red-500 text-red-500 animate-pulse" />
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-zinc-400 font-semibold tracking-wide">LIVELLO:</span>
          <span className="text-lg font-bold font-mono text-fuchsia-400">
            {config.isEditorActive ? config.currentEditingLevel : level} / {totalLevels}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-xs text-zinc-400">RECORD:</span>
          <span className="text-sm font-mono font-bold text-amber-400">{config.highScore}</span>
        </div>

        {/* Fullscreen / Dual View Toggle Button */}
        <button
          onClick={toggleFullScreen}
          className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition shadow flex items-center space-x-1.5 cursor-pointer select-none"
          title={isFullScreen ? 'Torna alla Vista Doppia' : 'Passa a Schermo Intero'}
        >
          {isFullScreen ? (
            <>
              <span className="text-cyan-400 font-mono text-sm">⤢</span>
              <span>Vista Doppia</span>
            </>
          ) : (
            <>
              <span className="text-cyan-400 font-mono text-sm">⛶</span>
              <span>Schermo Intero</span>
            </>
          )}
        </button>
      </div>

      {/* Canvas Container */}
      <div className="relative w-full max-w-[800px] bg-black border-x border-b border-zinc-800 shadow-2xl flex items-center justify-center overflow-hidden">

        {config.genre === 'text_adventure' ? (
          config.isEditorActive ? (
            <TextAdventureEditor config={config} setConfig={setConfig} />
          ) : (
            <TextAdventureView
              config={config}
              onUpdateStats={handleUpdateStats}
              startSignal={launchSignal}
            />
          )
        ) : (
          <>
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const scaleX = 800 / rect.width;
                const scaleY = 600 / rect.height;
                setEditorMouse({
                  x: (e.clientX - rect.left) * scaleX,
                  y: (e.clientY - rect.top) * scaleY,
                });
                if (isMouseDown && config.isEditorActive) {
                  handleCanvasInteraction(e.clientX, e.clientY);
                }
              }}
              onMouseDown={(e) => {
                setIsMouseDown(true);
                if (config.isEditorActive) {
                  handleCanvasInteraction(e.clientX, e.clientY);
                }
              }}
              onMouseUp={() => setIsMouseDown(false)}
              onMouseLeave={() => {
                setEditorMouse(null);
                setIsMouseDown(false);
              }}
              className={`${
                isFullScreen
                  ? 'max-w-[100vw] max-h-[100vh] w-auto h-full object-contain image-rendering-pixelated'
                  : 'w-full h-auto aspect-[4/3]'
              } ${
                config.isEditorActive
                  ? 'cursor-crosshair'
                  : config.genre === 'target' && gameState === 'playing'
                  ? 'cursor-none'
                  : 'cursor-default'
              }`}
            />

            {/* Arcade Intro Screen Overlay (Only for Arcade games, excluded text_adventure) */}
            {showIntro && !config.isEditorActive && (
              <div
                className="absolute inset-0 z-40 flex flex-col items-center justify-center p-3 sm:p-5 text-center select-none pointer-events-auto overflow-hidden animate-fadeIn"
                style={{
                  backgroundImage: config.introBackground ? `url(${config.introBackground})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {/* Dark veil layer ensuring high contrast and legibility */}
                <div
                  className={`absolute inset-0 ${
                    config.introBackground
                      ? 'bg-zinc-950/80 backdrop-blur-[2px]'
                      : 'bg-gradient-to-b from-zinc-950/95 via-black/90 to-zinc-950/95 backdrop-blur-sm'
                  }`}
                />

                {/* Subtle Retro Arcade Grid Pattern */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />

                {/* Foreground Content */}
                <div className="relative z-10 max-w-lg w-full flex flex-col items-center space-y-3 sm:space-y-3.5 my-auto px-2">
                  {/* Genre Badge */}
                  <div
                    className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest border shadow-lg backdrop-blur-md ${
                      (ARCADE_INTRO_DATA[config.genre] || ARCADE_INTRO_DATA.arkanoid).badgeColor
                    }`}
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>{(ARCADE_INTRO_DATA[config.genre] || ARCADE_INTRO_DATA.arkanoid).badge}</span>
                  </div>

                  {/* Luminous Arcade Title */}
                  <div className="space-y-0.5">
                    <h2 className="text-3xl sm:text-4xl font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400 drop-shadow-[0_0_24px_rgba(56,189,248,0.55)]">
                      {config.name || 'ARCADE CREATOR GAME'}
                    </h2>
                  </div>

                  {/* 1-Line Objective */}
                  <div className="w-full bg-black/75 border border-zinc-800 rounded-xl px-4 py-2.5 shadow-inner">
                    <p className="text-xs sm:text-sm text-zinc-200 font-medium leading-snug">
                      🎯 <span className="font-bold text-white">Obiettivo:</span>{' '}
                      {(ARCADE_INTRO_DATA[config.genre] || ARCADE_INTRO_DATA.arkanoid).objective}
                    </p>
                  </div>

                  {/* Keyboard & Controls Legend */}
                  <div className="w-full bg-zinc-950/95 border border-zinc-800 rounded-2xl p-3 sm:p-3.5 shadow-2xl space-y-2">
                    <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between border-b border-zinc-850 pb-1.5">
                      <span className="flex items-center space-x-1.5 text-zinc-300 font-mono">
                        <Gamepad2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>LEGENDA COMANDI DI GIOCO</span>
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">Controlli Reali</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                      {(ARCADE_INTRO_DATA[config.genre] || ARCADE_INTRO_DATA.arkanoid).controls.map(
                        (ctrl, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between bg-black/80 border border-zinc-800 rounded-xl p-2 px-2.5 gap-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-bold text-zinc-200 truncate">
                                {ctrl.label}
                              </div>
                              <div className="text-[9px] text-zinc-400 truncate leading-tight">
                                {ctrl.description}
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 shrink-0">
                              {ctrl.badges.map((b, bIdx) => (
                                <kbd
                                  key={bIdx}
                                  className="inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 text-[11px] font-mono font-bold text-cyan-300 bg-zinc-900 border border-zinc-700 rounded shadow-sm border-b-2 border-b-zinc-600"
                                >
                                  {b}
                                </kbd>
                              ))}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Large Blinking Start Button */}
                  <div className="pt-1 flex flex-col items-center space-y-1.5 w-full max-w-xs">
                    <button
                      onClick={handleStartGame}
                      className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-black font-black text-base sm:text-lg tracking-wider rounded-2xl shadow-xl shadow-emerald-500/30 transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center space-x-2.5 animate-pulse"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>▶ INIZIA PARTITA</span>
                    </button>
                    <span className="text-[10px] text-zinc-400 font-mono tracking-wide">
                      premi <kbd className="px-1 py-0.5 bg-zinc-900 border border-zinc-700 rounded text-zinc-300">INVIO</kbd> o <kbd className="px-1 py-0.5 bg-zinc-900 border border-zinc-700 rounded text-zinc-300">SPAZIO</kbd>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Game Over / Victory Overlay */}
            {!config.isEditorActive && !showIntro && gameState !== 'playing' && (
              <div className="absolute inset-0 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-fadeIn z-40">
                <h2
                  className={`text-4xl font-black mb-2 ${
                    gameState === 'victory'
                      ? 'text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]'
                      : 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                  }`}
                >
                  {gameState === 'victory' ? '🏆 VITTORIA!' : '💀 GAME OVER'}
                </h2>
                <p className="text-zinc-300 text-sm max-w-md mb-2 font-mono">
                  Punteggio Finale: <span className="text-cyan-400 font-bold">{score}</span>
                </p>
                <p className="text-zinc-500 text-xs mb-6 font-mono">
                  Record Attuale: <span className="text-amber-400 font-bold">{config.highScore}</span>
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    onClick={() => {
                      setShowIntro(true);
                      if (engineRef.current) {
                        engineRef.current.setState('start');
                      }
                    }}
                    className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-bold text-sm rounded-xl transition cursor-pointer flex items-center space-x-2"
                  >
                    <span>SCHERMATA INTRO</span>
                  </button>
                  <button
                    onClick={handleStartGame}
                    className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-sm rounded-xl shadow-xl shadow-indigo-600/30 transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-2"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>RIGIOCA SUBITO</span>
                  </button>
                </div>
              </div>
            )}

            {/* Floating Quick Action in Editor Mode */}
            {config.isEditorActive && (
              <div className="absolute bottom-4 right-4 flex items-center space-x-2">
                <button
                  onClick={() => {
                    pendingStartLevelRef.current = config.currentEditingLevel || 1;
                    setShowIntro(false);
                    setConfig({ ...config, isEditorActive: false });
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-black rounded-xl shadow-lg shadow-emerald-500/30 flex items-center space-x-1.5 transition cursor-pointer active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>TESTA LIVELLO / GIOCA</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer Banner */}
      <div className="w-full max-w-[800px] bg-zinc-950 border border-t-0 border-zinc-800 rounded-b-2xl px-6 py-2.5 flex items-center justify-between text-xs text-zinc-400">
        <span className="font-medium text-zinc-300">
          {config.isEditorActive
            ? '✏️ Clicca sulla griglia per piazzare i blocchi o i nemici selezionati!'
            : getControlsDescription()}
        </span>
        <span className="font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400">
          DISTRUGGI, CREA, GIOCA!
        </span>
      </div>
    </div>
  );
};
