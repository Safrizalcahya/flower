import type { CharRole, ExportFormat, FrameStyle, RenderedGrid, TerminalPalette } from '../types/flora';

const FRAMES: Record<
  Exclude<FrameStyle, 'none'>,
  { tl: string; tr: string; bl: string; br: string; h: string; v: string; sepL: string; sepR: string }
> = {
  single: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│', sepL: '├', sepR: '┤' },
  rounded: { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│', sepL: '├', sepR: '┤' },
  double: { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║', sepL: '╠', sepR: '╣' },
  ascii: { tl: '+', tr: '+', bl: '+', br: '+', h: '-', v: '|', sepL: '+', sepR: '+' },
};

function validRole(ch: string | undefined): CharRole {
  if (ch === 'P' || ch === 'C' || ch === 'S' || ch === 'B' || ch === 'A' || ch === 'M' || ch === 'F') {
    return ch;
  }
  return ' ';
}

export function composeGrid(
  rawLines: string[],
  rawMask: string[],
  frameStyle: FrameStyle,
  caption: string
): RenderedGrid {
  const maxArtWidth = Math.max(1, ...rawLines.map((l) => Array.from(l).length));
  const cleanCaption = caption.trim();
  const captionLen = Array.from(cleanCaption).length;
  const innerWidth = Math.max(maxArtWidth, captionLen > 0 ? captionLen + 2 : 0) + (frameStyle === 'none' ? 0 : 4);

  const paddedLines: string[] = [];
  const paddedRoles: CharRole[][] = [];

  const pushRow = (text: string, roleRow: CharRole[]) => {
    paddedLines.push(text);
    paddedRoles.push(roleRow);
  };

  if (frameStyle !== 'none') {
    const f = FRAMES[frameStyle];
    const border = f.h.repeat(innerWidth);
    pushRow(`${f.tl}${border}${f.tr}`, Array<CharRole>(innerWidth + 2).fill('F'));
    pushRow(`${f.v}${' '.repeat(innerWidth)}${f.v}`, [
      'F',
      ...Array<CharRole>(innerWidth).fill(' '),
      'F',
    ]);
  }

  rawLines.forEach((line, idx) => {
    const chars = Array.from(line);
    const maskChars = Array.from(rawMask[idx] ?? '');
    const leftPad = Math.floor((innerWidth - chars.length) / 2);
    const rightPad = innerWidth - chars.length - leftPad;

    const content = `${' '.repeat(leftPad)}${line}${' '.repeat(rightPad)}`;
    const contentRoles: CharRole[] = [
      ...Array<CharRole>(leftPad).fill(' '),
      ...chars.map((ch, cIdx) => (ch === ' ' ? ' ' : validRole(maskChars[cIdx]))),
      ...Array<CharRole>(rightPad).fill(' '),
    ];

    if (frameStyle !== 'none') {
      const f = FRAMES[frameStyle];
      pushRow(`${f.v}${content}${f.v}`, ['F', ...contentRoles, 'F']);
    } else {
      pushRow(content, contentRoles);
    }
  });

  if (cleanCaption.length > 0) {
    const capChars = Array.from(cleanCaption);
    const leftPad = Math.floor((innerWidth - capChars.length) / 2);
    const rightPad = innerWidth - capChars.length - leftPad;
    const capText = `${' '.repeat(leftPad)}${cleanCaption}${' '.repeat(rightPad)}`;
    const capRoles: CharRole[] = [
      ...Array<CharRole>(leftPad).fill(' '),
      ...capChars.map((ch): CharRole => (ch === ' ' ? ' ' : 'M')),
      ...Array<CharRole>(rightPad).fill(' '),
    ];

    if (frameStyle !== 'none') {
      const f = FRAMES[frameStyle];
      pushRow(`${f.v}${' '.repeat(innerWidth)}${f.v}`, [
        'F',
        ...Array<CharRole>(innerWidth).fill(' '),
        'F',
      ]);
      pushRow(`${f.sepL}${f.h.repeat(innerWidth)}${f.sepR}`, Array<CharRole>(innerWidth + 2).fill('F'));
      pushRow(`${f.v}${capText}${f.v}`, ['F', ...capRoles, 'F']);
    } else {
      pushRow(' '.repeat(innerWidth), Array<CharRole>(innerWidth).fill(' '));
      pushRow(capText, capRoles);
    }
  }

  if (frameStyle !== 'none') {
    const f = FRAMES[frameStyle];
    pushRow(`${f.v}${' '.repeat(innerWidth)}${f.v}`, [
      'F',
      ...Array<CharRole>(innerWidth).fill(' '),
      'F',
    ]);
    pushRow(`${f.bl}${f.h.repeat(innerWidth)}${f.br}`, Array<CharRole>(innerWidth + 2).fill('F'));
  }

  const width = paddedLines.reduce((acc, l) => Math.max(acc, Array.from(l).length), 0);
  const height = paddedLines.length;
  const charCount = paddedLines.reduce((acc, l) => acc + Array.from(l).length, 0);

  return { lines: paddedLines, roles: paddedRoles, width, height, charCount };
}

function escapeForPrintf(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/'/g, "'\\''").replace(/%/g, '%%');
}

function escapeForDoubleQuotes(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$').replace(/`/g, '\\`');
}

function encodeAnsiLine(
  line: string,
  roleRow: CharRole[],
  palette: TerminalPalette,
  escPrefix: string,
  resetCode: string
): string {
  if (palette.isMono) return line;
  const chars = Array.from(line);
  let out = '';
  let currentRole: CharRole = ' ';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const role: CharRole = ch === ' ' ? currentRole : (roleRow[i] ?? ' ');

    if (ch !== ' ' && role !== ' ' && role !== currentRole) {
      const [r, g, b] = palette.roles[role].rgb;
      out += `${escPrefix}[38;2;${r};${g};${b}m`;
      currentRole = role;
    }
    out += ch;
  }

  if (currentRole !== ' ') {
    out += resetCode;
  }
  return out;
}

export function exportGrid(
  grid: RenderedGrid,
  palette: TerminalPalette,
  format: ExportFormat,
  slug: string
): string {
  const plainText = grid.lines.join('\n');

  switch (format) {
    case 'plain':
      return plainText;

    case 'markdown':
      return `\`\`\`text\n${plainText}\n\`\`\``;

    case 'bash':
      return `cat << 'EOF'\n${plainText}\nEOF`;

    case 'ansi': {
      const esc = '\\033';
      const reset = '\\033[0m';
      const body = grid.lines
        .map((line, idx) => {
          const colored = encodeAnsiLine(line, grid.roles[idx], palette, esc, reset);
          return `printf '%b\\n' '${escapeForPrintf(colored)}'`;
        })
        .join('\n');
      return `#!/usr/bin/env bash\n# ${slug} (${palette.name})\n${body}`;
    }

    case 'loop': {
      const esc = '\\033';
      const reset = '\\033[0m';
      const encodedLines = grid.lines.map((line, idx) => {
        const colored = encodeAnsiLine(line, grid.roles[idx], palette, esc, reset);
        return `  '${escapeForPrintf(colored)}'`;
      });
      return [
        `#!/usr/bin/env bash`,
        `# ${slug} (${palette.name}) — Looping Fade/Reveal Animation`,
        `# Press Ctrl+C to stop`,
        ``,
        `tput civis`,
        `trap 'tput cnorm; printf "\\033[0m\\n"; exit 0' INT TERM`,
        ``,
        `LINES_ART=(`,
        ...encodedLines,
        `)`,
        ``,
        `while true; do`,
        `  printf '\\033[2J\\033[H'`,
        `  for line in "\${LINES_ART[@]}"; do`,
        `    printf '%b\\n' "$line"`,
        `    sleep 0.05`,
        `  done`,
        `  sleep 1.4`,
        ``,
        `  for ((i=\${#LINES_ART[@]}-1; i>=0; i--)); do`,
        `    printf '\\033[%d;1H\\033[2K' "$((i + 1))"`,
        `    sleep 0.035`,
        `  done`,
        `  sleep 0.45`,
        `done`,
      ].join('\n');
    }

    case 'python': {
      const esc = '\\x1b';
      const reset = '\\x1b[0m';
      const linesArray = grid.lines
        .map((line, idx) => {
          const colored = encodeAnsiLine(line, grid.roles[idx], palette, esc, reset);
          const escaped = colored.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\\\\x1b/g, '\\x1b');
          return `    "${escaped}",`;
        })
        .join('\n');
      return `#!/usr/bin/env python3\n# ${slug} (${palette.name})\n\nart = [\n${linesArray}\n]\n\nprint("\\n".join(art))`;
    }

    case 'node': {
      const esc = '\\u001b';
      const reset = '\\u001b[0m';
      const linesArray = grid.lines
        .map((line, idx) => {
          const colored = encodeAnsiLine(line, grid.roles[idx], palette, esc, reset);
          const escaped = colored.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\\\\u001b/g, '\\u001b');
          return `  "${escaped}",`;
        })
        .join('\n');
      return `// ${slug} (${palette.name})\nconst art = [\n${linesArray}\n];\n\nconsole.log(art.join("\\n"));`;
    }

    case 'powershell': {
      const esc = '`e';
      const reset = '`e[0m';
      const lines = grid.lines
        .map((line, idx) => {
          const colored = encodeAnsiLine(line, grid.roles[idx], palette, esc, reset);
          const escaped = escapeForDoubleQuotes(colored).replace(/\\`e/g, '`e');
          return `Write-Host "${escaped}"`;
        })
        .join('\n');
      return `# ${slug} (${palette.name})\n${lines}`;
    }

    default:
      return plainText;
  }
}

export function getExportExtension(format: ExportFormat): string {
  switch (format) {
    case 'ansi':
    case 'bash':
    case 'loop':
      return 'sh';
    case 'python':
      return 'py';
    case 'node':
      return 'mjs';
    case 'powershell':
      return 'ps1';
    case 'markdown':
      return 'md';
    default:
      return 'txt';
  }
}
