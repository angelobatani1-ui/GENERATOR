import { GameConfig, GameState } from '../types';
import { soundManager } from '../utils/audio';
import {
  drawPlayerSprite,
  drawEnemySprite,
  drawThemeBackground,
  drawObjectSprite,
} from '../utils/sprites';
import { getEffectiveLevelTheme } from '../utils/themes';

interface Dot {
  x: number;
  y: number;
  type?: string;
  collected: boolean;
}

interface Ghost {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface EnemyBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export class MazeEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  private animId: number = 0;
  private state: GameState = 'start';
  
  private px: number = 50;
  private py: number = 50;
  private pSpeed: number = 4;

  private dots: Dot[] = [];
  private ghosts: Ghost[] = [];
  private walls: { x: number; y: number; w: number; h: number }[] = [];
  private enemyBullets: EnemyBullet[] = [];
  private enemyShootTimer: number = 0;

  private score: number = 0;
  private lives: number = 3;
  private level: number = 1;
  private keys: { [key: string]: boolean } = {};
  private onUpdateStats: (score: number, lives: number, level: number, state: GameState) => void;
  private lastTime: number = 0;
  private timeElapsed: number = 0;

  constructor(
    canvas: HTMLCanvasElement,
    config: GameConfig,
    onUpdateStats: (score: number, lives: number, level: number, state: GameState) => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.config = config;
    this.onUpdateStats = onUpdateStats;
    this.lives = config.lives;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
  }

  public start() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.state = 'start';
    this.lastTime = performance.now();
    this.initLevel();
    this.loop(this.lastTime);
  }

  public stop() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    cancelAnimationFrame(this.animId);
  }

  private initLevel() {
    const levelData = this.config.levels?.[this.level];

    if (levelData && (levelData.objects || levelData.enemies)) {
      this.walls = (levelData.objects?.filter((o) => o.type === 'wall') || []).map((o) => ({
        x: o.x,
        y: o.y,
        w: o.w || 40,
        h: o.h || 40,
      }));
      // Always ensure outer borders
      if (!this.walls.some((w) => w.y === 0 && w.w >= 700)) {
        this.walls.unshift(
          { x: 0, y: 0, w: 800, h: 40 },
          { x: 0, y: 560, w: 800, h: 40 },
          { x: 0, y: 0, w: 40, h: 600 },
          { x: 760, y: 0, w: 40, h: 600 }
        );
      }

      const customDots = levelData.objects?.filter((o) => o.type !== 'wall') || [];
      if (customDots.length > 0) {
        this.dots = customDots.map((d) => ({
          x: d.x,
          y: d.y,
          type: d.type || this.config.selectedBonusItem || 'dot',
          collected: false,
        }));
      } else {
        this.dots = [];
        for (let x = 80; x < 720; x += 60) {
          for (let y = 80; y < 520; y += 60) {
            const inWall = this.walls.some(
              (w) => x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h
            );
            if (!inWall) {
              this.dots.push({ x, y, collected: false });
            }
          }
        }
      }

      this.ghosts = (levelData.enemies || []).map((e, idx) => ({
        x: e.x,
        y: e.y,
        vx: idx % 2 === 0 ? 2 : 0,
        vy: idx % 2 === 1 ? 2 : 0,
      }));
      if (this.ghosts.length === 0) {
        this.ghosts = [{ x: 400, y: 300, vx: 2, vy: 2 }];
      }
    } else {
      this.walls = [
        { x: 0, y: 0, w: 800, h: 40 },
        { x: 0, y: 560, w: 800, h: 40 },
        { x: 0, y: 0, w: 40, h: 600 },
        { x: 760, y: 0, w: 40, h: 600 },
        // Internal maze partitions
        { x: 120, y: 120, w: 120, h: 80 },
        { x: 320, y: 80, w: 160, h: 80 },
        { x: 560, y: 120, w: 120, h: 160 },
        { x: 120, y: 280, w: 200, h: 80 },
        { x: 400, y: 280, w: 80, h: 160 },
        { x: 160, y: 440, w: 160, h: 80 },
        { x: 520, y: 380, w: 160, h: 80 },
      ];

      this.dots = [];
      for (let x = 80; x < 720; x += 60) {
        for (let y = 80; y < 520; y += 60) {
          const inWall = this.walls.some(
            (w) => x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h
          );
          if (!inWall) {
            this.dots.push({ x, y, collected: false });
          }
        }
      }

      this.ghosts = [
        { x: 700, y: 100, vx: 2, vy: 0 },
        { x: 100, y: 500, vx: 0, vy: 2 },
        { x: 400, y: 300, vx: 2, vy: 2 },
      ];
    }

    this.px = 60;
    this.py = 60;
    this.enemyBullets = [];
    this.enemyShootTimer = 0;
  }

  public setState(newState: GameState, startLevel: number = 1) {
    this.state = newState;
    if (newState === 'playing') {
      this.score = 0;
      this.lives = this.config.lives;
      this.level = startLevel;
      this.enemyBullets = [];
      this.enemyShootTimer = 0;
      this.initLevel();
      soundManager.playAction(this.config.actionSound, this.config.actionPitch);
    }
    this.onUpdateStats(this.score, this.lives, this.level, this.state);
  }

  public updateConfig(newConfig: GameConfig) {
    this.config = newConfig;
    if (newConfig.enemiesShoot === false) {
      this.enemyBullets = [];
    }
  }

  private handleKeyDown(e: KeyboardEvent) {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }
    this.keys[e.key] = true;

    if (this.state === 'start' && (e.key === ' ' || e.key === 'Enter')) {
      this.setState('playing');
    } else if (this.state === 'playing' && (e.key === ' ' || e.key === 'f' || e.key === 'e')) {
      soundManager.playAction(this.config.actionSound, this.config.actionPitch);
      for (let i = this.ghosts.length - 1; i >= 0; i--) {
        const g = this.ghosts[i];
        if (Math.hypot(this.px - g.x, this.py - g.y) < 55) {
          this.ghosts.splice(i, 1);
          this.score += this.config.enemyPoints ?? 100;
          soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        }
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys[e.key] = false;
  }

  private loop(timestamp: number) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;
    this.timeElapsed += dt * 1000;

    this.update(dt);
    this.render();

    this.animId = requestAnimationFrame((t) => this.loop(t));
  }

  private checkWallCollision(nx: number, ny: number): boolean {
    const r = 18;
    for (const w of this.walls) {
      if (
        nx + r > w.x &&
        nx - r < w.x + w.w &&
        ny + r > w.y &&
        ny - r < w.y + w.h
      ) {
        return true;
      }
    }
    return false;
  }

  private update(dt: number) {
    if (this.state !== 'playing') return;

    const speedMult = this.config.speed;
    let dx = 0;
    let dy = 0;

    if (this.keys['ArrowLeft'] || this.keys['a']) dx = -this.pSpeed * speedMult;
    if (this.keys['ArrowRight'] || this.keys['d']) dx = this.pSpeed * speedMult;
    if (this.keys['ArrowUp'] || this.keys['w']) dy = -this.pSpeed * speedMult;
    if (this.keys['ArrowDown'] || this.keys['s']) dy = this.pSpeed * speedMult;

    // Try X move
    if (dx !== 0 && !this.checkWallCollision(this.px + dx * (dt * 60), this.py)) {
      this.px += dx * (dt * 60);
    }
    // Try Y move
    if (dy !== 0 && !this.checkWallCollision(this.px, this.py + dy * (dt * 60))) {
      this.py += dy * (dt * 60);
    }

    // Dots / Objects collection
    this.dots.forEach((d) => {
      if (!d.collected && Math.hypot(this.px - d.x, this.py - d.y) < 22) {
        d.collected = true;
        this.score += this.config.bonusPoints ?? 50;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }
    });

    // Ghosts AI & collision
    this.ghosts.forEach((g) => {
      g.x += g.vx * speedMult * (dt * 60);
      g.y += g.vy * speedMult * (dt * 60);

      // Bounce on walls or canvas bounds
      if (this.checkWallCollision(g.x, g.y) || g.x < 50 || g.x > 750 || g.y < 50 || g.y > 550) {
        g.vx *= -1;
        g.vy *= -1;
        g.x += g.vx * 2;
        g.y += g.vy * 2;
      }

      if (Math.hypot(this.px - g.x, this.py - g.y) < 28) {
        this.lives--;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        this.px = 60;
        this.py = 60;
        if (this.lives <= 0) {
          this.state = 'gameover';
        }
      }
    });

    // Enemy shooting logic (only if enabled via flag)
    const canShoot = this.config.enemiesShoot ?? true;
    if (canShoot && this.ghosts.length > 0) {
      this.enemyShootTimer += dt * 1000;
      if (this.enemyShootTimer > 1500 / speedMult) {
        this.enemyShootTimer = 0;
        const shooter = this.ghosts[Math.floor(Math.random() * this.ghosts.length)];
        let bvx = shooter.vx;
        let bvy = shooter.vy;
        if (bvx === 0 && bvy === 0) {
          bvx = this.px > shooter.x ? 2 : -2;
        }
        const mag = Math.hypot(bvx, bvy) || 1;
        const bulletSpeed = 200 * speedMult;
        this.enemyBullets.push({
          x: shooter.x,
          y: shooter.y,
          vx: (bvx / mag) * bulletSpeed,
          vy: (bvy / mag) * bulletSpeed,
        });
      }
    } else {
      this.enemyBullets = [];
    }

    // Update enemy bullets
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;

      // Check wall collision or screen bounds
      if (this.checkWallCollision(eb.x, eb.y) || eb.x < 30 || eb.x > 770 || eb.y < 30 || eb.y > 570) {
        this.enemyBullets.splice(i, 1);
        continue;
      }

      // Check collision with player
      if (Math.hypot(this.px - eb.x, this.py - eb.y) < 24) {
        this.enemyBullets.splice(i, 1);
        this.lives--;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        this.px = 60;
        this.py = 60;
        if (this.lives <= 0) {
          this.state = 'gameover';
        }
      }
    }

    if (this.dots.length > 0 && this.dots.every((d) => d.collected)) {
      const maxLevels = Object.keys(this.config.levels || {}).length || 3;
      if (this.level >= maxLevels) {
        this.state = 'victory';
      } else {
        this.level++;
        this.initLevel();
      }
    }

    this.onUpdateStats(this.score, this.lives, this.level, this.state);
  }

  private render() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, w, h);
    const levelTheme = getEffectiveLevelTheme(this.config, this.level);
    drawThemeBackground(ctx, levelTheme, w, h, this.timeElapsed);

    // Draw Walls
    ctx.fillStyle = '#1e293b';
    this.walls.forEach((wl) => {
      ctx.fillRect(wl.x, wl.y, wl.w, wl.h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(wl.x, wl.y, wl.w, wl.h);
    });

    // Draw Dots & Collectible Objects
    this.dots.forEach((d) => {
      if (d.collected) return;
      if (d.type && d.type !== 'dot') {
        drawObjectSprite(ctx, d.type, d.x, d.y, 18);
      } else {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Draw Ghosts
    this.ghosts.forEach((g) => {
      drawEnemySprite(ctx, this.config.enemySprite, g.x, g.y, this.config.enemyColor, 40, this.config.customEnemySprite);
    });

    // Draw Enemy Bullets
    this.enemyBullets.forEach((eb) => {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Draw Player
    drawPlayerSprite(ctx, this.config.playerSprite, this.px, this.py, this.config.playerColor, 40, this.config.customPlayerSkin);

    if (this.state === 'start') {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.config.name || 'MAZE RUNNER', w / 2, h / 2 - 80);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px monospace';
      ctx.fillText('Usa le 4 Frecce Direzionali per muoverti nel labirinto', w / 2, h / 2 - 20);
      ctx.fillText('Raccogli tutte le sfere evitando i nemici!', w / 2, h / 2 + 20);

      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('CLICCA O PREMI SPAZIO PER GIOCARE', w / 2, h / 2 + 90);
    } else if (this.state === 'gameover') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 42px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', w / 2, h / 2 - 40);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '22px monospace';
      ctx.fillText(`Punteggio Finale: ${this.score}`, w / 2, h / 2 + 10);
    } else if (this.state === 'victory') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 42px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('VITTORIA!', w / 2, h / 2 - 40);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '22px monospace';
      ctx.fillText(`Punteggio Finale: ${this.score}`, w / 2, h / 2 + 10);
    }
  }
}
