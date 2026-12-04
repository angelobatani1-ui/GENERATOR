import { GameConfig, GameState } from '../types';
import { soundManager } from '../utils/audio';
import { drawPlayerSprite, drawEnemySprite, drawThemeBackground, drawObjectSprite } from '../utils/sprites';
import { getEffectiveLevelTheme } from '../utils/themes';

interface TargetItem {
  x: number;
  y: number;
  vx: number;
  radius: number;
  color: string;
  points: number;
}

interface TargetBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export class TargetEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  private animId: number = 0;
  private state: GameState = 'start';
  
  private mouseX: number = 400;
  private mouseY: number = 300;
  private score: number = 0;
  private lives: number = 3;
  private level: number = 1;
  private targets: TargetItem[] = [];
  private enemyBullets: TargetBullet[] = [];
  private collectibles: { x: number; y: number; vx: number; radius: number; type: any }[] = [];
  private enemyShootTimer: number = 0;
  private combo: number = 1;
  private recoil: number = 0;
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

    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  public start() {
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('keydown', this.handleKeyDown);
    this.state = 'start';
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public stop() {
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('keydown', this.handleKeyDown);
    cancelAnimationFrame(this.animId);
  }

  public setState(newState: GameState, startLevel: number = 1) {
    this.state = newState;
    if (newState === 'playing') {
      this.score = 0;
      this.lives = this.config.lives;
      this.level = startLevel;
      this.targets = [];
      this.enemyBullets = [];
      this.collectibles = [];
      this.enemyShootTimer = 0;
      this.combo = 1;
      const customTargets = this.config.levels?.[this.level]?.enemies;
      if (customTargets && customTargets.length > 0) {
        customTargets.forEach((t) => {
          this.targets.push({
            x: t.x,
            y: t.y,
            vx: 120 * this.config.speed,
            radius: 25,
            color: t.color || this.config.enemyColor,
            points: this.config.enemyPoints ?? 100,
          });
        });
      }
      const customObjs = this.config.levels?.[this.level]?.objects;
      if (customObjs && customObjs.length > 0) {
        customObjs.forEach((o) => {
          this.collectibles.push({
            x: o.x,
            y: o.y,
            vx: 90 * this.config.speed,
            radius: 20,
            type: o.type || this.config.selectedBonusItem || 'bonus',
          });
        });
      }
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

  private handleMouseMove(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = e.clientX - rect.left;
    this.mouseY = e.clientY - rect.top;
  }

  private handleMouseDown(e: MouseEvent) {
    if (e.button === 0) {
      if (this.state === 'start') {
        this.setState('playing');
        return;
      }
      if (this.state === 'playing') {
        this.shoot();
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
    if (this.state === 'start' && (e.key === ' ' || e.key === 'Enter')) {
      this.setState('playing');
    }
  }

  private shoot() {
    this.recoil = 8;
    soundManager.playAction(this.config.actionSound, this.config.actionPitch);

    let hit = false;

    // Check if player shoots enemy bullets to destroy them
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      if (Math.hypot(this.mouseX - eb.x, this.mouseY - eb.y) < eb.radius + 18) {
        hit = true;
        this.score += this.config.bonusPoints ?? 50;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        this.enemyBullets.splice(i, 1);
        break;
      }
    }

    // Check if player shoots collectible objects/bonuses
    if (!hit) {
      for (let i = this.collectibles.length - 1; i >= 0; i--) {
        const c = this.collectibles[i];
        if (Math.hypot(this.mouseX - c.x, this.mouseY - c.y) < c.radius + 15) {
          hit = true;
          this.score += this.config.bonusPoints ?? 50;
          soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
          this.collectibles.splice(i, 1);
          break;
        }
      }
    }

    if (!hit) {
      for (let i = this.targets.length - 1; i >= 0; i--) {
        const t = this.targets[i];
        const dist = Math.hypot(this.mouseX - t.x, this.mouseY - t.y);
        if (dist < t.radius + 15) {
          hit = true;
          this.score += (this.config.enemyPoints ?? t.points ?? 100) * this.combo;
          this.combo++;
          soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
          this.targets.splice(i, 1);
          break;
        }
      }
    }

    if (!hit) {
      this.combo = 1;
    }

    const maxLevels = Object.keys(this.config.levels || {}).length || 3;
    if (this.score > this.level * 500 && this.level < maxLevels) {
      this.level++;
    }

    this.onUpdateStats(this.score, this.lives, this.level, this.state);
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

    if (this.recoil > 0) {
      this.recoil -= dt * 30;
    }

    const speedMult = this.config.speed;

    // Spawn targets
    if (Math.random() < 0.03 * this.config.enemyCount * speedMult) {
      const fromLeft = Math.random() < 0.5;
      this.targets.push({
        x: fromLeft ? -40 : this.canvas.width + 40,
        y: 100 + Math.random() * (this.canvas.height - 250),
        vx: (fromLeft ? 1 : -1) * (120 + Math.random() * 80) * speedMult,
        radius: 25,
        color: this.config.enemyColor,
        points: this.config.enemyPoints ?? 100,
      });
    }

    // Update targets
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      t.x += t.vx * dt;

      if (t.x < -100 || t.x > this.canvas.width + 100) {
        this.targets.splice(i, 1);
        this.lives--;
        if (this.lives <= 0) {
          this.state = 'gameover';
        }
      }
    }

    // Update collectibles
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const c = this.collectibles[i];
      c.x += c.vx * dt;
      if (c.x < -100 || c.x > this.canvas.width + 100) {
        this.collectibles.splice(i, 1);
      }
    }

    // Target shooting logic (only if enabled via flag)
    const canShoot = this.config.enemiesShoot ?? true;
    if (canShoot && this.targets.length > 0) {
      this.enemyShootTimer += dt * 1000;
      if (this.enemyShootTimer > 1200 / speedMult) {
        this.enemyShootTimer = 0;
        const shooter = this.targets[Math.floor(Math.random() * this.targets.length)];
        this.enemyBullets.push({
          x: shooter.x,
          y: shooter.y,
          vx: (Math.random() - 0.5) * 60,
          vy: 180 * speedMult,
          radius: 9,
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

      // Reaches bottom of screen -> hits player!
      if (eb.y >= this.canvas.height - 30) {
        this.enemyBullets.splice(i, 1);
        this.lives--;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        if (this.lives <= 0) {
          this.state = 'gameover';
        }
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

    // Draw targets
    this.targets.forEach((t) => {
      drawEnemySprite(ctx, this.config.enemySprite, t.x, t.y, t.color, t.radius * 2, this.config.customEnemySprite);
    });

    // Draw Collectibles
    this.collectibles.forEach((c) => {
      drawObjectSprite(ctx, c.type, c.x, c.y, c.radius * 2);
    });

    // Draw Enemy Bullets
    this.enemyBullets.forEach((eb) => {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });

    // Draw custom crosshair when playing
    if (this.state === 'playing') {
      drawPlayerSprite(ctx, this.config.playerSprite, this.mouseX, this.mouseY + (Math.random() - 0.5) * this.recoil, this.config.playerColor, 40, this.config.customPlayerSkin);
    }

    if (this.state === 'start') {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.config.name || 'TIRO AL BERSAGLIO', w / 2, h / 2 - 80);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px monospace';
      ctx.fillText('Usa il Mouse per mirare e Clicca per sparare', w / 2, h / 2 - 20);
      ctx.fillText('Colpisci i bersagli prima che escano dallo schermo!', w / 2, h / 2 + 20);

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
    }
  }
}
