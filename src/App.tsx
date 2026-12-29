import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Pause, Play } from 'lucide-react';
import {
  convertImageElementToAscii,
  exportColoredAscii,
  type ColoredAsciiResult,
} from './lib/imageToAscii';

import romanticBouquetUrl from './assets/images/romantic_lily_bouquet_1798545520646.jpg';

const ROMANTIC_BOUQUET_URL = romanticBouquetUrl;

type ViewMode = 'both' | 'photo' | 'ascii';
type LoopEffect = 'fade' | 'reveal' | 'bloom' | 'shimmer';

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: 'both', label: 'Both' },
  { id: 'photo', label: 'Bouquet' },
  { id: 'ascii', label: 'ASCII' },
];

const LOOP_EFFECTS: { id: LoopEffect; label: string }[] = [
  { id: 'fade', label: 'Fade In–Out' },
  { id: 'reveal', label: 'Line Reveal' },
  { id: 'bloom', label: 'Bloom Out' },
  { id: 'shimmer', label: 'Shimmer' },
];

const AMBIENT_PETALS = [
  { left: '12%', top: '76%', size: 8, dx: '24px', dur: '14s', delay: '0s', color: '#F9B8C9' },
  { left: '24%', top: '42%', size: 6, dx: '-18px', dur: '17s', delay: '3s', color: '#FFE0B5' },
  { left: '38%', top: '82%', size: 7, dx: '28px', dur: '15s', delay: '6s', color: '#F5A6BE' },
  { left: '54%', top: '30%', size: 5, dx: '-20px', dur: '19s', delay: '1.5s', color: '#FFD6E0' },
  { left: '68%', top: '78%', size: 8, dx: '-26px', dur: '16s', delay: '4.5s', color: '#F8C4D4' },
  { left: '82%', top: '52%', size: 6, dx: '20px', dur: '18s', delay: '2s', color: '#FFE5C4' },
  { left: '90%', top: '74%', size: 7, dx: '-16px', dur: '15s', delay: '7.5s', color: '#F4A0BA' },
];

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('both');
  const [loopEffect, setLoopEffect] = useState<LoopEffect>('fade');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [result, setResult] = useState<ColoredAsciiResult | null>(null);
  const [imgError, setImgError] = useState<boolean>(false);
  const [copiedType, setCopiedType] = useState<'bash' | 'python' | null>(null);

  const loopDuration = loopEffect === 'shimmer' ? 4.2 : 5.8;

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const converted = convertImageElementToAscii(img, {
          columns: 60,
          ramp: 'classic',
          contrast: 1.22,
          brightness: 10,
          threshold: 20,
          colorMode: 'truecolor',
        });
        setResult(converted);
      } catch {
        // Leave result null if canvas conversion fails
      }
    };
    img.onerror = () => {
      if (!cancelled) setImgError(true);
    };
    img.src = ROMANTIC_BOUQUET_URL;

    return () => {
      cancelled = true;
    };
  }, []);

  const bashLoopScript = useMemo(() => {
    if (!result) return '';
    return exportColoredAscii(result, 'loop', false, 'romantic-lily-bouquet');
  }, [result]);

  const pythonScript = useMemo(() => {
    if (!result) return '';
    return exportColoredAscii(result, 'python', false, 'romantic-lily-bouquet');
  }, [result]);

  const handleCopy = (type: 'bash' | 'python') => {
    const text = type === 'bash' ? bashLoopScript : pythonScript;
    if (!text) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
    setCopiedType(type);
    window.setTimeout(() => {
      setCopiedType((curr) => (curr === type ? null : curr));
    }, 1800);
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
    a.href = ROMANTIC_BOUQUET_URL;
    a.download = 'romantic-lily-bouquet.jpg';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const asciiFontSize = viewMode === 'ascii' ? 11.5 : 9.5;

  return (
    <div
      className="relative min-h-screen flex flex-col overflow-hidden text-[#F5ECF0]"
      style={{
        background:
          'radial-gradient(ellipse 80% 70% at 50% 42%, #241422 0%, #120B12 58%, #090609 100%)',
      }}
    >
      {/* Subtle drifting ambient light specks */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {AMBIENT_PETALS.map((p, idx) => (
          <span
            key={idx}
            className={`absolute rounded-full blur-[2px] ambient-petal ${
              !isPlaying ? 'ascii-anim-paused' : ''
            }`}
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                '--drift-x': p.dx,
                '--drift-duration': p.dur,
                '--drift-delay': p.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Main Centered Romantic Showcase */}
      <main className="relative z-10 flex-1 w-full max-w-[1260px] mx-auto px-5 sm:px-8 pt-10 pb-8 flex flex-col items-center justify-center gap-8">
        {/* Quiet Poetic Header */}
        <header className="text-center space-y-2 max-w-xl">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#FDF6F8] text-balance">
            Romantic Lily Bouquet
          </h1>
          <p className="text-sm sm:text-base text-[#CBB6C0] leading-relaxed">
            For my favorite person, every single day.
          </p>
        </header>

        {/* Hero Stage: Photo & Looping ASCII Bouquet */}
        <div
          className={`w-full grid gap-6 items-stretch ${
            viewMode === 'both'
              ? 'grid-cols-1 lg:grid-cols-12'
              : 'grid-cols-1 max-w-2xl mx-auto'
          }`}
        >
          {(viewMode === 'both' || viewMode === 'photo') && (
            <figure
              className={`rounded-2xl overflow-hidden border border-white/[0.08] bg-[#140C14]/80 flex items-center justify-center ${
                viewMode === 'both' ? 'lg:col-span-5' : ''
              }`}
            >
              {!imgError ? (
                <img
                  src={ROMANTIC_BOUQUET_URL}
                  alt="Romantic pink stargazer lily and golden sunflower bouquet wrapped in sheer white organza"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className={`w-full h-full object-cover max-h-[600px] ${
                    loopEffect === 'fade' ? 'photo-anim-fade' : ''
                  } ${!isPlaying ? 'ascii-anim-paused' : ''}`}
                  style={{ '--loop-duration': `${loopDuration}s` } as React.CSSProperties}
                />
              ) : (
                <div className="py-24 px-8 text-center text-sm text-[#CBB6C0]">
                  Romantic Lily Bouquet
                </div>
              )}
            </figure>
          )}

          {(viewMode === 'both' || viewMode === 'ascii') && (
            <section
              aria-label="Animated ASCII Lily Bouquet"
              className={`rounded-2xl border border-white/[0.08] bg-[#0B070C]/85 backdrop-blur-sm flex items-center justify-center p-5 sm:p-8 overflow-auto min-h-[420px] max-h-[600px] ${
                viewMode === 'both' ? 'lg:col-span-7' : ''
              }`}
            >
              {result ? (
                <pre
                  className={`ascii-pre leading-[1.08] tracking-normal select-text ${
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
                <p className="text-xs font-mono text-[#B09AA6]">Blooming...</p>
              )}
            </section>
          )}
        </div>

        {/* Minimal Floating Control Bar */}
        <div className="w-full max-w-4xl flex flex-wrap items-center justify-center gap-3 pt-1">
          {/* View switch */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#160F16]/90 border border-white/[0.08]">
            {VIEW_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4A0BA] ${
                  viewMode === m.id
                    ? 'bg-[#2C1C29] text-[#FDF6F8]'
                    : 'text-[#B59CA8] hover:text-[#FDF6F8]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Loop animation controls */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#160F16]/90 border border-white/[0.08] overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#FDF6F8] bg-[#2C1C29] hover:bg-[#3A2536] transition-colors shrink-0"
            >
              {isPlaying ? <Pause className="w-3 h-3" aria-hidden="true" /> : <Play className="w-3 h-3" aria-hidden="true" />}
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
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4A0BA] ${
                  loopEffect === eff.id
                    ? 'bg-[#F48FB1]/15 text-[#FFB7C9]'
                    : 'text-[#B59CA8] hover:text-[#FDF6F8]'
                }`}
              >
                {eff.label}
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Quiet Bottom Action Bar for Saving or Running in VS Code */}
      <footer className="relative z-10 py-5 px-6 border-t border-white/[0.05]">
        <div className="max-w-[1260px] mx-auto flex flex-wrap items-center justify-center gap-4 text-xs text-[#A88F9C]">
          <button
            type="button"
            onClick={handleSavePhoto}
            className="inline-flex items-center gap-1.5 hover:text-[#FDF6F8] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Photo</span>
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => handleCopy('bash')}
            className="inline-flex items-center gap-1.5 hover:text-[#FDF6F8] transition-colors whitespace-nowrap"
          >
            {copiedType === 'bash' ? (
              <Check className="w-3.5 h-3.5 text-[#F4A0BA]" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copiedType === 'bash' ? 'Copied Bash script' : 'Copy Bash Loop (.sh)'}</span>
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => handleCopy('python')}
            className="inline-flex items-center gap-1.5 hover:text-[#FDF6F8] transition-colors whitespace-nowrap"
          >
            {copiedType === 'python' ? (
              <Check className="w-3.5 h-3.5 text-[#F4A0BA]" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copiedType === 'python' ? 'Copied Python script' : 'Copy Python (.py)'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
