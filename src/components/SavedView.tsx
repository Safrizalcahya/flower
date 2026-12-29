import { Copy, Trash2 } from 'lucide-react';
import type { SavedSpecimen } from '../types/flora';
import { getPaletteById } from '../data/palettes';
import { composeGrid, exportGrid } from '../lib/exporter';

interface SavedViewProps {
  items: SavedSpecimen[];
  onLoad: (item: SavedSpecimen) => void;
  onDelete: (id: string) => void;
  onCopyText: (text: string, label: string) => void;
  onGoToGenerator: () => void;
}

export function SavedView({
  items,
  onLoad,
  onDelete,
  onCopyText,
  onGoToGenerator,
}: SavedViewProps) {
  if (items.length === 0) {
    return (
      <section className="rounded-xl border border-white/[0.08] bg-[#11161C] py-20 px-6 text-center">
        <h2 className="text-lg font-semibold text-[#E6EDF3]">No saved flowers yet</h2>
        <p className="mt-2 text-sm text-[#8B949E] max-w-md mx-auto">
          Bookmark any flower from the gallery or save a custom pattern from the generator. Everything is stored locally in your browser.
        </p>
        <button
          type="button"
          onClick={onGoToGenerator}
          className="mt-6 px-4 py-2 rounded-md text-xs font-semibold bg-[#4EBA8B] text-[#0B0E11] hover:bg-[#5FD09E] transition-colors"
        >
          Open Generator
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex items-baseline justify-between border-b border-white/[0.08] pb-3">
        <h2 className="text-xl font-semibold text-[#E6EDF3]">Saved Collection</h2>
        <span className="text-xs font-mono tabular-nums text-[#8B949E]">
          {items.length} {items.length === 1 ? 'specimen' : 'specimens'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const palette = getPaletteById(item.paletteId);
          const grid = composeGrid(item.lines, item.mask, item.frameStyle, item.caption);
          const maxW = Math.max(...grid.lines.map((l) => l.length));
          const fontSize = maxW > 36 ? 7.5 : grid.lines.length > 18 ? 8 : 9;

          return (
            <article
              key={item.id}
              className="flex flex-col rounded-xl border border-white/[0.08] bg-[#11161C] p-4"
            >
              <button
                type="button"
                onClick={() => onLoad(item)}
                className="h-44 w-full rounded-lg flex items-center justify-center overflow-hidden p-3 mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4EBA8B]"
                style={{ backgroundColor: palette.bg }}
              >
                <pre
                  className="ascii-pre leading-[1.15] text-left pointer-events-none select-none"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {grid.lines.map((line, rIdx) => (
                    <div key={rIdx}>
                      {Array.from(line).map((ch, cIdx) => {
                        if (ch === ' ') return ' ';
                        const role = grid.roles[rIdx]?.[cIdx] ?? 'M';
                        const color = role === ' ' ? palette.roles.M.hex : palette.roles[role]?.hex ?? palette.roles.M.hex;
                        return (
                          <span key={cIdx} style={{ color }}>
                            {ch}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </pre>
              </button>

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#E6EDF3] truncate">{item.name}</h3>
                  <p className="text-xs text-[#8B949E] mt-0.5 truncate">
                    {palette.name} · {item.source === 'generator' ? 'Custom' : 'Gallery'} ·{' '}
                    <span className="font-mono tabular-nums">{grid.width}×{grid.height}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Copy ${item.name}`}
                    onClick={() => {
                      const code = exportGrid(grid, palette, palette.isMono ? 'plain' : 'ansi', item.name.toLowerCase().replace(/\s+/g, '-'));
                      onCopyText(code, item.name);
                    }}
                    className="p-2 rounded-md text-[#8B949E] hover:text-[#E6EDF3] hover:bg-white/[0.06] transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => onDelete(item.id)}
                    className="p-2 rounded-md text-[#8B949E] hover:text-[#F87171] hover:bg-white/[0.06] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
