import React, { useEffect, useRef, useState } from 'react';
import {
  AdventureElementType,
  AdventureSpriteSource,
  AdventureTileData,
  GameConfig,
  ThemeType,
} from '../types';
import {
  renderAdventurePixelBox,
  resolveAdventureTilesForLevel,
} from '../engines/textAdventureEngine';
import { Check, Plus, Trash2 } from 'lucide-react';
import { ANIMATED_THEMES, SOLID_THEMES, getThemeDisplayName } from '../utils/themes';

interface TextAdventureEditorProps {
  config: GameConfig;
  setConfig: React.Dispatch<React.SetStateAction<GameConfig>>;
}

const SPRITE_OPTIONS: { id: AdventureSpriteSource; label: string }[] = [
  { id: 'geometric', label: '⬛ Forme Geometriche Pixel (Codice)' },
  { id: 'object:coin', label: '🪙 Oggetto: Moneta' },
  { id: 'object:gem', label: '💎 Oggetto: Gemma' },
  { id: 'object:star', label: '⭐ Oggetto: Stella' },
  { id: 'object:heart_item', label: '❤️ Oggetto: Cuore' },
  { id: 'object:shield_item', label: '🛡️ Oggetto: Scudo' },
  { id: 'object:bonus', label: '🎁 Oggetto: Cubo Bonus' },
  { id: 'object:spikes', label: '⚠️ Oggetto: Spine' },
  { id: 'object:dot', label: '🟡 Oggetto: Pallino' },
  { id: 'enemy:skull', label: '💀 Nemico: Teschio' },
  { id: 'enemy:dragon', label: '🐉 Nemico: Drago' },
  { id: 'enemy:alien', label: '👾 Nemico: Alieno' },
  { id: 'enemy:drone', label: '🛸 Nemico: Drone' },
  { id: 'enemy:cyclops', label: '👁️ Nemico: Ciclope' },
  { id: 'enemy:shark', label: '🦈 Nemico: Squalo' },
  { id: 'enemy:bomb', label: '💣 Nemico: Bomba' },
  { id: 'enemy:duck', label: '🦆 Nemico: Papera' },
  { id: 'enemy:jar', label: '🥫 Nemico: Barattolo' },
  { id: 'enemy:asteroid', label: '☄️ Nemico: Asteroide' },
  { id: 'enemy:racing_car', label: '🏎️ Nemico: Auto' },
];

export const TextAdventureEditor: React.FC<TextAdventureEditorProps> = ({
  config,
  setConfig,
}) => {
  const curLvl = config.currentEditingLevel || 1;
  const tiles = resolveAdventureTilesForLevel(config, curLvl);
  const [selectedTileIndex, setSelectedTileIndex] = useState<number>(0);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const safeIndex = Math.min(selectedTileIndex, Math.max(0, tiles.length - 1));
  const activeTile = tiles[safeIndex];

  useEffect(() => {
    if (selectedTileIndex >= tiles.length && tiles.length > 0) {
      setSelectedTileIndex(tiles.length - 1);
    }
  }, [tiles.length, selectedTileIndex]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const drawLoop = (now: number) => {
      renderAdventurePixelBox(ctx, activeTile, config, {
        time: now,
        isCleared: false,
        level: curLvl,
      });
      animId = requestAnimationFrame(drawLoop);
    };
    animId = requestAnimationFrame(drawLoop);
    return () => cancelAnimationFrame(animId);
  }, [activeTile, config, curLvl]);

  const updateTiles = (nextTiles: AdventureTileData[]) => {
    const normalized = nextTiles.map((t, i) => ({ ...t, index: i }));
    setConfig((prev) => ({
      ...prev,
      levels: {
        ...prev.levels,
        [curLvl]: {
          ...(prev.levels?.[curLvl] || {}),
          adventureTiles: normalized,
        },
      },
    }));
  };

  const updateCurrentTile = (patch: Partial<AdventureTileData>) => {
    const next = tiles.map((t, idx) => (idx === safeIndex ? { ...t, ...patch } : t));
    updateTiles(next);
  };

  const handleAddTile = () => {
    const nextIdx = tiles.length;
    const newTile: AdventureTileData = {
      index: nextIdx,
      title: `Casella ${nextIdx}`,
      description: 'Nuova stanza personalizzata aggiunta al percorso.',
      examineText: 'Dettagli nascosti di questa casella.',
      elementType: 'none',
      elementName: 'Stanza Vuota',
      points: 100,
      spriteSource: 'geometric',
    };
    const next = [...tiles, newTile];
    updateTiles(next);
    setSelectedTileIndex(nextIdx);
  };

  const handleRemoveTile = () => {
    if (tiles.length <= 2) return;
    const next = tiles.filter((_, idx) => idx !== safeIndex);
    updateTiles(next);
    setSelectedTileIndex(Math.max(0, safeIndex - 1));
  };

  return (
    <div className="relative w-full aspect-[4/3] bg-black flex flex-col justify-between p-4 text-zinc-100 overflow-hidden">
      {/* Header Editor */}
      <div className="flex items-center justify-between bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2">
        <div className="text-xs font-mono font-bold text-cyan-300">
          ✏️ EDITOR AVVENTURA TESTUALE — LIVELLO {curLvl} ({tiles.length} caselle: 0..
          {tiles.length - 1})
        </div>
        <button
          onClick={() => setConfig({ ...config, isEditorActive: false })}
          className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-[11px] font-black rounded-lg shadow flex items-center space-x-1 transition cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>TESTA / GIOCA</span>
        </button>
      </div>

      {/* Selettore Casella (0..10+) */}
      <div className="my-2 bg-zinc-950 border border-zinc-800 rounded-xl p-2 flex items-center gap-1.5 overflow-x-auto">
        {tiles.map((t) => (
          <button
            key={t.index}
            onClick={() => setSelectedTileIndex(t.index)}
            className={`min-w-[38px] h-9 px-2 rounded-lg text-xs font-mono font-bold border transition cursor-pointer flex flex-col items-center justify-center shrink-0 ${
              t.index === safeIndex
                ? 'bg-fuchsia-600/35 border-fuchsia-400 text-white shadow'
                : 'bg-black border-zinc-800 text-zinc-400 hover:text-white'
            }`}
            title={t.title}
          >
            <span>{t.index}</span>
            <span className="text-[8px] opacity-75">
              {t.elementType === 'enemy'
                ? '⚔'
                : t.elementType === 'item'
                ? '◆'
                : t.elementType === 'exit'
                ? '★'
                : t.elementType === 'clue'
                ? '?'
                : '·'}
            </span>
          </button>
        ))}

        <button
          onClick={handleAddTile}
          className="h-9 px-2.5 rounded-lg text-xs font-bold border border-dashed border-cyan-500/60 text-cyan-300 hover:bg-cyan-950/40 flex items-center space-x-1 shrink-0 cursor-pointer"
          title="Aggiungi una nuova casella in coda"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Casella</span>
        </button>

        {tiles.length > 2 && (
          <button
            onClick={handleRemoveTile}
            className="h-9 px-2 rounded-lg text-xs font-bold border border-red-500/40 text-red-400 hover:bg-red-950/40 flex items-center shrink-0 cursor-pointer"
            title="Rimuovi casella selezionata"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Form di modifica della casella selezionata + Anteprima Pixellata */}
      {activeTile && (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-3 flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">
                  Titolo Casella [{activeTile.index}]:
                </label>
                <input
                  type="text"
                  value={activeTile.title}
                  onChange={(e) => updateCurrentTile({ title: e.target.value })}
                  className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">
                  Tipo Elemento Casella:
                </label>
                <select
                  value={activeTile.elementType}
                  onChange={(e) =>
                    updateCurrentTile({
                      elementType: e.target.value as AdventureElementType,
                    })
                  }
                  className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-400"
                >
                  <option value="none">Vuota (Solo passaggio)</option>
                  <option value="item">Oggetto (Raccogli)</option>
                  <option value="enemy">Nemico (Combatti)</option>
                  <option value="clue">Indizio (Esamina)</option>
                  <option value="exit">Uscita / Traguardo</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">
                Testo Principale (cosa accade entrando nella casella):
              </label>
              <textarea
                rows={2}
                value={activeTile.description}
                onChange={(e) => updateCurrentTile({ description: e.target.value })}
                className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">
                Testo Pulsante "Esamina":
              </label>
              <textarea
                rows={2}
                value={activeTile.examineText}
                onChange={(e) => updateCurrentTile({ examineText: e.target.value })}
                className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">
                  Nome Elemento:
                </label>
                <input
                  type="text"
                  value={activeTile.elementName}
                  onChange={(e) => updateCurrentTile({ elementName: e.target.value })}
                  className="w-full bg-black border border-zinc-800 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">
                  Punti Azione:
                </label>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  step={10}
                  value={activeTile.points}
                  onChange={(e) =>
                    updateCurrentTile({ points: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-full bg-black border border-zinc-800 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">
                  Sfondo Casella (Progetto):
                </label>
                <select
                  value={activeTile.themeOverride || ''}
                  onChange={(e) =>
                    updateCurrentTile({
                      themeOverride: (e.target.value || undefined) as ThemeType | undefined,
                    })
                  }
                  className="w-full bg-black border border-zinc-800 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-400"
                >
                  <option value="">Predefinito del Livello / Gioco</option>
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
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1 font-semibold">
                Sprite / Grafica Associata (Progetto o Geometrica):
              </label>
              <select
                value={activeTile.spriteSource || 'geometric'}
                onChange={(e) =>
                  updateCurrentTile({
                    spriteSource: e.target.value as AdventureSpriteSource,
                  })
                }
                className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-400"
              >
                {SPRITE_OPTIONS.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Anteprima Pixellata in tempo reale */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex flex-col items-center justify-center space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 font-bold text-center">
              Anteprima Riquadro Pixel
            </div>

            <div className="border-2 border-zinc-800 rounded-lg overflow-hidden bg-black">
              <canvas
                ref={previewCanvasRef}
                width={64}
                height={48}
                style={{ imageRendering: 'pixelated' }}
                className="w-[176px] h-[132px] block"
              />
            </div>

            <div className="text-[11px] text-center text-zinc-300 font-mono">
              Casella {activeTile.index}: {activeTile.elementName}
            </div>
            <div className="text-[10px] text-center text-zinc-500">
              Sfondo:{' '}
              {getThemeDisplayName(
                activeTile.themeOverride || config.levels?.[curLvl]?.theme || config.theme
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
