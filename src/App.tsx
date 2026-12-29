import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Mail,
  Music,
  Pause,
  Play,
  RotateCw,
  Upload,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import {
  convertImageElementToAscii,
  exportColoredAscii,
  type ColoredAsciiResult,
} from './lib/imageToAscii';
import { RomanticMusicBox } from './lib/musicBox';
import type { FlowerInfo } from './lib/bouquetBuilder';
import romanticBouquetUrl from './assets/images/romantic_lily_bouquet_1798545520646.jpg';
import {
  Bouquet3D,
  type Bouquet3DHandle,
  type CameraPreset,
  type LightingMood,
} from './components/Bouquet3D';
import { LoveNoteModal } from './components/LoveNoteModal';

type ViewMode = '3d' | 'photo' | 'ascii';
type LoopEffect = 'fade' | 'reveal' | 'bloom' | 'shimmer';
type AudioSource = 'piano' | 'custom' | 'hosted';

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: '3d', label: '3D' },
  { id: 'photo', label: 'Portrait' },
  { id: 'ascii', label: 'ASCII' },
];

const CAMERA_ANGLES: { id: CameraPreset; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'top', label: 'Top' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
];

const MOODS: { id: LightingMood; label: string; swatch: string; backdrop: string }[] = [
  {
    id: 'midnight',
    label: 'Midnight Plum',
    swatch: '#D47B9E',
    backdrop: 'radial-gradient(ellipse 85% 75% at 50% 42%, #281525 0%, #130B13 58%, #080508 100%)',
  },
  {
    id: 'candle',
    label: 'Candlelight',
    swatch: '#F0A454',
    backdrop: 'radial-gradient(ellipse 85% 75% at 50% 42%, #331B0E 0%, #180C07 58%, #090503 100%)',
  },
  {
    id: 'golden',
    label: 'Golden Hour',
    swatch: '#F29D80',
    backdrop: 'radial-gradient(ellipse 85% 75% at 50% 38%, #47242A 0%, #201016 58%, #0A0508 100%)',
  },
  {
    id: 'moonlight',
    label: 'Moonlight',
    swatch: '#9EB8EA',
    backdrop: 'radial-gradient(ellipse 85% 75% at 50% 40%, #1B2740 0%, #0E1526 58%, #060910 100%)',
  },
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
  const [petalRain, setPetalRain] = useState<boolean>(true);
  const [mood, setMood] = useState<LightingMood>('midnight');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('front');
  const [presetVersion, setPresetVersion] = useState<number>(0);

  const [musicOn, setMusicOn] = useState<boolean>(false);
  const [musicMenuOpen, setMusicMenuOpen] = useState<boolean>(false);
  const [audioSource, setAudioSource] = useState<AudioSource>('piano');
  const [hostedSongAvailable, setHostedSongAvailable] = useState<boolean>(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customTrackName, setCustomTrackName] = useState<string>('');
  const [volume, setVolume] = useState<number>(0.72);
  const [audioError, setAudioError] = useState<string | null>(null);

  const musicBoxRef = useRef<RomanticMusicBox | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const songInputRef = useRef<HTMLInputElement | null>(null);
  const musicPopoverRef = useRef<HTMLDivElement | null>(null);
  const customAudioUrlRef = useRef<string | null>(null);
  const bouquetRef = useRef<Bouquet3DHandle>(null);

  const [activeWhisper, setActiveWhisper] = useState<FlowerInfo | null>(null);
  const whisperTimerRef = useRef<number | null>(null);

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
  const activeMoodObj = MOODS.find((m) => m.id === mood) ?? MOODS[0];

  // Auto-detect optional /song.mp3 placed in public/ (ignore Netlify SPA HTML fallback)
  useEffect(() => {
    let cancelled = false;
    fetch('/song.mp3', { method: 'HEAD' })
      .then((res) => {
        if (cancelled || !res.ok) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('text/html')) return;
        if (ct.includes('audio') || ct.includes('octet-stream') || ct === '') {
          setHostedSongAvailable(true);
          setAudioSource((prev) => (prev === 'piano' ? 'hosted' : prev));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep latest object URL ref for unmount cleanup
  useEffect(() => {
    customAudioUrlRef.current = customAudioUrl;
  }, [customAudioUrl]);

  // Sync volume across both procedural piano and HTML audio element
  useEffect(() => {
    musicBoxRef.current?.setVolume(volume);
    if (audioElRef.current) {
      audioElRef.current.volume = volume;
    }
  }, [volume]);

  // Close music popover on outside click or Escape
  useEffect(() => {
    if (!musicMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (musicPopoverRef.current && !musicPopoverRef.current.contains(e.target as Node)) {
        setMusicMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMusicMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [musicMenuOpen]);

  // Clean up audio engines and object URL on unmount
  useEffect(() => {
    return () => {
      musicBoxRef.current?.dispose();
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.removeAttribute('src');
        audioElRef.current.load();
      }
      if (customAudioUrlRef.current) {
        URL.revokeObjectURL(customAudioUrlRef.current);
      }
      if (whisperTimerRef.current) window.clearTimeout(whisperTimerRef.current);
    };
  }, []);

  const stopAllAudio = useCallback(() => {
    musicBoxRef.current?.stop();
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
  }, []);

  const startAudioSource = useCallback(
    (source: AudioSource, overrideCustomUrl?: string) => {
      setAudioError(null);
      if (source === 'piano') {
        audioElRef.current?.pause();
        if (!musicBoxRef.current) {
          musicBoxRef.current = new RomanticMusicBox();
        }
        musicBoxRef.current.setVolume(volume);
        musicBoxRef.current.start();
        setMusicOn(true);
        return;
      }

      const targetUrl = source === 'hosted' ? '/song.mp3' : overrideCustomUrl ?? customAudioUrl;
      if (!targetUrl || !audioElRef.current) return;

      musicBoxRef.current?.stop();
      const el = audioElRef.current;
      if (el.getAttribute('data-source') !== targetUrl) {
        el.src = targetUrl;
        el.setAttribute('data-source', targetUrl);
      }
      el.loop = true;
      el.volume = volume;
      el.play()
        .then(() => {
          setMusicOn(true);
        })
        .catch(() => {
          setMusicOn(false);
          setAudioError('Tap Play to start audio.');
        });
    },
    [customAudioUrl, volume]
  );

  const toggleMusicPlayback = () => {
    if (musicOn) {
      stopAllAudio();
      setMusicOn(false);
    } else {
      startAudioSource(audioSource);
    }
  };

  const handleSelectAudioSource = (source: AudioSource) => {
    if (source === 'custom' && !customAudioUrl) {
      songInputRef.current?.click();
      return;
    }
    setAudioSource(source);
    startAudioSource(source);
  };

  const handleUploadSong = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Custom Song';
    setCustomAudioUrl(nextUrl);
    setCustomTrackName(cleanName);
    setAudioSource('custom');
    startAudioSource('custom', nextUrl);
  };

  const activeTrackLabel =
    audioSource === 'hosted'
      ? 'Our Song (song.mp3)'
      : audioSource === 'custom' && customTrackName
        ? customTrackName
        : 'Romantic Piano';

  const activeTrackSubtitle =
    audioSource === 'hosted'
      ? 'Hosted on site · looping'
      : audioSource === 'custom'
        ? 'Your uploaded song · looping'
        : 'Felt piano & strings · Eb major';

  const handleSelectFlower = useCallback((info: FlowerInfo) => {
    setActiveWhisper(info);
    if (whisperTimerRef.current) window.clearTimeout(whisperTimerRef.current);
    whisperTimerRef.current = window.setTimeout(() => {
      setActiveWhisper((curr) => (curr?.id === info.id ? null : curr));
    }, 5200);
  }, []);

  const handleCardClick = useCallback(() => {
    setNoteOpen(true);
  }, []);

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

  // Dynamically size ASCII columns & font size so mobile never scrolls horizontally
  useEffect(() => {
    const updateSizing = () => {
      const w = asciiStageRef.current?.clientWidth || window.innerWidth - 40;
      const usableW = Math.max(220, w - 32);
      const cols = w < 480 ? 44 : w < 768 ? 54 : 64;
      setAsciiColumns(cols);
      const fitted = Math.floor((usableW / (cols * 0.61)) * 10) / 10;
      setAsciiFontSize(Math.max(5.5, Math.min(11.5, fitted)));
    };
    updateSizing();
    window.addEventListener('resize', updateSizing);
    return () => window.removeEventListener('resize', updateSizing);
  }, [viewMode]);

  // Convert portrait into TrueColor ASCII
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

  const handleSave = () => {
    if (viewMode === '3d') {
      bouquetRef.current?.captureSnapshot();
      return;
    }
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
      className="relative w-full h-screen overflow-hidden text-[#F7EEF2] select-none transition-[background] duration-700"
      style={{ background: activeMoodObj.backdrop }}
    >
      {/* Full-Viewport Unobstructed Stage */}
      <div className="absolute inset-0">
        {viewMode === '3d' && (
          <Bouquet3D
            ref={bouquetRef}
            autoRotate={autoRotate}
            fadePulse={fadePulse}
            petalRain={petalRain}
            mood={mood}
            cameraPreset={cameraPreset}
            presetVersion={presetVersion}
            recipientName={note.toName}
            fallbackImageUrl={romanticBouquetUrl}
            onSelectFlower={handleSelectFlower}
            onCardClick={handleCardClick}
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

      {/* Minimal Poetic Title + Whisper Overlay */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between px-6 sm:px-9 pt-6 sm:pt-7 gap-4">
        <div className="space-y-2 max-w-sm">
          <div className="space-y-0.5">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#FDF6F8] leading-none text-balance">
              Romantic Lily Bouquet
            </h1>
            <p className="font-serif italic text-sm sm:text-base text-[#D3BAC6]">
              {note.toName ? `For ${note.toName}, every single day.` : 'For my favorite person, every single day.'}
            </p>
          </div>

          {viewMode === '3d' && activeWhisper && (
            <div className="pointer-events-auto relative rounded-xl bg-[#1A1019]/92 border border-white/[0.12] px-4 py-3 max-w-xs shadow-xl">
              <button
                type="button"
                aria-label="Dismiss flower note"
                onClick={() => setActiveWhisper(null)}
                className="absolute top-2 right-2 p-1 rounded text-[#A88F9C] hover:text-[#FDF6F8]"
              >
                <X className="w-3 h-3" />
              </button>
              <p className="font-serif text-base font-semibold text-[#FFD3E2] pr-5">
                {activeWhisper.name}
              </p>
              <p className="font-serif italic text-sm leading-snug text-[#EAE0E5] mt-0.5">
                “{activeWhisper.meaning}”
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setNoteOpen(true)}
          className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-[#FDF6F8] bg-[#241522]/92 hover:bg-[#341E31] border border-[#F4A0BA]/30 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4A0BA]"
        >
          <Mail className="w-3.5 h-3.5 text-[#F4A0BA]" aria-hidden="true" />
          <span>Open Note</span>
        </button>
      </header>

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center transition-transform duration-200 ${
          dockCollapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
        }`}
        style={{ width: 'min(980px, 95vw)' }}
      >
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-t-lg text-[11px] font-medium text-[#D3BAC6] bg-[#180F18]/94 border border-b-0 border-white/[0.1] hover:text-[#FDF6F8] transition-colors"
        >
          {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>

        <div className="w-full rounded-xl bg-[#180F18]/94 border border-white/[0.1] shadow-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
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

          {/* Center Controls */}
          {viewMode === '3d' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Mood lighting swatches */}
              <div
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-[#0D080D] border border-white/[0.06]"
                aria-label="Lighting mood"
              >
                {MOODS.map((m) => {
                  const active = m.id === mood;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      title={m.label}
                      aria-label={m.label}
                      onClick={() => setMood(m.id)}
                      className={`h-4 w-4 rounded-full transition-transform focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
                        active ? 'scale-110 ring-2 ring-[#FDF6F8]/80' : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: m.swatch }}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setAutoRotate((a) => !a)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  autoRotate
                    ? 'bg-[#F48FB1]/20 text-[#FFD0DF]'
                    : 'bg-[#0D080D] text-[#B59CA8] hover:text-[#FDF6F8]'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{autoRotate ? 'Spinning' : 'Spin'}</span>
              </button>

              <button
                type="button"
                onClick={() => setPetalRain((p) => !p)}
                title="Toggle falling petals"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  petalRain
                    ? 'bg-[#F48FB1]/20 text-[#FFD0DF]'
                    : 'bg-[#0D080D] text-[#B59CA8] hover:text-[#FDF6F8]'
                }`}
              >
                <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Petals</span>
              </button>

              <button
                type="button"
                onClick={() => setFadePulse((p) => !p)}
                className={`hidden lg:inline-flex px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  fadePulse
                    ? 'bg-[#F48FB1]/20 text-[#FFD0DF]'
                    : 'bg-[#0D080D] text-[#B59CA8] hover:text-[#FDF6F8]'
                }`}
              >
                Glow
              </button>

              <div className="hidden xl:flex items-center gap-0.5 pl-1.5 border-l border-white/[0.08]">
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

          {/* Audio, Snapshot & Terminal Export Actions */}
          <div className="flex items-center gap-1 text-xs text-[#CBB4C0]">
            <audio ref={audioElRef} loop preload="none" className="hidden" />
            <input
              ref={songInputRef}
              type="file"
              accept="audio/*"
              onChange={handleUploadSong}
              className="hidden"
              aria-label="Upload custom romantic song"
            />

            <div ref={musicPopoverRef} className="relative">
              {musicMenuOpen && (
                <div
                  role="dialog"
                  aria-label="Music controls"
                  className="absolute bottom-full right-0 mb-3 w-[274px] sm:w-[292px] rounded-xl bg-[#180F18]/96 border border-white/[0.12] shadow-2xl p-3.5 text-[#F7EEF2] z-40"
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#FDF6F8] truncate">
                        {activeTrackLabel}
                      </p>
                      <p className="text-[11px] text-[#B89DAA] truncate">{activeTrackSubtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleMusicPlayback}
                      aria-label={musicOn ? 'Pause music' : 'Play music'}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4A0BA]/20 text-[#FFD0DF] border border-[#F4A0BA]/35 hover:bg-[#F4A0BA]/30 transition-colors"
                    >
                      {musicOn ? (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Volume Slider */}
                  <div className="mt-3 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setVolume((v) => (v > 0 ? 0 : 0.72))}
                      aria-label={volume === 0 ? 'Unmute volume' : 'Mute volume'}
                      className="text-[#CBB4C0] hover:text-[#FDF6F8] transition-colors shrink-0"
                    >
                      {volume === 0 ? (
                        <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      aria-label="Music volume"
                      className="romantic-range flex-1"
                    />
                    <span className="w-8 text-right text-[11px] tabular-nums text-[#B89DAA]">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>

                  {/* Source Selector */}
                  <div className="mt-3 pt-3 border-t border-white/[0.08] flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectAudioSource('piano')}
                      className={`flex-1 min-w-[100px] px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                        audioSource === 'piano'
                          ? 'bg-[#F48FB1]/22 text-[#FFD0DF] border border-[#F4A0BA]/30'
                          : 'bg-[#0D080D] text-[#B89DAA] border border-white/[0.06] hover:text-[#FDF6F8]'
                      }`}
                    >
                      Romantic Piano
                    </button>

                    {hostedSongAvailable && (
                      <button
                        type="button"
                        onClick={() => handleSelectAudioSource('hosted')}
                        className={`flex-1 min-w-[90px] px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                          audioSource === 'hosted'
                            ? 'bg-[#F48FB1]/22 text-[#FFD0DF] border border-[#F4A0BA]/30'
                            : 'bg-[#0D080D] text-[#B89DAA] border border-white/[0.06] hover:text-[#FDF6F8]'
                        }`}
                      >
                        song.mp3
                      </button>
                    )}

                    {customAudioUrl ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleSelectAudioSource('custom')}
                          className={`flex-1 min-w-[84px] truncate px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                            audioSource === 'custom'
                              ? 'bg-[#F48FB1]/22 text-[#FFD0DF] border border-[#F4A0BA]/30'
                              : 'bg-[#0D080D] text-[#B89DAA] border border-white/[0.06] hover:text-[#FDF6F8]'
                          }`}
                          title={customTrackName || 'Uploaded MP3'}
                        >
                          {customTrackName || 'My MP3'}
                        </button>
                        <button
                          type="button"
                          onClick={() => songInputRef.current?.click()}
                          title="Choose another audio file"
                          aria-label="Choose another audio file"
                          className="inline-flex items-center justify-center px-2 py-1.5 rounded-lg text-[11px] bg-[#0D080D] text-[#B89DAA] border border-white/[0.06] hover:text-[#FDF6F8] transition-colors"
                        >
                          <Upload className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => songInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors bg-[#0D080D] text-[#B89DAA] border border-white/[0.06] hover:text-[#FDF6F8]"
                      >
                        <Upload className="w-3 h-3" aria-hidden="true" />
                        <span>Upload MP3</span>
                      </button>
                    )}
                  </div>

                  {audioError && (
                    <p className="mt-2 text-[11px] text-[#F4A0BA]">{audioError}</p>
                  )}

                  <p className="mt-2.5 text-[10px] leading-snug text-[#9F8592]">
                    Drop <code className="font-mono text-[#D3BAC6]">song.mp3</code> into{' '}
                    <code className="font-mono text-[#D3BAC6]">public/</code> before pushing to
                    GitHub to play it for everyone.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMusicMenuOpen((open) => !open)}
                title="Music & song controls"
                aria-label="Music & song controls"
                aria-expanded={musicMenuOpen}
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                  musicOn || musicMenuOpen
                    ? 'bg-[#F48FB1]/20 text-[#FFD0DF]'
                    : 'hover:bg-white/[0.06] hover:text-[#FDF6F8]'
                }`}
              >
                {musicOn ? (
                  <Music className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span className="hidden md:inline">{musicOn ? 'Music On' : 'Music'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSave}
              title={viewMode === '3d' ? 'Capture 3D snapshot as PNG' : 'Save romantic bouquet image'}
              aria-label={viewMode === '3d' ? 'Capture 3D snapshot' : 'Save image'}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-white/[0.06] hover:text-[#FDF6F8] transition-colors whitespace-nowrap"
            >
              {viewMode === '3d' ? (
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden md:inline">{viewMode === '3d' ? 'Snap' : 'Save'}</span>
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
              <span className="hidden sm:inline">{copiedType === 'bash' ? 'Copied' : '.sh'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('python')}
              title="Copy Python script for Windows PowerShell"
              className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-white/[0.06] hover:text-[#FDF6F8] transition-colors whitespace-nowrap"
            >
              {copiedType === 'python' ? (
                <Check className="w-3.5 h-3.5 text-[#F4A0BA]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copiedType === 'python' ? 'Copied' : '.py'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Interactive Hint */}
      {viewMode === '3d' && !dockCollapsed && !activeWhisper && (
        <div className="pointer-events-none hidden sm:block fixed bottom-[106px] left-1/2 -translate-x-1/2 z-20 text-[11px] text-[#B89DAA]/80 tracking-wide whitespace-nowrap">
          Drag to spin 360° · Tap any flower for its meaning · Tap the card to read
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
