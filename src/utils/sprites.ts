import { PlayerSpriteType, EnemySpriteType, ThemeType, CollectibleObjectType } from '../types';
import { getSolidColorHex } from './themes';

const enemySkinImageCache = new Map<string, HTMLImageElement>();

export function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  type: PlayerSpriteType,
  x: number,
  y: number,
  color: string,
  size: number = 40,
  customSkin?: string
) {
  ctx.save();
  ctx.translate(x, y);

  if (customSkin) {
    let img = playerSkinImageCache.get(customSkin);
    if (!img) {
      img = new Image();
      img.src = customSkin;
      playerSkinImageCache.set(customSkin, img);
    }
    ctx.imageSmoothingEnabled = false;
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(-size / 2, -size / 2, size, size);
    }
    ctx.restore();
    return;
  }

  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;

  switch (type) {
    case 'car':
      // Racing car top-down
      ctx.fillRect(-size / 3, -size / 2, (size * 2) / 3, size);
      ctx.fillStyle = '#111';
      // Wheels
      ctx.fillRect(-size / 2 - 4, -size / 3, 5, size / 3);
      ctx.fillRect(size / 2 - 1, -size / 3, 5, size / 3);
      ctx.fillRect(-size / 2 - 4, size / 6, 5, size / 3);
      ctx.fillRect(size / 2 - 1, size / 6, 5, size / 3);
      // Windshield
      ctx.fillStyle = '#8be9fd';
      ctx.fillRect(-size / 4, -size / 6, size / 2, size / 4);
      break;

    case 'laser_crosshair':
    case 'park_crosshair':
      // Crosshair / Sight
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-size * 0.7, 0);
      ctx.lineTo(size * 0.7, 0);
      ctx.moveTo(0, -size * 0.7);
      ctx.lineTo(0, size * 0.7);
      ctx.stroke();
      ctx.fillStyle = '#ff5555';
      ctx.fillRect(-2, -2, 4, 4);
      break;

    case 'knight':
      // Knight helmet
      ctx.fillStyle = color;
      ctx.fillRect(-size / 3, -size / 2, (size * 2) / 3, size * 0.8);
      ctx.fillStyle = '#333';
      ctx.fillRect(-size / 4, -size / 6, size / 2, size / 6); // visor
      ctx.fillStyle = '#silver';
      ctx.fillRect(-size / 3 - 2, -size / 2 - 6, (size * 2) / 3 + 4, 6);
      break;

    case 'spaceship':
      // Spaceship triangle pointing up
      ctx.beginPath();
      ctx.moveTo(0, -size / 2);
      ctx.lineTo(size / 2, size / 2);
      ctx.lineTo(0, size / 3);
      ctx.lineTo(-size / 2, size / 2);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
      // Cockpit
      ctx.fillStyle = '#8be9fd';
      ctx.beginPath();
      ctx.arc(0, 0, size / 6, 0, Math.PI * 2);
      ctx.fill();
      // Engine flame
      ctx.fillStyle = '#ffb86c';
      ctx.fillRect(-size / 6, size / 2, size / 3, size / 4);
      break;

    case 'ninja':
      // Ninja head
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Headband / eyes
      ctx.fillStyle = '#111';
      ctx.fillRect(-size / 2, -size / 6, size, size / 3);
      ctx.fillStyle = '#ff5555';
      ctx.fillRect(-size / 4, -size / 10, size / 6, size / 6);
      ctx.fillRect(size / 12, -size / 10, size / 6, size / 6);
      break;

    // --- NUOVI SPRITE PERSONAGGIO ---
    case 'robot':
      // Mecha Robot
      // Head chassis
      ctx.fillStyle = color;
      ctx.fillRect(-size / 2.8, -size / 2.2, (size * 2) / 2.8, size * 0.75);
      ctx.strokeRect(-size / 2.8, -size / 2.2, (size * 2) / 2.8, size * 0.75);
      // Antenna on top
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-2, -size / 1.7, 4, size / 4);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -size / 1.7, 4, 0, Math.PI * 2);
      ctx.fill();
      // Glowing Cyan Visor Eyes
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(-size / 4, -size / 4, size / 2, size / 5);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1;
      ctx.strokeRect(-size / 4, -size / 4, size / 2, size / 5);
      // Mouth grille
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-size / 5, size / 10, size / 2.5, 4);
      // Ear bolts
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-size / 2.3, -size / 5, 4, size / 3);
      ctx.fillRect(size / 2.3 - 4, -size / 5, 4, size / 3);
      break;

    case 'submarine':
      // Deep-sea Submarine
      // Main oval hull
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, size / 2, size / 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Conning tower (turret)
      ctx.fillRect(-size / 6, -size / 2, size / 3, size / 4);
      // Periscope
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-2, -size / 1.6, 4, size / 5);
      ctx.fillRect(-2, -size / 1.6, size / 6, 4);
      // Glowing porthole window
      ctx.fillStyle = '#67e8f9';
      ctx.beginPath();
      ctx.arc(-size / 8, 0, size / 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Propeller at stern
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(size / 2 - 2, -size / 5, 4, (size * 2) / 5);
      break;

    case 'wizard':
      // Arcane Wizard
      // Pointed Hat
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-size / 2.2, -size / 8);
      ctx.lineTo(0, -size / 1.4);
      ctx.lineTo(size / 2.2, -size / 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hat Brim
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-size / 1.8, -size / 8, size * 1.1, 5);
      // Face / Eyes
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-size / 6, size / 12, 3, 0, Math.PI * 2);
      ctx.arc(size / 6, size / 12, 3, 0, Math.PI * 2);
      ctx.fill();
      // Long White Beard
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-size / 3, size / 8);
      ctx.lineTo(0, size / 1.8);
      ctx.lineTo(size / 3, size / 8);
      ctx.closePath();
      ctx.fill();
      break;

    case 'hoverbike':
      // Sci-Fi Hoverbike Speeder
      // Main Chassis
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-size / 2, 0);
      ctx.lineTo(-size / 4, -size / 3);
      ctx.lineTo(size / 3, -size / 4);
      ctx.lineTo(size / 2, size / 8);
      ctx.lineTo(-size / 3, size / 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Front Windshield
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-size / 6, -size / 2.8, size / 4, size / 5);
      // Dual Hover Thruster Pads
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-size / 2.5, size / 4, size / 4, 6);
      ctx.fillRect(size / 8, size / 4, size / 4, 6);
      // Ion Blue Glow
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(-size / 2.8, size / 4 + 6, size / 3.5, 4);
      ctx.fillRect(size / 9, size / 4 + 6, size / 3.5, 4);
      break;

    default:
      ctx.fillRect(-size / 2, -size / 2, size, size);
      break;
  }
  ctx.restore();
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  type: EnemySpriteType,
  x: number,
  y: number,
  color: string,
  size: number = 40,
  customEnemySprite?: string
) {
  ctx.save();
  ctx.translate(x, y);

  if (customEnemySprite) {
    let img = enemySkinImageCache.get(customEnemySprite);
    if (!img) {
      img = new Image();
      img.src = customEnemySprite;
      enemySkinImageCache.set(customEnemySprite, img);
    }
    ctx.imageSmoothingEnabled = false;
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(-size / 2, -size / 2, size, size);
    }
    ctx.restore();
    return;
  }

  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;

  switch (type) {
    case 'duck':
      // Mechanical duck
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Beak
      ctx.fillStyle = '#ffb86c';
      ctx.fillRect(size / 2 - 4, -size / 6, size / 3, size / 3);
      break;

    case 'jar':
      // Arcade Jar / Can
      ctx.fillStyle = color;
      ctx.fillRect(-size / 3, -size / 2, (size * 2) / 3, size);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CAN', 0, 4);
      break;

    case 'alien':
      // Classic Invader Alien
      ctx.fillStyle = color;
      ctx.fillRect(-size / 2, -size / 3, size, (size * 2) / 3);
      ctx.fillStyle = '#000';
      ctx.fillRect(-size / 3, -size / 6, size / 4, size / 4);
      ctx.fillRect(size / 12, -size / 6, size / 4, size / 4);
      break;

    case 'dragon':
      // Dragon head
      ctx.beginPath();
      ctx.moveTo(-size / 2, -size / 2);
      ctx.lineTo(size / 2, 0);
      ctx.lineTo(-size / 2, size / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff5555';
      ctx.fillRect(-size / 4, -size / 4, 6, 6);
      break;

    case 'drone':
      // Drone
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, size / 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Rotating blades
      ctx.strokeStyle = '#8be9fd';
      ctx.beginPath();
      ctx.moveTo(-size / 2, -size / 2);
      ctx.lineTo(size / 2, size / 2);
      ctx.stroke();
      break;

    case 'asteroid':
      // Jagged asteroid rock
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-size / 2, -size / 4);
      ctx.lineTo(-size / 4, -size / 2);
      ctx.lineTo(size / 3, -size / 2.5);
      ctx.lineTo(size / 2, size / 4);
      ctx.lineTo(size / 4, size / 2);
      ctx.lineTo(-size / 3, size / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'racing_car':
      // Top-down Enemy Racing Car
      ctx.fillStyle = color;
      ctx.fillRect(-size / 3, -size / 2, (size * 2) / 3, size);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-size / 3, -size / 2, (size * 2) / 3, size);

      // 4 Wheels
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-size / 2 - 3, -size / 2 + 4, 5, size / 3.5);
      ctx.fillRect(size / 3 - 2, -size / 2 + 4, 5, size / 3.5);
      ctx.fillRect(-size / 2 - 3, size / 6, 5, size / 3.5);
      ctx.fillRect(size / 3 - 2, size / 6, 5, size / 3.5);

      // Windshield & roof
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-size / 4, -size / 6, size / 2, size / 4);
      ctx.strokeStyle = '#38bdf8';
      ctx.strokeRect(-size / 4, -size / 6, size / 2, size / 4);

      // Front Headlights
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-size / 4, -size / 2 + 1, 6, 4);
      ctx.fillRect(size / 4 - 6, -size / 2 + 1, 6, 4);

      // Rear Spoiler
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-size / 3 - 2, size / 2 - 4, (size * 2) / 3 + 4, 4);
      break;

    // --- NUOVI SPRITE NEMICI ---
    case 'skull':
      // Spectral Skull
      ctx.fillStyle = color;
      // Cranium
      ctx.beginPath();
      ctx.arc(0, -size / 8, size / 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Jaw
      ctx.fillRect(-size / 4, size / 6, size / 2, size / 3);
      ctx.strokeRect(-size / 4, size / 6, size / 2, size / 3);
      // Hollow Eyes
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(-size / 5, -size / 10, size / 7, 0, Math.PI * 2);
      ctx.arc(size / 5, -size / 10, size / 7, 0, Math.PI * 2);
      ctx.fill();
      // Glowing eye embers
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-size / 5 - 1.5, -size / 10 - 1.5, 3, 3);
      ctx.fillRect(size / 5 - 1.5, -size / 10 - 1.5, 3, 3);
      // Teeth
      ctx.fillStyle = '#ffffff';
      for (let t = -3; t <= 3; t += 2) {
        ctx.fillRect(t * 3 - 1.5, size / 4, 2.5, 6);
      }
      break;

    case 'shark':
      // Robotic Shark
      ctx.fillStyle = color;
      // Torpedo Body
      ctx.beginPath();
      ctx.moveTo(-size / 2, 0);
      ctx.quadraticCurveTo(-size / 4, -size / 3, size / 4, -size / 4);
      ctx.lineTo(size / 2, 0);
      ctx.quadraticCurveTo(size / 4, size / 3, -size / 2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Dorsal Fin
      ctx.beginPath();
      ctx.moveTo(-size / 10, -size / 3.5);
      ctx.lineTo(size / 12, -size / 1.7);
      ctx.lineTo(size / 5, -size / 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Menacing Red Eye
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-size / 3, -size / 12, 3, 0, Math.PI * 2);
      ctx.fill();
      // Sharp Shark Teeth
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 4; s++) {
        ctx.beginPath();
        ctx.moveTo(-size / 2 + s * 4, 2);
        ctx.lineTo(-size / 2 + s * 4 + 2, 7);
        ctx.lineTo(-size / 2 + s * 4 + 4, 2);
        ctx.fill();
      }
      break;

    case 'cyclops':
      // One-Eyed Cyclops Monster
      ctx.fillStyle = color;
      // Head
      ctx.beginPath();
      ctx.arc(0, 0, size / 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Horn on top
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-size / 7, -size / 2.4);
      ctx.lineTo(0, -size / 1.5);
      ctx.lineTo(size / 7, -size / 2.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Giant Central Eye Sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -size / 14, size / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing Iris & Pupil
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, -size / 14, size / 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(0, -size / 14, size / 14, 0, Math.PI * 2);
      ctx.fill();
      // Grimacing mouth with fangs
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(-size / 4, size / 6, size / 2, size / 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-size / 5, size / 6, 4, 5);
      ctx.fillRect(size / 5 - 4, size / 6, 4, 5);
      break;

    case 'bomb':
      // Mechanical Naval Bomb / Mine
      ctx.fillStyle = color;
      // Spherical shell
      ctx.beginPath();
      ctx.arc(0, 0, size / 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Contact Spikes
      ctx.fillStyle = '#64748b';
      for (let a = 0; a < 8; a++) {
        const rad = (a * Math.PI) / 4;
        const sx = Math.cos(rad) * (size / 2.2);
        const sy = Math.sin(rad) * (size / 2.2);
        ctx.fillRect(sx - 2, sy - 2, 4, 4);
      }
      // Top Fuse cap
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-4, -size / 2 - 4, 8, 5);
      // Sizzling Fuse & Spark
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -size / 2 - 4);
      ctx.quadraticCurveTo(6, -size / 1.7, 2, -size / 1.5);
      ctx.stroke();
      // Spark
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(2, -size / 1.5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(2, -size / 1.5, 2, 0, Math.PI * 2);
      ctx.fill();
      break;

    default:
      ctx.fillRect(-size / 2, -size / 2, size, size);
      break;
  }
  ctx.restore();
}

export function drawObjectSprite(
  ctx: CanvasRenderingContext2D,
  type: CollectibleObjectType | string,
  x: number,
  y: number,
  size: number = 24
) {
  ctx.save();
  ctx.translate(x, y);

  switch (type) {
    case 'coin':
      // 3D Golden Arcade Coin
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Inner rim
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, size / 2.8, 0, Math.PI * 2);
      ctx.fill();
      // Star / Emboss in center
      ctx.fillStyle = '#d97706';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', 0, 0);
      break;

    case 'star':
      // Shimmering Golden Star
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        ctx.lineTo(
          Math.cos(((18 + i * 72) * Math.PI) / 180) * (size / 1.8),
          -Math.sin(((18 + i * 72) * Math.PI) / 180) * (size / 1.8)
        );
        ctx.lineTo(
          Math.cos(((54 + i * 72) * Math.PI) / 180) * (size / 3.8),
          -Math.sin(((54 + i * 72) * Math.PI) / 180) * (size / 3.8)
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Shiny core
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(0, 0, size / 6, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'gem':
      // Cut Faceted Gemstone (Cyan / Emerald)
      ctx.fillStyle = '#06b6d4';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-size / 2.2, -size / 6);
      ctx.lineTo(-size / 4, -size / 2.2);
      ctx.lineTo(size / 4, -size / 2.2);
      ctx.lineTo(size / 2.2, -size / 6);
      ctx.lineTo(0, size / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner facet shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.moveTo(-size / 4, -size / 2.2);
      ctx.lineTo(0, -size / 6);
      ctx.lineTo(size / 4, -size / 2.2);
      ctx.closePath();
      ctx.fill();
      break;

    case 'heart_item':
      // Extra Life Heart Power-up
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const topY = -size / 5;
      ctx.moveTo(0, size / 2.2);
      ctx.bezierCurveTo(-size / 1.8, size / 8, -size / 1.8, topY, -size / 4, topY);
      ctx.bezierCurveTo(-size / 8, topY, 0, topY + 4, 0, 0);
      ctx.bezierCurveTo(0, topY + 4, size / 8, topY, size / 4, topY);
      ctx.bezierCurveTo(size / 1.8, topY, size / 1.8, size / 8, 0, size / 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glossy highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.beginPath();
      ctx.arc(-size / 4, topY + 3, 3, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'shield_item':
      // Energy Shield Orb
      ctx.fillStyle = 'rgba(14, 165, 233, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Center Crest
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(0, -size / 3);
      ctx.lineTo(size / 3.5, -size / 5);
      ctx.lineTo(size / 4, size / 4);
      ctx.lineTo(0, size / 2.8);
      ctx.lineTo(-size / 4, size / 4);
      ctx.lineTo(-size / 3.5, -size / 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
      break;

    case 'bonus':
      // Mystery Gift Box / Cube
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-size / 2.2, -size / 2.2, (size * 2) / 2.2, (size * 2) / 2.2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-size / 2.2, -size / 2.2, (size * 2) / 2.2, (size * 2) / 2.2);
      // Red Ribbon
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-2, -size / 2.2, 4, (size * 2) / 2.2);
      ctx.fillRect(-size / 2.2, -2, (size * 2) / 2.2, 4);
      break;

    case 'spikes':
      // Hazard Spikes
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      for (let k = -1; k <= 1; k++) {
        const kx = (k * size) / 3;
        ctx.beginPath();
        ctx.moveTo(kx - size / 6, size / 2.2);
        ctx.lineTo(kx, -size / 2.2);
        ctx.lineTo(kx + size / 6, size / 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;

    case 'dot':
    default:
      // Glowing Pacman/Maze Dot
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, 0, size / 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1;
      ctx.stroke();
      break;
  }

  ctx.restore();
}

interface RandomStar {
  xFrac: number;
  yFrac: number;
  size: number;
  color: string;
  twinkleSpeed: number;
  twinklePhase: number;
  driftSpeed: number;
  hasCrossFlare: boolean;
}

const STAR_COLORS = ['#ffffff', '#e0f2fe', '#fef08a', '#bae6fd', '#ddd6fe', '#fbcfe8'];

const RANDOM_STARFIELD: RandomStar[] = Array.from({ length: 165 }, () => {
  const sizeRand = Math.random();
  const size = sizeRand > 0.92 ? 2.8 : sizeRand > 0.72 ? 2.0 : sizeRand > 0.35 ? 1.4 : 1.0;
  return {
    xFrac: Math.random(),
    yFrac: Math.random(),
    size,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    twinkleSpeed: 0.0012 + Math.random() * 0.0038,
    twinklePhase: Math.random() * Math.PI * 2,
    driftSpeed: 0.004 + Math.random() * 0.018,
    hasCrossFlare: sizeRand > 0.92,
  };
});

const RANDOM_SHOOTING_SEEDS = Array.from({ length: 3 }, () => ({
  offsetMs: Math.random() * 9000,
  periodMs: 5500 + Math.random() * 6000,
  startXFrac: 0.15 + Math.random() * 0.75,
  startYFrac: 0.05 + Math.random() * 0.4,
  angle: 0.35 + Math.random() * 0.45,
}));

const playerSkinImageCache = new Map<string, HTMLImageElement>();
const customImageCache = new Map<string, HTMLImageElement>();

export function drawThemeBackground(
  ctx: CanvasRenderingContext2D,
  theme: ThemeType | string,
  width: number,
  height: number,
  time: number
) {
  ctx.save();

  if (typeof theme === 'string' && (theme.startsWith('custom:') || theme.startsWith('data:image/'))) {
    const dataUrl = theme.startsWith('custom:') ? theme.slice(7) : theme;
    let img = customImageCache.get(dataUrl);
    if (!img) {
      img = new Image();
      img.src = dataUrl;
      customImageCache.set(dataUrl, img);
    }
    ctx.imageSmoothingEnabled = false;
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, width, height);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
    return;
  }

  const solidHex = getSolidColorHex(theme);
  if (solidHex) {
    ctx.fillStyle = solidHex;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    return;
  }

  switch (theme) {
    case 'black': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'starry_sky': {
      // Deep cosmic black-indigo backdrop
      const skyGrad = ctx.createLinearGradient(0, 0, width * 0.3, height);
      skyGrad.addColorStop(0, '#010208');
      skyGrad.addColorStop(0.5, '#040714');
      skyGrad.addColorStop(1, '#02030b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle random Milky Way stardust glow
      const dustGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        20,
        width * 0.5,
        height * 0.45,
        width * 0.65
      );
      dustGlow.addColorStop(0, 'rgba(56, 189, 248, 0.07)');
      dustGlow.addColorStop(0.5, 'rgba(99, 102, 241, 0.04)');
      dustGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = dustGlow;
      ctx.fillRect(0, 0, width, height);

      // Randomized twinkling stars
      for (let i = 0; i < RANDOM_STARFIELD.length; i++) {
        const star = RANDOM_STARFIELD[i];
        const sx = (star.xFrac * width + time * star.driftSpeed) % width;
        const sy = (star.yFrac * height + time * star.driftSpeed * 0.35) % height;
        const alpha = 0.28 + 0.72 * Math.abs(Math.sin(time * star.twinkleSpeed + star.twinklePhase));

        ctx.fillStyle = star.color;
        ctx.globalAlpha = alpha;

        if (star.hasCrossFlare) {
          ctx.fillRect(sx - 3, sy, 7, 1);
          ctx.fillRect(sx, sy - 3, 1, 7);
          ctx.fillRect(sx - 1, sy - 1, 3, 3);
        } else {
          ctx.fillRect(sx, sy, star.size, star.size);
        }
      }

      // Occasional random shooting stars
      ctx.globalAlpha = 1.0;
      for (let s = 0; s < RANDOM_SHOOTING_SEEDS.length; s++) {
        const seed = RANDOM_SHOOTING_SEEDS[s];
        const cycle = (time + seed.offsetMs) % seed.periodMs;
        if (cycle < 650) {
          const prog = cycle / 650;
          const dist = prog * 260;
          const headX = seed.startXFrac * width - Math.cos(seed.angle) * dist;
          const headY = seed.startYFrac * height + Math.sin(seed.angle) * dist;
          const tailX = headX + Math.cos(seed.angle) * 55;
          const tailY = headY - Math.sin(seed.angle) * 55;

          const shootGrad = ctx.createLinearGradient(headX, headY, tailX, tailY);
          shootGrad.addColorStop(0, `rgba(255, 255, 255, ${1 - prog * 0.7})`);
          shootGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
          ctx.strokeStyle = shootGrad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(headX, headY);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1.0;
      break;
    }

    case 'space': {
      // Deep Space Galactic Gradient
      const grad = ctx.createLinearGradient(0, 0, width * 0.5, height);
      grad.addColorStop(0, '#02010a');
      grad.addColorStop(0.5, '#0b0420');
      grad.addColorStop(1, '#160838');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Cyan Nebula Cloud
      const nebula1 = ctx.createRadialGradient(
        width * 0.25 + Math.sin(time * 0.0003) * 30,
        height * 0.35 + Math.cos(time * 0.0004) * 20,
        10,
        width * 0.25,
        height * 0.35,
        280
      );
      nebula1.addColorStop(0, 'rgba(6, 182, 212, 0.16)');
      nebula1.addColorStop(0.5, 'rgba(59, 130, 246, 0.08)');
      nebula1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebula1;
      ctx.fillRect(0, 0, width, height);

      // Magenta Nebula Cloud
      const nebula2 = ctx.createRadialGradient(
        width * 0.72 + Math.cos(time * 0.0003) * 25,
        height * 0.65 + Math.sin(time * 0.0004) * 20,
        10,
        width * 0.72,
        height * 0.65,
        320
      );
      nebula2.addColorStop(0, 'rgba(217, 70, 239, 0.15)');
      nebula2.addColorStop(0.6, 'rgba(147, 51, 234, 0.07)');
      nebula2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebula2;
      ctx.fillRect(0, 0, width, height);

      // Distant Ringed Gas Giant Planet
      const px = width * 0.82;
      const py = height * 0.22;
      const pr = 48;
      // Atmosphere Glow
      const planetHalo = ctx.createRadialGradient(px, py, pr * 0.8, px, py, pr * 1.5);
      planetHalo.addColorStop(0, 'rgba(168, 85, 247, 0.25)');
      planetHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = planetHalo;
      ctx.beginPath();
      ctx.arc(px, py, pr * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Planet Body
      const planetGrad = ctx.createRadialGradient(px - 14, py - 14, 5, px, py, pr);
      planetGrad.addColorStop(0, '#c084fc');
      planetGrad.addColorStop(0.4, '#7e22ce');
      planetGrad.addColorStop(0.85, '#3b0764');
      planetGrad.addColorStop(1, '#0f051d');
      ctx.fillStyle = planetGrad;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      // Planet Rings (Back and Front)
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-Math.PI / 6);
      ctx.scale(1, 0.26);
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.45)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, pr * 1.75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(233, 213, 255, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, pr * 1.9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Twinkling Multi-layer Starfield
      for (let i = 0; i < 65; i++) {
        const sx = (i * 139.9 + time * 0.02 * ((i % 4) + 1)) % width;
        const sy = (i * 91.7 + time * 0.01 * ((i % 2) + 1)) % height;
        const size = i % 3 === 0 ? 2.5 : i % 2 === 0 ? 1.8 : 1.2;
        const pulse = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.002 + i * 1.7));
        ctx.fillStyle = i % 5 === 0 ? '#67e8f9' : i % 7 === 0 ? '#f472b6' : '#ffffff';
        ctx.globalAlpha = pulse;

        if (size > 2.2) {
          ctx.fillRect(sx - 2, sy, 5, 1);
          ctx.fillRect(sx, sy - 2, 1, 5);
        } else {
          ctx.fillRect(sx, sy, size, size);
        }
      }
      ctx.globalAlpha = 1.0;
      break;
    }

    case 'retro': {
      // Synthwave / 80s Sunset Gradient
      const horizonY = height * 0.62;
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#0a031a');
      skyGrad.addColorStop(0.35, '#3b0764');
      skyGrad.addColorStop(0.65, '#86198f');
      skyGrad.addColorStop(0.9, '#db2777');
      skyGrad.addColorStop(1, '#f97316');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY);

      // Twinkling retro stars in upper sky
      for (let i = 0; i < 35; i++) {
        const sx = (i * 153.2) % width;
        const sy = (i * 61.3) % (horizonY - 80);
        const alpha = 0.3 + 0.7 * Math.abs(Math.sin(time * 0.003 + i));
        ctx.fillStyle = '#fdf4ff';
        ctx.globalAlpha = alpha;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.globalAlpha = 1.0;

      // Giant 80s Retrowave Sun
      const sunX = width * 0.5;
      const sunY = horizonY;
      const sunR = 75;

      ctx.save();
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, Math.PI, 0, false);
      ctx.closePath();
      const sunGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY);
      sunGrad.addColorStop(0, '#fef08a');
      sunGrad.addColorStop(0.4, '#f59e0b');
      sunGrad.addColorStop(0.75, '#ec4899');
      sunGrad.addColorStop(1, '#9333ea');
      ctx.fillStyle = sunGrad;
      ctx.fill();

      // Horizontal scanline cuts across sun
      const numCuts = 7;
      for (let c = 0; c < numCuts; c++) {
        const cutY = sunY - (c / numCuts) * (sunR * 0.85) - 4;
        const cutThickness = 2 + c * 0.8;
        ctx.fillStyle = '#20053b';
        ctx.fillRect(sunX - sunR - 10, cutY, (sunR + 10) * 2, cutThickness);
      }
      ctx.restore();

      // Mountain Range Silhouettes with Neon Edges
      ctx.fillStyle = '#17062e';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      const peaks = [
        [0, horizonY - 20],
        [80, horizonY - 60],
        [160, horizonY - 35],
        [240, horizonY - 75],
        [320, horizonY - 45],
        [400, horizonY - 20],
        [480, horizonY - 55],
        [560, horizonY - 85],
        [640, horizonY - 40],
        [720, horizonY - 65],
        [800, horizonY - 25],
      ];
      peaks.forEach(([px, py]) => ctx.lineTo(px, py));
      ctx.lineTo(width, horizonY);
      ctx.closePath();
      ctx.fill();

      // Mountain glowing neon crest line
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      peaks.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Perspective 3D Neon Outrun Grid Floor
      const floorGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      floorGrad.addColorStop(0, '#090117');
      floorGrad.addColorStop(1, '#240046');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Horizon glow line
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Vanishing perspective vertical lines
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
      ctx.lineWidth = 1.5;
      const numLines = 18;
      for (let i = -numLines; i <= numLines; i++) {
        const bottomX = width * 0.5 + i * 45;
        ctx.beginPath();
        ctx.moveTo(width * 0.5 + i * 4, horizonY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
      }

      // Moving horizontal grid lines
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.5)';
      ctx.lineWidth = 1.5;
      const speed = (time * 0.0008) % 1;
      for (let j = 0; j < 9; j++) {
        const progress = (j / 9 + speed) % 1;
        const lineY = horizonY + Math.pow(progress, 2.2) * (height - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, lineY);
        ctx.lineTo(width, lineY);
        ctx.stroke();
      }
      break;
    }

    case 'medieval': {
      // Dark Gothic Night Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.55);
      skyGrad.addColorStop(0, '#020617');
      skyGrad.addColorStop(0.5, '#0f172a');
      skyGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height * 0.55);

      // Ethereal Crescent Moon & Glow
      const mx = width * 0.78;
      const my = 85;
      const moonHalo = ctx.createRadialGradient(mx, my, 20, mx, my, 75);
      moonHalo.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
      moonHalo.addColorStop(0.5, 'rgba(254, 240, 138, 0.1)');
      moonHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(mx, my, 75, 0, Math.PI * 2);
      ctx.fill();

      // Crescent Moon Body
      ctx.save();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(mx, my, 26, 0, Math.PI * 2);
      ctx.fill();
      // Mask for crescent
      ctx.fillStyle = '#0a1020';
      ctx.beginPath();
      ctx.arc(mx - 9, my - 6, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Drifting Night Fog / Clouds
      ctx.fillStyle = 'rgba(51, 65, 85, 0.2)';
      const cloudOffset = (time * 0.015) % width;
      for (let c = -1; c < 2; c++) {
        const cx = cloudOffset + c * width;
        ctx.beginPath();
        ctx.ellipse(cx + 200, 75, 160, 35, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 500, 110, 190, 42, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant Fortress Towers & Battlements Silhouette
      const wallTop = height * 0.42;
      ctx.fillStyle = '#090e17';
      // Left tower
      ctx.fillRect(60, wallTop - 110, 90, 160);
      // Tower roof spire
      ctx.beginPath();
      ctx.moveTo(45, wallTop - 110);
      ctx.lineTo(105, wallTop - 165);
      ctx.lineTo(165, wallTop - 110);
      ctx.closePath();
      ctx.fill();

      // Right tower
      ctx.fillRect(width - 150, wallTop - 110, 90, 160);
      ctx.beginPath();
      ctx.moveTo(width - 165, wallTop - 110);
      ctx.lineTo(width - 105, wallTop - 165);
      ctx.lineTo(width - 45, wallTop - 110);
      ctx.closePath();
      ctx.fill();

      // Center castle ramparts with battlements (crenellations)
      ctx.fillRect(0, wallTop, width, height - wallTop);
      const merlonW = 32;
      const merlonH = 18;
      for (let bx = 160; bx < width - 160; bx += merlonW * 2) {
        ctx.fillRect(bx, wallTop - merlonH, merlonW, merlonH);
      }

      // Stone Wall Texture & Masonry Blocks
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      const bH = 34;
      const bW = 68;
      for (let row = 0; row < (height - wallTop) / bH + 1; row++) {
        const yPos = wallTop + row * bH;
        ctx.beginPath();
        ctx.moveTo(0, yPos);
        ctx.lineTo(width, yPos);
        ctx.stroke();

        const offset = (row % 2) * (bW / 2);
        for (let col = -1; col < width / bW + 1; col++) {
          const xPos = col * bW + offset;
          ctx.beginPath();
          ctx.moveTo(xPos, yPos);
          ctx.lineTo(xPos, yPos + bH);
          ctx.stroke();
        }
      }

      // 2 Medieval Wall Torches with Animated Flickering Flames
      const torches = [105, width - 105];
      torches.forEach((tx) => {
        const ty = wallTop + 65;
        // Iron bracket
        ctx.fillStyle = '#475569';
        ctx.fillRect(tx - 4, ty + 10, 8, 25);
        ctx.fillRect(tx - 12, ty + 6, 24, 6);

        // Torch Warm Ambient Glow
        const flameGlow = ctx.createRadialGradient(tx, ty, 5, tx, ty, 50);
        flameGlow.addColorStop(0, 'rgba(251, 146, 60, 0.4)');
        flameGlow.addColorStop(0.6, 'rgba(245, 158, 11, 0.15)');
        flameGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = flameGlow;
        ctx.beginPath();
        ctx.arc(tx, ty, 50, 0, Math.PI * 2);
        ctx.fill();

        // Flickering Flame Particles
        const flicker = Math.sin(time * 0.02 + tx) * 4;
        const flameH = 22 + Math.cos(time * 0.015) * 5;
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.moveTo(tx - 9, ty + 6);
        ctx.quadraticCurveTo(tx - 11, ty - flameH * 0.6, tx + flicker, ty - flameH);
        ctx.quadraticCurveTo(tx + 11, ty - flameH * 0.6, tx + 9, ty + 6);
        ctx.fill();

        // Inner Yellow Core
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(tx - 5, ty + 6);
        ctx.quadraticCurveTo(tx - 6, ty - flameH * 0.4, tx + flicker * 0.6, ty - flameH * 0.7);
        ctx.quadraticCurveTo(tx + 6, ty - flameH * 0.4, tx + 5, ty + 6);
        ctx.fill();

        // Rising Sparks
        for (let s = 0; s < 3; s++) {
          const sparkY = ty - 25 - ((time * 0.05 + s * 25) % 45);
          const sparkX = tx + Math.sin(time * 0.01 + s + tx) * 8;
          ctx.fillStyle = '#fed7aa';
          ctx.fillRect(sparkX, sparkY, 2, 2);
        }
      });
      break;
    }

    case 'cyberpunk': {
      // Dystopian Neon Cyber City Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#020617');
      skyGrad.addColorStop(0.4, '#042f2e');
      skyGrad.addColorStop(0.75, '#0f172a');
      skyGrad.addColorStop(1, '#020617');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Distant Megatower Silhouettes
      ctx.fillStyle = '#061325';
      const towers1 = [
        [30, 180, 75, 420],
        [125, 230, 90, 370],
        [240, 150, 110, 450],
        [380, 200, 85, 400],
        [490, 130, 105, 470],
        [620, 220, 95, 380],
        [735, 170, 70, 430],
      ];
      towers1.forEach(([x, y, w, h]) => {
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y);
        ctx.lineTo(x + w / 2, y - 35);
        ctx.stroke();

        if (Math.sin(time * 0.005 + x) > 0) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(x + w / 2 - 2, y - 37, 4, 4);
        }
      });

      // Midground Skyscrapers with Windows
      ctx.fillStyle = '#0b192c';
      const towers2 = [
        [0, 260, 80, 340],
        [95, 300, 115, 300],
        [220, 250, 95, 350],
        [340, 280, 120, 320],
        [480, 240, 100, 360],
        [600, 290, 110, 310],
        [720, 250, 80, 350],
      ];
      towers2.forEach(([x, y, w, h], bIdx) => {
        ctx.fillRect(x, y, w, h);

        for (let wy = y + 16; wy < height - 60; wy += 18) {
          for (let wx = x + 10; wx < x + w - 10; wx += 16) {
            const lit = ((wx * 17 + wy * 31 + bIdx * 13) % 7) > 2;
            if (lit) {
              const colChoice = (wx + wy) % 5;
              ctx.fillStyle =
                colChoice === 0
                  ? '#38bdf8'
                  : colChoice === 1
                  ? '#facc15'
                  : 'rgba(56, 189, 248, 0.4)';
              ctx.fillRect(wx, wy, 8, 8);
            }
          }
        }
      });

      // Holographic Neon Billboards
      ctx.save();
      ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
      ctx.fillRect(105, 320, 95, 36);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.strokeRect(105, 320, 95, 36);
      ctx.fillStyle = '#67e8f9';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CYBER // 88', 152, 343);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = 'rgba(236, 72, 153, 0.15)';
      ctx.fillRect(495, 270, 75, 42);
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.strokeRect(495, 270, 75, 42);
      ctx.fillStyle = '#fda4af';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NEXUS', 532, 296);
      ctx.restore();

      // Perspective Cyber Ground Grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1.5;
      const cgHorizon = height - 90;
      for (let x = 0; x <= width; x += 55) {
        ctx.beginPath();
        ctx.moveTo(x, cgHorizon);
        ctx.lineTo(x + (x - width / 2) * 0.7, height);
        ctx.stroke();
      }
      const cyScroll = (time * 0.08) % 30;
      for (let y = cgHorizon; y < height; y += 18) {
        ctx.beginPath();
        ctx.moveTo(0, y + cyScroll);
        ctx.lineTo(width, y + cyScroll);
        ctx.stroke();
      }

      // Cyber Digital Rain
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1;
      for (let r = 0; r < 40; r++) {
        const rx = (r * 79.3 + time * 0.15) % width;
        const ry = (r * 113.7 + time * 0.6) % height;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 16);
        ctx.stroke();
      }
      break;
    }

    // --- NUOVI TEMI SFONDO ---
    case 'volcano': {
      // Volcanic Cavern / Molten Magma River
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#1a0505');
      skyGrad.addColorStop(0.35, '#3b0a0a');
      skyGrad.addColorStop(0.7, '#1f0909');
      skyGrad.addColorStop(1, '#450a0a');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Jagged volcanic crags & stalactites from ceiling
      ctx.fillStyle = '#0f0303';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const ceilingCrags = [
        [0, 60],
        [70, 30],
        [140, 95],
        [220, 45],
        [310, 110],
        [400, 50],
        [480, 120],
        [570, 40],
        [660, 90],
        [740, 35],
        [800, 70],
      ];
      ceilingCrags.forEach(([cx, cy]) => ctx.lineTo(cx, cy));
      ctx.lineTo(width, 0);
      ctx.closePath();
      ctx.fill();

      // Glowing Magma Fissures in background rocks
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(120, 220);
      ctx.lineTo(160, 280);
      ctx.lineTo(145, 340);
      ctx.moveTo(620, 180);
      ctx.lineTo(650, 250);
      ctx.lineTo(680, 320);
      ctx.stroke();

      // Molten Lava Lake at Bottom
      const lavaY = height - 95;
      const lavaGrad = ctx.createLinearGradient(0, lavaY, 0, height);
      lavaGrad.addColorStop(0, '#ea580c');
      lavaGrad.addColorStop(0.35, '#f59e0b');
      lavaGrad.addColorStop(0.75, '#dc2626');
      lavaGrad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = lavaGrad;
      ctx.fillRect(0, lavaY, width, height - lavaY);

      // Intense Heat Radiation Glow from Lava
      const heatGlow = ctx.createLinearGradient(0, lavaY - 60, 0, lavaY);
      heatGlow.addColorStop(0, 'rgba(234, 88, 12, 0)');
      heatGlow.addColorStop(1, 'rgba(245, 158, 11, 0.45)');
      ctx.fillStyle = heatGlow;
      ctx.fillRect(0, lavaY - 60, width, 60);

      // Bubbling Molten Lava Waves
      ctx.fillStyle = '#fef08a';
      for (let b = 0; b < 12; b++) {
        const bx = (b * 72 + Math.sin(time * 0.003 + b) * 20) % width;
        const by = lavaY + 14 + Math.cos(time * 0.004 + b * 2) * 8;
        const br = 10 + Math.sin(time * 0.005 + b) * 5;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(3, br), 0, Math.PI * 2);
        ctx.fill();
      }

      // Rising Fiery Embers & Sparks
      for (let e = 0; e < 35; e++) {
        const ex = (e * 67 + Math.sin(time * 0.002 + e) * 25) % width;
        const ey = (height - 40 - ((time * 0.08 + e * 37) % (height - 80)));
        const esize = (e % 3 === 0) ? 3 : 2;
        ctx.fillStyle = e % 2 === 0 ? '#fbbf24' : '#f97316';
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 0.006 + e);
        ctx.fillRect(ex, ey, esize, esize);
      }
      ctx.globalAlpha = 1.0;
      break;
    }

    case 'ocean': {
      // Deep Oceanic Abyss Gradient
      const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
      oceanGrad.addColorStop(0, '#022c43');
      oceanGrad.addColorStop(0.3, '#053f5c');
      oceanGrad.addColorStop(0.7, '#072448');
      oceanGrad.addColorStop(1, '#001220');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, width, height);

      // Surface Sunbeams / Underwater Caustics
      ctx.save();
      for (let s = 0; s < 7; s++) {
        const angle = -0.3 + (s * 0.1) + Math.sin(time * 0.0006 + s) * 0.04;
        const beamX = width * 0.15 + s * 95;
        const beamGrad = ctx.createLinearGradient(beamX, 0, beamX + 100, height * 0.75);
        beamGrad.addColorStop(0, 'rgba(103, 232, 249, 0.22)');
        beamGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.07)');
        beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(beamX, 0);
        ctx.lineTo(beamX + 35, 0);
        ctx.lineTo(beamX + 160 + angle * 120, height * 0.85);
        ctx.lineTo(beamX + 90 + angle * 120, height * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Swaying Seaweed & Kelp on Ocean Floor
      const seaBedY = height - 70;
      ctx.fillStyle = '#061a29';
      ctx.fillRect(0, seaBedY, width, 70);

      for (let k = 0; k < 14; k++) {
        const kx = k * 60 + 20;
        const sway = Math.sin(time * 0.002 + k) * 18;
        ctx.strokeStyle = k % 2 === 0 ? '#0d9488' : '#059669';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(kx, height);
        ctx.quadraticCurveTo(kx + sway * 0.5, seaBedY + 20, kx + sway, seaBedY - 45);
        ctx.stroke();
      }

      // Rising Oxygen Bubbles
      for (let b = 0; b < 28; b++) {
        const bx = (b * 53 + Math.sin(time * 0.002 + b) * 22) % width;
        const by = height - ((time * 0.04 + b * 45) % height);
        const bRad = 2 + (b % 4);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx, by, bRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Bubble highlight glint
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx - bRad * 0.4, by - bRad * 0.4, 1.5, 1.5);
      }
      break;
    }

    case 'forest': {
      // Enchanted Twilight Forest
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.65);
      skyGrad.addColorStop(0, '#090d16');
      skyGrad.addColorStop(0.4, '#14202e');
      skyGrad.addColorStop(0.75, '#1e3a34');
      skyGrad.addColorStop(1, '#11221b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height * 0.65);

      // Distant enchanted mountains
      ctx.fillStyle = '#0a1612';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.55);
      const fPeaks = [
        [0, height * 0.48],
        [100, height * 0.38],
        [220, height * 0.44],
        [360, height * 0.35],
        [490, height * 0.46],
        [640, height * 0.36],
        [750, height * 0.42],
        [800, height * 0.46],
      ];
      fPeaks.forEach(([px, py]) => ctx.lineTo(px, py));
      ctx.lineTo(width, height * 0.55);
      ctx.closePath();
      ctx.fill();

      // Ancient Giant Trees & Canopy Layer
      ctx.fillStyle = '#060f0c';
      const treePositions = [60, 180, 320, 480, 620, 750];
      treePositions.forEach((tx) => {
        // Trunk
        ctx.fillRect(tx - 18, height * 0.35, 36, height * 0.65);
        // Canopy foliage
        ctx.beginPath();
        ctx.arc(tx, height * 0.35, 65, 0, Math.PI * 2);
        ctx.arc(tx - 35, height * 0.4, 50, 0, Math.PI * 2);
        ctx.arc(tx + 35, height * 0.4, 50, 0, Math.PI * 2);
        ctx.fill();
      });

      // Ground Forest Floor & Moss
      const forestFloor = height * 0.72;
      ctx.fillStyle = '#040b08';
      ctx.fillRect(0, forestFloor, width, height - forestFloor);

      // Ground mist creeping along the floor
      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      const mistOffset = (time * 0.01) % width;
      ctx.beginPath();
      ctx.ellipse(mistOffset + 200, forestFloor - 10, 220, 35, 0, 0, Math.PI * 2);
      ctx.ellipse(mistOffset + 600, forestFloor - 15, 260, 40, 0, 0, Math.PI * 2);
      ctx.fill();

      // Enchanted Dancing Fireflies / Will-o'-the-Wisps
      for (let f = 0; f < 30; f++) {
        const fx = (f * 71 + Math.sin(time * 0.0015 + f * 1.5) * 45) % width;
        const fy = height * 0.25 + ((f * 63 + Math.cos(time * 0.002 + f) * 35) % (height * 0.65));
        const glowPulse = 0.3 + 0.7 * Math.abs(Math.sin(time * 0.003 + f * 2));

        // Soft halo
        const fireflyGlow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 14);
        fireflyGlow.addColorStop(0, 'rgba(52, 211, 153, 0.8)');
        fireflyGlow.addColorStop(0.5, 'rgba(16, 185, 129, 0.25)');
        fireflyGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = fireflyGlow;
        ctx.beginPath();
        ctx.arc(fx, fy, 14, 0, Math.PI * 2);
        ctx.fill();

        // Intense core dot
        ctx.fillStyle = '#a7f3d0';
        ctx.globalAlpha = glowPulse;
        ctx.fillRect(fx - 1.5, fy - 1.5, 3, 3);
      }
      ctx.globalAlpha = 1.0;
      break;
    }

    case 'desert': {
      // Ancient Desert & Pharaoh's Ruins at Sunset
      const duskGrad = ctx.createLinearGradient(0, 0, 0, height * 0.6);
      duskGrad.addColorStop(0, '#1c0a2a');
      duskGrad.addColorStop(0.3, '#4c1d4f');
      duskGrad.addColorStop(0.65, '#852e42');
      duskGrad.addColorStop(0.9, '#c25e2e');
      duskGrad.addColorStop(1, '#e08738');
      ctx.fillStyle = duskGrad;
      ctx.fillRect(0, 0, width, height * 0.6);

      // Sunset Sun on Desert Horizon
      const dSunX = width * 0.32;
      const dSunY = height * 0.52;
      const dSunHalo = ctx.createRadialGradient(dSunX, dSunY, 20, dSunX, dSunY, 95);
      dSunHalo.addColorStop(0, 'rgba(254, 240, 138, 0.5)');
      dSunHalo.addColorStop(0.5, 'rgba(245, 158, 11, 0.18)');
      dSunHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = dSunHalo;
      ctx.beginPath();
      ctx.arc(dSunX, dSunY, 95, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(dSunX, dSunY, 40, 0, Math.PI * 2);
      ctx.fill();

      // Great Pyramids Silhouette
      const horizonY = height * 0.54;
      ctx.fillStyle = '#260d1f';
      // Pyramid 1 (Grand)
      ctx.beginPath();
      ctx.moveTo(180, horizonY);
      ctx.lineTo(340, horizonY - 145);
      ctx.lineTo(500, horizonY);
      ctx.closePath();
      ctx.fill();
      // Highlight facet of Pyramid 1
      ctx.fillStyle = '#3d162f';
      ctx.beginPath();
      ctx.moveTo(340, horizonY - 145);
      ctx.lineTo(340, horizonY);
      ctx.lineTo(500, horizonY);
      ctx.closePath();
      ctx.fill();

      // Pyramid 2 (Distant)
      ctx.fillStyle = '#230c1d';
      ctx.beginPath();
      ctx.moveTo(460, horizonY);
      ctx.lineTo(580, horizonY - 95);
      ctx.lineTo(700, horizonY);
      ctx.closePath();
      ctx.fill();

      // Ancient Obelisk Monolith
      ctx.fillStyle = '#170613';
      ctx.fillRect(100, horizonY - 110, 20, 110);
      ctx.beginPath();
      ctx.moveTo(95, horizonY - 110);
      ctx.lineTo(110, horizonY - 130);
      ctx.lineTo(125, horizonY - 110);
      ctx.closePath();
      ctx.fill();

      // Sand Dunes at Foreground
      const duneGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      duneGrad.addColorStop(0, '#c25e2e');
      duneGrad.addColorStop(0.4, '#a84c24');
      duneGrad.addColorStop(1, '#521d0f');
      ctx.fillStyle = duneGrad;

      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.quadraticCurveTo(width * 0.25, horizonY - 20, width * 0.5, horizonY + 25);
      ctx.quadraticCurveTo(width * 0.75, horizonY + 65, width, horizonY + 15);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Golden Dust Motes Drifting in Wind
      for (let d = 0; d < 32; d++) {
        const dx = (d * 83 + time * 0.08) % width;
        const dy = (d * 97 + Math.sin(time * 0.003 + d) * 20) % height;
        ctx.fillStyle = '#fef3c7';
        ctx.globalAlpha = 0.4 + 0.6 * Math.sin(time * 0.004 + d);
        ctx.fillRect(dx, dy, 2, 2);
      }
      ctx.globalAlpha = 1.0;
      break;
    }
  }

  ctx.restore();
}
