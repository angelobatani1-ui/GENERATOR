import React, { useState, useEffect, useCallback } from 'react';
import { GameConfig, GameGenre, ArcadeSnapshot, SavedSlot } from './types';
import {
  createDefaultAllGames,
  createSnapshotFromGames,
  parseSnapshotOrConfig,
  INITIAL_GAMES,
} from './utils/defaultGames';
import { TopBar } from './components/TopBar';
import { ConfigPanel } from './components/ConfigPanel';
import { GameCanvas } from './components/GameCanvas';
import { ManualModal } from './components/ManualModal';
import { soundManager } from './utils/audio';
import { Camera, CheckCircle2, AlertTriangle, X, Info, Volume2, VolumeX } from 'lucide-react';

interface ToastInfo {
  id: number;
  type: 'success' | 'info' | 'warning';
  title: string;
  message: string;
}

export default function App() {
  // All 6 games managed synchronously
  const [games, setGames] = useState<Record<GameGenre, GameConfig>>(() => {
    const win = typeof window !== 'undefined' ? (window as any) : {};
    if (win.SAVED_GAMES) {
      return win.SAVED_GAMES;
    }
    if (win.SAVED_CONFIG && win.SAVED_CONFIG.genre) {
      const defaults = createDefaultAllGames();
      defaults[win.SAVED_CONFIG.genre as GameGenre] = {
        ...defaults[win.SAVED_CONFIG.genre as GameGenre],
        ...win.SAVED_CONFIG,
        isEditorActive: false,
      };
      return defaults;
    }

    const savedBonusItem = (typeof localStorage !== 'undefined'
      ? (localStorage.getItem('arcade_creator_selected_bonus_item') as any)
      : null) || 'coin';

    const savedSnapshot = localStorage.getItem('arcade_creator_games_snapshot_v2');
    if (savedSnapshot) {
      try {
        const parsed = JSON.parse(savedSnapshot);
        if (parsed && typeof parsed === 'object') {
          const defaults = createDefaultAllGames();
          const genres: GameGenre[] = [
            'road',
            'target',
            'arkanoid',
            'shooter',
            'platform',
            'maze',
            'text_adventure',
            'flipper',
          ];
          for (const g of genres) {
            if (parsed[g]) {
              defaults[g] = {
                ...defaults[g],
                ...parsed[g],
                enemiesShoot: parsed[g].enemiesShoot !== undefined ? parsed[g].enemiesShoot : true,
                enemyPoints: parsed[g].enemyPoints !== undefined ? parsed[g].enemyPoints : 100,
                bonusPoints: parsed[g].bonusPoints !== undefined ? parsed[g].bonusPoints : 50,
                selectedBonusItem: parsed[g].selectedBonusItem || savedBonusItem,
                isEditorActive: false,
              };
            }
          }
          return defaults;
        }
      } catch (e) {
        console.error('Error loading snapshot from localStorage', e);
      }
    }

    // Migrate from legacy single config if present
    const legacySingle = localStorage.getItem('arcade_creator_current');
    if (legacySingle) {
      try {
        const parsed = JSON.parse(legacySingle);
        if (parsed && parsed.genre) {
          const defaults = createDefaultAllGames();
          defaults[parsed.genre as GameGenre] = {
            ...defaults[parsed.genre as GameGenre],
            ...parsed,
            isEditorActive: false,
          };
          return defaults;
        }
      } catch (e) {
        console.error('Error loading legacy config', e);
      }
    }

    return createDefaultAllGames();
  });

  const [activeGenre, setActiveGenre] = useState<GameGenre>(() => {
    const win = typeof window !== 'undefined' ? (window as any) : {};
    if (win.SAVED_ACTIVE_GENRE && ['road', 'target', 'arkanoid', 'shooter', 'platform', 'maze', 'text_adventure', 'flipper'].includes(win.SAVED_ACTIVE_GENRE)) {
      return win.SAVED_ACTIVE_GENRE as GameGenre;
    }
    if (win.SAVED_CONFIG && win.SAVED_CONFIG.genre) {
      return win.SAVED_CONFIG.genre as GameGenre;
    }

    const saved = localStorage.getItem('arcade_creator_active_genre');
    if (
      saved &&
      ['road', 'target', 'arkanoid', 'shooter', 'platform', 'maze', 'text_adventure', 'flipper'].includes(
        saved
      )
    ) {
      return saved as GameGenre;
    }
    return 'arkanoid';
  });

  const [savedSlots, setSavedSlots] = useState<SavedSlot[]>(() => {
    const saved = localStorage.getItem('arcade_creator_slots_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }

    // Initial preset snapshots representing collections of all 6 games
    const initialSnapshot = createSnapshotFromGames(
      createDefaultAllGames(),
      'arkanoid',
      'Sala Giochi Arcade (Predefinita)'
    );

    return [
      {
        name: 'Sala Giochi Arcade (Classica)',
        date: new Date().toLocaleDateString('it-IT'),
        snapshot: initialSnapshot,
      },
      {
        name: 'Pack Retrò 80s (Tutti gli 8 Giochi)',
        date: new Date().toLocaleDateString('it-IT'),
        snapshot: {
          ...initialSnapshot,
          snapshotName: 'Pack Retrò 80s',
          activeGenre: 'road',
        },
      },
      {
        name: 'Sfida Master (Difficoltà Alta)',
        date: new Date().toLocaleDateString('it-IT'),
        snapshot: {
          ...initialSnapshot,
          snapshotName: 'Sfida Master',
          activeGenre: 'target',
        },
      },
    ];
  });

  const [isManualOpen, setIsManualOpen] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastInfo | null>(null);
  const [launchSignal, setLaunchSignal] = useState<number>(0);

  // Current active game config derived from games[activeGenre]
  const config = games[activeGenre] || INITIAL_GAMES[activeGenre];

  // Auto-save snapshot of all 6 games to localStorage whenever games changes
  useEffect(() => {
    try {
      localStorage.setItem('arcade_creator_games_snapshot_v2', JSON.stringify(games));
      localStorage.setItem('arcade_creator_active_genre', activeGenre);
      if (config.selectedBonusItem) {
        localStorage.setItem('arcade_creator_selected_bonus_item', config.selectedBonusItem);
      }
    } catch (e) {
      console.error('LocalStorage write failed', e);
    }
  }, [games, activeGenre, config.selectedBonusItem]);

  const showToast = useCallback((type: 'success' | 'info' | 'warning', title: string, message: string) => {
    const id = Date.now();
    setToast({ id, type, title, message });
    setTimeout(() => {
      setToast((cur) => (cur?.id === id ? null : cur));
    }, 5000);
  }, []);

  // Update configuration for the active game
  const handleSetConfig: React.Dispatch<React.SetStateAction<GameConfig>> = useCallback(
    (action) => {
      setGames((prevGames) => {
        const currentActiveConfig = prevGames[activeGenre] || INITIAL_GAMES[activeGenre];
        const nextConfig =
          typeof action === 'function' ? action(currentActiveConfig) : action;

        // If global settings (enemiesShoot, enemyPoints, bonusPoints, selectedBonusItem) changed, propagate to ALL games synchronously
        const enemiesShootChanged =
          nextConfig.enemiesShoot !== undefined &&
          nextConfig.enemiesShoot !== currentActiveConfig.enemiesShoot;
        const enemyPointsChanged =
          nextConfig.enemyPoints !== undefined &&
          nextConfig.enemyPoints !== currentActiveConfig.enemyPoints;
        const bonusPointsChanged =
          nextConfig.bonusPoints !== undefined &&
          nextConfig.bonusPoints !== currentActiveConfig.bonusPoints;
        const selectedBonusItemChanged =
          nextConfig.selectedBonusItem !== undefined &&
          nextConfig.selectedBonusItem !== currentActiveConfig.selectedBonusItem;

        if (enemiesShootChanged || enemyPointsChanged || bonusPointsChanged || selectedBonusItemChanged) {
          if (selectedBonusItemChanged && nextConfig.selectedBonusItem) {
            try {
              localStorage.setItem('arcade_creator_selected_bonus_item', nextConfig.selectedBonusItem);
            } catch (e) {}
          }
          const updatedGames: Record<GameGenre, GameConfig> = { ...prevGames };
          const genres: GameGenre[] = [
            'road',
            'target',
            'arkanoid',
            'shooter',
            'platform',
            'maze',
            'text_adventure',
            'flipper',
          ];
          for (const g of genres) {
            if (updatedGames[g]) {
              updatedGames[g] = {
                ...updatedGames[g],
                ...(enemiesShootChanged ? { enemiesShoot: nextConfig.enemiesShoot } : {}),
                ...(enemyPointsChanged ? { enemyPoints: nextConfig.enemyPoints } : {}),
                ...(bonusPointsChanged ? { bonusPoints: nextConfig.bonusPoints } : {}),
                ...(selectedBonusItemChanged ? { selectedBonusItem: nextConfig.selectedBonusItem } : {}),
              };
            }
          }
          if (nextConfig.genre && nextConfig.genre !== activeGenre) {
            setActiveGenre(nextConfig.genre);
            updatedGames[activeGenre] = { ...updatedGames[activeGenre], isEditorActive: false };
            updatedGames[nextConfig.genre] = {
              ...nextConfig,
              enemiesShoot: nextConfig.enemiesShoot,
              enemyPoints: nextConfig.enemyPoints,
              bonusPoints: nextConfig.bonusPoints,
              selectedBonusItem: nextConfig.selectedBonusItem,
            };
          } else {
            updatedGames[activeGenre] = nextConfig;
          }
          return updatedGames;
        }

        // If the genre within nextConfig is different from activeGenre, switch genre seamlessly
        if (nextConfig.genre && nextConfig.genre !== activeGenre) {
          setActiveGenre(nextConfig.genre);
          return {
            ...prevGames,
            [activeGenre]: { ...currentActiveConfig, isEditorActive: false },
            [nextConfig.genre]: nextConfig,
          };
        }

        return {
          ...prevGames,
          [activeGenre]: nextConfig,
        };
      });
    },
    [activeGenre]
  );

  // Switch game genre while preserving both games
  const handleSelectGenre = (newGenre: GameGenre) => {
    if (newGenre === activeGenre) return;
    setActiveGenre(newGenre);
  };

  // Save full 8-game snapshot to browser slot
  const handleSaveSlot = () => {
    const slotName = prompt(
      'Inserisci un nome per questo salvataggio:\n(ATTENZIONE: Verrà salvata la FOTOGRAFIA DI TUTTI GLI 8 GIOCHI)',
      config.name ? `${config.name} (Fotografia 8 Giochi)` : 'Nuova Fotografia Arcade'
    );
    if (!slotName) return;

    const snapshot = createSnapshotFromGames(games, activeGenre, slotName);
    const newSlot: SavedSlot = {
      name: slotName,
      date: new Date().toLocaleDateString('it-IT') + ' ' + new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }),
      snapshot,
    };

    const updatedSlots = [newSlot, ...savedSlots.slice(0, 9)]; // keep up to 10 slots
    setSavedSlots(updatedSlots);
    localStorage.setItem('arcade_creator_slots_v2', JSON.stringify(updatedSlots));

    showToast(
      'success',
      'Fotografia 8 Giochi Salvata!',
      `Lo slot "${slotName}" racchiude lo stato contemporaneo di tutti e 8 i giochi installati.`
    );
  };

  // Load 8-game snapshot from slot
  const onLoadSlot = (index: number) => {
    const selected = savedSlots[index];
    if (!selected) return;

    if (selected.snapshot && selected.snapshot.games) {
      setGames({
        ...createDefaultAllGames(),
        ...selected.snapshot.games,
      });
      if (selected.snapshot.activeGenre) {
        setActiveGenre(selected.snapshot.activeGenre);
      }
      showToast(
        'info',
        'Fotografia Ripristinata!',
        `Caricato lo slot "${selected.name}". Tutti gli 8 giochi sono stati ripristinati a quello scatto.`
      );
    } else {
      // Legacy slot fallback
      showToast('warning', 'Caricamento Parziale', 'Lo slot selezionato conteneva una configurazione parziale.');
    }
  };

  // Export full 8-game snapshot to JSON file
  const handleExportJson = () => {
    const allEightGames = {
      ...createDefaultAllGames(),
      ...games,
    };
    const snapshot = createSnapshotFromGames(
      allEightGames,
      activeGenre,
      `${config.name || 'Arcade'} (Snapshot 8 Giochi)`
    );

    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(snapshot, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadAnchor.setAttribute('download', `arcade_fotografia_8_giochi_${dateStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    showToast(
      'success',
      'Fotografia JSON Esportata!',
      'Il file scaricato include lo stato istantaneo di TUTTI GLI 8 GIOCHI (Corsa, Bersaglio, Arkanoid, Shooter, Platform, Maze, Avventura Testuale e Flipper).'
    );
  };

  // Import full 6-game snapshot (or single game) from JSON file
  const handleImportJson = (jsonStr: string) => {
    try {
      const result = parseSnapshotOrConfig(jsonStr, games, activeGenre);
      setGames(result.snapshot.games);
      if (result.snapshot.activeGenre) {
        setActiveGenre(result.snapshot.activeGenre);
      }

      showToast(
        result.isFullSnapshot ? 'success' : 'info',
        result.isFullSnapshot ? 'Fotografia Completa Ripristinata!' : 'Gioco Singolo Importato!',
        result.message
      );
    } catch (e) {
      alert('File JSON non valido o formato non riconosciuto.');
    }
  };

  const handleUpdateHighScore = (newScore: number) => {
    setGames((prev) => ({
      ...prev,
      [activeGenre]: {
        ...prev[activeGenre],
        highScore: Math.max(prev[activeGenre].highScore, newScore),
      },
    }));
  };

  return (
    <div className="min-h-screen bg-black flex flex-col font-sans text-zinc-100 antialiased overflow-hidden">
      {/* Top Navigation & Controls */}
      <TopBar
        config={config}
        setConfig={handleSetConfig}
        savedSlots={savedSlots.map((s) => ({ name: s.name, date: s.date }))}
        onSaveSlot={handleSaveSlot}
        onLoadSlot={onLoadSlot}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onOpenManual={() => setIsManualOpen(true)}
        muted={muted}
        setMuted={setMuted}
      />

      {/* Floating Notification Toast */}
      {toast && (
        <div className="fixed top-16 right-5 z-50 max-w-md w-full animate-fadeIn shadow-2xl">
          <div
            className={`p-4 rounded-2xl border backdrop-blur-md flex items-start space-x-3 text-xs bg-black/95 ${
              toast.type === 'success'
                ? 'border-emerald-500/60 text-emerald-200'
                : toast.type === 'warning'
                ? 'border-amber-500/60 text-amber-200'
                : 'border-indigo-500/60 text-indigo-200'
            }`}
          >
            <div className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 shrink-0">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : toast.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              ) : (
                <Camera className="w-4 h-4 text-indigo-400" />
              )}
            </div>
            <div className="flex-1 space-y-0.5">
              <div className="font-bold text-white text-sm">{toast.title}</div>
              <p className="text-zinc-300 leading-normal">{toast.message}</p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="p-1 hover:bg-zinc-900 rounded-lg text-zinc-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Studio Layout: Left Config Panel, Right Game Canvas */}
      <div className="flex flex-col lg:flex-row flex-1 h-[calc(100vh-65px)] overflow-hidden">
        <ConfigPanel
          config={config}
          setConfig={handleSetConfig}
          onSelectGenre={handleSelectGenre}
          onOpenManual={() => setIsManualOpen(true)}
          onLaunchGame={() => {
            // Closes editor if open and readies game
            handleSetConfig((prev) => ({ ...prev, isEditorActive: false }));
            setLaunchSignal((s) => s + 1);
          }}
        />

        <GameCanvas
          config={config}
          setConfig={handleSetConfig}
          onUpdateHighScore={handleUpdateHighScore}
          launchSignal={launchSignal}
          muted={muted}
        />
      </div>

      {/* PDF & Interactive User Manual Modal */}
      <ManualModal
        isOpen={isManualOpen}
        onClose={() => setIsManualOpen(false)}
      />
    </div>
  );
}
