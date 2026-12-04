import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  X,
  AlertTriangle,
  Camera,
  Gamepad2,
  Map as MapIcon,
  Palette,
  Volume2,
  HelpCircle,
  Compass,
  Crosshair,
  Box,
  Rocket,
  Shield,
  Wand2,
  CheckCircle2,
  Info,
  ScrollText,
} from 'lucide-react';
import { generateAndDownloadPdfManual } from '../utils/generatePdfManual';

interface ManualModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ManualModal: React.FC<ManualModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<
    'snapshot' | 'games' | 'text_adventure' | 'editor' | 'graphics' | 'audio' | 'faq'
  >('snapshot');

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-black border border-zinc-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-zinc-200">
        {/* Modal Header */}
        <div className="bg-zinc-950 border-b border-zinc-800 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-br from-indigo-600 to-fuchsia-600 rounded-xl text-white shadow-lg shadow-indigo-600/30">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-200 to-fuchsia-300">
                MANUALE D&apos;USO UFFICIALE
              </h2>
              <p className="text-xs text-zinc-400">
                Guida interattiva e documentazione tecnica completa
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => generateAndDownloadPdfManual()}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition shadow-md shadow-indigo-600/25 active:scale-95 cursor-pointer"
              title="Genera e scarica il file PDF ufficiale"
            >
              <Download className="w-4 h-4" />
              <span>Scarica PDF</span>
            </button>

            <button
              onClick={handlePrint}
              className="p-2 bg-black hover:bg-zinc-900 text-zinc-300 hover:text-white rounded-xl border border-zinc-800 transition cursor-pointer"
              title="Stampa o Salva PDF dal browser"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 bg-black hover:bg-red-500/20 hover:text-red-400 text-zinc-400 rounded-xl border border-zinc-800 transition cursor-pointer"
              title="Chiudi manuale"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-black border-b border-zinc-800 px-6 py-2.5 flex items-center space-x-2 overflow-x-auto text-xs font-semibold custom-scrollbar">
          <button
            onClick={() => setActiveTab('snapshot')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'snapshot'
                ? 'bg-red-500/20 text-red-300 border border-red-500/40 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-red-400" />
            <span>⚠️ Fotografia 8 Giochi (JSON)</span>
          </button>

          <button
            onClick={() => setActiveTab('games')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'games'
                ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/50 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Gli 8 Giochi & Controlli</span>
          </button>

          <button
            onClick={() => setActiveTab('text_adventure')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'text_adventure'
                ? 'bg-teal-600/30 text-teal-300 border border-teal-500/50 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5 text-teal-400" />
            <span>Avventura Testuale</span>
          </button>

          <button
            onClick={() => setActiveTab('editor')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'editor'
                ? 'bg-fuchsia-600/30 text-fuchsia-300 border border-fuchsia-500/50 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>Editor Livelli</span>
          </button>

          <button
            onClick={() => setActiveTab('graphics')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'graphics'
                ? 'bg-amber-600/30 text-amber-300 border border-amber-500/50 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-amber-400" />
            <span>Grafica & Temi</span>
          </button>

          <button
            onClick={() => setActiveTab('audio')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'audio'
                ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sintesi Audio</span>
          </button>

          <button
            onClick={() => setActiveTab('faq')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
              activeTab === 'faq'
                ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
            <span>FAQ & Guida</span>
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-sm leading-relaxed bg-black">
          {/* CRITICAL WARNING BANNER (ALWAYS VISIBLE OR FEATURED) */}
          <div className="p-4 bg-gradient-to-r from-red-950/40 via-zinc-950 to-black border-2 border-red-500/60 rounded-2xl shadow-xl flex items-start space-x-4">
            <div className="p-2.5 bg-red-600/30 border border-red-500/50 rounded-xl text-red-400 shrink-0 mt-0.5">
              <Camera className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2">
                <span className="bg-red-500 text-white text-[10px] uppercase font-black px-2 py-0.5 rounded-full tracking-wider">
                  Avviso Fondamentale
                </span>
                <h3 className="text-base font-black text-red-300">
                  IL SALVATAGGIO / LOAD JSON È UNA FOTOGRAFIA DI TUTTI GLI 8 GIOCHI!
                </h3>
              </div>
              <p className="text-xs text-zinc-300 leading-normal">
                Quando salvi, esporti o carichi un file <span className="text-cyan-400 font-mono font-bold">.JSON</span>,
                l&apos;operazione <strong className="text-white">NON riguarda solo il gioco attualmente a schermo</strong>, ma cattura una vera e propria{' '}
                <strong className="text-amber-300 underline decoration-amber-400">fotografia istantanea completa di TUTTI GLI 8 MOTORI installati</strong>{' '}
                (Corsa Arcade, Tiro Bersaglio, Arkanoid, Space Shooter, Platform, Maze Runner, Avventura Testuale e Flipper).
              </p>
              <p className="text-[11px] text-zinc-400">
                Tutti i livelli disegnati a mano, le regole, le velocità, le vite, i colori e i record di ciascun gioco vengono racchiusi in quell&apos;unico file.
              </p>
            </div>
          </div>

          {/* TAB 1: SNAPSHOT DETAILS */}
          {activeTab === 'snapshot' && (
            <div className="space-y-5">
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
                <h4 className="text-sm font-bold text-cyan-400 flex items-center space-x-2">
                  <Camera className="w-4 h-4" />
                  <span>Come Funziona la Fotografia Istantanea (.json)?</span>
                </h4>
                <p className="text-xs text-zinc-300">
                  Immagina Game Arcade Creator come una sala giochi con 8 cabinet accesi contemporaneamente:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="bg-black border border-zinc-800 p-3.5 rounded-xl space-y-1.5">
                    <div className="font-bold text-indigo-300 flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Cosa include la Fotografia:</span>
                    </div>
                    <ul className="list-disc list-inside text-zinc-400 space-y-1">
                      <li>Tutti gli 8 giochi completi con le tue modifiche</li>
                      <li>Le mappe e i livelli disegnati a mano con l&apos;editor</li>
                      <li>I punteggi record massimi raggiunti per ciascun gioco</li>
                      <li>Impostazioni di velocità, vite, grafica e frequenze sonore</li>
                      <li>Il gioco attivo al momento dello scatto</li>
                    </ul>
                  </div>

                  <div className="bg-black border border-zinc-800 p-3.5 rounded-xl space-y-1.5">
                    <div className="font-bold text-fuchsia-300 flex items-center space-x-1.5">
                      <Info className="w-4 h-4 text-cyan-400" />
                      <span>Vantaggi della Fotografia:</span>
                    </div>
                    <ul className="list-disc list-inside text-zinc-400 space-y-1">
                      <li>Non rischi di perdere le modifiche cambiando gioco</li>
                      <li>Condividi un solo file con un amico per regalargli l&apos;intera sala giochi</li>
                      <li>Backup completo e sicuro su computer o chiavetta USB</li>
                      <li>Compatibile anche con singoli giochi esportati in precedenza</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Differenza tra Slot e JSON */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
                <h4 className="text-sm font-bold text-amber-400">
                  Differenza tra &quot;Salva Slot&quot; e &quot;Esporta JSON&quot;
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="border-l-2 border-indigo-500 pl-3 space-y-1">
                    <span className="font-bold text-indigo-300">Pulsante &quot;Salva Slot&quot;:</span>
                    <p className="text-zinc-400">
                      Memorizza la fotografia degli 8 giochi nella memoria locale del tuo browser (localStorage). È immediato e comodo durante le sessioni quotidiane, ma legato al browser corrente.
                    </p>
                  </div>
                  <div className="border-l-2 border-cyan-500 pl-3 space-y-1">
                    <span className="font-bold text-cyan-300">Pulsante &quot;JSON&quot; (Esporta/Importa):</span>
                    <p className="text-zinc-400">
                      Scarica un file fisico sul tuo dispositivo. È il modo migliore per conservare copie permanenti, trasferire i giochi su altri computer o condividerli liberamente.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GLI 8 GIOCHI & CONTROLLI */}
          {activeTab === 'games' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-indigo-400 flex items-center space-x-2">
                <Gamepad2 className="w-4 h-4" />
                <span>Gli 8 Motori di Gioco Installati & Regole di Controllo</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* 1. Road */}
                <div className="bg-zinc-950 border border-cyan-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-cyan-400 font-bold text-sm">
                    <Compass className="w-4 h-4" />
                    <span>1. Corsa Notturna (Road Fighter)</span>
                  </div>
                  <p className="text-zinc-300">
                    Sfreccia su una superstrada ad alta velocità. Schiva le auto da corsa nemiche e resta in carreggiata.
                  </p>
                  <div className="bg-black p-2.5 rounded-lg border border-zinc-800 font-mono text-[11px] text-cyan-300">
                    🎮 Controlli: Frecce Sinistra / Destra per sterzare
                  </div>
                </div>

                {/* 2. Target */}
                <div className="bg-zinc-950 border border-fuchsia-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-fuchsia-400 font-bold text-sm">
                    <Crosshair className="w-4 h-4" />
                    <span>2. Poligono Retrò (Tiro al Bersaglio)</span>
                  </div>
                  <p className="text-zinc-300">
                    Colpisci le papere meccaniche, i barattoli e i bersagli fluttuanti prima che escano dallo schermo.
                  </p>
                  <div className="bg-black p-2.5 rounded-lg border border-zinc-800 font-mono text-[11px] text-fuchsia-300">
                    🎮 Controlli: Muovi il Mouse per mirare | Click Sinistro per sparare
                  </div>
                </div>

                {/* 3. Arkanoid */}
                <div className="bg-zinc-950 border border-amber-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                    <Box className="w-4 h-4" />
                    <span>3. Sfida Galattica (Arkanoid)</span>
                  </div>
                  <p className="text-zinc-300">
                    Fai rimbalzare la sfera con la navicella per demolire tutti i mattoni colorati sulla griglia.
                  </p>
                  <div className="bg-black p-2.5 rounded-lg border border-zinc-800 font-mono text-[11px] text-amber-300">
                    🎮 Controlli: Mouse o Frecce SX/DX per la barra | Spazio per lanciare
                  </div>
                </div>

                {/* 4. Shooter */}
                <div className="bg-zinc-950 border border-emerald-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                    <Rocket className="w-4 h-4" />
                    <span>4. Invasione Cosmica (Space Shooter)</span>
                  </div>
                  <p className="text-zinc-300">
                    Pilota la tua nave spaziale attraverso ondate di invasori alieni e droni armati fino ai denti.
                  </p>
                  <div className="bg-black p-2.5 rounded-lg border border-zinc-800 font-mono text-[11px] text-emerald-300">
                    🎮 Controlli: 4 Frecce Direzionali per volare | Spazio per sparare
                  </div>
                </div>

                {/* 5. Platform */}
                <div className="bg-zinc-950 border border-indigo-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm">
                    <Shield className="w-4 h-4" />
                    <span>5. Cavaliere dei Dungeon (Platform 2D)</span>
                  </div>
                  <p className="text-zinc-300">
                    Supera piattaforme sospese, raccogli preziose monete d&apos;oro ed evita o sconfiggi i mostri guardiani.
                  </p>
                  <div className="bg-black p-2.5 rounded-lg border border-zinc-800 font-mono text-[11px] text-indigo-300">
                    🎮 Controlli: Frecce SX/DX per correre | Freccia Su o Spazio per saltare
                  </div>
                </div>

                {/* 6. Maze */}
                <div className="bg-zinc-950 border border-rose-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-rose-400 font-bold text-sm">
                    <Wand2 className="w-4 h-4" />
                    <span>6. Labirinto Cibernetico (Maze Runner)</span>
                  </div>
                  <p className="text-zinc-300">
                    Raccogli tutti i pallini energetici sparsi nei corridoi del labirinto senza farti catturare dai droni.
                  </p>
                  <div className="bg-black p-2.5 rounded-lg border border-zinc-800 font-mono text-[11px] text-rose-300">
                    🎮 Controlli: 4 Frecce Direzionali per guidare il ninja
                  </div>
                </div>

                {/* 7. Avventura Testuale */}
                <div className="bg-zinc-950 border border-teal-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-teal-400 font-bold text-sm">
                    <ScrollText className="w-4 h-4" />
                    <span>7. Avventura Testuale (Percorso Lineare)</span>
                  </div>
                  <p className="text-zinc-300">
                    Esplora stanze numerate in sequenza con diario narrativo, zaino inventario, combattimenti tattici e riquadro pixel art 64x48 animato.
                  </p>
                  <div className="bg-black p-2.5 rounded-lg border border-zinc-800 font-mono text-[11px] text-teal-300">
                    🎮 Controlli: Frecce SX/DX o pulsanti -1/+1 | Raccogli, Combatti, Esamina
                  </div>
                </div>

                {/* 8. Flipper */}
                <div className="bg-zinc-950 border border-pink-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-pink-400 font-bold text-sm">
                    <Gamepad2 className="w-4 h-4" />
                    <span>8. Flipper (Pinball Elettrico)</span>
                  </div>
                  <p className="text-zinc-300">
                    Tavolo da flipper arcade classico. Colpisci la pallina con le palette, colpisci i bumper e accumula punti prima che la sfera cada in basso.
                  </p>
                  <div className="bg-black p-2.5 rounded-lg border border-zinc-800 font-mono text-[11px] text-pink-300">
                    🎮 Controlli: Tasto Z (paletta sinistra) | Tasto M o Freccia Destra (paletta destra)
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB DEDICATA: AVVENTURA TESTUALE */}
          {activeTab === 'text_adventure' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-teal-400 flex items-center space-x-2">
                <ScrollText className="w-4 h-4" />
                <span>Guida Dedicata: Avventura Testuale & Editor Caselle</span>
              </h4>

              <div className="bg-zinc-950 border border-teal-500/30 rounded-2xl p-5 space-y-4 text-xs text-zinc-300">
                <p>
                  Il motore <strong>Avventura Testuale</strong> gestisce un percorso lineare di caselle numerate (di default <strong>0..10</strong>, espandibili liberamente) affiancato da un <strong>Diario di Avventura</strong>, uno <strong>Zaino</strong> persistente tra i livelli e un <strong>Riquadro Pixel 64x48</strong> in tempo reale.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-black border border-zinc-800 p-3.5 rounded-xl space-y-1.5">
                    <div className="font-bold text-cyan-300">Azioni & Vantaggio Tattico</div>
                    <ul className="list-disc list-inside text-zinc-400 space-y-1">
                      <li><strong className="text-white">-1 Indietro / +1 Avanti:</strong> Muoviti tra le caselle (o usa Frecce SX/DX).</li>
                      <li><strong className="text-amber-300">Raccogli:</strong> Prende gli oggetti e li salva nello Zaino.</li>
                      <li><strong className="text-indigo-300">Esamina:</strong> Rivela indizi e garantisce <em>vantaggio tattico</em> sui nemici (niente contrattacco!).</li>
                      <li><strong className="text-rose-300">Combatti:</strong> Affronta i nemici nella casella corrente.</li>
                      <li><strong className="text-fuchsia-300">Uscita:</strong> Usa qualsiasi azione sul portale per avanzare di livello o vincere.</li>
                    </ul>
                  </div>

                  <div className="bg-black border border-zinc-800 p-3.5 rounded-xl space-y-1.5">
                    <div className="font-bold text-teal-300">Editor Caselle & Testi</div>
                    <ul className="list-disc list-inside text-zinc-400 space-y-1">
                      <li>Premi <strong className="text-cyan-300">Apri Editor Caselle &amp; Testi</strong> nel pannello sinistro.</li>
                      <li>Aggiungi (<code>+ Casella</code>) o elimina tappe, imposta titolo, testo principale e testo <em>Esamina</em>.</li>
                      <li>Scegli il tipo: <em>Vuota, Oggetto, Nemico, Indizio, Uscita</em> e i Punti Azione.</li>
                      <li>Personalizza per ogni casella lo <strong>Sfondo</strong> (override tra tutti i colori a tinta unica e i 9 temi animati, incluso <em>Cielo Stellato Random (Spazio)</em>) e lo <strong>Sprite</strong> (geometrico pixel oppure sprite del progetto).</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EDITOR */}
          {activeTab === 'editor' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-fuchsia-400 flex items-center space-x-2">
                <MapIcon className="w-4 h-4" />
                <span>Come Creare e Disegnare i Tuoi Livelli Personalizzati (Punti Nemico, Oggetti & Bonus)</span>
              </h4>

              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4 text-xs text-zinc-300">
                <p>
                  Ogni gioco supporta la personalizzazione completa delle mappe, dei <strong className="text-amber-300">Punti Nemico</strong>, dei <strong className="text-cyan-300">Punti Oggetto/Bonus</strong> e della scelta dell&apos;<strong>Oggetto Bonus</strong> direttamente a video. Clicca <strong className="text-cyan-400">&quot;Attiva Disegno Mappa&quot;</strong> per entrare in modalità editor con salvataggio automatico e badge verde:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-black border border-amber-500/30 p-3 rounded-xl space-y-1">
                    <span className="font-bold text-amber-400">1. Arkanoid (Sfida Galattica):</span>
                    <p className="text-zinc-400">Griglia 5x8 di mattoncini. Configura i <strong>Punti Nemico/Mattone</strong>, i <strong>Punti Oggetto/Bonus</strong> e la scelta dell&apos;<strong>Oggetto Bonus</strong> rilasciato.</p>
                  </div>
                  <div className="bg-black border border-emerald-500/30 p-3 rounded-xl space-y-1">
                    <span className="font-bold text-emerald-400">2. Space Shooter (Invasione Cosmica):</span>
                    <p className="text-zinc-400">Griglia tattica 4x8 di nemici. Imposta <strong>Punti Nemico</strong>, <strong>Punti Oggetto/Bonus</strong> e scegline l&apos;<strong>Oggetto Bonus</strong> associato.</p>
                  </div>
                  <div className="bg-black border border-indigo-500/30 p-3 rounded-xl space-y-1">
                    <span className="font-bold text-indigo-400">3. Platform (Cavaliere dei Dungeon):</span>
                    <p className="text-zinc-400">Editor 2D libero per piattaforme, spine, monete, gemme e nemici. Configura <strong>Punti Nemico</strong>, <strong>Punti Oggetto/Bonus</strong> e <strong>Oggetto Bonus</strong>.</p>
                  </div>
                  <div className="bg-black border border-rose-500/30 p-3 rounded-xl space-y-1">
                    <span className="font-bold text-rose-400">4. Maze Runner (Labirinto Cibernetico):</span>
                    <p className="text-zinc-400">Griglia 40x40 per muri, pallini e guardiani. Regola <strong>Punti Nemico</strong>, <strong>Punti Oggetto/Bonus</strong> e <strong>Oggetto Bonus</strong>.</p>
                  </div>
                  <div className="bg-black border border-cyan-500/30 p-3 rounded-xl space-y-1">
                    <span className="font-bold text-cyan-400">5. Corsa Arcade (Corsa Notturna):</span>
                    <p className="text-zinc-400">Posiziona le auto rivali. Imposta <strong>Punti Nemico</strong>, <strong>Punti Oggetto/Bonus</strong> e <strong>Oggetto Bonus</strong> stradale.</p>
                  </div>
                  <div className="bg-black border border-fuchsia-500/30 p-3 rounded-xl space-y-1">
                    <span className="font-bold text-fuchsia-400">6. Tiro al Bersaglio (Poligono Retrò):</span>
                    <p className="text-zinc-400">Posiziona bersagli e papere. Configura <strong>Punti Nemico</strong>, <strong>Punti Oggetto/Bonus</strong> e <strong>Oggetto Bonus</strong>.</p>
                  </div>
                  <div className="bg-black border border-teal-500/30 p-3 rounded-xl space-y-1">
                    <span className="font-bold text-teal-400">7. Avventura Testuale:</span>
                    <p className="text-zinc-400">Gestisci stanze 0..N, titoli, descrizioni, indizi, tipi di elemento, <strong>Punti Nemico/Azione</strong> e <strong>Oggetto Bonus</strong>.</p>
                  </div>
                  <div className="bg-black border border-pink-500/30 p-3 rounded-xl space-y-1">
                    <span className="font-bold text-pink-400">8. Flipper (Pinball Elettrico):</span>
                    <p className="text-zinc-400">Piazza bumper circolari. Configura <strong>Punti Nemico</strong>, <strong>Punti Oggetto/Bonus</strong> e l&apos;<strong>Oggetto Bonus</strong> attivato.</p>
                  </div>
                </div>

                <div className="bg-black p-3 rounded-xl border border-zinc-800 space-y-1">
                  <span className="font-bold text-fuchsia-300">Strumenti & Gestione Livelli:</span>
                  <p className="text-zinc-400">
                    Usa la gomma per cancellare, le schede Liv 1..10 per gestire più livelli, e assegna uno <strong className="text-cyan-300">Sfondo differente per ogni livello</strong>. I tasti Standard e Casuale generano layout istantanei.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: GRAFICA & TEMI */}
          {activeTab === 'graphics' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-amber-400 flex items-center space-x-2">
                <Palette className="w-4 h-4" />
                <span>Personalizzazione Grafica, Oggetti, Sprite e Sfondi</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-2">
                  <h5 className="font-bold text-cyan-300">Personaggi e Mirini (10):</h5>
                  <p className="text-zinc-300">
                    Puoi selezionare il protagonista tra <strong>Auto da Corsa, Astronave, Mirino Laser, Mirino Luna Park, Cavaliere, Ninja, Robot Mecha, Sottomarino, Mago delle Rune e Hoverbike Speeder</strong>, cambiando colore tra Blu, Verde, Rosso o Giallo.
                  </p>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-2">
                  <h5 className="font-bold text-rose-300">Nemici e Ostacoli (11):</h5>
                  <p className="text-zinc-300">
                    Personalizza l&apos;avversario scegliendo tra <strong>Macchina da Corsa, Barattolo Spaziale, Papera Meccanica, Alieno Invader, Drago, Drone, Asteroide, Teschio Spettrale, Squalo Robotico, Ciclope Mostruoso e Bomba Meccanica</strong>.
                  </p>
                </div>

                {/* Skin Giocatore Personalizzata */}
                <div className="bg-zinc-950 border border-indigo-500/40 p-4 rounded-xl space-y-2 md:col-span-2 shadow-md">
                  <h5 className="font-bold text-indigo-300 flex items-center space-x-2">
                    <span>✨ Skin Giocatore Personalizzata (Opzionale, 100% Locale):</span>
                  </h5>
                  <p className="text-zinc-300 leading-relaxed">
                    Puoi caricare una tua immagine (file <strong>PNG trasparente</strong> oppure <strong>JPG</strong> con sfondo uniforme) dal computer per sostituire l&apos;aspetto visivo del giocatore nei giochi arcade (Corsa, Bersaglio, Arkanoid, Shooter, Platform, Maze, Flipper), senza alterare né hitbox né collisioni.
                  </p>
                  <ul className="list-disc list-inside text-zinc-300 space-y-1">
                    <li><strong className="text-cyan-300">Pixelatura Automatica 24x24:</strong> L&apos;immagine viene convertita a bassa risoluzione (24x24 pixel) mantenendo lo stile pixel-art retrò con rendering non interpolato.</li>
                    <li><strong className="text-amber-300">Scontorno Automatico (Chroma Key):</strong> Con l&apos;opzione attiva di default, il colore di sfondo (pixel 0,0) viene automaticamente reso trasparente se ha distanza cromatica &lt; 45, rimuovendo lo sfondo bianco/uniforme dei file JPG e preservando i PNG già trasparenti.</li>
                    <li><strong className="text-emerald-300">Usa Sprite Default:</strong> Puoi tornare in qualsiasi istante allo sprite originale di fabbrica cliccando sul pulsante dedicato, mantenendo intatti tutti gli asset originali.</li>
                  </ul>
                </div>

                {/* Sprite Nemico Personalizzato */}
                <div className="bg-zinc-950 border border-rose-500/40 p-4 rounded-xl space-y-2 md:col-span-2 shadow-md">
                  <h5 className="font-bold text-rose-300 flex items-center space-x-2">
                    <span>👾 Sprite Nemico Personalizzato (Opzionale, 100% Locale):</span>
                  </h5>
                  <p className="text-zinc-300 leading-relaxed">
                    Puoi personalizzare l&apos;aspetto dei nemici e bersagli caricando un&apos;immagine <strong>PNG</strong> o <strong>JPG</strong> direttamente dal PC. Il nuovo sprite sostituirà i nemici nei giochi arcade (Corsa, Bersaglio, Shooter, Platform, Maze, Flipper) mantenendo inalterate hitbox, velocità e logica di collisione:
                  </p>
                  <ul className="list-disc list-inside text-zinc-300 space-y-1">
                    <li><strong className="text-rose-300">Stile Retrò 24x24:</strong> L&apos;immagine viene scalata a 24x24 pixel con interpolazione disattivata, perfettamente armonizzata con l&apos;estetica arcade.</li>
                    <li><strong className="text-amber-300">Chroma Key Trasparenza:</strong> Spunta attiva di default per eliminare automaticamente il colore dello sfondo (pixel 0,0) con tolleranza &lt; 45.</li>
                    <li><strong className="text-emerald-300">Usa Nemico Default:</strong> Ripristina all&apos;istante i nemici predefiniti originali con un solo clic.</li>
                  </ul>
                </div>

                <div className="bg-zinc-950 border border-amber-500/30 p-4 rounded-xl space-y-2 md:col-span-2">
                  <h5 className="font-bold text-amber-300">Elenco Completo degli Oggetti Piazzabili:</h5>
                  <ul className="list-disc list-inside text-zinc-300 space-y-1">
                    <li><strong>Moneta, Pallino, Stella, Gemma:</strong> Oggetti collezionabili con punteggi bonus.</li>
                    <li><strong>Cuore &amp; Scudo:</strong> Power-up di energia e protezione difensiva.</li>
                    <li><strong>Cubo Bonus &amp; Spine:</strong> Ricompense misteriose Arcade e ostacoli pericolosi da evitare.</li>
                    <li><strong>Mattoni, Piattaforme &amp; Muri:</strong> Strutture piazzabili tramite lo strumento <em>Mattoni</em> in Arkanoid, Platform e Maze.</li>
                  </ul>
                </div>

                <div className="bg-zinc-950 border border-indigo-500/30 p-4 rounded-xl space-y-2 md:col-span-2">
                  <h5 className="font-bold text-indigo-300">
                    Sfondi a Tinta Unica &amp; 9 Temi Animati (uno sfondo diverso per ogni livello!):
                  </h5>
                  <p className="text-cyan-300 font-semibold">
                    A ogni livello puoi mettere uno sfondo differente tramite il menu &quot;Sfondo Livello X&quot; nella sezione 2. EDITOR LIVELLI!
                  </p>
                  <ul className="list-disc list-inside text-zinc-300 space-y-1">
                    <li><strong>13 Colori a Tinta Unica + Tinta libera:</strong> Nero Assoluto, Grigio Ardesia, Grigio Grafite, Blu Notte, Blu Reale, Blu Petrolio, Verde Bosco, Verde Smeraldo, Rosso Cremisi, Viola Profondo, Magenta Scuro, Ambra Scuro, Bianco Ghiaccio, oltre al selettore <em>Tinta</em> esadecimale libero.</li>
                    <li><strong>Poligono Spaziale:</strong> Fondo cosmico con nebulose, pianeta ad anelli e campo stellare.</li>
                    <li><strong>Cielo Stellato Random (Spazio):</strong> Cielo cosmico profondo generato casualmente con stelle scintillanti di colori e dimensioni variabili e stelle cadenti.</li>
                    <li><strong>Luna Park Retrò:</strong> Orizzonte synthwave anni &apos;80 con sole e griglia prospettica.</li>
                    <li><strong>Castello Medievale:</strong> Mura in pietra, luna crescente e fiaccole animate.</li>
                    <li><strong>Città Cyberpunk:</strong> Skyline notturna illuminata da grattacieli al neon.</li>
                    <li><strong>Vulcano, Abissi Oceanici, Foresta Incantata &amp; Deserto:</strong> Fondali animati dedicati per ambientare ogni livello in modo diverso!</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: AUDIO */}
          {activeTab === 'audio' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-emerald-400 flex items-center space-x-2">
                <Volume2 className="w-4 h-4" />
                <span>Sintetizzatore Nativio Web Audio API</span>
              </h4>

              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3 text-xs text-zinc-300">
                <p>
                  Game Arcade Creator non necessita di file audio esterni pesanti o API: utilizza oscillatori in tempo reale gestiti dalla scheda audio del dispositivo.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-black p-3 rounded-xl border border-zinc-800">
                    <span className="font-bold text-emerald-300 block mb-1">Suoni d&apos;Azione:</span>
                    <span className="text-zinc-400">Motore rombante, Laser spaziale, Sparo pistola, Salto elastico, Fendente di spada.</span>
                  </div>
                  <div className="bg-black p-3 rounded-xl border border-zinc-800">
                    <span className="font-bold text-cyan-300 block mb-1">Suoni d&apos;Impatto:</span>
                    <span className="text-zinc-400">Esplosione a rumore bianco, Rimbalzo metallico, Quack comico, Scarica elettrica arcade.</span>
                  </div>
                </div>
                <div className="bg-black p-3 rounded-xl border border-zinc-800">
                  <span className="font-bold text-emerald-300 block mb-1">🎵 Melodie Chiptune BGM (4 Tracce in Loop):</span>
                  <span className="text-zinc-400">
                    Scegli tra &quot;Nessuna&quot;, &quot;1. Spazio Retrò&quot;, &quot;2. Avventura 8-Bit&quot;, &quot;3. Azione Veloce&quot; o &quot;4. Mistero Notturno&quot;.
                    La melodia suona a volume discreto (default 15% regolabile tramite lo slider &quot;Vol. Musica&quot;) SOLO durante la partita in corso, fermandosi automaticamente su schermata iniziale o Game Over.
                  </span>
                </div>
                <div className="mt-2 text-zinc-400">
                  <strong className="text-white">Controllo Pitch:</strong> Sposta il cursore di frequenza da 0.5x (tono grave/pesante) a 1.5x (tono acuto/iper-veloce) e premi <em>&quot;Test&quot;</em> per ascoltare l&apos;effetto all&apos;istante!
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: FAQ */}
          {activeTab === 'faq' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-cyan-400 flex items-center space-x-2">
                <HelpCircle className="w-4 h-4" />
                <span>Domande Frequenti & Risoluzione Dubbi</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-1">
                  <div className="font-bold text-indigo-300">D: Posso salvare solo un gioco invece di tutti gli 8?</div>
                  <div className="text-zinc-300">
                    R: Il formato standard esporta sempre la <strong>fotografia complessiva degli 8 giochi</strong> per garantirti di avere la tua intera collezione al sicuro. Tuttavia, se importi un vecchio file con un gioco singolo, il sistema lo integrerà automaticamente aggiornando quel gioco e conservando gli altri!
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-1">
                  <div className="font-bold text-indigo-300">D: Il gioco funziona anche senza connessione internet?</div>
                  <div className="text-zinc-300">
                    R: Sì! Tutti i motori, l&apos;editor e i sintetizzatori di suono sono 100% eseguiti dal browser in locale.
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-1">
                  <div className="font-bold text-indigo-300">D: Come azzero o aumento le vite del giocatore?</div>
                  <div className="text-zinc-300">
                    R: Nel pannello a sinistra &quot;1. GENERE &amp; REGOLE&quot;, imposta il menu &quot;Numero di Vite&quot; da 1 a 10 e regola la velocità di gioco con lo slider.
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-1">
                  <div className="font-bold text-cyan-300">D: Come funziona la modalità Schermo Intero?</div>
                  <div className="text-zinc-300">
                    R: Un pulsantino discreto in alto a destra (⛶ Schermo Intero / ⤢ Vista Doppia) permette di passare liberamente a schermo intero mantenendo sempre visibile la barra superiore HUD con punti, vite, livello e record, con scaling proporzionale e senza dipendere dal tasto ESC.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-zinc-950 border-t border-zinc-800 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 text-zinc-400">
            <Camera className="w-4 h-4 text-cyan-400" />
            <span>Fotografia 8 Giochi sempre attiva e sincronizzata</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => generateAndDownloadPdfManual()}
              className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl transition shadow-md shadow-indigo-600/30 active:scale-95 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Scarica Manuale PDF Completo</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-black hover:bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold rounded-xl transition cursor-pointer"
            >
              Chiudi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
