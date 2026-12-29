import { Shuffle } from 'lucide-react';
import type { GeneratorBloomType, GeneratorCharset, GeneratorConfig } from '../types/flora';

interface GeneratorPanelProps {
  config: GeneratorConfig;
  onChange: (next: GeneratorConfig) => void;
  onRandomize: () => void;
}

const BLOOM_TYPES: { id: GeneratorBloomType; label: string }[] = [
  { id: 'daisy', label: 'Daisy' },
  { id: 'sunflower', label: 'Sunflower' },
  { id: 'lotus', label: 'Lotus' },
  { id: 'rose', label: 'Rose' },
  { id: 'star', label: 'Star' },
];

const CHARSETS: { id: GeneratorCharset; label: string; sample: string }[] = [
  { id: 'classic', label: 'Classic', sample: '.:-=+*#' },
  { id: 'delicate', label: 'Delicate', sample: '.`\'~,*' },
  { id: 'dense', label: 'Block', sample: '░▒▓█' },
  { id: 'minimal', label: 'Minimal', sample: '.-+*o' },
];

export function GeneratorPanel({ config, onChange, onRandomize }: GeneratorPanelProps) {
  const update = <K extends keyof GeneratorConfig>(key: K, value: GeneratorConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#E6EDF3]">Generator Controls</h2>
        <button
          type="button"
          onClick={onRandomize}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[#C9D1D9] bg-[#181F27] hover:bg-[#222B36] hover:text-[#E6EDF3] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B]"
        >
          <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Randomize</span>
        </button>
      </div>

      {/* Bloom shape */}
      <div className="space-y-2">
        <span className="block text-xs font-medium text-[#8B949E]">Bloom shape</span>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0B0E11] border border-white/[0.06]">
          {BLOOM_TYPES.map((t) => {
            const active = config.bloomType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => update('bloomType', t.id)}
                className={`px-2 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B] ${
                  active
                    ? 'bg-[#1D252F] text-[#E6EDF3]'
                    : 'text-[#8B949E] hover:text-[#C9D1D9]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Character style */}
      <div className="space-y-2">
        <span className="block text-xs font-medium text-[#8B949E]">Character style</span>
        <div className="grid grid-cols-2 gap-1.5">
          {CHARSETS.map((cs) => {
            const active = config.charset === cs.id;
            return (
              <button
                key={cs.id}
                type="button"
                onClick={() => update('charset', cs.id)}
                className={`flex flex-col items-start px-3 py-2 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B] ${
                  active
                    ? 'border-[#4EBA8B]/60 bg-[#4EBA8B]/10 text-[#E6EDF3]'
                    : 'border-white/[0.06] bg-[#0B0E11] text-[#8B949E] hover:text-[#C9D1D9] hover:border-white/[0.12]'
                }`}
              >
                <span className="text-xs font-medium">{cs.label}</span>
                <span className="font-mono text-[11px] opacity-75 mt-0.5">{cs.sample}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-4">
        <SliderField
          label="Petals"
          value={config.petals}
          min={3}
          max={12}
          onChange={(v) => update('petals', v)}
        />
        <SliderField
          label="Bloom size"
          value={config.radius}
          min={4}
          max={10}
          onChange={(v) => update('radius', v)}
        />
        <SliderField
          label="Stem height"
          value={config.stemHeight}
          min={4}
          max={14}
          onChange={(v) => update('stemHeight', v)}
        />
        <SliderField
          label="Leaves"
          value={config.leaves}
          min={0}
          max={4}
          onChange={(v) => update('leaves', v)}
        />
        <SliderField
          label="Rotation"
          value={config.symmetryOffset}
          min={0}
          max={18}
          unit="°"
          displayValue={config.symmetryOffset * 10}
          onChange={(v) => update('symmetryOffset', v)}
        />
      </div>

      {/* Toggles */}
      <div className="pt-2 border-t border-white/[0.06] space-y-2.5">
        <ToggleRow
          label="Show planter pot"
          checked={config.showPot}
          onChange={(checked) => update('showPot', checked)}
        />
        <ToggleRow
          label="Floating pollen accents"
          checked={config.showSparks}
          onChange={(checked) => update('showSparks', checked)}
        />
      </div>
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  onChange,
  unit = '',
  displayValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  unit?: string;
  displayValue?: number;
}) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#C9D1D9] font-medium">{label}</span>
        <span className="font-mono tabular-nums text-[#8B949E]">
          {displayValue ?? value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-range w-full"
      />
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between py-1 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B] rounded"
    >
      <span className="text-xs font-medium text-[#C9D1D9]">{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          checked ? 'bg-[#4EBA8B]' : 'bg-white/[0.12]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#0B0E11] transition-transform ${
            checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}
