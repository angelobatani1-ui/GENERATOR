import React from 'react';
import {
  GameConfig,
  GameGenre,
  PlayerSpriteType,
  EnemySpriteType,
  ThemeType,
  SoundActionType,
  SoundImpactType,
  BgmTrackType,
  CollectibleObjectType,
} from '../types';
import { soundManager } from '../utils/audio';
import {
  ANIMATED_THEMES,
  SOLID_THEMES,
  getSolidColorHex,
  getThemeDisplayName,
} from '../utils/themes';
import {
  getDefaultLevelData,
  getDefaultLevelsForConfig,
  generateRandomLevel,
  getEmptyLevel,
  PALETTE_COLORS,
} from '../utils/defaultLevels';
import {
  Layers,
  Map as MapIcon,
  Palette,
  Image as ImageIcon,
  Volume2,
  Play,
  Compass,
  Crosshair,
  Box,
  Rocket,
  Shield,
  Wand2,
  Plus,
  Trash2,
  Grid,
  Shuffle,
  Pencil,
  Eraser,
  Car,
  Camera,
  BookOpen,
  ScrollText,
  Upload,
  User,
  Gamepad2,
} from 'lucide-react';

interface ConfigPanelProps {
  config: GameConfig;
  setConfig: React.Dispatch<React.SetStateAction<GameConfig>>;
  onLaunchGame: () => void;
  onSelectGenre?: (genre: GameGenre) => void;
  onOpenManual?: () => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  config,
  setConfig,
  onLaunchGame,
  onSelectGenre,
  onOpenManual,
}) => {
  const genres: { id: GameGenre; label: string; icon: React.ReactNode }[] = [
    { id: 'road', label: 'Corsa Arcade', icon: <Compass className="w-4 h-4 text-cyan-400" /> },
    { id: 'target', label: 'Tiro Bersaglio', icon: <Crosshair className="w-4 h-4 text-fuchsia-400" /> },
    { id: 'arkanoid', label: 'Arkanoid', icon: <Box className="w-4 h-4 text-amber-400" /> },
    { id: 'shooter', label: 'Space Shooter', icon: <Rocket className="w-4 h-4 text-emerald-400" /> },
    { id: 'platform', label: 'Platform', icon: <Shield className="w-4 h-4 text-indigo-400" /> },
    { id: 'maze', label: 'Maze Runner', icon: <Wand2 className="w-4 h-4 text-rose-400" /> },
    {
      id: 'text_adventure',
      label: 'Avventura Testuale',
      icon: <ScrollText className="w-4 h-4 text-teal-400" />,
    },
    {
      id: 'flipper',
      label: 'Flipper (Pinball)',
      icon: <Gamepad2 className="w-4 h-4 text-pink-400" />,
    },
  ];

  const playerSprites: { id: PlayerSpriteType; label: string }[] = [
    { id: 'car', label: '🏎️ Auto da Corsa' },
    { id: 'spaceship', label: '🚀 Astronave' },
    { id: 'laser_crosshair', label: '🎯 Mirino Laser' },
    { id: 'park_crosshair', label: '🎡 Mirino Luna Park' },
    { id: 'knight', label: '🛡️ Cavaliere' },
    { id: 'ninja', label: '🥷 Ninja' },
    { id: 'robot', label: '🤖 Robot Mecha' },
    { id: 'submarine', label: '🚢 Sottomarino' },
    { id: 'wizard', label: '🧙 Mago delle Rune' },
    { id: 'hoverbike', label: '🏍️ Hoverbike Speeder' },
  ];

  const enemySprites: { id: EnemySpriteType; label: string }[] = [
    { id: 'racing_car', label: '🏎️ Macchina da Corsa' },
    { id: 'jar', label: '🥫 Barattolo Spaziale' },
    { id: 'duck', label: '🦆 Papera Meccanica' },
    { id: 'alien', label: '👾 Alieno Invader' },
    { id: 'dragon', label: '🐉 Drago' },
    { id: 'drone', label: '🛸 Drone' },
    { id: 'asteroid', label: '☄️ Asteroide' },
    { id: 'skull', label: '💀 Teschio Spettrale' },
    { id: 'shark', label: '🦈 Squalo Robotico' },
    { id: 'cyclops', label: '👁️ Ciclope Mostruoso' },
    { id: 'bomb', label: '💣 Bomba Meccanica' },
  ];

  const collectibleObjects: { id: CollectibleObjectType; label: string; icon: string }[] = [
    { id: 'coin', label: 'Moneta', icon: '🪙' },
    { id: 'dot', label: 'Pallino', icon: '🟡' },
    { id: 'star', label: 'Stella', icon: '⭐' },
    { id: 'gem', label: 'Gemma', icon: '💎' },
    { id: 'heart_item', label: 'Cuore', icon: '❤️' },
    { id: 'shield_item', label: 'Scudo', icon: '🛡️' },
    { id: 'bonus', label: 'Cubo', icon: '🎁' },
    { id: 'spikes', label: 'Spine', icon: '⚠️' },
  ];

  const actionSounds: SoundActionType[] = ['motor', 'laser', 'gun', 'jump', 'sword'];
  const impactSounds: SoundImpactType[] = ['explosion', 'metallic', 'quack', 'electric'];

  const levelKeys = Object.keys(config.levels || { 1: {} })
    .map(Number)
    .sort((a, b) => a - b);

  const currentEditingLevel = config.currentEditingLevel || 1;
  const currentLevelTheme = config.levels?.[currentEditingLevel]?.theme;

  const [saveBadgeState, setSaveBadgeState] = React.useState<'saved' | 'saving'>('saved');
  const prevLevelsRef = React.useRef(JSON.stringify(config.levels));

  React.useEffect(() => {
    const currentLevelsStr = JSON.stringify(config.levels);
    if (currentLevelsStr !== prevLevelsRef.current) {
      prevLevelsRef.current = currentLevelsStr;
      setSaveBadgeState('saving');
      const timer = setTimeout(() => {
        setSaveBadgeState('saved');
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [config.levels]);

  const currentLvlData = config.levels?.[currentEditingLevel] || {};
  const elementCount =
    (currentLvlData.bricks?.length || 0) +
    (currentLvlData.enemies?.length || 0) +
    (currentLvlData.objects?.length || 0) +
    (currentLvlData.adventureTiles?.length || 0);

  const handleUpdateLevelTheme = (theme: ThemeType | undefined) => {
    const existingLevel = config.levels?.[currentEditingLevel] || {};
    const updatedLevel = { ...existingLevel };
    if (theme) {
      updatedLevel.theme = theme;
    } else {
      delete updatedLevel.theme;
    }
    setConfig({
      ...config,
      levels: {
        ...config.levels,
        [currentEditingLevel]: updatedLevel,
      },
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) return;

      const img = new window.Image();
      img.onload = () => {
        const pCanvas = document.createElement('canvas');
        const pCtx = pCanvas.getContext('2d');
        if (!pCtx) return;

        const lowW = 160;
        const lowH = 120;
        pCanvas.width = lowW;
        pCanvas.height = lowH;
        pCtx.imageSmoothingEnabled = false;
        pCtx.drawImage(img, 0, 0, lowW, lowH);

        const pixelatedDataUrl = pCanvas.toDataURL('image/png');
        const customTheme = `custom:${pixelatedDataUrl}` as ThemeType;
        handleUpdateLevelTheme(customTheme);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handlePlayerSkinUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) return;

      const img = new window.Image();
      img.onload = () => {
        const pCanvas = document.createElement('canvas');
        const pCtx = pCanvas.getContext('2d');
        if (!pCtx) return;

        const size = 24;
        pCanvas.width = size;
        pCanvas.height = size;
        pCtx.imageSmoothingEnabled = false;
        pCtx.drawImage(img, 0, 0, size, size);

        const autoRemove = config.autoRemoveBg ?? true;
        if (autoRemove) {
          const imgData = pCtx.getImageData(0, 0, size, size);
          const d = imgData.data;
          const tr = d[0];
          const tg = d[1];
          const tb = d[2];
          const ta = d[3];

          if (ta > 0) {
            for (let i = 0; i < d.length; i += 4) {
              const r = d[i];
              const g = d[i + 1];
              const b = d[i + 2];
              const a = d[i + 3];
              if (a > 0) {
                const dist = Math.hypot(r - tr, g - tg, b - tb);
                if (dist < 45) {
                  d[i + 3] = 0;
                }
              }
            }
            pCtx.putImageData(imgData, 0, 0);
          }
        }

        const skinDataUrl = pCanvas.toDataURL('image/png');
        setConfig({ ...config, customPlayerSkin: skinDataUrl });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleEnemySpriteUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) return;

      const img = new window.Image();
      img.onload = () => {
        const pCanvas = document.createElement('canvas');
        const pCtx = pCanvas.getContext('2d');
        if (!pCtx) return;

        const size = 24;
        pCanvas.width = size;
        pCanvas.height = size;
        pCtx.imageSmoothingEnabled = false;
        pCtx.drawImage(img, 0, 0, size, size);

        const autoRemove = config.autoRemoveEnemyBg ?? true;
        if (autoRemove) {
          const imgData = pCtx.getImageData(0, 0, size, size);
          const d = imgData.data;
          const tr = d[0];
          const tg = d[1];
          const tb = d[2];
          const ta = d[3];

          if (ta > 0) {
            for (let i = 0; i < d.length; i += 4) {
              const r = d[i];
              const g = d[i + 1];
              const b = d[i + 2];
              const a = d[i + 3];
              if (a > 0) {
                const dist = Math.hypot(r - tr, g - tg, b - tb);
                if (dist < 45) {
                  d[i + 3] = 0;
                }
              }
            }
            pCtx.putImageData(imgData, 0, 0);
          }
        }

        const enemyDataUrl = pCanvas.toDataURL('image/png');
        setConfig({ ...config, customEnemySprite: enemyDataUrl });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleIntroBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) return;

      const img = new window.Image();
      img.onload = () => {
        const pCanvas = document.createElement('canvas');
        const pCtx = pCanvas.getContext('2d');
        if (!pCtx) return;

        const maxW = 800;
        const maxH = 600;
        let w = img.width || maxW;
        let h = img.height || maxH;
        if (w > maxW || h > maxH) {
          const ratio = Math.min(maxW / w, maxH / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        pCanvas.width = w;
        pCanvas.height = h;
        pCtx.drawImage(img, 0, 0, w, h);

        const bgDataUrl = pCanvas.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.85);
        setConfig({ ...config, introBackground: bgDataUrl });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddLevel = () => {
    if (levelKeys.length >= 10) {
      alert('Limite massimo di 10 livelli raggiunto.');
      return;
    }
    const nextLevel = Math.max(0, ...levelKeys) + 1;
    if (nextLevel > 10) return;
    const newLvlData = getDefaultLevelData(config.genre, nextLevel);
    setConfig({
      ...config,
      levels: {
        ...config.levels,
        [nextLevel]: newLvlData,
      },
      currentEditingLevel: nextLevel,
    });
  };

  const handleDeleteLevel = (lvlToDelete: number) => {
    if (levelKeys.length <= 1) {
      alert("Impossibile eliminare l'unico livello rimasto. Deve rimanere almeno il Livello 1.");
      return;
    }
    soundManager.unlock();
    const newLevels: Record<number, any> = {};
    let newIdx = 1;
    levelKeys.forEach((lvl) => {
      if (lvl !== lvlToDelete) {
        newLevels[newIdx] = config.levels[lvl] || getDefaultLevelData(config.genre, lvl);
        newIdx++;
      }
    });

    const nextSelectedLevel = Math.max(1, lvlToDelete - 1);

    setConfig({
      ...config,
      levels: newLevels,
      currentEditingLevel: nextSelectedLevel,
    });
  };

  const handleClearCurrentLevel = () => {
    const empty = getEmptyLevel(config.genre);
    setConfig({
      ...config,
      levels: {
        ...config.levels,
        [currentEditingLevel]: {
          ...empty,
          ...(currentLevelTheme ? { theme: currentLevelTheme } : {}),
        },
      },
    });
  };

  const handleStandardCurrentLevel = () => {
    const standard = getDefaultLevelData(config.genre, currentEditingLevel);
    setConfig({
      ...config,
      levels: {
        ...config.levels,
        [currentEditingLevel]: {
          ...standard,
          ...(currentLevelTheme ? { theme: currentLevelTheme } : {}),
        },
      },
    });
  };

  const handleRandomCurrentLevel = () => {
    const randomLvl = generateRandomLevel(config.genre);
    setConfig({
      ...config,
      levels: {
        ...config.levels,
        [currentEditingLevel]: {
          ...randomLvl,
          ...(currentLevelTheme ? { theme: currentLevelTheme } : {}),
        },
      },
    });
  };

  return (
    <div className="w-full lg:w-[38%] bg-black border-r border-zinc-800 flex flex-col h-[calc(100vh-65px)] overflow-y-auto p-5 select-none custom-scrollbar">
      {/* 6-Games Snapshot Notice Banner */}
      <div className="mb-4 bg-zinc-950 border border-red-500/40 rounded-2xl p-3.5 shadow-md flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-red-600/20 border border-red-500/40 rounded-xl text-red-400 shrink-0">
            <Camera className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="font-bold text-red-300 flex items-center space-x-1.5">
              <span>Fotografia 8 Giochi Attiva</span>
            </div>
            <p className="text-[11px] text-zinc-300">
              Salvataggio & Load JSON congelano tutti gli 8 giochi insieme!
            </p>
          </div>
        </div>
        {onOpenManual && (
          <button
            onClick={onOpenManual}
            className="flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-lg transition shrink-0 cursor-pointer shadow-sm"
            title="Apri il manuale d'uso in PDF"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Manuale</span>
          </button>
        )}
      </div>

      {/* 1. Genere & Regole */}
      <div className="mb-6 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between mb-3 text-cyan-400 font-bold text-sm">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4" />
            <span>1. GENERE & REGOLE</span>
          </div>
          <span className="text-[10px] text-zinc-400 font-normal">
            8 motori indipendenti
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4">
          {genres.map((g) => (
            <button
              key={g.id}
              onClick={() => {
                soundManager.unlock();
                if (onSelectGenre) {
                  onSelectGenre(g.id);
                } else {
                  setConfig({
                    ...config,
                    genre: g.id,
                    levels: getDefaultLevelsForConfig(g.id),
                    currentEditingLevel: 1,
                    selectedTool: g.id === 'arkanoid' ? 'brick' : 'enemy',
                  });
                }
              }}
              className={`flex items-center space-x-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                config.genre === g.id
                  ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-black border-zinc-800 text-zinc-300 hover:bg-zinc-900'
              }`}
            >
              {g.icon}
              <span className="truncate">{g.label}</span>
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs text-zinc-300 mb-1">
              <span>Velocità di Gioco:</span>
              <span className="text-cyan-400 font-mono">{config.speed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={config.speed}
              onChange={(e) => setConfig({ ...config, speed: parseFloat(e.target.value) })}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-300">Numero di Vite:</span>
            <select
              value={config.lives}
              onChange={(e) => setConfig({ ...config, lives: parseInt(e.target.value) })}
              className="bg-black border border-zinc-800 text-white text-xs px-3 py-1.5 rounded-lg focus:outline-none focus:border-zinc-500"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n} Vite
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label htmlFor="enemiesShootFlag" className="text-xs text-zinc-300 flex items-center space-x-1.5 cursor-pointer">
              <span>🔥 Nemici Sparano (Tutti i giochi):</span>
            </label>
            <input
              id="enemiesShootFlag"
              type="checkbox"
              checked={config.enemiesShoot ?? true}
              onChange={(e) => setConfig({ ...config, enemiesShoot: e.target.checked })}
              className="w-4 h-4 accent-red-500 rounded cursor-pointer"
              title="Attiva o disattiva gli attacchi proiettile dei nemici per tutti gli 8 giochi"
            />
          </div>

          {/* Impostazioni Globali Punteggi: visibili solo per i 7 giochi arcade, nascoste per Avventura Testuale */}
          {config.genre !== 'text_adventure' && (
            <div className="pt-3 border-t border-zinc-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-amber-400 font-semibold">
                <span>🪙 Punteggi Globali Arcade:</span>
                <span className="text-[10px] text-zinc-400 font-normal font-mono">(Tutti i 7 arcade)</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-black/60 p-2.5 rounded-xl border border-zinc-800/80 focus-within:border-amber-500/50 transition">
                  <label htmlFor="enemyPointsInput" className="block text-[11px] text-zinc-300 mb-1 font-medium">
                    Punti Nemico:
                  </label>
                  <input
                    id="enemyPointsInput"
                    type="number"
                    min="0"
                    max="99999"
                    step="10"
                    value={config.enemyPoints ?? 100}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setConfig({
                        ...config,
                        enemyPoints: isNaN(val) ? 0 : Math.max(0, val),
                      });
                    }}
                    className="w-full bg-zinc-900 border border-zinc-700 focus:border-amber-400 text-cyan-300 font-mono font-bold text-xs px-2.5 py-1.5 rounded-lg focus:outline-none transition"
                  />
                  <div className="text-[10px] text-zinc-500 mt-1">Default: 100</div>
                </div>

                <div className="bg-black/60 p-2.5 rounded-xl border border-zinc-800/80 focus-within:border-amber-500/50 transition">
                  <label htmlFor="bonusPointsInput" className="block text-[11px] text-zinc-300 mb-1 font-medium">
                    Punti Oggetto/Bonus:
                  </label>
                  <input
                    id="bonusPointsInput"
                    type="number"
                    min="0"
                    max="99999"
                    step="5"
                    value={config.bonusPoints ?? 50}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setConfig({
                        ...config,
                        bonusPoints: isNaN(val) ? 0 : Math.max(0, val),
                      });
                    }}
                    className="w-full bg-zinc-900 border border-zinc-700 focus:border-amber-400 text-emerald-300 font-mono font-bold text-xs px-2.5 py-1.5 rounded-lg focus:outline-none transition"
                  />
                  <div className="text-[10px] text-zinc-500 mt-1">Default: 50</div>
                </div>

                <div className="col-span-2 pt-2 border-t border-zinc-800/60">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] text-zinc-300 font-medium">
                      🎁 Oggetto Bonus Spawn (7 arcade):
                    </span>
                    <span className="text-[10px] text-amber-400 font-mono font-semibold">
                      {collectibleObjects.find((o) => o.id === (config.selectedBonusItem || 'coin'))?.label || 'Moneta'}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {collectibleObjects
                      .filter((o) => o.id !== 'spikes')
                      .map((obj) => {
                        const isSelected = (config.selectedBonusItem || 'coin') === obj.id;
                        return (
                          <button
                            key={obj.id}
                            type="button"
                            onClick={() => {
                              try {
                                localStorage.setItem('arcade_creator_selected_bonus_item', obj.id);
                              } catch (e) {}
                              setConfig({
                                ...config,
                                selectedBonusItem: obj.id,
                              });
                            }}
                            className={`p-1.5 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center ${
                              isSelected
                                ? 'bg-amber-500/25 border-amber-400 text-white shadow-md shadow-amber-500/20 ring-1 ring-amber-400/50'
                                : 'bg-black/60 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                            }`}
                            title={`Seleziona ${obj.label} per lo spawn dei bonus nei 7 giochi arcade`}
                          >
                            <span className="text-base">{obj.icon}</span>
                            <span className="text-[9px] mt-0.5 truncate w-full">{obj.label}</span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Editor Livelli & Mappa */}
      <div className="mb-6 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2 text-fuchsia-400 font-bold text-sm">
            <MapIcon className="w-4 h-4" />
            <span>2. EDITOR LIVELLI</span>
          </div>
          <div>
            {saveBadgeState === 'saving' ? (
              <span className="text-[11px] px-2.5 py-1 rounded-lg bg-yellow-950/90 border border-yellow-400 text-yellow-300 font-mono font-bold animate-pulse shadow-md shadow-yellow-950/60 inline-flex items-center space-x-1">
                <span>Salvataggio...</span>
              </span>
            ) : (
              <span className="text-[11px] px-2.5 py-1 rounded-lg bg-[#064e3b] border border-[#10B981] text-[#10B981] font-mono font-bold shadow-md shadow-emerald-950/60 inline-flex items-center space-x-1">
                <span>✓ Livello {currentEditingLevel} Salvato ({elementCount} elementi)</span>
              </span>
            )}
          </div>
        </div>

        {/* Level Tabs: Liv 1, Liv 2, + Aggiungi, 🗑 Elimina */}
        <div className="flex items-center space-x-2 mb-3 overflow-x-auto pb-1">
          {levelKeys.map((lvl) => (
            <button
              key={lvl}
              onClick={() => setConfig({ ...config, currentEditingLevel: lvl })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                config.currentEditingLevel === lvl
                  ? 'bg-fuchsia-600/30 border-fuchsia-500 text-white shadow-md shadow-fuchsia-500/20'
                  : 'bg-black border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              Liv {lvl}
            </button>
          ))}
          {levelKeys.length < 10 && (
            <button
              onClick={handleAddLevel}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-black hover:bg-zinc-900 border border-dashed border-zinc-700 text-cyan-400 transition cursor-pointer whitespace-nowrap"
              title="Aggiungi nuovo livello (max 10)"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Aggiungi</span>
            </button>
          )}
          <button
            onClick={() => handleDeleteLevel(currentEditingLevel)}
            disabled={levelKeys.length <= 1}
            className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition whitespace-nowrap ${
              levelKeys.length <= 1
                ? 'bg-zinc-950 border-zinc-800 text-zinc-600 cursor-not-allowed opacity-40'
                : 'bg-red-950/50 hover:bg-red-900/70 border-red-500/60 hover:border-red-400 text-red-300 cursor-pointer shadow-sm'
            }`}
            title={
              levelKeys.length <= 1
                ? "Impossibile eliminare l'unico livello rimasto"
                : `Elimina Livello ${currentEditingLevel} e rinumera`
            }
          >
            <Trash2 className="w-3.5 h-3.5 text-red-400" />
            <span>Elimina Liv {currentEditingLevel}</span>
          </button>
        </div>

        {/* Sfondo Specifico del Livello Selezionato */}
        <div className="mb-3 p-2.5 bg-black border border-zinc-800 rounded-xl space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-fuchsia-300 flex items-center space-x-1.5">
              <Palette className="w-3.5 h-3.5" />
              <span>Sfondo Livello {currentEditingLevel}:</span>
            </span>
            <span className="text-[10px] text-zinc-400 font-mono">
              (Attiva Disegno Mappa per salvare)
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <select
                value={currentLevelTheme || ANIMATED_THEMES[0].id}
                onChange={(e) =>
                  handleUpdateLevelTheme(e.target.value as ThemeType)
                }
                className="bg-zinc-950 border border-zinc-800 text-white text-xs px-2.5 py-1.5 rounded-lg flex-1 focus:outline-none focus:border-fuchsia-500 cursor-pointer"
              >
                {currentLevelTheme && currentLevelTheme.startsWith('solid:') && (
                  <option value={currentLevelTheme}>
                    {getThemeDisplayName(currentLevelTheme)}
                  </option>
                )}
                {currentLevelTheme && (currentLevelTheme.startsWith('custom:') || currentLevelTheme.startsWith('data:image/')) && (
                  <option value={currentLevelTheme}>
                    🖼️ Sfondo Personalizzato (PC)
                  </option>
                )}
                <optgroup label="Colori a Tinta Unica">
                  {SOLID_THEMES.map((th) => (
                    <option key={th.id} value={th.id}>
                      {th.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Temi Animati">
                  {ANIMATED_THEMES.map((th) => (
                    <option key={th.id} value={th.id}>
                      {th.label}
                    </option>
                  ))}
                </optgroup>
              </select>
              <label
                className="flex items-center space-x-1 bg-zinc-950 border border-zinc-800 hover:border-zinc-600 px-2 py-1 rounded-lg cursor-pointer shrink-0"
                title="Scegli qualsiasi colore a tinta unica per questo livello"
              >
                <input
                  type="color"
                  value={getSolidColorHex(currentLevelTheme || config.theme) || '#0f172a'}
                  onChange={(e) => handleUpdateLevelTheme(`solid:${e.target.value}`)}
                  className="w-5 h-5 bg-transparent border-0 p-0 cursor-pointer rounded"
                />
                <span className="text-[10px] text-zinc-300 font-semibold">Tinta</span>
              </label>
            </div>
            <label className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs px-3 py-1.5 rounded-lg border border-zinc-700 cursor-pointer justify-center transition" title="Carica immagine JPG/PNG dal PC e salvala nel livello corrente">
              <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
              <span>Carica Sfondo JPG/PNG (Salva nel Livello)</span>
              <input
                type="file"
                accept="image/png, image/jpeg"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
          </div>
          <div className="text-[11px] text-zinc-400 italic">
            Sovrascrive lo sfondo solo per questo livello
          </div>
        </div>

        {/* Attiva / Disattiva Disegno Mappa Button */}
        <button
          onClick={() => {
            soundManager.unlock();
            setConfig({ ...config, isEditorActive: !config.isEditorActive });
          }}
          className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer mb-3 ${
            config.isEditorActive
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-400 animate-pulse'
              : 'bg-black hover:bg-zinc-900 text-cyan-400 border border-cyan-500/40'
          }`}
        >
          <Pencil className="w-4 h-4" />
          <span>
            {config.genre === 'text_adventure'
              ? config.isEditorActive
                ? 'Chiudi Editor Caselle'
                : 'Apri Editor Caselle & Testi'
              : config.isEditorActive
              ? 'Disattiva Disegno Mappa'
              : 'Attiva Disegno Mappa'}
          </span>
        </button>

        {/* Placement Tools (Mattoncini, Nemici, Oggetti) solo per i motori canvas griglia */}
        {config.genre === 'text_adventure' ? (
          <div className="mb-3 p-3 bg-black border border-teal-500/30 rounded-xl text-[11px] text-zinc-300 leading-relaxed">
            Usa <strong className="text-teal-300">Apri Editor Caselle &amp; Testi</strong> qui
            sopra per modificare i testi delle stanze (0..10) e associare sfondi e sprite del
            progetto.
          </div>
        ) : (
        <>
        <div className="mb-3">
          <div className="text-xs text-zinc-300 mb-1.5 font-semibold">Elemento da piazzare:</div>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => setConfig({ ...config, selectedTool: 'brick' })}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border flex items-center justify-center space-x-1 transition cursor-pointer ${
                config.selectedTool === 'brick'
                  ? 'bg-indigo-600/40 border-indigo-400 text-white'
                  : 'bg-black border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <Box className="w-3 h-3 text-cyan-400" />
              <span>Mattoni</span>
            </button>
            <button
              onClick={() => setConfig({ ...config, selectedTool: 'enemy' })}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border flex items-center justify-center space-x-1 transition cursor-pointer ${
                config.selectedTool === 'enemy'
                  ? 'bg-indigo-600/40 border-indigo-400 text-white'
                  : 'bg-black border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <Shield className="w-3 h-3 text-rose-400" />
              <span>Nemici</span>
            </button>
            <button
              onClick={() => setConfig({ ...config, selectedTool: 'object' })}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border flex items-center justify-center space-x-1 transition cursor-pointer ${
                config.selectedTool === 'object'
                  ? 'bg-indigo-600/40 border-indigo-400 text-white'
                  : 'bg-black border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <Wand2 className="w-3 h-3 text-amber-400" />
              <span>Oggetti</span>
            </button>
            <button
              onClick={() => setConfig({ ...config, selectedTool: 'erase' })}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border flex items-center justify-center space-x-1 transition cursor-pointer ${
                config.selectedTool === 'erase'
                  ? 'bg-red-600/40 border-red-400 text-white'
                  : 'bg-black border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <Eraser className="w-3 h-3 text-red-400" />
              <span>Gomma</span>
            </button>
          </div>

          {/* Sub-selector for collectible objects & items */}
          {config.selectedTool === 'object' && (
            <div className="mt-2.5 p-2 bg-black rounded-xl border border-amber-500/30">
              <div className="text-[10px] text-amber-300 font-bold mb-1.5 flex items-center justify-between">
                <span>Tipo Oggetto:</span>
                <span className="font-mono text-cyan-300">
                  {config.selectedObjectType || (config.genre === 'maze' ? 'dot' : 'coin')}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {collectibleObjects.map((obj) => (
                  <button
                    key={obj.id}
                    onClick={() =>
                      setConfig({
                        ...config,
                        selectedObjectType: obj.id,
                      })
                    }
                    className={`py-1 px-1 rounded-lg text-[10px] font-semibold border flex items-center justify-center space-x-1 transition cursor-pointer ${
                      (config.selectedObjectType || (config.genre === 'maze' ? 'dot' : 'coin')) === obj.id
                        ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span>{obj.icon}</span>
                    <span className="truncate">{obj.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Colori Palette */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-zinc-300 mb-1.5">
            <span className="font-semibold">Colori:</span>
            <span className="font-mono text-[11px]" style={{ color: config.selectedColor }}>
              {config.selectedColor.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {PALETTE_COLORS.map((col) => (
              <button
                key={col}
                onClick={() => setConfig({ ...config, selectedColor: col, selectedTool: 'brick' })}
                style={{ backgroundColor: col }}
                className={`w-7 h-7 rounded-lg border-2 transition cursor-pointer ${
                  config.selectedColor === col && config.selectedTool !== 'erase'
                    ? 'border-white scale-110 shadow-lg shadow-white/20 ring-2 ring-white/50'
                    : 'border-transparent opacity-80 hover:opacity-100'
                }`}
                title={`Seleziona colore ${col}`}
              />
            ))}
            <button
              onClick={() => setConfig({ ...config, selectedTool: 'erase' })}
              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition cursor-pointer ${
                config.selectedTool === 'erase'
                  ? 'bg-red-500/30 border-red-400 text-red-300 scale-110 shadow-lg'
                  : 'bg-black border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
              title="Gomma / Elimina"
            >
              <Eraser className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        </>
        )}

        {/* Action Buttons: Svuota, Standard, Casuale */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleClearCurrentLevel}
            className="flex items-center justify-center space-x-1 bg-black hover:bg-red-950/40 border border-zinc-800 hover:border-red-500/50 text-zinc-300 hover:text-red-400 py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-400" />
            <span>Svuota</span>
          </button>
          <button
            onClick={handleStandardCurrentLevel}
            className="flex items-center justify-center space-x-1 bg-black hover:bg-zinc-900 border border-zinc-800 hover:border-indigo-500 text-zinc-300 hover:text-white py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5 text-indigo-400" />
            <span>Standard</span>
          </button>
          <button
            onClick={handleRandomCurrentLevel}
            className="flex items-center justify-center space-x-1 bg-black hover:bg-zinc-900 border border-zinc-800 hover:border-fuchsia-500 text-zinc-300 hover:text-white py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>Casuale</span>
          </button>
        </div>
      </div>

      {/* 3. Grafica & Sprite */}
      <div className="mb-6 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center space-x-2 mb-3 text-amber-400 font-bold text-sm">
          <ImageIcon className="w-4 h-4" />
          <span>3. GRAFICA & SPRITE</span>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-zinc-300">Giocatore / Mirino:</label>
              <div className="flex space-x-1">
                {['#3b82f6', '#22c55e', '#ef4444', '#eab308'].map((col) => (
                  <button
                    key={col}
                    onClick={() => setConfig({ ...config, playerColor: col })}
                    style={{ backgroundColor: col }}
                    className={`w-4 h-4 rounded-full border transition cursor-pointer ${
                      config.playerColor === col ? 'border-white scale-110' : 'border-transparent opacity-60'
                    }`}
                  />
                ))}
              </div>
            </div>
            <select
              value={config.playerSprite}
              onChange={(e) =>
                setConfig({ ...config, playerSprite: e.target.value as PlayerSpriteType })
              }
              className="bg-black border border-zinc-800 text-white text-xs px-3 py-2 rounded-xl w-full focus:outline-none focus:border-zinc-500 cursor-pointer"
            >
              {playerSprites.map((ps) => (
                <option key={ps.id} value={ps.id}>
                  {ps.label}
                </option>
              ))}
            </select>

            {/* Custom Player Skin Panel (Hidden for Text Adventure) */}
            {config.genre !== 'text_adventure' && (
              <div className="mt-2.5 p-2.5 bg-black/60 border border-indigo-500/30 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-indigo-300 flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Skin Giocatore Personalizzata:</span>
                  </span>
                  {config.customPlayerSkin ? (
                    <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/40">
                      Skin Attiva
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-500 font-mono">Opzionale</span>
                  )}
                </div>

                {/* Skin Preview & Reset */}
                {config.customPlayerSkin && (
                  <div className="flex items-center space-x-2.5 bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <div className="w-9 h-9 rounded bg-zinc-900 border border-zinc-700 flex items-center justify-center p-1 shrink-0 overflow-hidden shadow-inner">
                      <img
                        src={config.customPlayerSkin}
                        alt="Skin Giocatore"
                        className="w-full h-full object-contain [image-rendering:pixelated]"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-bold text-zinc-200 truncate">Skin Personale 24x24</div>
                      <div className="text-[10px] text-zinc-400">Attiva nei giochi arcade</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, customPlayerSkin: undefined })}
                      className="text-xs bg-red-950/70 hover:bg-red-900 text-red-300 border border-red-500/40 px-2 py-1 rounded-lg transition cursor-pointer font-semibold shrink-0"
                      title="Rimuovi la skin personalizzata e usa lo sprite originale"
                    >
                      Usa Sprite Default
                    </button>
                  </div>
                )}

                {/* Upload & Chroma Key Option */}
                <div className="space-y-2">
                  <label className="flex items-center justify-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs px-3 py-1.5 rounded-lg border border-zinc-700 cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5 text-indigo-400" />
                    <span>
                      {config.customPlayerSkin
                        ? 'Carica Altra Skin (PNG/JPG)'
                        : 'Carica Skin Giocatore (PNG/JPG)'}
                    </span>
                    <input
                      type="file"
                      accept="image/png, image/jpeg"
                      className="hidden"
                      onChange={handlePlayerSkinUpload}
                    />
                  </label>

                  <div className="flex items-center justify-between px-1">
                    <label className="flex items-center space-x-2 text-[11px] text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.autoRemoveBg ?? true}
                        onChange={(e) =>
                          setConfig({ ...config, autoRemoveBg: e.target.checked })
                        }
                        className="rounded border-zinc-700 bg-zinc-900 text-indigo-600 focus:ring-0 cursor-pointer"
                      />
                      <span>Rimuovi sfondo automatico (Chroma Key)</span>
                    </label>
                    <span className="text-[10px] text-zinc-500">24x24 Pixel</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-zinc-300">Nemici / Bersagli:</label>
              <div className="flex space-x-1">
                {['#ef4444', '#f97316', '#a855f7', '#06b6d4'].map((col) => (
                  <button
                    key={col}
                    onClick={() => setConfig({ ...config, enemyColor: col })}
                    style={{ backgroundColor: col }}
                    className={`w-4 h-4 rounded-full border transition cursor-pointer ${
                      config.enemyColor === col ? 'border-white scale-110' : 'border-transparent opacity-60'
                    }`}
                  />
                ))}
              </div>
            </div>
            <select
              value={config.enemySprite === ('barattolo' as any) ? 'jar' : config.enemySprite}
              onChange={(e) =>
                setConfig({
                  ...config,
                  enemySprite: (e.target.value === 'barattolo' ? 'jar' : e.target.value) as EnemySpriteType,
                })
              }
              className="bg-black border border-zinc-800 text-white text-xs px-3 py-2 rounded-xl w-full focus:outline-none focus:border-zinc-500 cursor-pointer"
            >
              {enemySprites.map((es) => (
                <option key={es.id} value={es.id}>
                  {es.label}
                </option>
              ))}
            </select>

            {/* Custom Enemy Sprite Panel (Hidden for Text Adventure) */}
            {config.genre !== 'text_adventure' && (
              <div className="mt-2.5 p-2.5 bg-black/60 border border-rose-500/30 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-rose-300 flex items-center space-x-1.5">
                    <Upload className="w-3.5 h-3.5 text-rose-400" />
                    <span>Sprite Nemico Personalizzato:</span>
                  </span>
                  {config.customEnemySprite ? (
                    <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/40">
                      Sprite Attivo
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-500 font-mono">Opzionale</span>
                  )}
                </div>

                {/* Enemy Sprite Preview & Reset */}
                {config.customEnemySprite && (
                  <div className="flex items-center space-x-2.5 bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <div className="w-9 h-9 rounded bg-zinc-900 border border-zinc-700 flex items-center justify-center p-1 shrink-0 overflow-hidden shadow-inner">
                      <img
                        src={config.customEnemySprite}
                        alt="Sprite Nemico"
                        className="w-full h-full object-contain [image-rendering:pixelated]"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-bold text-zinc-200 truncate">Nemico Personale 24x24</div>
                      <div className="text-[10px] text-zinc-400">Attivo nei giochi arcade</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, customEnemySprite: undefined })}
                      className="text-xs bg-red-950/70 hover:bg-red-900 text-red-300 border border-red-500/40 px-2 py-1 rounded-lg transition cursor-pointer font-semibold shrink-0"
                      title="Rimuovi lo sprite nemico personalizzato e usa il nemico predefinito"
                    >
                      Usa Nemico Default
                    </button>
                  </div>
                )}

                {/* Upload & Chroma Key Option */}
                <div className="space-y-2">
                  <label className="flex items-center justify-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs px-3 py-1.5 rounded-lg border border-zinc-700 cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5 text-rose-400" />
                    <span>
                      {config.customEnemySprite
                        ? 'Carica Altro Nemico (PNG/JPG)'
                        : 'Carica Sprite Nemico (PNG/JPG)'}
                    </span>
                    <input
                      type="file"
                      accept="image/png, image/jpeg"
                      className="hidden"
                      onChange={handleEnemySpriteUpload}
                    />
                  </label>

                  <div className="flex items-center justify-between px-1">
                    <label className="flex items-center space-x-2 text-[11px] text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.autoRemoveEnemyBg ?? true}
                        onChange={(e) =>
                          setConfig({ ...config, autoRemoveEnemyBg: e.target.checked })
                        }
                        className="rounded border-zinc-700 bg-zinc-900 text-rose-600 focus:ring-0 cursor-pointer"
                      />
                      <span>Rimuovi sfondo automatico (Chroma Key)</span>
                    </label>
                    <span className="text-[10px] text-zinc-500">24x24 Pixel</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-zinc-300">Tema Sfondo Predefinito:</label>
              {currentLevelTheme && (
                <span className="text-[10px] text-fuchsia-300 font-mono">
                  Liv {currentEditingLevel} personalizzato
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={config.theme}
                onChange={(e) => setConfig({ ...config, theme: e.target.value as ThemeType })}
                className="bg-black border border-zinc-800 text-white text-xs px-3 py-2 rounded-xl flex-1 focus:outline-none focus:border-zinc-500 cursor-pointer"
              >
                {config.theme.startsWith('solid:') && (
                  <option value={config.theme}>
                    {getThemeDisplayName(config.theme)}
                  </option>
                )}
                <optgroup label="Colori a Tinta Unica">
                  {SOLID_THEMES.map((th) => (
                    <option key={th.id} value={th.id}>
                      {th.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Temi Animati">
                  {ANIMATED_THEMES.map((th) => (
                    <option key={th.id} value={th.id}>
                      {th.label}
                    </option>
                  ))}
                </optgroup>
              </select>
              <label
                className="flex items-center space-x-1 bg-black border border-zinc-800 hover:border-zinc-600 px-2.5 py-1.5 rounded-xl cursor-pointer shrink-0"
                title="Scegli un colore a tinta unica personalizzato come sfondo predefinito"
              >
                <input
                  type="color"
                  value={getSolidColorHex(config.theme) || '#000000'}
                  onChange={(e) =>
                    setConfig({ ...config, theme: `solid:${e.target.value}` as ThemeType })
                  }
                  className="w-5 h-5 bg-transparent border-0 p-0 cursor-pointer rounded"
                />
                <span className="text-[10px] text-zinc-300 font-semibold">Tinta</span>
              </label>
            </div>
          </div>

          {/* Sfondo Schermata Intro (Solo Arcade, escluso Text Adventure) */}
          {config.genre !== 'text_adventure' && (
            <div className="mt-3 p-2.5 bg-black/60 border border-cyan-500/30 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300 flex items-center space-x-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Sfondo Schermata Intro (JPG/PNG):</span>
                </span>
                {config.introBackground ? (
                  <span className="text-[10px] text-cyan-300 font-mono bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-500/40">
                    Sfondo Attivo
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500 font-mono">Predefinito Retrò</span>
                )}
              </div>

              {/* Anteprima e tasto Rimuovi */}
              {config.introBackground && (
                <div className="flex items-center space-x-2.5 bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                  <div className="w-14 h-9 rounded bg-zinc-900 border border-zinc-700 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                    <img
                      src={config.introBackground}
                      alt="Sfondo Schermata Intro"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold text-zinc-200 truncate">Sfondo Personalizzato</div>
                    <div className="text-[10px] text-zinc-400">Copertina Schermata Intro</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfig({ ...config, introBackground: undefined })}
                    className="text-xs bg-red-950/70 hover:bg-red-900 text-red-300 border border-red-500/40 px-2.5 py-1 rounded-lg transition cursor-pointer font-semibold shrink-0"
                    title="Rimuovi lo sfondo personalizzato e torna allo sfondo predefinito"
                  >
                    Rimuovi
                  </button>
                </div>
              )}

              {/* Tasto Carica */}
              <div>
                <label className="flex items-center justify-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs px-3 py-1.5 rounded-lg border border-zinc-700 cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5 text-cyan-400" />
                  <span>
                    {config.introBackground
                      ? 'Cambia Sfondo Intro (JPG/PNG)'
                      : 'Carica Sfondo Intro (JPG/PNG)'}
                  </span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg"
                    className="hidden"
                    onChange={handleIntroBgUpload}
                  />
                </label>
                <p className="text-[10px] text-zinc-500 mt-1 text-center">
                  Verrà mostrato come copertina a tutto schermo con velo scuro leggibile
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Suoni Web Audio */}
      <div className="mb-6 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center space-x-2 mb-3 text-emerald-400 font-bold text-sm">
          <Volume2 className="w-4 h-4" />
          <span>4. SUONI WEB AUDIO</span>
        </div>

        <div className="space-y-3">
          {/* Selettore Melodia BGM */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-300 whitespace-nowrap">🎵 Melodia BGM:</span>
            <select
              value={config.bgmTrack || 'none'}
              onChange={(e) =>
                setConfig({ ...config, bgmTrack: e.target.value as BgmTrackType })
              }
              className="bg-black border border-zinc-800 text-white text-xs px-2 py-1.5 rounded-lg flex-1 focus:outline-none"
            >
              <option value="none">Nessuna</option>
              <option value="retro_space">1. Spazio Retrò</option>
              <option value="adventure_8bit">2. Avventura 8-Bit</option>
              <option value="fast_action">3. Azione Veloce</option>
              <option value="night_mystery">4. Mistero Notturno</option>
            </select>
          </div>

          {/* Slider Vol. Musica Indipendente */}
          <div>
            <div className="flex justify-between text-xs text-zinc-300 mb-1">
              <span>Vol. Musica:</span>
              <span className="text-emerald-400 font-mono">
                {Math.round((config.bgmVolume ?? 0.15) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={config.bgmVolume ?? 0.15}
              onChange={(e) =>
                setConfig({ ...config, bgmVolume: parseFloat(e.target.value) })
              }
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>

          <div className="pt-2 border-t border-zinc-800/80">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-2">
              Effetti Sonori (SFX)
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-300">Azione:</span>
            <div className="flex items-center space-x-2 flex-1">
              <select
                value={config.actionSound}
                onChange={(e) =>
                  setConfig({ ...config, actionSound: e.target.value as SoundActionType })
                }
                className="bg-black border border-zinc-800 text-white text-xs px-2 py-1.5 rounded-lg flex-1 focus:outline-none"
              >
                {actionSounds.map((as) => (
                  <option key={as} value={as}>
                    {as.toUpperCase()}
                  </option>
                ))}
              </select>
              <button
                onClick={() => soundManager.playAction(config.actionSound, config.actionPitch)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3" />
                <span>Test</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-300">Impatto:</span>
            <div className="flex items-center space-x-2 flex-1">
              <select
                value={config.impactSound}
                onChange={(e) =>
                  setConfig({ ...config, impactSound: e.target.value as SoundImpactType })
                }
                className="bg-black border border-zinc-800 text-white text-xs px-2 py-1.5 rounded-lg flex-1 focus:outline-none"
              >
                {impactSounds.map((ims) => (
                  <option key={ims} value={ims}>
                    {ims.toUpperCase()}
                  </option>
                ))}
              </select>
              <button
                onClick={() => soundManager.playImpact(config.impactSound, config.impactPitch)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1.5 rounded-lg flex items-center space-x-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3" />
                <span>Test</span>
              </button>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-zinc-300 mb-1">
              <span>Pitch / Intonazione:</span>
              <span className="text-emerald-400 font-mono">{config.actionPitch.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={config.actionPitch}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setConfig({ ...config, actionPitch: val, impactPitch: val });
              }}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Launch / Start Screen Button */}
      <button
        onClick={() => {
          soundManager.unlock();
          if (config.isEditorActive) {
            setConfig({ ...config, isEditorActive: false });
          }
          onLaunchGame();
        }}
        className="mt-auto w-full py-4 bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 hover:from-cyan-400 hover:to-fuchsia-400 text-white font-black text-sm tracking-wider rounded-2xl shadow-xl shadow-indigo-500/25 transition transform active:scale-95 cursor-pointer flex items-center justify-center space-x-2"
      >
        <Rocket className="w-5 h-5 animate-bounce" />
        <span>CARICA SCHERMATA INIZIALE</span>
      </button>
    </div>
  );
};
