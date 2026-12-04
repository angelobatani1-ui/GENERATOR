import { GameConfig, GameState } from '../types';
import { soundManager } from '../utils/audio';
import {
  drawPlayerSprite,
  drawEnemySprite,
  drawThemeBackground,
  drawObjectSprite,
} from '../utils/sprites';
import { getEffectiveLevelTheme } from '../utils/themes';

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Coin {
  x: number;
  y: number;
  type?: string;
  collected: boolean;
}

interface Enemy {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  vx: number;
}

interface EnemyBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export class PlatformEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  private animId: number = 0;
  private state: GameState = 'start';
  
  private px: number = 100;
  private py: number = 400;
  private pvx: number = 0;
  private pvy: number = 0;
  private isGrounded: boolean = false;

  private platforms: Platform[] = [];
  private coins: Coin[] = [];
  private enemies: Enemy[] = [];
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
      this.platforms = (levelData.objects?.filter((o) => o.type === 'platform') || []).map((o) => ({
        x: o.x,
        y: o.y,
        w: o.w || 140,
        h: o.h || 20,
      }));
      if (this.platforms.length === 0) {
        this.platforms.push({ x: 0, y: 540, w: 800, h: 60 });
      }

      this.coins = (
        levelData.objects?.filter((o) => o.type !== 'platform' && o.type !== 'wall') || []
      ).map((o) => ({
        x: o.x,
        y: o.y,
        type: o.type || this.config.selectedBonusItem || 'coin',
        collected: false,
      }));
      if (this.coins.length === 0) {
        this.coins.push({ x: 400, y: 300, type: this.config.selectedBonusItem || 'coin', collected: false });
      }

      this.enemies = (levelData.enemies || []).map((e) => ({
        x: e.x,
        y: e.y,
        minX: Math.max(50, e.x - 100),
        maxX: Math.min(750, e.x + 100),
        vx: 1.5,
      }));
    } else {
      this.platforms = [
        { x: 0, y: 540, w: 800, h: 60 }, // ground
        { x: 100, y: 430, w: 200, h: 20 },
        { x: 350, y: 340, w: 220, h: 20 },
        { x: 150, y: 230, w: 180, h: 20 },
        { x: 550, y: 180, w: 200, h: 20 },
      ];

      this.coins = [
        { x: 180, y: 390, collected: false },
        { x: 450, y: 300, collected: false },
        { x: 220, y: 190, collected: false },
        { x: 650, y: 140, collected: false },
        { x: 700, y: 500, collected: false },
      ];

      this.enemies = [
        { x: 380, y: 310, minX: 350, maxX: 540, vx: 1.5 },
        { x: 180, y: 200, minX: 150, maxX: 300, vx: 1.2 },
      ];
    }

    this.px = 80;
    this.py = 450;
    this.pvx = 0;
    this.pvy = 0;
    this.enemyBullets = [];
    this.enemyShootTimer = 0;
  }

  public setState(newState: GameState, startLevel: number = 1) {
    this.state = newState;
    if (newState === 'playing') {
      this.score = 0;
      this.lives = this.config.lives;
      this.level = startLevel;
      this.initLevel();
      soundManager.playAction(this.config.actionSound, this.config.actionPitch);
    }
    this.onUpdateStats(this.score, this.lives, this.level, this.state);
  }

  public updateConfig(newConfig: GameConfig) {
    this.config = newConfig;
    if (!newConfig.enemiesShoot) {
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
    } else if (this.state === 'playing' && (e.key === 'ArrowUp' || e.key === ' ')) {
      if (this.isGrounded) {
        this.pvy = -12;
        this.isGrounded = false;
        soundManager.playAction(this.config.actionSound, this.config.actionPitch);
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

  private update(dt: number) {
    if (this.state !== 'playing') return;

    const speedMult = this.config.speed;

    // Horizontal movement
    this.pvx = 0;
    if (this.keys['ArrowLeft'] || this.keys['a']) {
      this.pvx = -5 * speedMult;
    }
    if (this.keys['ArrowRight'] || this.keys['d']) {
      this.pvx = 5 * speedMult;
    }

    this.px += this.pvx * (dt * 60);
    this.px = Math.max(20, Math.min(this.canvas.width - 20, this.px));

    // Gravity
    this.pvy += 0.5 * speedMult * (dt * 60);
    this.py += this.pvy * (dt * 60);

    // Platform collisions
    this.isGrounded = false;
    this.platforms.forEach((p) => {
      if (
        this.px + 15 >= p.x &&
        this.px - 15 <= p.x + p.w &&
        this.py + 20 >= p.y &&
        this.py + 20 <= p.y + p.h + 10 &&
        this.pvy > 0
      ) {
        this.py = p.y - 20;
        this.pvy = 0;
        this.isGrounded = true;
      }
    });

    if (this.py > this.canvas.height) {
      this.lives--;
      soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      if (this.lives <= 0) {
        this.state = 'gameover';
      } else {
        this.px = 80;
        this.py = 400;
        this.pvy = 0;
      }
    }

    // Coin / Object collection
    this.coins.forEach((c) => {
      if (!c.collected && Math.hypot(this.px - c.x, this.py - c.y) < 25) {
        c.collected = true;
        this.score += this.config.bonusPoints ?? 50;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }
    });

    // Enemies movement & collision
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      en.x += en.vx * speedMult * (dt * 60);
      if (en.x < en.minX || en.x > en.maxX) {
        en.vx *= -1;
      }

      if (Math.hypot(this.px - en.x, this.py - en.y) < 30) {
        // Player stomps and eliminates enemy if falling from above
        if (this.pvy > 0 && this.py < en.y - 4) {
          this.enemies.splice(i, 1);
          this.score += this.config.enemyPoints ?? 100;
          this.pvy = -6;
          soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        } else {
          this.lives--;
          soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
          this.px = 80;
          this.py = 400;
          if (this.lives <= 0) {
            this.state = 'gameover';
          }
        }
      }
    }

    // Enemy shooting logic (only if enabled via flag)
    const canShoot = this.config.enemiesShoot ?? true;
    if (canShoot && this.enemies.length > 0) {
      this.enemyShootTimer += dt * 1000;
      if (this.enemyShootTimer > 1300 / speedMult) {
        this.enemyShootTimer = 0;
        const shooter = this.enemies[Math.floor(Math.random() * this.enemies.length)];
        const dir = this.px >= shooter.x ? 1 : -1;
        this.enemyBullets.push({
          x: shooter.x + dir * 18,
          y: shooter.y,
          vx: dir * 220 * speedMult,
          vy: 0,
        });
      }
    } else {
      this.enemyBullets = [];
    }

    // Update enemy bullets
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.x += eb.vx * dt;
      if (eb.x < 0 || eb.x > this.canvas.width) {
        this.enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(this.px - eb.x, this.py - eb.y) < 24) {
        this.enemyBullets.splice(i, 1);
        this.lives--;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        this.px = 80;
        this.py = 400;
        this.pvy = 0;
        if (this.lives <= 0) {
          this.state = 'gameover';
        }
      }
    }

    if (this.coins.every((c) => c.collected)) {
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

    // Draw Platforms
    ctx.fillStyle = '#475569';
    this.platforms.forEach((p) => {
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#94a3b8';
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    });

    // Draw Collectible Objects
    this.coins.forEach((c) => {
      if (c.collected) return;
      drawObjectSprite(ctx, c.type || 'coin', c.x, c.y, 22);
    });

    // Draw Enemies
    this.enemies.forEach((en) => {
      drawEnemySprite(ctx, this.config.enemySprite, en.x, en.y, this.config.enemyColor, 40, this.config.customEnemySprite);
    });

    // Draw Enemy Bullets
    this.enemyBullets.forEach((eb) => {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 2;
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
      ctx.fillText(this.config.name || 'PLATFORM ARCADE', w / 2, h / 2 - 80);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px monospace';
      ctx.fillText('Usa Frecce per correre e Freccia Su / Spazio per saltare', w / 2, h / 2 - 20);
      ctx.fillText('Raccogli tutte le monete evitando i nemici!', w / 2, h / 2 + 20);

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
