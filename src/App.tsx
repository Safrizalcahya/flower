import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Mail,
  Pause,
  Play,
  RotateCw,
} from 'lucide-react';
import {
  convertImageElementToAscii,
  exportColoredAscii,
  type ColoredAsciiResult,
} from './lib/imageToAscii';
import romanticBouquetUrl from './assets/images/romantic_lily_bouquet_1798545520646.jpg';
import { Bouquet3D, type CameraPreset } from './components/Bouquet3D';
import { LoveNoteModal } from './components/LoveNoteModal';

type ViewMode = '3d' | 'photo' | 'ascii';
type LoopEffect = 'fade' | 'reveal' | 'bloom' | 'shimmer';

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: '3d', label: '3D Bouquet' },
  { id: 'photo', label: 'Portrait' },
  { id: 'ascii', label: 'ASCII' },
];

const CAMERA_ANGLES: { id: CameraPreset; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'top', label: 'Top' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
];

const LOOP_EFFECTS: { id: LoopEffect; label: string }[] = [
  { id: 'fade', label: 'Fade In–Out' },
  { id: 'reveal', label: 'Line Reveal' },
  { id: 'bloom', label: 'Bloom Out' },
  { id: 'shimmer', label: 'Shimmer' },
];

const DEFAULT_MESSAGE = "You're my favorite person to be in love with, every single day.";

function readInitialNote() {
  if (typeof window === 'undefined') {
    return { toName: '', fromName: '', message: DEFAULT_MESSAGE };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    toName: params.get('to') ?? '',
    fromName: params.get('from') ?? '',
    message: params.get('msg') ?? DEFAULT_MESSAGE,
  };
}

export default function App() {
  const initialNote = useMemo(readInitialNote, []);
  const [viewMode, setViewMode] = useState<ViewMode>('3d');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [fadePulse, setFadePulse] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('front');
  const [presetVersion, setPresetVersion] = useState<number>(0);

  const [loopEffect, setLoopEffect] = useState<LoopEffect>('fade');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  const [noteOpen, setNoteOpen] = useState<boolean>(false);
  const [note, setNote] = useState(initialNote);

  const [asciiColumns, setAsciiColumns] = useState<number>(60);
  const [asciiFontSize, setAsciiFontSize] = useState<number>(10);
  const [result, setResult] = useState<ColoredAsciiResult | null>(null);
  const asciiStageRef = useRef<HTMLDivElement>(null);

  const [copiedType, setCopiedType] = useState<'bash' | 'python' | null>(null);

  const loopDuration = loopEffect === 'shimmer' ? 4.2 : 5.8;

  // Toggle dock via keyboard shortcut 'H'
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (noteOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [noteOpen]);

  // Dynamically size ASCII columns & font size so mobile never needs horizontal scrolling
  useEffect(() => {
    const updateSizing = () => {
      const w = asciiStageRef.current?.clientWidth || window.innerWidth - 40;
      const usableW = Math.max(220, w - 32);
      const cols = w < 480 ? 44 : w < 768 ? 54 : 64;
      setAsciiColumns(cols);
      // Approximate JetBrains Mono char width ~0.605 * fontSize
      const fitted = Math.floor((usableW / (cols * 0.61)) * 10) / 10;
      setAsciiFontSize(Math.max(5.5, Math.min(11.5, fitted)));
    };
    updateSizing();
    window.addEventListener('resize', updateSizing);
    return () => window.removeEventListener('resize', updateSizing);
  }, [viewMode]);

  // Convert portrait into crisp TrueColor ASCII whenever columns change
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        setResult(
          convertImageElementToAscii(img, {
            columns: asciiColumns,
            ramp: 'classic',
            contrast: 1.22,
            brightness: 10,
            threshold: 20,
            colorMode: 'truecolor',
          })
        );
      } catch {
        // Ignore conversion errors
      }
    };
    img.src = romanticBouquetUrl;
    return () => {
      cancelled = true;
    };
  }, [asciiColumns]);

  const bashLoopScript = useMemo(
    () => (result ? exportColoredAscii(result, 'loop', false, 'romantic-lily-bouquet') : ''),
    [result]
  );
  const pythonScript = useMemo(
    () => (result ? exportColoredAscii(result, 'python', false, 'romantic-lily-bouquet') : ''),
    [result]
  );

  const handleCopy = (type: 'bash' | 'python') => {
    const text = type === 'bash' ? bashLoopScript : pythonScript;
    if (!text) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
    setCopiedType(type);
    window.setTimeout(() => setCopiedType((c) => (c === type ? null : c)), 1800);
  };

  const fallbackCopy = (text: string) => {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    el.remove();
  };

  const handleSavePhoto = () => {
    const a = document.createElement('a');
    a.href = romanticBouquetUrl;
    a.download = 'romantic-lily-bouquet.jpg';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const selectPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetVersion((v) => v + 1);
    setAutoRotate(false);
  };

  return (
    <div
      className="relative w-full h-screen overflow-hidden text-[#F7EEF2] select-none"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 50% 42%, #281525 0%, #130B13 58%, #080508 100%)',
      }}
    >
      {/* Full-Viewport Unobstructed Stage */}
      <div className="absolute inset-0">
        {viewMode === '3d' && (
          <Bouquet3D
            autoRotate={autoRotate}
            fadePulse={fadePulse}
            cameraPreset={cameraPreset}
            presetVersion={presetVersion}
            recipientName={note.toName}
            fallbackImageUrl={romanticBouquetUrl}
          />
        )}

        {viewMode === 'photo' && (
          <div className="w-full h-full flex items-center justify-center p-6 sm:p-12 pb-36">
            <img
              src={romanticBouquetUrl}
              alt="Romantic studio portrait of pink stargazer lilies, golden sunflowers, and sheer white organza"
              referrerPolicy="no-referrer"
              className={`max-h-full max-w-full rounded-2xl object-contain shadow-2xl border border-white/[0.08] ${
                loopEffect === 'fade' ? 'photo-anim-fade' : ''
              } ${!isPlaying ? 'ascii-anim-paused' : ''}`}
              style={{ '--loop-duration': `${loopDuration}s` } as React.CSSProperties}
            />
          </div>
        )}

        {viewMode === 'ascii' && (
          <div
            ref={asciiStageRef}
            className="w-full h-full flex items-center justify-center px-3 sm:px-8 pt-24 pb-36 overflow-hidden"
          >
            {result ? (
              <pre
                className={`ascii-pre leading-[1.06] tracking-normal select-text ${
                  loopEffect === 'fade' ? 'ascii-anim-fade' : ''
                } ${!isPlaying ? 'ascii-anim-paused' : ''}`}
                style={
                  {
                    fontSize: `${asciiFontSize}px`,
                    '--loop-duration': `${loopDuration}s`,
                  } as React.CSSProperties
                }
              >
                {result.rows.map((row, rIdx) => {
                  const totalRows = Math.max(1, result.rows.length);
                  const mid = (totalRows - 1) / 2;
                  const dist = Math.abs(rIdx - mid) / Math.max(1, mid);

                  let rowClass = '';
                  let rowDelay = '0s';
                  if (loopEffect === 'reveal') {
                    rowClass = 'ascii-anim-row';
                    rowDelay = `${((rIdx / totalRows) * (loopDuration * 0.28)).toFixed(2)}s`;
                  } else if (loopEffect === 'bloom') {
                    rowClass = 'ascii-anim-bloom';
                    rowDelay = `${(dist * (loopDuration * 0.26)).toFixed(2)}s`;
                  } else if (loopEffect === 'shimmer') {
                    rowClass = 'ascii-anim-shimmer';
                    rowDelay = `${((rIdx % 10) * 0.24).toFixed(2)}s`;
                  }

                  return (
                    <div
                      key={rIdx}
                      className={rowClass}
                      style={{ '--row-delay': rowDelay } as React.CSSProperties}
                    >
                      {row.map((cell, cIdx) =>
                        cell.empty ? (
                          ' '
                        ) : (
                          <span
                            key={cIdx}
                            style={{ color: `rgb(${cell.r}, ${cell.g}, ${cell.b})` }}
                          >
                            {cell.ch}
                          </span>
                        )
                      )}
                    </div>
                  );
                })}
              </pre>
            ) : (
              <p className="font-serif italic text-lg text-[#CBB4C0]">Blooming…</p>
            )}
          </div>
        )}
      </div>

      {/* Minimal Poetic Title Overlay (No Box / No Clutter) */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between px-6 sm:px-9 pt-6 sm:pt-7">
        <div className="space-y-0.5 max-w-sm">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#FDF6F8] leading-none text-balance">
            Romantic Lily Bouquet
          </h1>
          <p className="font-serif italic text-sm sm:text-base text-[#D3BAC6]">
            {note.toName ? `For ${note.toName}, every single day.` : 'For my favorite person, every single day.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNoteOpen(true)}
          className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-[#FDF6F8] bg-[#241522]/90 hover:bg-[#341E31] border border-[#F4A0BA]/30 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4A0BA]"
        >
          <Mail className="w-3.5 h-3.5 text-[#F4A0BA]" aria-hidden="true" />
          <span>Open Note</span>
        </button>
      </header>

      {/* Collapsible Unified Bottom Control Dock (Solid/RGBA — no backdrop-filter over WebGL) */}
      <div
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center transition-transform duration-200 ${
          dockCollapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
        }`}
        style={{ width: 'min(920px, 94vw)' }}
      >
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-t-lg text-[11px] font-medium text-[#D3BAC6] bg-[#180F18]/92 border border-b-0 border-white/[0.1] hover:text-[#FDF6F8] transition-colors"
        >
          {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>

        <div className="w-full rounded-xl bg-[#180F18]/92 border border-white/[0.1] shadow-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0D080D] border border-white/[0.06]">
            {VIEW_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  viewMode === m.id
                    ? 'bg-[#331F30] text-[#FDF6F8]'
                    : 'text-[#B59CA8] hover:text-[#FDF6F8]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Contextual Center Controls */}
          {viewMode === '3d' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoRotate((a) => !a)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  autoRotate
                    ? 'bg-[#F48FB1]/20 text-[#FFD0DF]'
                    : 'bg-[#0D080D] text-[#B59CA8] hover:text-[#FDF6F8]'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{autoRotate ? 'Spinning' : 'Auto-Spin'}</span>
              </button>

              <button
                type="button"
                onClick={() => setFadePulse((p) => !p)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  fadePulse
                    ? 'bg-[#F48FB1]/20 text-[#FFD0DF]'
                    : 'bg-[#0D080D] text-[#B59CA8] hover:text-[#FDF6F8]'
                }`}
              >
                Soft Glow
              </button>

              <div className="hidden sm:flex items-center gap-0.5 pl-1 border-l border-white/[0.08]">
                {CAMERA_ANGLES.map((ang) => (
                  <button
                    key={ang.id}
                    type="button"
                    onClick={() => selectPreset(ang.id)}
                    className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                      cameraPreset === ang.id && !autoRotate
                        ? 'text-[#FFD0DF] bg-white/[0.08]'
                        : 'text-[#A88F9C] hover:text-[#FDF6F8]'
                    }`}
                  >
                    {ang.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#331F30] text-[#FDF6F8] hover:bg-[#41283D] transition-colors mr-1"
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              {LOOP_EFFECTS.map((eff) => (
                <button
                  key={eff.id}
                  type="button"
                  onClick={() => {
                    setLoopEffect(eff.id);
                    setIsPlaying(true);
                  }}
                  className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                    loopEffect === eff.id
                      ? 'bg-[#F48FB1]/20 text-[#FFD0DF]'
                      : 'text-[#A88F9C] hover:text-[#FDF6F8]'
                  }`}
                >
                  {eff.label}
                </button>
              ))}
            </div>
          )}

          {/* Save & Terminal Export Actions */}
          <div className="flex items-center gap-2 text-xs text-[#CBB4C0]">
            <button
              type="button"
              onClick={handleSavePhoto}
              title="Save romantic bouquet image"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-white/[0.06] hover:text-[#FDF6F8] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Save</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy('bash')}
              title="Copy looping Bash script for VS Code terminal"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-white/[0.06] hover:text-[#FDF6F8] transition-colors whitespace-nowrap"
            >
              {copiedType === 'bash' ? (
                <Check className="w-3.5 h-3.5 text-[#F4A0BA]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copiedType === 'bash' ? 'Copied' : 'Bash .sh'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy('python')}
              title="Copy Python script for Windows PowerShell"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-white/[0.06] hover:text-[#FDF6F8] transition-colors whitespace-nowrap"
            >
              {copiedType === 'python' ? (
                <Check className="w-3.5 h-3.5 text-[#F4A0BA]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copiedType === 'python' ? 'Copied' : 'Python'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Drag Hint for 3D Mode */}
      {viewMode === '3d' && !dockCollapsed && (
        <div className="pointer-events-none hidden sm:block fixed bottom-[106px] left-1/2 -translate-x-1/2 z-20 text-[11px] text-[#B89DAA]/80 tracking-wide whitespace-nowrap">
          Drag to rotate 360° · Scroll or pinch to zoom
        </div>
      )}

      {/* Interactive Greeting Card Modal */}
      <LoveNoteModal
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        toName={note.toName}
        fromName={note.fromName}
        message={note.message}
        onPersonalize={setNote}
      />
    </div>
  );
}
