import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameConfig, GameState } from '../types';
import {
  AdventureRuntimeState,
  createInitialAdventureState,
  moveAdventureTile,
  performAdventureAction,
  renderAdventurePixelBox,
} from '../engines/textAdventureEngine';
import { soundManager } from '../utils/audio';
import {
  ArrowLeft,
  ArrowRight,
  Backpack,
  Eye,
  Hand,
  Play,
  RotateCcw,
  Swords,
} from 'lucide-react';

interface TextAdventureViewProps {
  config: GameConfig;
  onUpdateStats: (score: number, lives: number, level: number, state: GameState) => void;
  startSignal: number;
}

export const TextAdventureView: React.FC<TextAdventureViewProps> = ({
  config,
  onUpdateStats,
  startSignal,
}) => {
  const pixelCanvasRef = useRef<HTMLCanvasElement>(null);

  const [runtime, setRuntime] = useState<AdventureRuntimeState>(() =>
    createInitialAdventureState(config, 1, 'start')
  );

  // Sincronizza l'HUD principale ad ogni cambio di stato
  useEffect(() => {
    onUpdateStats(runtime.score, runtime.lives, runtime.level, runtime.gameState);
  }, [runtime.score, runtime.lives, runtime.level, runtime.gameState, onUpdateStats]);

  // Se l'utente modifica i livelli/regole o preme "Carica Schermata Iniziale", resetta se in start
  useEffect(() => {
    if (startSignal > 0) {
      soundManager.unlock();
      setRuntime(createInitialAdventureState(config, 1, 'playing'));
    }
  }, [startSignal]);

  // Aggiorna le caselle correnti se modificate nell'editor mentre si è in 'start'
  useEffect(() => {
    if (runtime.gameState === 'start') {
      setRuntime(createInitialAdventureState(config, 1, 'start'));
    }
  }, [config.levels, config.lives, config.theme]);

  const handleStartPlay = useCallback(() => {
    soundManager.unlock();
    soundManager.playAction(config.actionSound, config.actionPitch);
    setRuntime(createInitialAdventureState(config, 1, 'playing'));
  }, [config]);

  const handleMove = useCallback(
    (delta: -1 | 1) => {
      soundManager.unlock();
      setRuntime((prev) => moveAdventureTile(prev, delta, config));
    },
    [config]
  );

  const handleAction = useCallback(
    (action: 'collect' | 'fight' | 'examine') => {
      soundManager.unlock();
      setRuntime((prev) => performAdventureAction(prev, action, config));
    },
    [config]
  );

  // Controlli da tastiera: Frecce Destra/Sinistra per +1 / -1, Spazio per iniziare
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleMove(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleMove(1);
      } else if (
        (e.key === ' ' || e.key === 'Enter') &&
        runtime.gameState !== 'playing'
      ) {
        e.preventDefault();
        handleStartPlay();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove, handleStartPlay, runtime.gameState]);

  const currentTile = runtime.tiles[runtime.position];
  const isTileCollected = runtime.collectedIndices.includes(runtime.position);
  const isTileDefeated = runtime.defeatedIndices.includes(runtime.position);
  const isTileCleared =
    (currentTile?.elementType === 'item' && isTileCollected) ||
    (currentTile?.elementType === 'enemy' && isTileDefeated);

  // Rendering continuo del piccolo riquadro grafico pixellato a forme geometriche
  useEffect(() => {
    const canvas = pixelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const renderLoop = (now: number) => {
      renderAdventurePixelBox(ctx, currentTile, config, {
        time: now,
        isCleared: isTileCleared,
        level: runtime.level,
      });
      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [currentTile, config, isTileCleared, runtime.level]);

  const maxIndex = Math.max(0, runtime.tiles.length - 1);

  return (
    <div className="relative w-full aspect-[4/3] bg-black flex flex-col justify-between p-4 sm:p-5 text-zinc-100 select-none overflow-hidden">
      {/* Striscia lineare delle caselle (es. 0..10) */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-2.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-2">
          <span>
            PERCORSO LINEARE: CASELLA{' '}
            <strong className="text-cyan-400">{runtime.position}</strong> / {maxIndex}
          </span>
          <span className="text-amber-300 font-semibold truncate max-w-[260px]">
            {runtime.lastActionFeedback}
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {runtime.tiles.map((t) => {
            const isCurrent = t.index === runtime.position;
            const cleared =
              (t.elementType === 'item' && runtime.collectedIndices.includes(t.index)) ||
              (t.elementType === 'enemy' && runtime.defeatedIndices.includes(t.index));

            return (
              <div
                key={t.index}
                className={`flex-1 min-w-[34px] h-9 rounded-lg border flex flex-col items-center justify-center text-[11px] font-mono font-bold transition ${
                  isCurrent
                    ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-md shadow-cyan-500/25 scale-105'
                    : cleared
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : t.elementType === 'exit'
                    ? 'bg-fuchsia-950/40 border-fuchsia-500/40 text-fuchsia-300'
                    : 'bg-black border-zinc-800 text-zinc-400'
                }`}
                title={`Casella ${t.index}: ${t.title}`}
              >
                <span>{t.index}</span>
                <span className="text-[8px] leading-none opacity-80">
                  {isCurrent
                    ? '▲'
                    : cleared
                    ? '✓'
                    : t.elementType === 'enemy'
                    ? '⚔'
                    : t.elementType === 'item'
                    ? '◆'
                    : t.elementType === 'exit'
                    ? '★'
                    : '·'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Corpo centrale: Testo della Casella + Piccolo Riquadro Grafico Pixellato */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-4 my-3 flex-1 min-h-0">
        {/* Pannello Testuale */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between min-h-0 overflow-hidden">
          <div className="space-y-2 overflow-y-auto pr-1 custom-scrollbar">
            <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-2">
              <h3 className="text-base sm:text-lg font-black text-cyan-300 font-mono truncate">
                [{runtime.position}] {currentTile?.title || 'Stanza'}
              </h3>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border shrink-0 ${
                  isTileCleared
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : currentTile?.elementType === 'enemy'
                    ? 'bg-red-950/60 border-red-500/40 text-red-300'
                    : currentTile?.elementType === 'item'
                    ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                    : currentTile?.elementType === 'exit'
                    ? 'bg-fuchsia-950/60 border-fuchsia-500/40 text-fuchsia-300'
                    : 'bg-black border-zinc-700 text-zinc-300'
                }`}
              >
                {isTileCleared
                  ? 'Completata'
                  : currentTile?.elementType === 'enemy'
                  ? 'Nemico'
                  : currentTile?.elementType === 'item'
                  ? 'Oggetto'
                  : currentTile?.elementType === 'clue'
                  ? 'Indizio'
                  : currentTile?.elementType === 'exit'
                  ? 'Uscita'
                  : 'Libera'}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed">
              {currentTile?.description || 'Ti trovi lungo il percorso lineare.'}
            </p>

            {/* Diario ultimi eventi */}
            <div className="mt-2 pt-2 border-t border-zinc-800">
              <div className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 mb-1">
                Diario di Avventura
              </div>
              <div className="space-y-1 text-[11px] font-mono text-zinc-300 max-h-24 overflow-y-auto custom-scrollbar">
                {runtime.log.slice(-4).map((entry, idx) => (
                  <div
                    key={idx}
                    className={
                      idx === runtime.log.slice(-4).length - 1
                        ? 'text-cyan-300 font-semibold'
                        : 'text-zinc-400'
                    }
                  >
                    &gt; {entry}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Inventario compatto */}
          <div className="mt-2 pt-2 border-t border-zinc-800 flex items-center gap-2 text-[11px] text-zinc-300 overflow-x-auto">
            <Backpack className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-semibold text-zinc-400 shrink-0">Zaino:</span>
            {runtime.inventory.length === 0 ? (
              <span className="text-zinc-500 italic">Vuoto</span>
            ) : (
              <div className="flex items-center gap-1.5">
                {runtime.inventory.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-1.5 py-0.5 bg-amber-950/50 border border-amber-500/40 rounded text-amber-200 whitespace-nowrap text-[10px]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Piccolo Riquadro Grafico Molto Pixellato a Forme Geometriche (solo elemento della casella) */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex flex-col items-center justify-between">
          <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 font-bold">
            Elemento Casella
          </div>

          <div className="relative border-2 border-zinc-800 rounded-lg overflow-hidden bg-black shadow-inner">
            <canvas
              ref={pixelCanvasRef}
              width={64}
              height={48}
              style={{ imageRendering: 'pixelated' }}
              className="w-[176px] h-[132px] block"
            />
          </div>

          <div className="text-center">
            <div className="text-xs font-bold text-white truncate max-w-[176px]">
              {isTileCleared
                ? 'Elemento Risolto'
                : currentTile?.elementName || 'Area Vuota'}
            </div>
            <div className="text-[10px] font-mono text-zinc-400">
              {currentTile?.points && !isTileCleared
                ? `+${currentTile.points} pt`
                : 'Stile Retrò Pixel'}
            </div>
          </div>
        </div>
      </div>

      {/* Controlli Movimento (-1 / +1) e Pulsanti Azione (Raccogli, Combatti, Esamina) */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
        {/* Movimento -1 / +1 */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleMove(-1)}
            disabled={runtime.gameState !== 'playing' || runtime.position <= 0}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-black hover:bg-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed border border-zinc-800 text-cyan-300 transition cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>-1 Indietro</span>
          </button>

          <button
            onClick={() => handleMove(1)}
            disabled={runtime.gameState !== 'playing' || runtime.position >= maxIndex}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition cursor-pointer active:scale-95 shadow-md shadow-cyan-600/20"
          >
            <span>+1 Avanti</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Azioni: Raccogli, Combatti, Esamina */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleAction('collect')}
            disabled={runtime.gameState !== 'playing'}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-amber-600/90 hover:bg-amber-500 disabled:opacity-40 text-white transition cursor-pointer active:scale-95"
          >
            <Hand className="w-3.5 h-3.5" />
            <span>Raccogli</span>
          </button>

          <button
            onClick={() => handleAction('fight')}
            disabled={runtime.gameState !== 'playing'}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-rose-600/90 hover:bg-rose-500 disabled:opacity-40 text-white transition cursor-pointer active:scale-95"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Combatti</span>
          </button>

          <button
            onClick={() => handleAction('examine')}
            disabled={runtime.gameState !== 'playing'}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-indigo-600/90 hover:bg-indigo-500 disabled:opacity-40 text-white transition cursor-pointer active:scale-95"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Esamina</span>
          </button>
        </div>
      </div>

      {/* Overlay Start / Game Over / Victory */}
      {runtime.gameState !== 'playing' && (
        <div className="absolute inset-0 bg-black/92 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
          {runtime.gameState === 'gameover' ? (
            <>
              <div className="text-4xl font-black text-red-500 font-mono mb-2">
                GAME OVER
              </div>
              <p className="text-zinc-300 text-sm mb-5 font-mono">
                Punteggio Finale: {runtime.score}
              </p>
              <button
                onClick={handleStartPlay}
                className="px-7 py-3.5 bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-400 hover:to-indigo-500 text-white font-black text-sm rounded-2xl shadow-xl transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>RIPROVA AVVENTURA</span>
              </button>
            </>
          ) : runtime.gameState === 'victory' ? (
            <>
              <div className="text-4xl font-black text-emerald-400 font-mono mb-2">
                VITTORIA!
              </div>
              <p className="text-zinc-200 text-sm mb-5 font-mono">
                Hai completato tutte le caselle! Punteggio Finale: {runtime.score}
              </p>
              <button
                onClick={handleStartPlay}
                className="px-7 py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-white font-black text-sm rounded-2xl shadow-xl transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>GIOCA DI NUOVO</span>
              </button>
            </>
          ) : (
            <>
              <h2 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-fuchsia-400 mb-2">
                {config.name || 'AVVENTURA TESTUALE'}
              </h2>
              <p className="text-zinc-300 text-xs sm:text-sm max-w-md mb-6 font-mono">
                Muoviti tra le caselle (0..{maxIndex}) con Frecce SX/DX o pulsanti -1 / +1. Usa
                Raccogli, Combatti ed Esamina!
              </p>
              <button
                onClick={handleStartPlay}
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-base rounded-2xl shadow-xl shadow-indigo-600/30 transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>GIOCA ORA (O PREMI SPAZIO)</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
