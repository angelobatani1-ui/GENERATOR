import { GameConfig, GameState } from '../types';
import { soundManager } from '../utils/audio';
import { drawPlayerSprite, drawEnemySprite, drawThemeBackground, drawObjectSprite } from '../utils/sprites';
import { getEffectiveLevelTheme } from '../utils/themes';

interface CarObstacle {
  x: number;
  y: number;
  speed: number;
  color: string;
}

interface EnemyBullet {
  x: number;
  y: number;
  vy: number;
}

export class RoadEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  private animId: number = 0;
  private state: GameState = 'start';
  
  private playerX: number = 400;
  private playerY: number = 500;
  private playerSpeed: number = 6;
  private score: number = 0;
  private lives: number = 3;
  private level: number = 1;
  private roadOffset: number = 0;
  private obstacles: CarObstacle[] = [];
  private enemyBullets: EnemyBullet[] = [];
  private collectibles: { x: number; y: number; speed: number; type: any }[] = [];
  private playerBullets: { x: number; y: number; vy: number }[] = [];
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
    this.playerX = canvas.width / 2;
    this.playerY = canvas.height - 80;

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
      this.obstacles = [];
      this.enemyBullets = [];
      this.collectibles = [];
      this.playerBullets = [];
      this.enemyShootTimer = 0;
      const customEnemies = this.config.levels?.[this.level]?.enemies;
      if (customEnemies && customEnemies.length > 0) {
        customEnemies.forEach((e) => {
          this.obstacles.push({
            x: e.x,
            y: e.y,
            speed: (160 + Math.random() * 60) * this.config.speed,
            color: e.color || this.config.enemyColor,
          });
        });
      }
      const customObjs = this.config.levels?.[this.level]?.objects;
      if (customObjs && customObjs.length > 0) {
        customObjs.forEach((o) => {
          this.collectibles.push({
            x: o.x,
            y: o.y,
            speed: 150 * this.config.speed,
            type: o.type || this.config.selectedBonusItem || 'coin',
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
    } else if (this.state === 'playing' && (e.key === ' ' || e.key === 'Enter')) {
      this.playerBullets.push({
        x: this.playerX,
        y: this.playerY - 25,
        vy: -550 * this.config.speed,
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
    this.roadOffset = (this.roadOffset + 200 * speedMult * dt) % 80;

    // Player movement
    if (this.keys['ArrowLeft'] || this.keys['a']) {
      this.playerX -= this.playerSpeed * speedMult * (dt * 60);
    }
    if (this.keys['ArrowRight'] || this.keys['d']) {
      this.playerX += this.playerSpeed * speedMult * (dt * 60);
    }
    // Clamp to 4 lanes (road width ~ 400px centered around 400)
    this.playerX = Math.max(220, Math.min(580, this.playerX));

    // Score increments with distance
    this.score += Math.floor(1 * speedMult);
    const maxLevels = Object.keys(this.config.levels || {}).length || 3;
    if (this.score > this.level * 1000 && this.level < maxLevels) {
      this.level++;
    }

    // Spawn obstacles
    if (Math.random() < 0.02 * this.config.enemyCount * speedMult) {
      const lanes = [260, 350, 440, 530];
      const lx = lanes[Math.floor(Math.random() * lanes.length)];
      this.obstacles.push({
        x: lx,
        y: -50,
        speed: (150 + Math.random() * 100) * speedMult,
        color: this.config.enemyColor,
      });
    }

    // Spawn bonus collectible items on lanes
    if (Math.random() < 0.015 * speedMult) {
      const lanes = [260, 350, 440, 530];
      const lx = lanes[Math.floor(Math.random() * lanes.length)];
      this.collectibles.push({
        x: lx,
        y: -40,
        speed: 180 * speedMult,
        type: this.config.selectedBonusItem || 'coin',
      });
    }

    // Update collectibles & pickup
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const c = this.collectibles[i];
      c.y += c.speed * dt;
      if (c.y > this.canvas.height + 40) {
        this.collectibles.splice(i, 1);
        continue;
      }
      if (Math.hypot(c.x - this.playerX, c.y - this.playerY) < 36) {
        this.collectibles.splice(i, 1);
        this.score += this.config.bonusPoints ?? 50;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }
    }

    // Update obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.y += obs.speed * dt;

      // Collision check with player
      const dx = Math.abs(obs.x - this.playerX);
      const dy = Math.abs(obs.y - this.playerY);
      if (dx < 35 && dy < 45) {
        this.obstacles.splice(i, 1);
        this.lives--;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        if (this.lives <= 0) {
          this.state = 'gameover';
        }
      } else if (obs.y > this.canvas.height + 50) {
        this.obstacles.splice(i, 1);
      }
    }

    // Update player bullets & enemy elimination
    for (let i = this.playerBullets.length - 1; i >= 0; i--) {
      const pb = this.playerBullets[i];
      pb.y += pb.vy * dt;
      if (pb.y < -20) {
        this.playerBullets.splice(i, 1);
        continue;
      }
      for (let j = this.obstacles.length - 1; j >= 0; j--) {
        const obs = this.obstacles[j];
        if (Math.abs(pb.x - obs.x) < 30 && Math.abs(pb.y - obs.y) < 35) {
          this.playerBullets.splice(i, 1);
          this.obstacles.splice(j, 1);
          this.score += this.config.enemyPoints ?? 100;
          soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
          break;
        }
      }
    }

    // Enemy shooting logic (only if enabled via flag)
    const canShoot = this.config.enemiesShoot ?? true;
    if (canShoot && this.obstacles.length > 0) {
      this.enemyShootTimer += dt * 1000;
      if (this.enemyShootTimer > 1200 / speedMult) {
        this.enemyShootTimer = 0;
        const candidates = this.obstacles.filter((o) => o.y < this.playerY - 30 && o.y > 0);
        if (candidates.length > 0) {
          const shooter = candidates[Math.floor(Math.random() * candidates.length)];
          this.enemyBullets.push({
            x: shooter.x,
            y: shooter.y + 25,
            vy: 260 * speedMult,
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
      if (eb.y > this.canvas.height + 20) {
        this.enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.abs(eb.x - this.playerX) < 25 && Math.abs(eb.y - this.playerY) < 30) {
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

    // Draw Road
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(180, 0, 440, h);

    // Lane dividing lines
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.setLineDash([30, 30]);
    ctx.lineDashOffset = -this.roadOffset;
    
    ctx.beginPath();
    ctx.moveTo(290, 0); ctx.lineTo(290, h);
    ctx.moveTo(400, 0); ctx.lineTo(400, h);
    ctx.moveTo(510, 0); ctx.lineTo(510, h);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw obstacles
    this.obstacles.forEach((obs) => {
      drawEnemySprite(ctx, this.config.enemySprite, obs.x, obs.y, obs.color, 45, this.config.customEnemySprite);
    });

    // Draw Collectibles
    this.collectibles.forEach((c) => {
      drawObjectSprite(ctx, c.type, c.x, c.y, 28);
    });

    // Draw Player Bullets
    ctx.fillStyle = '#38bdf8';
    this.playerBullets.forEach((pb) => {
      ctx.fillRect(pb.x - 3, pb.y - 12, 6, 16);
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

    // Draw player
    drawPlayerSprite(ctx, this.config.playerSprite, this.playerX, this.playerY, this.config.playerColor, 50, this.config.customPlayerSkin);

    // Overlay for Start or Game Over
    if (this.state === 'start') {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.config.name || 'CORSA ARCADE 2D', w / 2, h / 2 - 80);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px monospace';
      ctx.fillText('Usa le Frecce Sinistra / Destra per sterzare', w / 2, h / 2 - 20);
      ctx.fillText('Schiva il traffico e accumula punti!', w / 2, h / 2 + 20);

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
