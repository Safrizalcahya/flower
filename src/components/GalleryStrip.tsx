import type { AsciiFlower, FlowerCategory } from '../types/flora';
import { FLOWER_CATEGORIES } from '../data/flowers';
import { getPaletteById } from '../data/palettes';

interface GalleryStripProps {
  flowers: AsciiFlower[];
  selectedId: string;
  category: FlowerCategory;
  searchQuery: string;
  onCategoryChange: (cat: FlowerCategory) => void;
  onSearchChange: (q: string) => void;
  onSelectFlower: (flower: AsciiFlower) => void;
}

export function GalleryStrip({
  flowers,
  selectedId,
  category,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onSelectFlower,
}: GalleryStripProps) {
  const filtered = flowers.filter((flower) => {
    const matchCat = category === 'All' || flower.category === category;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      flower.name.toLowerCase().includes(q) ||
      flower.slug.toLowerCase().includes(q) ||
      flower.summary.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  return (
    <section aria-label="Curated ASCII flower collection" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-1 overflow-x-auto">
          {FLOWER_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B] ${
                  active
                    ? 'bg-[#1D252F] text-[#E6EDF3]'
                    : 'text-[#8B949E] hover:text-[#C9D1D9] hover:bg-white/[0.04]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter flowers..."
          aria-label="Filter ASCII flowers"
          className="w-full sm:w-56 px-3 py-1.5 rounded-md bg-[#11161C] border border-white/[0.08] text-xs text-[#E6EDF3] placeholder:text-[#6E7681] focus:outline-none focus:border-[#4EBA8B]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center border border-white/[0.06] rounded-xl bg-[#11161C]/60">
          <p className="text-sm text-[#8B949E]">No flowers match "{searchQuery}".</p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onCategoryChange('All');
            }}
            className="mt-3 px-3 py-1.5 rounded-md text-xs font-medium text-[#E6EDF3] bg-[#1D252F] hover:bg-[#26303D] transition-colors"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((flower) => {
            const active = flower.id === selectedId;
            const palette = getPaletteById(flower.defaultPalette);
            const previewWidth = Math.max(...flower.lines.map((l) => l.length));
            const previewFontSize =
              previewWidth > 32 ? 8 : flower.lines.length > 14 ? 8.5 : flower.lines.length === 1 ? 13 : 9.5;

            return (
              <button
                key={flower.id}
                type="button"
                onClick={() => onSelectFlower(flower)}
                className={`group flex flex-col justify-between text-left rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4EBA8B] ${
                  active
                    ? 'border-[#4EBA8B]/70 bg-[#141B22]'
                    : 'border-white/[0.07] bg-[#11161C] hover:border-white/[0.16] hover:bg-[#151B23]'
                }`}
              >
                <div
                  className="h-36 w-full rounded-lg flex items-center justify-center overflow-hidden p-2 mb-3"
                  style={{ backgroundColor: palette.bg }}
                >
                  <pre
                    className="ascii-pre leading-[1.15] text-center pointer-events-none select-none"
                    style={{ fontSize: `${previewFontSize}px` }}
                  >
                    {flower.lines.map((line, rIdx) => {
                      const m = flower.mask[rIdx] ?? '';
                      return (
                        <div key={rIdx}>
                          {Array.from(line).map((ch, cIdx) => {
                            if (ch === ' ') return ' ';
                            const role = m[cIdx] as 'P' | 'C' | 'S' | 'B' | 'A' | 'M' | 'F';
                            const color = palette.roles[role]?.hex ?? palette.roles.M.hex;
                            return (
                              <span key={cIdx} style={{ color }}>
                                {ch}
                              </span>
                            );
                          })}
                        </div>
                      );
                    })}
                  </pre>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#E6EDF3] truncate">
                      {flower.name}
                    </h3>
                    <span className="font-mono text-[11px] text-[#8B949E] tabular-nums shrink-0">
                      {previewWidth}×{flower.lines.length}
                    </span>
                  </div>
                  <div className="text-xs text-[#8B949E] truncate">
                    <span>{flower.category}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="font-mono">{flower.slug}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
