import { GameConfig, GameState } from '../types';
import { soundManager } from '../utils/audio';
import { drawThemeBackground } from '../utils/sprites';
import { getEffectiveLevelTheme } from '../utils/themes';

interface Bumper {
  x: number;
  y: number;
  radius: number;
  color: string;
}

export class FlipperEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  private animId: number = 0;
  private state: GameState = 'start';

  private ballX: number = 710;
  private ballY: number = 500;
  private ballVx: number = 0;
  private ballVy: number = 0;
  private ballRadius: number = 10;
  private ballInLauncher: boolean = true;
  private chuteTimer: number = 0;

  // Flippers (Symmetric resting & active angles)
  private leftFlipperAngle: number = 0.35;
  private rightFlipperAngle: number = Math.PI - 0.35;
  private leftActive: boolean = false;
  private rightActive: boolean = false;

  private score: number = 0;
  private lives: number = 3;
  private level: number = 1;
  private bumpers: Bumper[] = [];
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
    this.handleBlur = this.handleBlur.bind(this);
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
  }

  public start() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.state = 'start';
    this.lastTime = performance.now();
    this.initLevel();
    this.loop(this.lastTime);
  }

  public stop() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    cancelAnimationFrame(this.animId);
  }

  private handleBlur() {
    this.leftActive = false;
    this.rightActive = false;
    this.leftFlipperAngle = 0.35;
    this.rightFlipperAngle = Math.PI - 0.35;
    this.keys = {};
  }

  private handleVisibilityChange() {
    if (document.hidden) {
      this.leftActive = false;
      this.rightActive = false;
      this.leftFlipperAngle = 0.35;
      this.rightFlipperAngle = Math.PI - 0.35;
      this.keys = {};
    }
  }

  private initLevel() {
    this.bumpers = [];
    const levelData = this.config.levels?.[this.level];
    if (levelData?.enemies && levelData.enemies.length > 0) {
      levelData.enemies.forEach((e, idx) => {
        this.bumpers.push({
          x: e.x || (idx === 0 ? 300 : idx === 1 ? 480 : 390),
          y: e.y || (idx === 0 ? 220 : idx === 1 ? 220 : 150),
          radius: 28,
          color: e.color || this.config.enemyColor || '#eab308',
        });
      });
    } else {
      this.bumpers = [
        { x: 300, y: 220, radius: 28, color: '#eab308' },
        { x: 480, y: 220, radius: 28, color: '#eab308' },
        { x: 390, y: 150, radius: 28, color: '#ef4444' },
      ];
    }
    this.resetBall();
  }

  public setState(newState: GameState, startLevel: number = 1) {
    this.state = newState;
    this.leftActive = false;
    this.rightActive = false;
    this.leftFlipperAngle = 0.35;
    this.rightFlipperAngle = Math.PI - 0.35;
    this.keys = {};
    this.chuteTimer = 0;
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
    const levelData = this.config.levels?.[this.level];
    if (levelData?.enemies && levelData.enemies.length > 0) {
      this.bumpers = levelData.enemies.map((e, idx) => ({
        x: e.x || (idx === 0 ? 300 : idx === 1 ? 480 : 390),
        y: e.y || (idx === 0 ? 220 : idx === 1 ? 220 : 150),
        radius: 28,
        color: e.color || this.config.enemyColor || '#eab308',
      }));
    }
  }

  private resetBall() {
    this.ballInLauncher = true;
    this.ballX = 710;
    this.ballY = 500;
    this.ballVx = 0;
    this.ballVy = 0;
    this.chuteTimer = 0;
  }

  private launchBall() {
    if (!this.ballInLauncher) return;
    this.ballInLauncher = false;
    this.chuteTimer = 0;
    this.ballVx = 0;
    const speedMult = Math.max(0.1, this.config.speed || 1);
    // Guaranteed upward launch velocity to reach the top curve (y <= 110) regardless of speed slider
    this.ballVy = -Math.max(16 / speedMult, Math.sqrt(320 * speedMult));
    soundManager.playAction(this.config.actionSound, this.config.actionPitch);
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

    if (e.code === 'KeyZ' || e.code === 'KeyM' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
    }

    if (e.code === 'KeyZ') {
      this.leftActive = true;
    }
    if (e.code === 'KeyM') {
      this.rightActive = true;
    }

    this.keys[e.code] = true;
    this.keys[e.key] = true;

    if (this.state === 'start' && (e.key === ' ' || e.key === 'Enter' || e.code === 'KeyZ' || e.code === 'KeyM')) {
      this.setState('playing');
    } else if (this.state === 'playing') {
      if ((e.key === ' ' || e.key === 'ArrowUp' || e.code === 'ArrowUp' || e.key === 'w' || e.key === 'W') && this.ballInLauncher) {
        this.launchBall();
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    if (e.code === 'KeyZ') {
      this.leftActive = false;
    }
    if (e.code === 'KeyM') {
      this.rightActive = false;
    }
    this.keys[e.code] = false;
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

    const speedMult = Math.max(0.1, this.config.speed || 1);

    // Target angles for perfectly symmetric flippers (clamped step prevents oscillation)
    const leftRestAngle = 0.35;
    const rightRestAngle = Math.PI - 0.35;
    const targetLeftAngle = this.leftActive ? -0.40 : leftRestAngle;
    const targetRightAngle = this.rightActive ? Math.PI + 0.40 : rightRestAngle;

    const flipperStep = Math.min(1, 25 * dt);
    this.leftFlipperAngle += (targetLeftAngle - this.leftFlipperAngle) * flipperStep;
    this.rightFlipperAngle += (targetRightAngle - this.rightFlipperAngle) * flipperStep;

    if (Math.abs(targetLeftAngle - this.leftFlipperAngle) < 0.001) {
      this.leftFlipperAngle = targetLeftAngle;
    }
    if (Math.abs(targetRightAngle - this.rightFlipperAngle) < 0.001) {
      this.rightFlipperAngle = targetRightAngle;
    }

    if (this.ballInLauncher) {
      if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W'] || this.keys[' '] || this.keys['KeyZ'] || this.keys['KeyM']) {
        this.launchBall();
      }
      return;
    }

    // Gravity & Velocity
    const gravity = 15 * speedMult * speedMult;
    this.ballVy += gravity * dt;
    this.ballX += this.ballVx * speedMult * (dt * 60);
    this.ballY += this.ballVy * speedMult * (dt * 60);

    // Speed clamp to guarantee clean bounces and zero tunneling/compenetrations
    // (In the launching chute, allow full fixed launch impulse even at slow speed settings)
    const inLauncherChute = this.ballX >= 670 && this.ballX <= 750;
    const maxSpeed = inLauncherChute ? Math.max(22 * speedMult, 20 / speedMult) : 22 * speedMult;
    const curSpeed = Math.hypot(this.ballVx, this.ballVy);
    if (curSpeed > maxSpeed) {
      this.ballVx = (this.ballVx / curSpeed) * maxSpeed;
      this.ballVy = (this.ballVy / curSpeed) * maxSpeed;
    }

    // Right Launching Chute logic (x between 670 and 750)
    if (this.ballX >= 670 && this.ballX <= 750) {
      // Inside launcher chute
      if (this.ballY <= 110 && this.ballVy < 0) {
        // One-way gate at the top of launcher chute: enters top of play area
        this.ballX = 645;
        this.ballVx = -7 - Math.random() * 3;
        this.ballVy = -4 * speedMult;
        this.chuteTimer = 0;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      } else {
        this.chuteTimer += dt;
        // Walls of launcher chute
        if (this.ballX - this.ballRadius <= 670) {
          this.ballX = 670 + this.ballRadius;
          this.ballVx = -this.ballVx * 0.7;
        }
        if (this.ballX + this.ballRadius >= 750) {
          this.ballX = 750 - this.ballRadius;
          this.ballVx = -this.ballVx * 0.7;
        }
        if (this.ballY - this.ballRadius <= 70) {
          this.ballY = 70 + this.ballRadius;
          this.ballVy = -this.ballVy * 0.8;
        }
        // Closed bottom of launcher chute (y = 550) & anti-stuck parachute
        if (this.ballY + this.ballRadius >= 550 || this.chuteTimer > 2.5) {
          this.resetBall();
        }
      }
    } else {
      this.chuteTimer = 0;
      // Main Play Area (x between 80 and 670)
      const leftWallX = 80;
      const rightWallX = 670; // Divider wall

      if (this.ballX - this.ballRadius <= leftWallX) {
        this.ballX = leftWallX + this.ballRadius;
        this.ballVx = -this.ballVx * 0.8;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }
      if (this.ballX + this.ballRadius >= rightWallX && this.ballY > 120) {
        // Blocked by divider wall from y=120 down
        this.ballX = rightWallX - this.ballRadius;
        this.ballVx = -this.ballVx * 0.8;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }
      if (this.ballY - this.ballRadius <= 70) {
        this.ballY = 70 + this.ballRadius;
        this.ballVy = -this.ballVy * 0.8;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }

      // Funnels (sponde inclinate laterali nella parte bassa fino ai perni delle alette Z/M)
      // Left funnel: from left border (80, 420) to left flipper pivot (270, 510)
      this.resolveFunnelWall(80, 420, 270, 510, speedMult);

      // Right funnel: from launcher divider wall (670, 420) to right flipper pivot (510, 510)
      this.resolveFunnelWall(670, 420, 510, 510, speedMult);
    }

    // Bottom loss condition (ball falls past flippers y > 570 inside play area)
    if (this.ballY > 570 && this.ballX >= 80 && this.ballX < 670) {
      this.lives--;
      soundManager.playImpact('explosion', 0.8);
      if (this.lives <= 0) {
        this.state = 'gameover';
      } else {
        this.resetBall();
      }
    } else if (
      this.ballY > 570 ||
      this.ballY > this.canvas.height + this.ballRadius ||
      this.ballX < -this.ballRadius ||
      this.ballX > this.canvas.width + this.ballRadius ||
      !Number.isFinite(this.ballX) ||
      !Number.isFinite(this.ballY)
    ) {
      // Anti-stuck parachute: if ball exits lower/outer bounds without losing a life, reset to launch point
      this.resetBall();
    }

    // Circular Bumpers collision
    for (const b of this.bumpers) {
      const dist = Math.hypot(this.ballX - b.x, this.ballY - b.y);
      if (dist < this.ballRadius + b.radius) {
        const nx = (this.ballX - b.x) / dist;
        const ny = (this.ballY - b.y) / dist;
        this.ballX = b.x + nx * (this.ballRadius + b.radius);
        this.ballY = b.y + ny * (this.ballRadius + b.radius);

        const pushForce = 10 * speedMult;
        this.ballVx = nx * pushForce + (Math.random() - 0.5) * 2;
        this.ballVy = ny * pushForce - 3;

        this.score += this.config.enemyPoints ?? 100;
        soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
      }
    }

    // Left Flipper collision (pivot at 270, 510, length 100)
    const leftPivotX = 270;
    const leftPivotY = 510;
    const flipperLen = 100;
    const leftTipX = leftPivotX + Math.cos(this.leftFlipperAngle) * flipperLen;
    const leftTipY = leftPivotY + Math.sin(this.leftFlipperAngle) * flipperLen;

    const distToLeftSeg = this.distToSegment(this.ballX, this.ballY, leftPivotX, leftPivotY, leftTipX, leftTipY);
    if (distToLeftSeg <= this.ballRadius + 6) {
      this.ballY = leftPivotY - this.ballRadius - 12;
      this.ballVy = (-12 - (this.leftActive ? 7 : 0)) * speedMult;
      this.ballVx += (this.leftActive ? 7 : 3);
      soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
    }

    // Right Flipper collision (pivot at 510, 510, length 100)
    const rightPivotX = 510;
    const rightPivotY = 510;
    const rightTipX = rightPivotX + Math.cos(this.rightFlipperAngle) * flipperLen;
    const rightTipY = rightPivotY + Math.sin(this.rightFlipperAngle) * flipperLen;

    const distToRightSeg = this.distToSegment(this.ballX, this.ballY, rightPivotX, rightPivotY, rightTipX, rightTipY);
    if (distToRightSeg <= this.ballRadius + 6) {
      this.ballY = rightPivotY - this.ballRadius - 12;
      this.ballVy = (-12 - (this.rightActive ? 7 : 0)) * speedMult;
      this.ballVx -= (this.rightActive ? 7 : 3);
      soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
    }

    this.onUpdateStats(this.score, this.lives, this.level, this.state);
  }

  private distToSegment(x: number, y: number, x1: number, y1: number, x2: number, y2: number): number {
    const A = x - x1;
    const B = y - y1;
    const C = x2 - x1;
    const D = y2 - y1;
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;
    let xx, yy;
    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }
    return Math.hypot(x - xx, y - yy);
  }

  private resolveFunnelWall(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    speedMult: number
  ) {
    const wallThickness = 4;
    const minDist = this.ballRadius + wallThickness;

    const dxSeg = x2 - x1;
    const dySeg = y2 - y1;
    const len = Math.hypot(dxSeg, dySeg);
    if (len === 0) return;

    const tx = dxSeg / len;
    const ty = dySeg / len;

    // Upward surface normal pointing into the playfield
    let nx = ty;
    let ny = -tx;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }

    let t = ((this.ballX - x1) * dxSeg + (this.ballY - y1) * dySeg) / (len * len);
    t = Math.max(0, Math.min(1, t));

    const cx = x1 + t * dxSeg;
    const cy = y1 + t * dySeg;

    const dx = this.ballX - cx;
    const dy = this.ballY - cy;
    const dist = Math.hypot(dx, dy);
    const signedDist = dx * nx + dy * ny;

    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const withinXSpan = this.ballX >= minX && this.ballX <= maxX;
    const crossedBelowSlope =
      withinXSpan &&
      this.ballY >= Math.min(y1, y2) &&
      this.ballY <= y2 + this.ballRadius &&
      signedDist < minDist;

    if (dist < minDist || crossedBelowSlope) {
      let rnx = nx;
      let rny = ny;

      if (!crossedBelowSlope && t === 1 && signedDist < 0 && dist > 0.001) {
        rnx = dx / dist;
        rny = dy / dist;
      }

      this.ballX = cx + rnx * minDist;
      this.ballY = cy + rny * minDist;

      const vn = this.ballVx * rnx + this.ballVy * rny;
      if (vn < 0) {
        const restitution = 0.35;
        this.ballVx -= (1 + restitution) * vn * rnx;
        this.ballVy -= (1 + restitution) * vn * rny;

        // Keep ball rolling smoothly down the funnel toward the flipper pivot
        const vt = this.ballVx * tx + this.ballVy * ty;
        if (vt < 1.5 * speedMult && rny < -0.2) {
          this.ballVx += tx * 1.2 * speedMult;
          this.ballVy += ty * 1.2 * speedMult;
        }

        if (Math.abs(vn) > 1.5) {
          soundManager.playImpact(this.config.impactSound, this.config.impactPitch);
        }
      }
    }
  }

  private render() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, w, h);
    const levelTheme = getEffectiveLevelTheme(this.config, this.level);
    drawThemeBackground(ctx, levelTheme, w, h, this.timeElapsed);

    // Subtle shaded corner blocks beneath the lower funnels
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.beginPath();
    ctx.moveTo(80, 420);
    ctx.lineTo(270, 510);
    ctx.lineTo(270, 550);
    ctx.lineTo(80, 550);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(670, 420);
    ctx.lineTo(510, 510);
    ctx.lineTo(510, 550);
    ctx.lineTo(670, 550);
    ctx.closePath();
    ctx.fill();

    // Pinball Cabinet Boundaries & Lower Funnel Walls (to Z and M pivots)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(80, 70);
    ctx.lineTo(80, 420);
    ctx.lineTo(270, 510); // Left funnel wall -> left flipper pivot (Z)
    ctx.moveTo(670, 420);
    ctx.lineTo(510, 510); // Right funnel wall -> right flipper pivot (M)
    ctx.stroke();

    // Highlighted top edges on both lower funnel slopes
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(80, 420);
    ctx.lineTo(270, 510);
    ctx.moveTo(670, 420);
    ctx.lineTo(510, 510);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';

    // Top arch spanning across main play area (from x=80 to x=640, center at 360, radius 280)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(360, 70, 280, Math.PI, 0, false);
    ctx.stroke();

    // Right Launching Chute (corridoio verticale dedicato sul bordo destro, da x=670 a 750)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Divider wall between main play area and launching chute
    ctx.moveTo(670, 120);
    ctx.lineTo(670, 550);
    // Outer right wall of launching chute
    ctx.moveTo(750, 70);
    ctx.lineTo(750, 550);
    // Closed bottom floor of launching chute
    ctx.moveTo(670, 550);
    ctx.lineTo(750, 550);
    ctx.stroke();

    // One-way gate indicator at the top of the launching chute (y around 70-120)
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(670, 95);
    ctx.lineTo(690, 85);
    ctx.stroke();

    // Bumpers
    this.bumpers.forEach((b) => {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Inner ring
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Left Flipper (pivot at 270, 510, length 100)
    ctx.save();
    ctx.translate(270, 510);
    ctx.rotate(this.leftFlipperAngle);
    ctx.fillStyle = this.config.playerColor;
    ctx.fillRect(0, -11, 100, 22);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, -11, 100, 22);
    ctx.restore();

    // Right Flipper (pivot at 510, 510, length 100)
    ctx.save();
    ctx.translate(510, 510);
    ctx.rotate(this.rightFlipperAngle);
    ctx.fillStyle = this.config.playerColor;
    ctx.fillRect(0, -11, 100, 22);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, -11, 100, 22);
    ctx.restore();

    // Ball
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

      ctx.fillStyle = '#f472b6';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.config.name || 'FLIPPER PINBALL', w / 2, h / 2 - 80);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '18px monospace';
      ctx.fillText('Z = Aletta SX, M = Aletta DX', w / 2, h / 2 - 20);
      ctx.fillText('Premi SPAZIO o FRECCIA SU per lanciare la pallina', w / 2, h / 2 + 20);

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
