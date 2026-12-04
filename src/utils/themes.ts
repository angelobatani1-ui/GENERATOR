import { ThemeType, GameConfig } from '../types';

export interface ThemeOption {
  id: ThemeType;
  label: string;
  category: 'solid' | 'animated';
  solidColor?: string;
}

export const SOLID_THEMES: ThemeOption[] = [
  { id: 'black', label: '⬛ Nero Assoluto (Tinta Unica)', category: 'solid', solidColor: '#000000' },
  { id: 'solid_slate', label: '🪨 Grigio Ardesia (Tinta Unica)', category: 'solid', solidColor: '#1e293b' },
  { id: 'solid_gray', label: '🩶 Grigio Grafite (Tinta Unica)', category: 'solid', solidColor: '#3f3f46' },
  { id: 'solid_blue', label: '🟦 Blu Notte (Tinta Unica)', category: 'solid', solidColor: '#0f172a' },
  { id: 'solid_cobalt', label: '🔷 Blu Reale (Tinta Unica)', category: 'solid', solidColor: '#1e3a8a' },
  { id: 'solid_cyan', label: '🩵 Blu Petrolio (Tinta Unica)', category: 'solid', solidColor: '#164e63' },
  { id: 'solid_green', label: '🟩 Verde Bosco (Tinta Unica)', category: 'solid', solidColor: '#14532d' },
  { id: 'solid_emerald', label: '💚 Verde Smeraldo (Tinta Unica)', category: 'solid', solidColor: '#065f46' },
  { id: 'solid_red', label: '🟥 Rosso Cremisi (Tinta Unica)', category: 'solid', solidColor: '#7f1d1d' },
  { id: 'solid_purple', label: '🟪 Viola Profondo (Tinta Unica)', category: 'solid', solidColor: '#4c1d95' },
  { id: 'solid_magenta', label: '🟣 Magenta Scuro (Tinta Unica)', category: 'solid', solidColor: '#701a75' },
  { id: 'solid_amber', label: '🟧 Ambra Scuro (Tinta Unica)', category: 'solid', solidColor: '#78350f' },
  { id: 'solid_white', label: '⬜ Bianco Ghiaccio (Tinta Unica)', category: 'solid', solidColor: '#e2e8f0' },
];

export const ANIMATED_THEMES: ThemeOption[] = [
  { id: 'space', label: '🌌 Poligono Spaziale', category: 'animated' },
  { id: 'starry_sky', label: '✨ Cielo Stellato Random (Spazio)', category: 'animated' },
  { id: 'retro', label: '🌅 Luna Park Retrò', category: 'animated' },
  { id: 'medieval', label: '🏰 Castello Medievale', category: 'animated' },
  { id: 'cyberpunk', label: '🌆 Città Cyberpunk', category: 'animated' },
  { id: 'volcano', label: '🌋 Vulcano & Magma', category: 'animated' },
  { id: 'ocean', label: '🌊 Abissi Oceanici', category: 'animated' },
  { id: 'forest', label: '🌲 Foresta Incantata', category: 'animated' },
  { id: 'desert', label: '🏜️ Deserto & Piramidi', category: 'animated' },
];

export const ALL_THEMES: ThemeOption[] = [...SOLID_THEMES, ...ANIMATED_THEMES];

export const SOLID_COLOR_MAP: Record<string, string> = SOLID_THEMES.reduce(
  (acc, item) => {
    if (item.solidColor) acc[item.id] = item.solidColor;
    return acc;
  },
  {} as Record<string, string>
);

export function getSolidColorHex(theme: ThemeType | string): string | null {
  if (theme in SOLID_COLOR_MAP) {
    return SOLID_COLOR_MAP[theme];
  }
  if (typeof theme === 'string' && theme.startsWith('solid:')) {
    return theme.slice(6);
  }
  return null;
}

export function getThemeDisplayName(theme: ThemeType | string): string {
  const found = ALL_THEMES.find((t) => t.id === theme);
  if (found) return found.label;
  if (typeof theme === 'string' && theme.startsWith('solid:')) {
    return `🎨 Tinta Unica (${theme.slice(6).toUpperCase()})`;
  }
  if (typeof theme === 'string' && (theme.startsWith('custom:') || theme.startsWith('data:image/'))) {
    return '🖼️ Sfondo Personalizzato (PC)';
  }
  return String(theme);
}

export function getEffectiveLevelTheme(config: GameConfig, level: number): ThemeType | string {
  const levelData = config.levels?.[level];
  if (levelData?.theme) {
    return levelData.theme;
  }
  // Auto-rotate among available animated themes if not explicitly chosen
  const available = ANIMATED_THEMES.map((t) => t.id);
  const idx = Math.max(0, level - 1) % available.length;
  return available[idx];
}
