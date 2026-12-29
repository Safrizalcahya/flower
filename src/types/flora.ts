export type CharRole = 'P' | 'C' | 'S' | 'B' | 'A' | 'M' | 'F' | ' ';

export type FlowerCategory = 'All' | 'Classic' | 'Compact' | 'Botanical' | 'Bouquet';

export type FrameStyle = 'none' | 'single' | 'double' | 'rounded' | 'ascii';

export type ExportFormat = 'plain' | 'ansi' | 'loop' | 'bash' | 'python' | 'node' | 'powershell' | 'markdown';

export type GeneratorCharset = 'classic' | 'delicate' | 'dense' | 'minimal';

export type GeneratorBloomType = 'daisy' | 'sunflower' | 'lotus' | 'star' | 'rose';

export interface PaletteColor {
  hex: string;
  rgb: [number, number, number];
}

export interface TerminalPalette {
  id: string;
  name: string;
  description: string;
  isMono?: boolean;
  bg: string;
  roles: {
    P: PaletteColor; // Petals
    C: PaletteColor; // Center
    S: PaletteColor; // Stem & leaves
    B: PaletteColor; // Pot, vase, or ground
    A: PaletteColor; // Accent, pollen, dew, floating petals
    M: PaletteColor; // Greeting / caption text
    F: PaletteColor; // Box border / frame
  };
}

export interface AsciiFlower {
  id: string;
  slug: string;
  name: string;
  category: Exclude<FlowerCategory, 'All'>;
  summary: string;
  defaultPalette: string;
  lines: string[];
  mask: string[];
  recommendedNote: string;
}

export interface RenderedGrid {
  lines: string[];
  roles: CharRole[][];
  width: number;
  height: number;
  charCount: number;
}

export interface GeneratorConfig {
  bloomType: GeneratorBloomType;
  petals: number;
  radius: number;
  stemHeight: number;
  leaves: number;
  charset: GeneratorCharset;
  showPot: boolean;
  showSparks: boolean;
  symmetryOffset: number;
}

export interface SavedSpecimen {
  id: string;
  name: string;
  createdAt: string;
  source: 'gallery' | 'generator';
  flowerId?: string;
  generatorConfig?: GeneratorConfig;
  paletteId: string;
  frameStyle: FrameStyle;
  caption: string;
  lines: string[];
  mask: string[];
}
