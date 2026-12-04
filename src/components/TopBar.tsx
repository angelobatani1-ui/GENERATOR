import React, { useRef, useState } from 'react';
import { GameConfig, GameGenre } from '../types';
import { soundManager } from '../utils/audio';
import {
  Save,
  Download,
  Upload,
  Volume2,
  VolumeX,
  Gamepad2,
  BookOpen,
  Camera,
  AlertTriangle,
  Info,
  Layers,
} from 'lucide-react';

interface TopBarProps {
  config: GameConfig;
  setConfig: React.Dispatch<React.SetStateAction<GameConfig>>;
  savedSlots: { name: string; date?: string; config?: GameConfig }[];
  onSaveSlot: () => void;
  onLoadSlot: (index: number) => void;
  onExportJson: () => void;
  onImportJson: (jsonStr: string) => void;
  onOpenManual: () => void;
  muted: boolean;
  setMuted: (muted: boolean) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  config,
  setConfig,
  savedSlots,
  onSaveSlot,
  onLoadSlot,
  onExportJson,
  onImportJson,
  onOpenManual,
  muted,
  setMuted,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showSnapshotTooltip, setShowSnapshotTooltip] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onImportJson(content);
      }
    };
    reader.readAsText(file);
    // Reset file input so the same file can be selected again
    e.target.value = '';
  };

  const getGenreBadge = (genre: GameGenre) => {
    switch (genre) {
      case 'road':
        return { label: 'Corsa', color: 'text-cyan-400 bg-cyan-950/60 border-cyan-500/40' };
      case 'target':
        return { label: 'Bersaglio', color: 'text-fuchsia-400 bg-fuchsia-950/60 border-fuchsia-500/40' };
      case 'arkanoid':
        return { label: 'Arkanoid', color: 'text-amber-400 bg-amber-950/60 border-amber-500/40' };
      case 'shooter':
        return { label: 'Shooter', color: 'text-emerald-400 bg-emerald-950/60 border-emerald-500/40' };
      case 'platform':
        return { label: 'Platform', color: 'text-indigo-400 bg-indigo-950/60 border-indigo-500/40' };
      case 'maze':
        return { label: 'Maze', color: 'text-rose-400 bg-rose-950/60 border-rose-500/40' };
      case 'text_adventure':
        return {
          label: 'Avventura Testuale',
          color: 'text-teal-300 bg-teal-950/60 border-teal-500/40',
        };
      case 'flipper':
        return { label: 'Flipper', color: 'text-pink-400 bg-pink-950/60 border-pink-500/40' };
      default:
        return { label: genre, color: 'text-zinc-400 bg-zinc-950 border-zinc-800' };
    }
  };

  const currentBadge = getGenreBadge(config.genre);

  return (
    <header className="bg-black border-b border-zinc-800 px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 select-none shadow-lg z-50 relative">
      {/* Brand & Active Game Tag */}
      <div className="flex items-center space-x-3">
        <div className="bg-gradient-to-br from-indigo-600 to-fuchsia-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-600/30">
          <Gamepad2 className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-fuchsia-400">
              GAME ARKADE GENERATOR
            </h1>
            <span
              className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border ${currentBadge.color}`}
            >
              {currentBadge.label}
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 hidden sm:block">
            Generatore Giochi 2D • Fotografia 8 Motori Sincronizzati
          </p>
        </div>
      </div>

      {/* Game Name Input */}
      <div className="flex items-center space-x-2 w-64 sm:w-72 flex-shrink-0">
        <label className="text-xs font-semibold text-zinc-400 whitespace-nowrap">Titolo:</label>
        <input
          type="text"
          value={config.name}
          onChange={(e) => setConfig({ ...config, name: e.target.value })}
          className="bg-zinc-950 border border-zinc-800 text-white px-2.5 py-1.5 rounded-lg text-xs sm:text-sm w-full focus:outline-none focus:border-zinc-500 transition shadow-inner font-medium"
          placeholder="Es. Sfida Galattica"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2 flex-wrap">
        {/* MANUAL PDF BUTTON (REQUESTED BY USER) */}
        <button
          onClick={onOpenManual}
          className="flex items-center space-x-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition shadow-md shadow-indigo-600/25 active:scale-95 cursor-pointer"
          title="Apri il manuale d'uso completo e scarica il PDF"
        >
          <BookOpen className="w-4 h-4 text-cyan-300" />
          <span className="font-semibold">Manuale PDF</span>
        </button>

        {/* SNAPSHOT NOTIFICATION BADGE & HOVER EXPLANATION */}
        <div className="relative">
          <button
            onClick={() => setShowSnapshotTooltip(!showSnapshotTooltip)}
            onMouseEnter={() => setShowSnapshotTooltip(true)}
            onMouseLeave={() => setShowSnapshotTooltip(false)}
            className="flex items-center space-x-1.5 bg-zinc-950 hover:bg-red-950/40 border border-red-500/50 text-red-300 text-xs font-semibold px-2.5 py-2 rounded-xl transition cursor-pointer"
            title="Spiegazione: Salvataggio e Load JSON valgono per tutti gli 8 giochi (Fotografia del momento)"
          >
            <Camera className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            <span className="hidden md:inline">Fotografia 8 Giochi</span>
            <Info className="w-3 h-3 text-red-400/80" />
          </button>

          {showSnapshotTooltip && (
            <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 p-3 bg-black border-2 border-red-500/70 rounded-xl shadow-2xl text-xs text-zinc-200 z-50 animate-fadeIn pointer-events-none">
              <div className="flex items-center space-x-1.5 text-red-400 font-bold mb-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>AVVISO SALVATAGGIO / LOAD JSON</span>
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed mb-2">
                Il salvataggio e il caricamento del file <strong>.JSON</strong> rappresentano una{' '}
                <strong className="text-amber-300">fotografia istantanea di TUTTI GLI 8 GIOCHI</strong>{' '}
                installati (Corsa, Bersaglio, Arkanoid, Shooter, Platform, Maze, Avventura Testuale e Flipper) con tutti i livelli disegnati!
              </p>
              <div className="text-[10px] text-cyan-300 font-mono bg-zinc-950 p-1.5 rounded-lg border border-zinc-800">
                1 file JSON = L'intera sala giochi a quel momento
              </div>
            </div>
          )}
        </div>

        {/* Saved slots dropdown */}
        <div className="flex items-center space-x-1">
          <select
            onChange={(e) => {
              if (e.target.value !== '') {
                onLoadSlot(Number(e.target.value));
              }
            }}
            defaultValue=""
            className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs px-2.5 py-2 rounded-xl focus:outline-none focus:border-zinc-500 cursor-pointer"
          >
            <option value="" disabled>Carica Slot...</option>
            {savedSlots.map((slot, idx) => (
              <option key={idx} value={idx}>
                {slot.name || `Slot ${idx + 1}`}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onSaveSlot}
          className="flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-2.5 py-2 rounded-xl transition shadow-md shadow-indigo-600/20 active:scale-95 cursor-pointer"
          title="Salva la fotografia degli 8 giochi nello slot locale del browser"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Salva Slot</span>
        </button>

        {/* JSON Export */}
        <button
          onClick={onExportJson}
          className="flex items-center space-x-1 bg-zinc-950 hover:bg-zinc-900 text-zinc-200 text-xs font-semibold px-2.5 py-2 rounded-xl transition border border-zinc-800 active:scale-95 cursor-pointer"
          title="Esporta Fotografia JSON degli 8 giochi"
        >
          <Download className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">JSON</span>
        </button>



        {/* JSON Import */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center space-x-1 bg-zinc-950 hover:bg-zinc-900 text-zinc-200 text-xs font-semibold px-2.5 py-2 rounded-xl transition border border-zinc-800 active:scale-95 cursor-pointer"
          title="Importa Fotografia JSON (aggiorna tutti gli 8 giochi)"
        >
          <Upload className="w-3.5 h-3.5 text-fuchsia-400" />
          <span className="hidden sm:inline">Importa</span>
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json"
          className="hidden"
        />

        {/* Audio Mute Toggle */}
        <button
          onClick={() => {
            const nextMuted = !muted;
            setMuted(nextMuted);
            soundManager.setMuted(nextMuted);
          }}
          className={`p-2 rounded-xl border transition cursor-pointer ${
            muted
              ? 'bg-red-500/20 border-red-500/50 text-red-400'
              : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
          }`}
          title={muted ? 'Riattiva Audio' : 'Disattiva Audio'}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
