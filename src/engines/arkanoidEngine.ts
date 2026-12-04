import { GameConfig, GameState } from '../types';
import { soundManager } from '../utils/audio';
import { drawThemeBackground, drawObjectSprite } from '../utils/sprites';
import { getEffectiveLevelTheme } from '../utils/themes';

const arkanoidPaddleImageCache = new Map<string, HTMLImageElement>();

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  alive: boolean;
  points: number;
}

interface EnemyBullet {
  x: number;
  y: number;
  vy: number;
}

export class ArkanoidEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  private animId: number = 0;
  private state: GameState = 'start';
  
  private paddleX: number = 350;
  private paddleW: number = 120;
  private paddleH: number = 20;
  private ballX: number = 400;
  private ballY: number = 450;
  private ballVx: number = 3;
  private ballVy: number = -4;
  private ballRadius: number = 10;
  private ballLaunched: boolean = false;

  private score: number = 0;
  private lives: number = 3;
  private level: number = 1;
  private bricks: Brick[] = [];
  private enemyBullets: EnemyBullet[] = [];
  private bonusItems: { x: number; y: number; vy: number; type: any }[] = [];
  private enemyShootTimer: number = 0;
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
    this.handleMouseMove = this.handleMouseMove.bind(this);
  }

  public start() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    this.state = 'start';
    this.lastTime = performance.now();
    this.initLevel();
    this.loop(this.lastTime);
  }

  public stop() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    cancelAnimationFrame(this.animId);
  }

  private initLevel() {
    this.bricks = [];
    this.bonusItems = [];
    const bw = 85;
    const bh = 25;
    const startX = 55;
    const startY = 80;

    const levelData = this.config.levels?.[this.level];
    if (levelData?.bricks && levelData.bricks.length > 0) {
      levelData.bricks.forEach((b) => {
        this.bricks.push({
          x: startX + b.c * (bw + 10),
          y: startY + b.r * (bh + 8),
          w: bw,
          h: bh,
          color: b.color || '#ef4444',
          alive: true,
          points: Math.max(10, (6 - b.r) * 20),
        });
      });
    } else {
      const rows = 5;
      const cols = 8;
      const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          this.bricks.push({
            x: startX + c * (bw + 10),
            y: startY + r * (bh + 8),
            w: bw,
            h: bh,
            color: colors[r % colors.length],
            alive: true,
            points: (rows - r) * 20,
          });
        }
      }
    }

    if (levelData?.objects && levelData.objects.length > 0) {
      levelData.objects.forEach((o) => {
        this.bonusItems.push({
          x: o.x,
          y: o.y,
          vy: 80 * this.config.speed,
          type: o.type || this.config.selectedBonusItem || 'coin',
        });
      });
    }
  }

  public setState(newState: GameState, startLevel: number = 1) {
    this.state = newState;
    if (newState === 'playing') {
      this.score = 0;
      this.lives = this.config.lives;
      this.level = startLevel;
      this.enemyBullets = [];
      this.bonusItems = [];
      this.enemyShootTimer = 0;
      this.initLevel();
      this.resetBall();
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

  private resetBall() {
    this.ballLaunched = false;
    this.ballX = this.paddleX + this.paddleW / 2;
    this.ballY = this.canvas.height - 60 - this.ballRadius;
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
      if (!this.ballLaunched) {
        this.ballLaunched = true;
        this.ballVx = 4 * (Math.random() > 0.5 ? 1 : -1);
        this.ballVy = -5 * this.config.speed;
        soundManager.playAction(this.config.actionSound, this.config.actionPitch);
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys[e.key] = false;
  }

  private handleMouseMove(e: MouseEvent) {
    if (this.state !== 'playing') return;
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    this.paddleX = Math.max(20, Math.min(this.canvas.width - this.paddleW - 20, mx - this.paddleW / 2));
    if (!this.ballLaunched) {
      this.ballX = this.paddleX + this.paddleW / 2;
    }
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

    // Paddle movement with keys
    if (this.keys['ArrowLeft'] || this.keys['a']) {
      this.paddleX -= 10 * speedMult * (dt * 60);
    }
    if (this.keys['ArrowRight'] || this.keys['d']) {
      this.paddleX += 10 * speedMult * (dt * 60);
    }
    this.paddleX = Math.max(20, Math.min(this.canvas.width - this.paddleW - 20, this.paddleX));

    if (!this.ballLaunched) {
      this.ballX = this.paddleX + this.paddleW / 2;
      return;
    }

    // Ball movement
    this.ballX += this.ballVx * speedMult * (dt * 60);
    this.ballY += this.ballVy * speedMult * (dt * 60);

    // Wall collisions
    if (this.ballX - this.ballRadius <= 15) {
      this.ballX = 15 + this.ballRadius;
      this.ballVx = Math.abs(this.ballVx);
      soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
    } else if (this.ballX + this.ballRadius >= this.canvas.width - 15) {
      this.ballX = this.canvas.width - 15 - this.ballRadius;
      this.ballVx = -Math.abs(this.ballVx);
      soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
    }

    // Top ceiling collision: bounce downward
    if (this.ballY - this.ballRadius <= 15) {
      this.ballY = 15 + this.ballRadius;
      this.ballVy = Math.abs(this.ballVy);
      soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
    }

    // Bottom loss
    if (this.ballY - this.ballRadius > this.canvas.height) {
      this.lives--;
      soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      if (this.lives <= 0) {
        this.state = 'gameover';
      } else {
        this.resetBall();
      }
    }

    // Paddle collision
    const paddleY = this.canvas.height - 60;
    if (
      this.ballY + this.ballRadius >= paddleY &&
      this.ballY - this.ballRadius <= paddleY + this.paddleH &&
      this.ballX >= this.paddleX - 6 &&
      this.ballX <= this.paddleX + this.paddleW + 6 &&
      this.ballVy > 0
    ) {
      this.ballY = paddleY - this.ballRadius;
      const hitPoint = (this.ballX - (this.paddleX + this.paddleW / 2)) / (this.paddleW / 2);
      this.ballVx = hitPoint * 7;
      this.ballVy = -Math.abs(this.ballVy);
      soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
    }

    // Brick collisions with accurate face reflection
    for (let i = 0; i < this.bricks.length; i++) {
      const b = this.bricks[i];
      if (!b.alive) continue;

      if (
        this.ballX + this.ballRadius >= b.x &&
        this.ballX - this.ballRadius <= b.x + b.w &&
        this.ballY + this.ballRadius >= b.y &&
        this.ballY - this.ballRadius <= b.y + b.h
      ) {
        b.alive = false;
        this.score += this.config.enemyPoints ?? 100;
        if (Math.random() < 0.35) {
          this.bonusItems.push({
            x: b.x + b.w / 2,
            y: b.y + b.h / 2,
            vy: 140 * this.config.speed,
            type: this.config.selectedBonusItem || 'coin',
          });
        }

        const overlapLeft = this.ballX + this.ballRadius - b.x;
        const overlapRight = b.x + b.w - (this.ballX - this.ballRadius);
        const overlapTop = this.ballY + this.ballRadius - b.y;
        const overlapBottom = b.y + b.h - (this.ballY - this.ballRadius);

        const minOverlapX = Math.min(overlapLeft, overlapRight);
        const minOverlapY = Math.min(overlapTop, overlapBottom);

        if (minOverlapY < minOverlapX) {
          // Vertical bounce
          if (overlapTop < overlapBottom) {
            this.ballY = b.y - this.ballRadius;
            this.ballVy = -Math.abs(this.ballVy);
          } else {
            this.ballY = b.y + b.h + this.ballRadius;
            this.ballVy = Math.abs(this.ballVy);
          }
        } else {
          // Horizontal bounce
          if (overlapLeft < overlapRight) {
            this.ballX = b.x - this.ballRadius;
            this.ballVx = -Math.abs(this.ballVx);
          } else {
            this.ballX = b.x + b.w + this.ballRadius;
            this.ballVx = Math.abs(this.ballVx);
          }
        }

        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        break;
      }
    }

    // Brick hazard laser shooting (only if enabled via flag)
    const canShoot = this.config.enemiesShoot ?? true;
    if (canShoot && this.ballLaunched) {
      const aliveBricks = this.bricks.filter((b) => b.alive);
      if (aliveBricks.length > 0) {
        this.enemyShootTimer += dt * 1000;
        if (this.enemyShootTimer > 1500 / speedMult) {
          this.enemyShootTimer = 0;
          const shooter = aliveBricks[Math.floor(Math.random() * aliveBricks.length)];
          this.enemyBullets.push({
            x: shooter.x + shooter.w / 2,
            y: shooter.y + shooter.h + 4,
            vy: 220 * speedMult,
          });
        }
      }
    } else {
      this.enemyBullets = [];
    }

    // Update enemy bullets
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.y += eb.vy * dt;
      if (eb.y > this.canvas.height) {
        this.enemyBullets.splice(i, 1);
        continue;
      }
      // Check collision with paddle
      const paddleYPos = this.canvas.height - 60;
      if (
        eb.y >= paddleYPos &&
        eb.y <= paddleYPos + this.paddleH &&
        eb.x >= this.paddleX - 4 &&
        eb.x <= this.paddleX + this.paddleW + 4
      ) {
        this.enemyBullets.splice(i, 1);
        this.lives--;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        if (this.lives <= 0) {
          this.state = 'gameover';
        }
      }
    }

    // Update falling bonus items & paddle collection
    const paddleYPos = this.canvas.height - 60;
    for (let i = this.bonusItems.length - 1; i >= 0; i--) {
      const item = this.bonusItems[i];
      item.y += item.vy * dt;
      if (item.y > this.canvas.height + 20) {
        this.bonusItems.splice(i, 1);
        continue;
      }
      if (
        item.y >= paddleYPos - 12 &&
        item.y <= paddleYPos + this.paddleH + 12 &&
        item.x >= this.paddleX - 10 &&
        item.x <= this.paddleX + this.paddleW + 10
      ) {
        this.bonusItems.splice(i, 1);
        this.score += this.config.bonusPoints ?? 50;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }
    }

    // Check if level cleared: only when remaining alive bricks is 0
    const remainingBricks = this.bricks.filter((b) => b.alive).length;
    if (remainingBricks === 0 && this.bricks.length > 0) {
      const maxLevels = Object.keys(this.config.levels || {}).length || 3;
      if (this.level >= maxLevels) {
        this.state = 'victory';
      } else {
        this.level++;
        this.initLevel();
        this.resetBall();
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

    // Draw Bricks
    this.bricks.forEach((b) => {
      if (!b.alive) return;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
    });

    // Draw Enemy Bullets
    this.enemyBullets.forEach((eb) => {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(eb.x - 3, eb.y, 6, 14);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(eb.x - 1, eb.y + 2, 2, 10);
    });

    // Draw Bonus Items
    this.bonusItems.forEach((item) => {
      drawObjectSprite(ctx, item.type, item.x, item.y, 22);
    });

    // Draw Paddle
    if (this.config.customPlayerSkin) {
      let img = arkanoidPaddleImageCache.get(this.config.customPlayerSkin);
      if (!img) {
        img = new Image();
        img.src = this.config.customPlayerSkin;
        arkanoidPaddleImageCache.set(this.config.customPlayerSkin, img);
      }
      ctx.imageSmoothingEnabled = false;
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, this.paddleX, h - 60, this.paddleW, this.paddleH);
      } else {
        ctx.fillStyle = this.config.playerColor;
        ctx.fillRect(this.paddleX, h - 60, this.paddleW, this.paddleH);
      }
    } else {
      ctx.fillStyle = this.config.playerColor;
      ctx.fillRect(this.paddleX, h - 60, this.paddleW, this.paddleH);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(this.paddleX, h - 60, this.paddleW, this.paddleH);
    }

    // Draw Ball
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (this.state === 'start') {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.config.name || 'ARKANOID', w / 2, h / 2 - 80);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px monospace';
      ctx.fillText('Muovi con Mouse o Frecce, Premi SPAZIO per lanciare', w / 2, h / 2 - 20);
      ctx.fillText('Distruggi tutti i mattoni colorati!', w / 2, h / 2 + 20);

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
