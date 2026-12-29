import type { PaletteColor, TerminalPalette } from '../types/flora';

function hex(value: string): PaletteColor {
  const clean = value.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return { hex: value, rgb: [r, g, b] };
}

export const TERMINAL_PALETTES: TerminalPalette[] = [
  {
    id: 'botanical',
    name: 'Botanical',
    description: 'Rose petals, warm gold center, sage stems',
    bg: '#0C1014',
    roles: {
      P: hex('#F48FB1'),
      C: hex('#F6C453'),
      S: hex('#66C28F'),
      B: hex('#C88D6B'),
      A: hex('#FCE4EC'),
      M: hex('#E6EDF3'),
      F: hex('#46525E'),
    },
  },
  {
    id: 'sunlit',
    name: 'Sunlit',
    description: 'Golden petals, amber core, olive stems',
    bg: '#0E100C',
    roles: {
      P: hex('#FFD166'),
      C: hex('#D97736'),
      S: hex('#7CB342'),
      B: hex('#A1887F'),
      A: hex('#FFF3B0'),
      M: hex('#F0F4E8'),
      F: hex('#555E4B'),
    },
  },
  {
    id: 'sakura',
    name: 'Sakura',
    description: 'Blush petals, soft coral core, moss stems',
    bg: '#100E12',
    roles: {
      P: hex('#FFB7C5'),
      C: hex('#FF758F'),
      S: hex('#74C69D'),
      B: hex('#A49184'),
      A: hex('#FFE5EC'),
      M: hex('#F5ECEF'),
      F: hex('#5C4E56'),
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    description: 'Arctic frost blues and muted pine green',
    bg: '#0E1218',
    roles: {
      P: hex('#88C0D0'),
      C: hex('#EBCB8B'),
      S: hex('#A3BE8C'),
      B: hex('#D08770'),
      A: hex('#B48EAD'),
      M: hex('#E5E9F0'),
      F: hex('#4C566A'),
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    description: 'Orchid pink, soft lemon, mint leaves',
    bg: '#0F0F16',
    roles: {
      P: hex('#FF79C6'),
      C: hex('#F1FA8C'),
      S: hex('#50FA7B'),
      B: hex('#BD93F9'),
      A: hex('#8BE9FD'),
      M: hex('#F8F8F2'),
      F: hex('#6272A4'),
    },
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox',
    description: 'Retro warm crimson, ochre, and fern',
    bg: '#12100E',
    roles: {
      P: hex('#FB4934'),
      C: hex('#FABD2F'),
      S: hex('#B8BB26'),
      B: hex('#D5C4A1'),
      A: hex('#FE8019'),
      M: hex('#EBDBB2'),
      F: hex('#665C54'),
    },
  },
  {
    id: 'mono',
    name: 'Plain ASCII',
    description: 'No ANSI colors — portable everywhere',
    isMono: true,
    bg: '#0C1014',
    roles: {
      P: hex('#E6EDF3'),
      C: hex('#E6EDF3'),
      S: hex('#E6EDF3'),
      B: hex('#E6EDF3'),
      A: hex('#E6EDF3'),
      M: hex('#E6EDF3'),
      F: hex('#9CA7B4'),
    },
  },
  {
    id: 'phosphor',
    name: 'Green CRT',
    description: 'Classic monochrome terminal phosphor',
    bg: '#090D0A',
    roles: {
      P: hex('#73F59A'),
      C: hex('#B8FFCC'),
      S: hex('#3FC96E'),
      B: hex('#2C9953'),
      A: hex('#A0FFB8'),
      M: hex('#9EF5B7'),
      F: hex('#256E3E'),
    },
  },
  {
    id: 'amber',
    name: 'Amber CRT',
    description: 'Warm vintage VT100 amber glow',
    bg: '#100C07',
    roles: {
      P: hex('#FFB74D'),
      C: hex('#FFE082'),
      S: hex('#E09132'),
      B: hex('#B56E22'),
      A: hex('#FFD54F'),
      M: hex('#FFD180'),
      F: hex('#7A4D1A'),
    },
  },
];

export function getPaletteById(id: string): TerminalPalette {
  return TERMINAL_PALETTES.find((p) => p.id === id) ?? TERMINAL_PALETTES[0];
}
