import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Minus,
  Pause,
  Play,
  Plus,
  Terminal as TerminalIcon,
} from 'lucide-react';
import type { CharRole, ExportFormat, RenderedGrid, TerminalPalette } from '../types/flora';
import { exportGrid, getExportExtension } from '../lib/exporter';

export type PreviewTab = 'rendered' | ExportFormat;

interface TerminalViewportProps {
  title: string;
  slug: string;
  grid: RenderedGrid;
  palette: TerminalPalette;
  previewTab: PreviewTab;
  onPreviewTabChange: (tab: PreviewTab) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  onCopyText: (text: string, label: string) => void;
  onSaveSpecimen?: () => void;
  isSaved?: boolean;
  onCommand: (raw: string) => string | null;
  animationTrigger: number;
  onReplayAnimation: () => void;
  compactHeader?: boolean;
}

const PREVIEW_TABS: { id: PreviewTab; label: string }[] = [
  { id: 'rendered', label: 'Preview' },
  { id: 'loop', label: 'Loop Script' },
  { id: 'plain', label: 'Plain' },
  { id: 'ansi', label: 'ANSI Bash' },
  { id: 'bash', label: 'cat EOF' },
  { id: 'python', label: 'Python' },
  { id: 'node', label: 'Node.js' },
  { id: 'powershell', label: 'PowerShell' },
  { id: 'markdown', label: 'Markdown' },
];

type ViewportLoopMode = 'fade' | 'reveal' | 'bloom' | 'off';

interface ColoredSpan {
  role: CharRole;
  text: string;
}

function groupLineIntoSpans(line: string, roleRow: CharRole[]): ColoredSpan[] {
  const chars = Array.from(line);
  if (chars.length === 0) return [];

  const spans: ColoredSpan[] = [];
  let currentRole: CharRole = chars[0] === ' ' ? ' ' : roleRow[0] ?? ' ';
  let buffer = chars[0];

  for (let i = 1; i < chars.length; i++) {
    const ch = chars[i];
    const role: CharRole = ch === ' ' ? currentRole : roleRow[i] ?? ' ';
    if (role === currentRole) {
      buffer += ch;
    } else {
      spans.push({ role: currentRole, text: buffer });
      currentRole = role;
      buffer = ch;
    }
  }
  spans.push({ role: currentRole, text: buffer });
  return spans;
}

export function TerminalViewport({
  title,
  slug,
  grid,
  palette,
  previewTab,
  onPreviewTabChange,
  fontSize,
  onFontSizeChange,
  onCopyText,
  onSaveSpecimen,
  isSaved,
  onCommand,
  animationTrigger,
  onReplayAnimation,
}: TerminalViewportProps) {
  const [commandInput, setCommandInput] = useState('');
  const [commandFeedback, setCommandFeedback] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [visibleRows, setVisibleRows] = useState<number>(grid.lines.length);
  const [copiedKey, setCopiedKey] = useState(false);
  const [loopMode, setLoopMode] = useState<ViewportLoopMode>('fade');
  const [isLoopPlaying, setIsLoopPlaying] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const exportFormat: ExportFormat = previewTab === 'rendered' ? 'ansi' : previewTab;
  const codeOutput = useMemo(
    () => exportGrid(grid, palette, previewTab === 'rendered' ? 'plain' : previewTab, slug),
    [grid, palette, previewTab, slug]
  );

  // Progressive line-by-line bloom animation (only when triggered explicitly)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (animationTrigger === 0 || prefersReduced || previewTab !== 'rendered') {
      setVisibleRows(grid.lines.length);
      return;
    }

    setVisibleRows(0);
    let current = 0;
    const stepMs = Math.max(22, Math.min(75, Math.floor(620 / Math.max(1, grid.lines.length))));
    const timer = window.setInterval(() => {
      current += 1;
      setVisibleRows(current);
      if (current >= grid.lines.length) {
        window.clearInterval(timer);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [animationTrigger, grid.lines.length, previewTab]);

  const handleCopy = () => {
    const textToCopy =
      previewTab === 'rendered'
        ? exportGrid(grid, palette, palette.isMono ? 'plain' : 'ansi', slug)
        : codeOutput;
    const label =
      previewTab === 'rendered'
        ? palette.isMono
          ? 'Plain ASCII'
          : 'ANSI Bash command'
        : PREVIEW_TABS.find((t) => t.id === previewTab)?.label ?? 'output';
    onCopyText(textToCopy, label);
    setCopiedKey(true);
    window.setTimeout(() => setCopiedKey(false), 1400);
  };

  const handleDownload = () => {
    const format: ExportFormat = previewTab === 'rendered' ? (palette.isMono ? 'plain' : 'ansi') : previewTab;
    const content = exportGrid(grid, palette, format, slug);
    const ext = getExportExtension(format);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setCommandFeedback(`Saved ${slug}.${ext}`);
  };

  const handleSubmitCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = commandInput.trim();
    if (!raw) return;

    setHistory((prev) => [raw, ...prev].slice(0, 20));
    setHistoryIdx(-1);
    const output = onCommand(raw);
    if (output === '__CLEAR__') {
      setCommandFeedback(null);
    } else if (output) {
      setCommandFeedback(output);
    }
    setCommandInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length > 0) {
      e.preventDefault();
      const next = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(next);
      setCommandInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = historyIdx - 1;
      if (next < 0) {
        setHistoryIdx(-1);
        setCommandInput('');
      } else {
        setHistoryIdx(next);
        setCommandInput(history[next]);
      }
    }
  };

  const displayExt = getExportExtension(previewTab === 'rendered' ? (palette.isMono ? 'plain' : 'ansi') : exportFormat);

  return (
    <section
      aria-label="Terminal ASCII flower preview"
      className="flex flex-col rounded-xl border border-white/[0.08] overflow-hidden"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Terminal Window Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#11161C] border-b border-white/[0.08]">
        <div className="flex items-center gap-3 min-w-0">
          <TerminalIcon className="w-4 h-4 text-[#8B949E] shrink-0" aria-hidden="true" />
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-mono text-sm font-medium text-[#E6EDF3] truncate">
              {slug}.{displayExt}
            </span>
            <span className="text-xs text-[#8B949E] font-mono tabular-nums whitespace-nowrap shrink-0 hidden sm:inline">
              {title} · {grid.width}×{grid.height} · {grid.charCount} chars
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Font size stepper */}
          <div className="hidden sm:flex items-center rounded-md border border-white/[0.08] bg-[#0B0E11]">
            <button
              type="button"
              onClick={() => onFontSizeChange(Math.max(10, fontSize - 1))}
              aria-label="Decrease font size"
              className="p-1.5 text-[#8B949E] hover:text-[#E6EDF3] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B] rounded-l-md"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono tabular-nums text-[#C9D1D9] select-none">
              {fontSize}px
            </span>
            <button
              type="button"
              onClick={() => onFontSizeChange(Math.min(20, fontSize + 1))}
              aria-label="Increase font size"
              className="p-1.5 text-[#8B949E] hover:text-[#E6EDF3] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B] rounded-r-md"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onReplayAnimation}
            title="Replay bloom animation"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#C9D1D9] hover:text-[#E6EDF3] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B]"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Animate</span>
          </button>

          {onSaveSpecimen && (
            <button
              type="button"
              onClick={onSaveSpecimen}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B] ${
                isSaved
                  ? 'text-[#4EBA8B] bg-[#4EBA8B]/10'
                  : 'text-[#C9D1D9] hover:text-[#E6EDF3] hover:bg-white/[0.06]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
              <span className="hidden md:inline">{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#C9D1D9] hover:text-[#E6EDF3] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Download</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#4EBA8B] text-[#0B0E11] hover:bg-[#5FD09E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4EBA8B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#11161C]"
          >
            {copiedKey ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copiedKey ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Format Tabs */}
      <div className="flex items-center gap-1 px-4 py-2 bg-[#0E1318] border-b border-white/[0.06] overflow-x-auto">
        {PREVIEW_TABS.map((tab) => {
          const active = previewTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onPreviewTabChange(tab.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B] ${
                active
                  ? 'bg-[#1D252F] text-[#E6EDF3]'
                  : 'text-[#8B949E] hover:text-[#C9D1D9] hover:bg-white/[0.04]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Terminal Output Viewport */}
      <div
        className="relative min-h-[380px] sm:min-h-[430px] flex items-center justify-center p-6 sm:p-10 overflow-auto cursor-text"
        onClick={() => {
          if (previewTab === 'rendered' && window.getSelection()?.toString().length === 0) {
            inputRef.current?.focus();
          }
        }}
      >
        {previewTab === 'rendered' ? (
          <pre
            className={`ascii-pre select-text leading-[1.2] tracking-normal ${
              loopMode === 'fade' ? 'ascii-anim-fade' : ''
            } ${!isLoopPlaying ? 'ascii-anim-paused' : ''}`}
            style={
              {
                fontSize: `${fontSize}px`,
                color: palette.roles.M.hex,
                '--loop-duration': '5.5s',
              } as React.CSSProperties
            }
          >
            {grid.lines.map((line, rIdx) => {
              const hidden = rIdx >= visibleRows;
              const spans = groupLineIntoSpans(line, grid.roles[rIdx] ?? []);
              const total = Math.max(1, grid.lines.length);
              const mid = (total - 1) / 2;
              const dist = Math.abs(rIdx - mid) / Math.max(1, mid);

              let rowClass = 'transition-opacity duration-150';
              let rowDelay = '0s';
              if (loopMode === 'reveal') {
                rowClass = 'ascii-anim-row';
                rowDelay = `${((rIdx / total) * 1.45).toFixed(2)}s`;
              } else if (loopMode === 'bloom') {
                rowClass = 'ascii-anim-bloom';
                rowDelay = `${(dist * 1.35).toFixed(2)}s`;
              }

              return (
                <div
                  key={rIdx}
                  className={rowClass}
                  style={
                    {
                      opacity: hidden && loopMode === 'off' ? 0 : undefined,
                      minHeight: `${fontSize * 1.2}px`,
                      '--row-delay': rowDelay,
                    } as React.CSSProperties
                  }
                >
                  {spans.length === 0 ? ' ' : spans.map((span, sIdx) => (
                    <span
                      key={sIdx}
                      style={{
                        color:
                          span.role === ' '
                            ? undefined
                            : palette.roles[span.role]?.hex ?? palette.roles.M.hex,
                      }}
                    >
                      {span.text}
                    </span>
                  ))}
                </div>
              );
            })}
          </pre>
        ) : (
          <pre
            className="ascii-pre w-full max-h-[480px] overflow-auto select-text text-[#D0D7DE] leading-[1.45] text-left"
            style={{ fontSize: `${Math.min(13, fontSize)}px` }}
          >
            {codeOutput}
          </pre>
        )}
      </div>

      {/* Loop Mode Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#10151B] border-t border-white/[0.06]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsLoopPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium bg-[#1D252F] text-[#E6EDF3] hover:bg-[#27313E] transition-colors mr-1"
          >
            {isLoopPlaying ? <Pause className="w-3 h-3" aria-hidden="true" /> : <Play className="w-3 h-3" aria-hidden="true" />}
            <span>{isLoopPlaying ? 'Pause' : 'Play'}</span>
          </button>
          {(
            [
              { id: 'fade', label: 'Fade In–Out' },
              { id: 'reveal', label: 'Line Reveal' },
              { id: 'bloom', label: 'Bloom Out' },
              { id: 'off', label: 'Static' },
            ] as { id: ViewportLoopMode; label: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setLoopMode(m.id);
                if (m.id !== 'off') setIsLoopPlaying(true);
              }}
              className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                loopMode === m.id
                  ? 'bg-[#4EBA8B]/15 text-[#4EBA8B]'
                  : 'text-[#8B949E] hover:text-[#C9D1D9]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-[#6E7681]">Continuous loop</span>
      </div>

      {/* Interactive Shell Prompt */}
      <div className="border-t border-white/[0.06] bg-[#0D1116] px-4 py-2.5">
        {commandFeedback && (
          <div className="mb-1.5 font-mono text-xs text-[#9CA7B4] whitespace-pre-wrap">
            {commandFeedback}
          </div>
        )}
        <form onSubmit={handleSubmitCommand} className="flex items-center gap-2">
          <span className="font-mono text-xs text-[#4EBA8B] shrink-0 select-none">
            floratty $
          </span>
          <input
            ref={inputRef}
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type 'help', 'ls', 'cat lotus', 'color nord', or 'animate'"
            aria-label="Terminal command input"
            spellCheck={false}
            autoComplete="off"
            className="w-full bg-transparent font-mono text-xs text-[#E6EDF3] placeholder:text-[#5B6570] focus:outline-none"
          />
        </form>
      </div>
    </section>
  );
}
