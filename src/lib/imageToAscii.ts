export type AsciiRamp = 'detailed' | 'classic' | 'soft' | 'blocks';

export interface ImageAsciiOptions {
  columns: number;
  ramp: AsciiRamp;
  contrast: number; // 0.5 to 2.0
  brightness: number; // -40 to 40
  threshold: number; // 0 to 80 (skips near-black background to keep terminal transparent)
  colorMode: 'truecolor' | 'mono' | 'romantic';
}

export interface ColoredAsciiCell {
  ch: string;
  r: number;
  g: number;
  b: number;
  empty: boolean;
}

export interface ColoredAsciiResult {
  rows: ColoredAsciiCell[][];
  width: number;
  height: number;
  plainText: string;
}

const RAMPS: Record<AsciiRamp, string> = {
  detailed: ' .\'`^",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
  classic: ' .:-=+*#%@',
  soft: ' .`,:;~*oO@',
  blocks: ' ░▒▓█',
};

export const DEFAULT_IMAGE_ASCII_OPTIONS: ImageAsciiOptions = {
  columns: 62,
  ramp: 'classic',
  contrast: 1.2,
  brightness: 8,
  threshold: 22,
  colorMode: 'truecolor',
};

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function applyColorMode(
  r: number,
  g: number,
  b: number,
  mode: ImageAsciiOptions['colorMode']
): [number, number, number] {
  if (mode === 'mono') {
    return [230, 237, 243];
  }
  if (mode === 'romantic') {
    // Shift hues gently toward warm blush-rose and cream highlights
    const nr = clampByte(r * 1.12 + 18);
    const ng = clampByte(g * 0.88 + 8);
    const nb = clampByte(b * 1.02 + 16);
    return [nr, ng, nb];
  }
  return [r, g, b];
}

export function convertImageElementToAscii(
  img: HTMLImageElement,
  options: ImageAsciiOptions
): ColoredAsciiResult {
  const { columns, ramp, contrast, brightness, threshold, colorMode } = options;
  const chars = RAMPS[ramp];
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;

  // Monospace character height is roughly 2x width
  const rowsCount = Math.max(8, Math.round((naturalH / Math.max(1, naturalW)) * columns * 0.52));

  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rowsCount;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { rows: [], width: 0, height: 0, plainText: '' };
  }

  ctx.drawImage(img, 0, 0, columns, rowsCount);
  const { data } = ctx.getImageData(0, 0, columns, rowsCount);

  const rows: ColoredAsciiCell[][] = [];
  const plainLines: string[] = [];

  for (let y = 0; y < rowsCount; y++) {
    const row: ColoredAsciiCell[] = [];
    let line = '';
    for (let x = 0; x < columns; x++) {
      const idx = (y * columns + x) * 4;
      const rawR = data[idx];
      const rawG = data[idx + 1];
      const rawB = data[idx + 2];
      const alpha = data[idx + 3] / 255;

      // Apply brightness & contrast around mid-gray
      const adjR = clampByte((rawR - 128) * contrast + 128 + brightness);
      const adjG = clampByte((rawG - 128) * contrast + 128 + brightness);
      const adjB = clampByte((rawB - 128) * contrast + 128 + brightness);

      const luma = (0.299 * adjR + 0.587 * adjG + 0.114 * adjB) * alpha;

      if (alpha < 0.15 || luma < threshold) {
        row.push({ ch: ' ', r: 0, g: 0, b: 0, empty: true });
        line += ' ';
        continue;
      }

      const norm = Math.max(0, Math.min(0.999, (luma - threshold) / Math.max(1, 255 - threshold)));
      const ch = chars[Math.floor(norm * (chars.length - 1)) + (norm > 0.04 ? 1 : 0)] ?? ' ';
      const [fr, fg, fb] = applyColorMode(adjR, adjG, adjB, colorMode);

      row.push({ ch, r: fr, g: fg, b: fb, empty: ch === ' ' });
      line += ch;
    }
    rows.push(row);
    plainLines.push(line);
  }

  return {
    rows,
    width: columns,
    height: rowsCount,
    plainText: plainLines.join('\n'),
  };
}

function encodeRgbRuns(
  row: ColoredAsciiCell[],
  esc: string,
  reset: string,
  isMono: boolean
): string {
  if (isMono) {
    return row.map((c) => c.ch).join('');
  }
  let out = '';
  let prevKey = '';
  let hasColor = false;

  for (let i = 0; i < row.length; i++) {
    const cell = row[i];
    if (cell.empty || cell.ch === ' ') {
      out += ' ';
      continue;
    }
    const key = `${cell.r};${cell.g};${cell.b}`;
    if (key !== prevKey) {
      out += `${esc}[38;2;${key}m`;
      prevKey = key;
      hasColor = true;
    }
    out += cell.ch;
  }

  if (hasColor) {
    out += reset;
  }
  return out;
}

export function exportColoredAscii(
  result: ColoredAsciiResult,
  format: 'plain' | 'ansi' | 'loop' | 'python' | 'node',
  isMono: boolean,
  title: string
): string {
  if (format === 'plain') {
    return result.plainText;
  }

  if (format === 'loop') {
    const encodedLines = result.rows.map((row) => {
      const encoded = encodeRgbRuns(row, '\\033', '\\033[0m', isMono)
        .replace(/\\/g, '\\\\')
        .replace(/\\\\033/g, '\\033')
        .replace(/'/g, "'\\''")
        .replace(/%/g, '%%');
      return `  '${encoded}'`;
    });
    return [
      `#!/usr/bin/env bash`,
      `# ${title} — Looping Fade/Reveal Terminal Animation`,
      `# Tekan Ctrl+C untuk berhenti`,
      ``,
      `tput civis`,
      `trap 'tput cnorm; printf "\\033[0m\\n"; exit 0' INT TERM`,
      ``,
      `LINES_ART=(`,
      ...encodedLines,
      `)`,
      ``,
      `while true; do`,
      `  # Muncul baris demi baris (fade/reveal in)`,
      `  printf '\\033[2J\\033[H'`,
      `  for line in "\${LINES_ART[@]}"; do`,
      `    printf '%b\\n' "$line"`,
      `    sleep 0.045`,
      `  done`,
      `  sleep 1.4`,
      ``,
      `  # Hilang perlahan (dissolve out)`,
      `  for ((i=\${#LINES_ART[@]}-1; i>=0; i--)); do`,
      `    printf '\\033[%d;1H\\033[2K' "$((i + 1))"`,
      `    sleep 0.03`,
      `  done`,
      `  sleep 0.45`,
      `done`,
    ].join('\n');
  }

  if (format === 'ansi') {
    const lines = result.rows.map((row) => {
      const encoded = encodeRgbRuns(row, '\\033', '\\033[0m', isMono)
        .replace(/\\/g, '\\\\')
        .replace(/\\\\033/g, '\\033')
        .replace(/'/g, "'\\''")
        .replace(/%/g, '%%');
      return `printf '%b\\n' '${encoded}'`;
    });
    return `#!/usr/bin/env bash\n# ${title}\n${lines.join('\n')}`;
  }

  if (format === 'python') {
    const lines = result.rows.map((row) => {
      const encoded = encodeRgbRuns(row, '\\x1b', '\\x1b[0m', isMono)
        .replace(/\\/g, '\\\\')
        .replace(/\\\\x1b/g, '\\x1b')
        .replace(/"/g, '\\"');
      return `    "${encoded}",`;
    });
    return `#!/usr/bin/env python3\n# ${title}\nart = [\n${lines.join('\n')}\n]\nprint("\\n".join(art))`;
  }

  const lines = result.rows.map((row) => {
    const encoded = encodeRgbRuns(row, '\\u001b', '\\u001b[0m', isMono)
      .replace(/\\/g, '\\\\')
      .replace(/\\\\u001b/g, '\\u001b')
      .replace(/"/g, '\\"');
    return `  "${encoded}",`;
  });
  return `// ${title}\nconst art = [\n${lines.join('\n')}\n];\nconsole.log(art.join("\\n"));`;
}
