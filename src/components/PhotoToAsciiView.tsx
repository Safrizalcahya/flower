import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon, Pause, Play, Terminal as TerminalIcon, Upload } from 'lucide-react';
import {
  DEFAULT_IMAGE_ASCII_OPTIONS,
  convertImageElementToAscii,
  exportColoredAscii,
  type AsciiRamp,
  type ColoredAsciiResult,
  type ImageAsciiOptions,
} from '../lib/imageToAscii';

export const ROMANTIC_BOUQUET_URL = '/src/assets/images/romantic_lily_bouquet_1798545520646.jpg';
export const ORIGINAL_PHOTO_URL = '/assets/aistudio/WhatsApp_Image_2026-12-29_at_18.57.34_bac474dd.jpeg';

interface PhotoToAsciiViewProps {
  onCopyText: (text: string, label: string) => void;
  onExportChange?: (text: string, label: string) => void;
}

type SourcePreset = 'romantic' | 'original' | 'upload';
type OutputTab = 'preview' | 'plain' | 'ansi' | 'loop' | 'python' | 'node';
type LoopEffect = 'fade' | 'reveal' | 'bloom' | 'shimmer' | 'off';
type LoopSpeed = 'slow' | 'medium' | 'fast';

const EFFECT_OPTIONS: { id: LoopEffect; label: string }[] = [
  { id: 'fade', label: 'Fade In–Out' },
  { id: 'reveal', label: 'Line Reveal' },
  { id: 'bloom', label: 'Bloom Out' },
  { id: 'shimmer', label: 'Shimmer' },
  { id: 'off', label: 'Static' },
];

const SPEED_DURATIONS: Record<LoopSpeed, number> = {
  slow: 7.5,
  medium: 5.0,
  fast: 3.2,
};

const RAMPS: { id: AsciiRamp; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'detailed', label: 'Detailed' },
  { id: 'soft', label: 'Soft' },
  { id: 'blocks', label: 'Blocks' },
];

const COLOR_MODES: { id: ImageAsciiOptions['colorMode']; label: string }[] = [
  { id: 'truecolor', label: 'TrueColor' },
  { id: 'romantic', label: 'Rose Tint' },
  { id: 'mono', label: 'Plain' },
];

const OUTPUT_TABS: { id: OutputTab; label: string }[] = [
  { id: 'preview', label: 'Terminal' },
  { id: 'loop', label: 'Loop Script' },
  { id: 'plain', label: 'Plain' },
  { id: 'ansi', label: 'ANSI Bash' },
  { id: 'python', label: 'Python' },
  { id: 'node', label: 'Node.js' },
];

export function PhotoToAsciiView({ onCopyText, onExportChange }: PhotoToAsciiViewProps) {
  const [sourcePreset, setSourcePreset] = useState<SourcePreset>('romantic');
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string>('custom-bouquet');
  const [options, setOptions] = useState<ImageAsciiOptions>(DEFAULT_IMAGE_ASCII_OPTIONS);
  const [outputTab, setOutputTab] = useState<OutputTab>('preview');
  const [loopEffect, setLoopEffect] = useState<LoopEffect>('fade');
  const [loopSpeed, setLoopSpeed] = useState<LoopSpeed>('medium');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [result, setResult] = useState<ColoredAsciiResult | null>(null);
  const [imgError, setImgError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loopDuration = SPEED_DURATIONS[loopSpeed];

  const activeImageUrl =
    sourcePreset === 'upload' && uploadedUrl
      ? uploadedUrl
      : sourcePreset === 'original'
      ? ORIGINAL_PHOTO_URL
      : ROMANTIC_BOUQUET_URL;

  const activeSlug =
    sourcePreset === 'upload'
      ? uploadedName.replace(/[^a-z0-9-_]/gi, '-').toLowerCase() || 'custom-flower'
      : sourcePreset === 'original'
      ? 'original-bouquet'
      : 'romantic-lily-bouquet';

  // Revoke object URL on unmount or replace
  useEffect(() => {
    return () => {
      if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    };
  }, [uploadedUrl]);

  // Convert active image to ASCII whenever source or parameters change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setImgError(false);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const converted = convertImageElementToAscii(img, options);
        setResult(converted);
      } catch {
        setImgError(true);
      } finally {
        setLoading(false);
      }
    };
    img.onerror = () => {
      if (cancelled) return;
      setImgError(true);
      setLoading(false);
    };
    img.src = activeImageUrl;

    return () => {
      cancelled = true;
    };
  }, [activeImageUrl, options]);

  const isMono = options.colorMode === 'mono';

  const exportedText = useMemo(() => {
    if (!result) return '';
    const format = outputTab === 'preview' ? (isMono ? 'plain' : 'ansi') : outputTab;
    return exportColoredAscii(result, format, isMono, activeSlug);
  }, [result, outputTab, isMono, activeSlug]);

  useEffect(() => {
    if (onExportChange && exportedText) {
      onExportChange(exportedText, isMono ? 'Plain ASCII' : 'ANSI Bash bouquet');
    }
  }, [exportedText, isMono, onExportChange]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    const nextUrl = URL.createObjectURL(file);
    setUploadedUrl(nextUrl);
    setUploadedName(file.name.replace(/\.[^.]+$/, ''));
    setSourcePreset('upload');
  };

  const handleCopy = () => {
    if (!exportedText) return;
    const label =
      outputTab === 'preview'
        ? isMono
          ? 'Plain ASCII bouquet'
          : 'ANSI Bash bouquet'
        : OUTPUT_TABS.find((t) => t.id === outputTab)?.label ?? 'output';
    onCopyText(exportedText, label);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const handleDownloadAscii = () => {
    if (!exportedText) return;
    const ext = outputTab === 'python' ? 'py' : outputTab === 'node' ? 'mjs' : outputTab === 'plain' || (outputTab === 'preview' && isMono) ? 'txt' : 'sh';
    const blob = new Blob([exportedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeSlug}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadImage = () => {
    const a = document.createElement('a');
    a.href = activeImageUrl;
    a.download = `${activeSlug}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const previewFontSize =
    options.columns >= 80 ? 7.5 : options.columns >= 66 ? 8.5 : options.columns >= 52 ? 10 : 11.5;

  return (
    <section className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#E6EDF3] text-balance">
            Romantic Lily Bouquet
          </h1>
          <p className="text-sm text-[#8B949E] leading-relaxed">
            Your bouquet reimagined as a clean studio portrait and converted live into TrueColor ANSI ASCII art ready for the terminal.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadImage}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-[#E6EDF3] bg-[#181F27] hover:bg-[#222B36] border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Photo</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-[#C9D1D9] bg-[#11161C] hover:bg-[#1A212B] border border-white/[0.08] transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Upload Photo</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Main Split: Romantic Bouquet Photo + Live ASCII Terminal */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Left: Bouquet Artwork Card */}
        <div className="xl:col-span-5 flex flex-col rounded-xl border border-white/[0.08] bg-[#11161C] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#0B0E11] border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setSourcePreset('romantic')}
                className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                  sourcePreset === 'romantic'
                    ? 'bg-[#1D252F] text-[#E6EDF3]'
                    : 'text-[#8B949E] hover:text-[#C9D1D9]'
                }`}
              >
                Romantic Edit
              </button>
              <button
                type="button"
                onClick={() => setSourcePreset('original')}
                className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                  sourcePreset === 'original'
                    ? 'bg-[#1D252F] text-[#E6EDF3]'
                    : 'text-[#8B949E] hover:text-[#C9D1D9]'
                }`}
              >
                Original
              </button>
              {uploadedUrl && (
                <button
                  type="button"
                  onClick={() => setSourcePreset('upload')}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                    sourcePreset === 'upload'
                      ? 'bg-[#1D252F] text-[#E6EDF3]'
                      : 'text-[#8B949E] hover:text-[#C9D1D9]'
                  }`}
                >
                  Uploaded
                </button>
              )}
            </div>

            <span className="text-xs text-[#8B949E] whitespace-nowrap">
              {sourcePreset === 'romantic' ? 'Studio bouquet' : sourcePreset === 'original' ? 'Source photo' : 'Custom'}
            </span>
          </div>

          <div className="relative flex-1 min-h-[380px] bg-[#140C14] flex items-center justify-center overflow-hidden">
            {!imgError ? (
              <img
                src={activeImageUrl}
                alt={
                  sourcePreset === 'romantic'
                    ? 'Romantic studio portrait of the pink stargazer lily and sunflower bouquet wrapped in sheer white organza'
                    : 'Original flower bouquet photo'
                }
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover max-h-[600px] ${
                  loopEffect === 'fade' ? 'photo-anim-fade' : ''
                } ${!isPlaying ? 'ascii-anim-paused' : ''}`}
                style={{ '--loop-duration': `${loopDuration}s` } as React.CSSProperties}
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 p-8 text-center text-[#8B949E]">
                <ImageIcon className="w-8 h-8 opacity-60" aria-hidden="true" />
                <p className="text-xs">Unable to load image preview.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Colored ASCII Terminal */}
        <div className="xl:col-span-7 flex flex-col rounded-xl border border-white/[0.08] bg-[#0C0A0F] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#11161C] border-b border-white/[0.08]">
            <div className="flex items-center gap-2.5 min-w-0">
              <TerminalIcon className="w-4 h-4 text-[#8B949E] shrink-0" aria-hidden="true" />
              <span className="font-mono text-sm font-medium text-[#E6EDF3] truncate">
                {activeSlug}.{outputTab === 'python' ? 'py' : outputTab === 'node' ? 'mjs' : outputTab === 'plain' || (outputTab === 'preview' && isMono) ? 'txt' : 'sh'}
              </span>
              {result && (
                <span className="text-xs font-mono tabular-nums text-[#8B949E] hidden sm:inline whitespace-nowrap">
                  {result.width}×{result.height}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleDownloadAscii}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#C9D1D9] hover:text-[#E6EDF3] hover:bg-white/[0.06] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#4EBA8B] text-[#0B0E11] hover:bg-[#5FD09E] transition-colors whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 px-4 py-2 bg-[#0E1318] border-b border-white/[0.06] overflow-x-auto">
            {OUTPUT_TABS.map((tab) => {
              const active = outputTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOutputTab(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'bg-[#1D252F] text-[#E6EDF3]' : 'text-[#8B949E] hover:text-[#C9D1D9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 min-h-[380px] max-h-[540px] flex items-center justify-center p-4 sm:p-6 overflow-auto">
            {loading ? (
              <p className="text-xs font-mono text-[#8B949E]">Converting bouquet to ASCII...</p>
            ) : outputTab === 'preview' && result ? (
              <pre
                className={`ascii-pre leading-[1.08] tracking-normal select-text ${
                  loopEffect === 'fade' ? 'ascii-anim-fade' : ''
                } ${!isPlaying ? 'ascii-anim-paused' : ''}`}
                style={
                  {
                    fontSize: `${previewFontSize}px`,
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
              <pre className="ascii-pre w-full h-full overflow-auto text-[11px] leading-[1.45] text-[#D0D7DE] select-text">
                {exportedText}
              </pre>
            )}
          </div>

          {/* Loop Animation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#11161C] border-t border-white/[0.06]">
            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause loop animation' : 'Play loop animation'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#1D252F] text-[#E6EDF3] hover:bg-[#27313E] transition-colors shrink-0 mr-1"
              >
                {isPlaying ? <Pause className="w-3 h-3" aria-hidden="true" /> : <Play className="w-3 h-3" aria-hidden="true" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              {EFFECT_OPTIONS.map((eff) => {
                const active = loopEffect === eff.id;
                return (
                  <button
                    key={eff.id}
                    type="button"
                    onClick={() => {
                      setLoopEffect(eff.id);
                      if (eff.id !== 'off') setIsPlaying(true);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#4EBA8B]/15 text-[#4EBA8B]'
                        : 'text-[#8B949E] hover:text-[#C9D1D9]'
                    }`}
                  >
                    {eff.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {(['slow', 'medium', 'fast'] as LoopSpeed[]).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setLoopSpeed(spd)}
                  className={`px-2 py-1 rounded text-[11px] font-medium capitalize transition-colors ${
                    loopSpeed === spd
                      ? 'bg-[#1D252F] text-[#E6EDF3]'
                      : 'text-[#6E7681] hover:text-[#C9D1D9]'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Conversion Controls Strip */}
      <div className="rounded-xl border border-white/[0.08] bg-[#11161C] p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5 items-end">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#C9D1D9]">Color mode</span>
            <div className="flex gap-1 p-1 rounded-lg bg-[#0B0E11] border border-white/[0.06]">
              {COLOR_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOptions((prev) => ({ ...prev, colorMode: m.id }))}
                  className={`flex-1 px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                    options.colorMode === m.id
                      ? 'bg-[#1D252F] text-[#E6EDF3]'
                      : 'text-[#8B949E] hover:text-[#C9D1D9]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#C9D1D9]">Character set</span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B0E11] border border-white/[0.06]">
              {RAMPS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setOptions((prev) => ({ ...prev, ramp: r.id }))}
                  className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                    options.ramp === r.id
                      ? 'bg-[#1D252F] text-[#E6EDF3]'
                      : 'text-[#8B949E] hover:text-[#C9D1D9]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <label className="space-y-2 block">
            <div className="flex justify-between text-xs">
              <span className="text-[#C9D1D9] font-medium">Width</span>
              <span className="font-mono tabular-nums text-[#8B949E]">{options.columns} cols</span>
            </div>
            <input
              type="range"
              min={36}
              max={92}
              value={options.columns}
              onChange={(e) => setOptions((prev) => ({ ...prev, columns: Number(e.target.value) }))}
              className="studio-range w-full"
            />
          </label>

          <label className="space-y-2 block">
            <div className="flex justify-between text-xs">
              <span className="text-[#C9D1D9] font-medium">Contrast</span>
              <span className="font-mono tabular-nums text-[#8B949E]">{options.contrast.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.9}
              step={0.1}
              value={options.contrast}
              onChange={(e) => setOptions((prev) => ({ ...prev, contrast: Number(e.target.value) }))}
              className="studio-range w-full"
            />
          </label>

          <label className="space-y-2 block">
            <div className="flex justify-between text-xs">
              <span className="text-[#C9D1D9] font-medium">Brightness</span>
              <span className="font-mono tabular-nums text-[#8B949E]">
                {options.brightness > 0 ? `+${options.brightness}` : options.brightness}
              </span>
            </div>
            <input
              type="range"
              min={-35}
              max={40}
              value={options.brightness}
              onChange={(e) => setOptions((prev) => ({ ...prev, brightness: Number(e.target.value) }))}
              className="studio-range w-full"
            />
          </label>

          <label className="space-y-2 block">
            <div className="flex justify-between text-xs">
              <span className="text-[#C9D1D9] font-medium">Bg cutoff</span>
              <span className="font-mono tabular-nums text-[#8B949E]">{options.threshold}</span>
            </div>
            <input
              type="range"
              min={0}
              max={75}
              value={options.threshold}
              onChange={(e) => setOptions((prev) => ({ ...prev, threshold: Number(e.target.value) }))}
              className="studio-range w-full"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
