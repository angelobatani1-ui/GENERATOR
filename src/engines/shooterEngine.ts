import { GameConfig, GameState } from '../types';
import { soundManager } from '../utils/audio';
import { drawPlayerSprite, drawEnemySprite, drawThemeBackground, drawObjectSprite } from '../utils/sprites';
import { getEffectiveLevelTheme } from '../utils/themes';

interface Bullet {
  x: number;
  y: number;
  vy: number;
}

interface Enemy {
  x: number;
  y: number;
  vx: number;
  hp: number;
  color: string;
}

export class ShooterEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  private animId: number = 0;
  private state: GameState = 'start';
  
  private playerX: number = 400;
  private playerY: number = 520;
  private playerSpeed: number = 7;
  private bullets: Bullet[] = [];
  private enemyBullets: Bullet[] = [];
  private enemies: Enemy[] = [];
  private collectibles: { x: number; y: number; vy: number; type: any }[] = [];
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
    this.playerX = canvas.width / 2;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
  }

  public start() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.state = 'start';
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public stop() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    cancelAnimationFrame(this.animId);
  }

  public setState(newState: GameState, startLevel: number = 1) {
    this.state = newState;
    if (newState === 'playing') {
      this.score = 0;
      this.lives = this.config.lives;
      this.level = startLevel;
      this.bullets = [];
      this.enemyBullets = [];
      this.enemies = [];
      this.collectibles = [];
      const customObjs = this.config.levels?.[this.level]?.objects;
      if (customObjs && customObjs.length > 0) {
        customObjs.forEach((o) => {
          this.collectibles.push({ x: o.x, y: o.y, vy: 1.5, type: o.type || 'coin' });
        });
      }
      this.enemyShootTimer = 0;
      this.spawnWave();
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

  private spawnWave() {
    this.enemies = [];
    const customEnemies = this.config.levels?.[this.level]?.enemies;

    if (customEnemies && customEnemies.length > 0) {
      customEnemies.forEach((e) => {
        this.enemies.push({
          x: e.x,
          y: e.y,
          vx: 1.5,
          hp: 1,
          color: e.color || this.config.enemyColor,
        });
      });
    } else {
      const rows = 3;
      const cols = 6;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          this.enemies.push({
            x: 120 + c * 100,
            y: 80 + r * 60,
            vx: 1.5,
            hp: 1,
            color: this.config.enemyColor,
          });
        }
      }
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
    } else if (this.state === 'playing' && e.key === ' ') {
      this.bullets.push({
        x: this.playerX,
        y: this.playerY - 20,
        vy: -10,
      });
      soundManager.playAction(this.config.actionSound, this.config.actionPitch);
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

    // Player movement
    if (this.keys['ArrowLeft'] || this.keys['a']) {
      this.playerX -= this.playerSpeed * speedMult * (dt * 60);
    }
    if (this.keys['ArrowRight'] || this.keys['d']) {
      this.playerX += this.playerSpeed * speedMult * (dt * 60);
    }
    this.playerX = Math.max(40, Math.min(this.canvas.width - 40, this.playerX));

    // Bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.y += b.vy * speedMult * (dt * 60);
      if (b.y < 0) {
        this.bullets.splice(i, 1);
      }
    }

    // Enemies movement & bounce
    let edgeReached = false;
    this.enemies.forEach((en) => {
      en.x += en.vx * speedMult * (dt * 60);
      if (en.x < 50 || en.x > this.canvas.width - 50) {
        edgeReached = true;
      }
    });

    if (edgeReached) {
      this.enemies.forEach((en) => {
        en.vx *= -1;
        en.y += 15;
        if (en.y > this.playerY - 30) {
          this.state = 'gameover';
        }
      });
    }

    // Bullet-Enemy Collisions
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const en = this.enemies[j];
        const dist = Math.hypot(b.x - en.x, b.y - en.y);
        if (dist < 30) {
          this.bullets.splice(i, 1);
          const deadEn = this.enemies.splice(j, 1)[0];
          this.score += this.config.enemyPoints ?? 100;
          soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
          if (Math.random() < 0.35) {
            this.collectibles.push({
              x: deadEn.x,
              y: deadEn.y,
              vy: 2.0,
              type: this.config.selectedBonusItem || 'coin',
            });
          }
          break;
        }
      }
    }

    // Collectibles update & pickup
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const c = this.collectibles[i];
      c.y += c.vy * speedMult * (dt * 60);
      if (c.y > this.canvas.height + 25) {
        this.collectibles.splice(i, 1);
        continue;
      }
      if (Math.hypot(c.x - this.playerX, c.y - this.playerY) < 32) {
        this.collectibles.splice(i, 1);
        this.score += this.config.bonusPoints ?? 50;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }
    }

    // Enemy shooting logic (only if enabled via flag)
    const canShoot = this.config.enemiesShoot ?? true;
    if (canShoot) {
      this.enemyShootTimer += dt * 1000;
      if (this.enemyShootTimer > 1100 / speedMult && this.enemies.length > 0) {
        this.enemyShootTimer = 0;
        const shooter = this.enemies[Math.floor(Math.random() * this.enemies.length)];
        this.enemyBullets.push({ x: shooter.x, y: shooter.y + 20, vy: 4.5 });
      }
    } else {
      this.enemyBullets = [];
    }

    // Update enemy bullets
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.y += eb.vy * speedMult * (dt * 60);
      if (eb.y > this.canvas.height) {
        this.enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(eb.x - this.playerX, eb.y - this.playerY) < 28) {
        this.enemyBullets.splice(i, 1);
        this.lives--;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        if (this.lives <= 0) {
          this.state = 'gameover';
        }
      }
    }

    if (this.enemies.length === 0) {
      const maxLevels = Object.keys(this.config.levels || {}).length || 3;
      if (this.level >= maxLevels) {
        this.state = 'victory';
      } else {
        this.level++;
        this.spawnWave();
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

    // Draw Bullets
    ctx.fillStyle = '#38bdf8';
    this.bullets.forEach((b) => {
      ctx.fillRect(b.x - 3, b.y - 10, 6, 16);
    });

    // Draw Enemy Bullets
    ctx.fillStyle = '#ef4444';
    this.enemyBullets.forEach((eb) => {
      ctx.fillRect(eb.x - 3, eb.y, 6, 14);
    });

    // Draw Enemies
    this.enemies.forEach((en) => {
      drawEnemySprite(ctx, this.config.enemySprite, en.x, en.y, en.color, 45, this.config.customEnemySprite);
    });

    // Draw Collectibles
    this.collectibles.forEach((c) => {
      drawObjectSprite(ctx, c.type, c.x, c.y, 24);
    });

    // Draw Player
    drawPlayerSprite(ctx, this.config.playerSprite, this.playerX, this.playerY, this.config.playerColor, 50, this.config.customPlayerSkin);

    if (this.state === 'start') {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.config.name || 'SPACE SHOOTER', w / 2, h / 2 - 80);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px monospace';
      ctx.fillText('Usa Frecce per muoverti, SPAZIO per sparare', w / 2, h / 2 - 20);
      ctx.fillText('Elimina tutte le ondate aliene!', w / 2, h / 2 + 20);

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
