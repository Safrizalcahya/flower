import type { CharRole, GeneratorCharset, GeneratorConfig } from '../types/flora';

const CHARSET_MAP: Record<
  GeneratorCharset,
  {
    petals: string[];
    core: string[];
    sparks: string[];
  }
> = {
  classic: {
    petals: ['.', ':', '-', '=', '+', '*', '#'],
    core: ['o', 'O', '@', '0'],
    sparks: ['*', '.', '+', '`'],
  },
  delicate: {
    petals: ['.', '`', '\'', '~', ',', ';', '*'],
    core: ['o', '°', '•', 'O'],
    sparks: ['.', '\'', '·', '*'],
  },
  dense: {
    petals: ['░', '▒', '▓', '█'],
    core: ['▓', '█', '●', '◉'],
    sparks: ['·', '•', '✦', '+'],
  },
  minimal: {
    petals: ['.', '-', '+', '*'],
    core: ['o', 'O', 'o'],
    sparks: ['.', '+'],
  },
};

export const DEFAULT_GENERATOR_CONFIG: GeneratorConfig = {
  bloomType: 'daisy',
  petals: 6,
  radius: 7,
  stemHeight: 9,
  leaves: 2,
  charset: 'classic',
  showPot: true,
  showSparks: true,
  symmetryOffset: 0,
};

function pickByIntensity(chars: string[], intensity: number): string {
  const clamped = Math.max(0, Math.min(0.999, intensity));
  return chars[Math.floor(clamped * chars.length)];
}

export function generateAsciiFlower(config: GeneratorConfig): { lines: string[]; mask: string[] } {
  const { bloomType, petals, radius, stemHeight, leaves, charset, showPot, showSparks, symmetryOffset } = config;
  const set = CHARSET_MAP[charset];

  // Compensate for ~2:1 monospace glyph height-to-width ratio
  const aspectX = 2.05;
  const bloomCols = Math.ceil(radius * aspectX * 2) + 8;
  const width = Math.max(bloomCols, showPot ? 19 : 15);
  const bloomRows = Math.ceil(radius * 2) + 3;
  const potRows = showPot ? 4 : 1;
  const height = bloomRows + stemHeight + potRows;

  const grid: string[][] = Array.from({ length: height }, () => Array(width).fill(' '));
  const roles: CharRole[][] = Array.from({ length: height }, () => Array<CharRole>(width).fill(' '));

  const cx = Math.floor(width / 2);
  const cy = Math.floor(bloomRows / 2);
  const coreRadius =
    bloomType === 'sunflower'
      ? Math.max(1.8, radius * 0.42)
      : bloomType === 'rose'
      ? Math.max(1.4, radius * 0.34)
      : Math.max(1.2, radius * 0.25);

  const angleShift = (symmetryOffset * Math.PI) / 18;

  // 1. Render stem & leaves first so bloom overlaps cleanly
  const stemStartY = Math.max(cy + Math.floor(coreRadius), bloomRows - 1);
  const stemEndY = bloomRows + stemHeight;

  for (let y = cy + 1; y < stemEndY; y++) {
    const progress = (y - cy) / Math.max(1, stemHeight + 2);
    const sway = Math.round(Math.sin(progress * Math.PI * 1.15) * (bloomType === 'rose' ? 1.1 : 0.45));
    const sx = cx + sway;
    if (sx >= 0 && sx < width && y >= 0 && y < height) {
      grid[y][sx] = '|';
      roles[y][sx] = 'S';
    }
  }

  // Place symmetrical alternating leaves along stem
  const leafCount = Math.max(0, Math.min(4, leaves));
  for (let i = 0; i < leafCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const ly = stemStartY + Math.floor(((i + 0.8) / (leafCount + 0.6)) * Math.max(2, stemHeight - 1));
    if (ly >= stemEndY - 1 || ly < 0 || ly >= height) continue;

    const progress = (ly - cy) / Math.max(1, stemHeight + 2);
    const sx = cx + Math.round(Math.sin(progress * Math.PI * 1.15) * (bloomType === 'rose' ? 1.1 : 0.45));

    const leafSpan = Math.max(4, Math.min(6, Math.floor(radius * 0.72)));
    const place = (x: number, y: number, ch: string) => {
      if (x >= 0 && x < width && y >= 0 && y < height && grid[y][x] === ' ') {
        grid[y][x] = ch;
        roles[y][x] = 'S';
      }
    };

    if (side === -1) {
      place(sx - 1, ly, '\\');
      place(sx - 2, ly - 1, '-');
      for (let k = 2; k <= leafSpan; k++) {
        place(sx - k, ly, k === leafSpan ? '<' : '_');
      }
      place(sx - 2, ly - 1, '.');
      place(sx - 3, ly - 1, '-');
      place(sx - 4, ly - 1, '.');
    } else {
      place(sx + 1, ly, '/');
      for (let k = 2; k <= leafSpan; k++) {
        place(sx + k, ly, k === leafSpan ? '>' : '_');
      }
      place(sx + 2, ly - 1, '.');
      place(sx + 3, ly - 1, '-');
      place(sx + 4, ly - 1, '.');
    }
  }

  // 2. Render polar bloom head
  for (let y = 0; y < bloomRows; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (x - cx) / aspectX;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      const theta = Math.atan2(dy, dx) + angleShift;

      if (r <= coreRadius) {
        const edge = 1 - r / Math.max(0.1, coreRadius);
        const coreChar = pickByIntensity(set.core, 0.2 + edge * 0.79);
        grid[y][x] = coreChar;
        roles[y][x] = 'C';
        continue;
      }

      let outerR = 0;
      let intensity = 0;

      if (bloomType === 'daisy') {
        const lobe = Math.abs(Math.cos((petals * theta) / 2));
        outerR = coreRadius + (radius - coreRadius) * Math.pow(lobe, 0.55);
        intensity = 1 - (r - coreRadius) / Math.max(0.1, outerR - coreRadius);
      } else if (bloomType === 'sunflower') {
        const lobe = 0.5 + 0.5 * Math.cos(petals * theta * 2);
        outerR = coreRadius + (radius - coreRadius) * (0.45 + 0.55 * Math.pow(lobe, 0.85));
        intensity = 0.25 + 0.75 * (1 - (r - coreRadius) / Math.max(0.1, outerR - coreRadius));
      } else if (bloomType === 'lotus') {
        const upperBias = dy <= 0.6 ? 1 : 0.62;
        const lobe = Math.abs(Math.sin(((petals + 1) * theta) / 2));
        outerR = (coreRadius + (radius - coreRadius) * (0.28 + 0.78 * Math.pow(lobe, 0.65))) * upperBias;
        intensity = 1 - (r - coreRadius) / Math.max(0.1, outerR - coreRadius);
      } else if (bloomType === 'star') {
        const lobe = 0.5 + 0.5 * Math.cos(petals * theta);
        outerR = coreRadius + (radius - coreRadius) * (0.35 + 0.68 * Math.pow(lobe, 1.8));
        intensity = 0.3 + 0.7 * (1 - (r - coreRadius) / Math.max(0.1, outerR - coreRadius));
      } else {
        // Rose spiral phyllotaxis layering
        const spiral = 0.5 + 0.5 * Math.sin(petals * theta + r * 1.45);
        outerR = radius * (0.76 + 0.22 * Math.cos((petals * theta) / 2));
        intensity = 0.18 + 0.82 * spiral;
      }

      if (r <= outerR) {
        const ch = pickByIntensity(set.petals, bloomType === 'rose' ? intensity : Math.max(0.08, intensity));
        grid[y][x] = ch;
        roles[y][x] = 'P';
      }
    }
  }

  // 3. Optional subtle floating pollen / dew sparks
  if (showSparks) {
    const offsets = [
      [-Math.floor(radius * aspectX) - 2, -Math.floor(radius * 0.72)],
      [Math.floor(radius * aspectX) + 1, -Math.floor(radius * 0.55)],
      [-Math.floor(radius * aspectX) - 1, Math.floor(radius * 0.45)],
      [Math.floor(radius * aspectX) + 2, Math.floor(radius * 0.6)],
    ];
    offsets.forEach(([ox, oy], idx) => {
      const px = cx + ox;
      const py = cy + oy;
      if (px >= 0 && px < width && py >= 0 && py < bloomRows && grid[py][px] === ' ') {
        grid[py][px] = set.sparks[idx % set.sparks.length];
        roles[py][px] = 'A';
      }
    });
  }

  // 4. Optional terracotta pot or minimal ground line
  if (showPot) {
    const py = stemEndY;
    const potTopWidth = 11;
    const left = cx - Math.floor(potTopWidth / 2);
    const drawText = (row: number, startCol: number, text: string, role: CharRole) => {
      if (row < 0 || row >= height) return;
      for (let i = 0; i < text.length; i++) {
        const col = startCol + i;
        if (col >= 0 && col < width) {
          grid[row][col] = text[i];
          roles[row][col] = role;
        }
      }
    };
    drawText(py, left,     '___________', 'B');
    drawText(py + 1, left - 1, '[___________]', 'B');
    drawText(py + 2, left,     '\\         /', 'B');
    drawText(py + 3, left + 1, '`-------\'', 'B');
  } else {
    const gy = stemEndY;
    if (gy < height) {
      const ground = '---^---';
      const start = cx - Math.floor(ground.length / 2);
      for (let i = 0; i < ground.length; i++) {
        const col = start + i;
        if (col >= 0 && col < width) {
          grid[gy][col] = ground[i];
          roles[gy][col] = 'B';
        }
      }
    }
  }

  // 5. Trim empty top/bottom rows while preserving consistent width
  let firstNonEmpty = 0;
  while (firstNonEmpty < height && grid[firstNonEmpty].every((c) => c === ' ')) firstNonEmpty++;
  let lastNonEmpty = height - 1;
  while (lastNonEmpty > firstNonEmpty && grid[lastNonEmpty].every((c) => c === ' ')) lastNonEmpty--;

  const lines = grid.slice(firstNonEmpty, lastNonEmpty + 1).map((row) => row.join(''));
  const mask = roles.slice(firstNonEmpty, lastNonEmpty + 1).map((row) => row.join(''));

  return { lines, mask };
}
