import type { AsciiFlower, CharRole } from '../types/flora';

function buildMask(
  lines: string[],
  painter: (ch: string, row: number, col: number, line: string) => CharRole
): string[] {
  return lines.map((line, r) =>
    Array.from(line)
      .map((ch, c) => (ch === ' ' ? ' ' : painter(ch, r, c, line)))
      .join('')
  );
}

const classicRoseLines = [
  '           _.-._           ',
  '         .{@@@@@}.         ',
  '        {@@/@@@\\@@}        ',
  '        {@(@@O@@)@}        ',
  '         `\\@@@@@/\'         ',
  '           `---\'           ',
  '             |             ',
  '         \\   |   /         ',
  '          \\\\ | //          ',
  '           \\\\|//           ',
  '             |   _.--.     ',
  '             |.-"     "-.  ',
  '             |  `-----`    ',
  '    .--._    |             ',
  '  -"     "-. |             ',
  '    `-----`  |             ',
  '             |             ',
  '             |             ',
];

const detailedRoseLines = [
  '        _..---.._        ',
  '      .\'  _   _  \'.      ',
  '     /   / \\_/ \\   \\     ',
  '    |   |  (o)  |   |    ',
  '     \\   \\ / \\ /   /     ',
  '      \'.  \\___/  .\'      ',
  '    _   `-.___.-`   _    ',
  '   / \\____  |  ____/ \\   ',
  '  (   ____\\ | /____   )  ',
  '   \\_/     \\|/     \\_/   ',
  '            |            ',
  '     _.-.   |            ',
  '   .\'    \\  |            ',
  '   \\____/ \\ |   .-._     ',
  '           \\|  /    \'.   ',
  '            | /____/     ',
  '            |            ',
  '           _|_           ',
];

const sunflowerLines = [
  '           \\  |  /           ',
  '        `.  _..._  .\'        ',
  '      \\  .-"     "-.  /      ',
  '    `.  /  .:::::.  \\  .\'    ',
  '   --- |  :::::::::  | ---   ',
  '    .\'  \\  \':::::\'  /  `.    ',
  '      /  `-._____.\'  \\       ',
  '        .\'    |    `.        ',
  '           /  |  \\           ',
  '              |              ',
  '      ___     |              ',
  '     /   `-.  |     ___      ',
  '     \\___.-`\\ |  .-\'   \\     ',
  '             \\| /`-.____)    ',
  '              |/             ',
  '              |              ',
  '              |              ',
  '            =====            ',
];

const lotusLines = [
  '               .               ',
  '              / \\              ',
  '             /   \\             ',
  '        .   |  *  |   .        ',
  '       / \\  \\     /  / \\       ',
  '      |   \\  \\   /  /   |      ',
  '  .    \\   `. `.\' .\'   /    .  ',
  ' / \\    `._  `---\'  _.\'    / \\ ',
  '|   `-.    `-.___.-`    .-\'   |',
  ' \\     `--.._______..--\'     / ',
  '  `-._____________________ .-\' ',
  '     ~~~~~~~~~~~~~~~~~~~~~     ',
  '       ~~~   ~~~~~   ~~~       ',
];

const tulipLines = [
  '         /\\    /\\    /\\        ',
  '        /  \\  /  \\  /  \\       ',
  '       |    \\/    \\/    |      ',
  '       |                |      ',
  '        \\              /       ',
  '         `.          .\'        ',
  '           `-..__..-\'          ',
  '               ||              ',
  '         /|    ||              ',
  '        / |    ||    |\\        ',
  '       |  |    ||    | |       ',
  '       |  \\    ||   /  |       ',
  '        \\  \\   ||  /  /        ',
  '         \\  `--||-\'  /         ',
  '          `----||---\'          ',
  '               ||              ',
];

const sakuraLines = [
  '                 .-.       *       ',
  '       *       .( @ ).             ',
  '                `-^-\'     .-.      ',
  '       .-.               ( @ )     ',
  '     .( @ ).     .        `-\'      ',
  '      `-^-\'    .\' \\                ',
  '          \\   /    `-.   .-.       ',
  '   ________\\_/________`-( @ )--    ',
  '         /     \\         `-\'       ',
  '        /   *   `---.__            ',
  '     .-.               `-.    *    ',
  '    ( @ )        .        \\        ',
  '     `-\'                   `       ',
];

const daisyLines = [
  '             _.-._             ',
  '           .(     ).           ',
  '         _(   ___   )_         ',
  '        (   ( ooo )   )        ',
  '         ~(   """   )~         ',
  '           `(     )\'           ',
  '             `-^-\'             ',
  '               |               ',
  '        .--.   |               ',
  '       (____\\  |               ',
  '             \\ |  .--.         ',
  '              \\| /____)        ',
  '               |               ',
  '               |               ',
  '            ___+___            ',
];

const bouquetLines = [
  '     _.-._      .---.      _.-._     ',
  '   .(  @  ).  .(  *  ).  .(  +  ).   ',
  '    `-._.-`    `-. .-`    `-._.-`    ',
  '       \\          |          /       ',
  '    .-. \\    .---.|.---.    / .-.    ',
  '   ( o ) \\  (     |     )  / ( o )   ',
  '    `-\'   \\  `---\'|\'---\'  /   `-\'    ',
  '       \\   \\      |      /   /       ',
  '        \\   `-.   |   .-\'   /        ',
  '         \\     `-.|.-`     /         ',
  '          `---..__X__..---\'          ',
  '             .--\' | `--.             ',
  '            /     |     \\            ',
  '           (______|______)           ',
];

const lilyBouquetLines = [
  '         *      \\|/      .     *      ',
  '      .  _   .-. @ .-.   _   .        ',
  '     \\  (o) /   \\|/   \\ (o)  /  .     ',
  '   *  `--^--  \\ \\*/ /  --^--\'  ( )    ',
  '     .-.\\|/.-._ \\|/ _.-.\\|/.-.  `     ',
  '    (  * (o) * ) @ ( * (o) *  )       ',
  '     `-\'/|\\`-\'  /|\\  `-\'/|\\`-\'        ',
  '      \\  `  .---\' \'---.  `  /         ',
  '    ~~~\\~~~(  ~  o  ~  )~~~/~~~       ',
  '     `--.___`~._   _.~`___.--\'        ',
  '           (===-\\X/-===)              ',
  '           /  ||/ \\||  \\              ',
  '          /   ||   ||   \\             ',
  '         (~~~~\'     `~~~~)            ',
  '              \\     \\                 ',
  '               `~    `~               ',
];

const cactusLines = [
  '             _.-._             ',
  '           .(  *  ).           ',
  '            `-. .-`            ',
  '           .-^^^^^-.           ',
  '          |  \'   \'  |          ',
  '     .-.  | \'  \'  \' |  .-.     ',
  '    | \' | |  \'   \'  | | \' |    ',
  '    | \' `-\' \'  \'  \' `-\' \' |    ',
  '     `---.  | \' \' |  .---\'     ',
  '          |  \'   \'  |          ',
  '          | \'  \'  \' |          ',
  '        ===============        ',
  '         \\           /         ',
  '          \\         /          ',
  '           `-------\'           ',
];

const lavenderLines = [
  '         ()          ()        ',
  '        (())        (())       ',
  '       ( () )      ( () )      ',
  '        (())  ()    (())       ',
  '       ( () )(())  ( () )      ',
  '        (||)( () )  (||)       ',
  '         ||  (())    ||        ',
  '         || ( () )   ||        ',
  '         ||  (||)    ||        ',
  '         \\|   ||    |/         ',
  '          \\   ||   /           ',
  '           \\  ||  /            ',
  '            \\ || /             ',
  '             \\||/              ',
  '              ||               ',
];

const compactRoseLines = [
  '   @}>->---   ',
];

const pocketGardenLines = [
  '   .-.      _      \\|/    ',
  '  ( * )   .(o).   -(O)-   ',
  '   `|\'     `|`     /|\\    ',
  '   \\|/     \\|/      |     ',
  '  --+-------+-------+--   ',
];

const dandelionLines = [
  '          .  . .  .          ',
  '       .   \\ | | /   .       ',
  '      .  -- ( * ) --  .      ',
  '       .   / | | \\   .       ',
  '          .  \' \'  .          ',
  '             |        ~*     ',
  '             |               ',
  '             |   ~*          ',
  '             |               ',
  '             |         .     ',
  '         \\   |   /           ',
  '          `\\ | /\'            ',
  '       _____\\|/_____         ',
];

const orchidLines = [
  '           _..._           ',
  '        .-\'     \'-.        ',
  '      .\'   _.^._   \'.      ',
  '     (   .\'  o  \'.   )     ',
  '      `-\'  \\___/  `-\'      ',
  '        .-\\  |  /-.        ',
  '       (   \\ | /   )       ',
  '        `---\\|/---\'        ',
  '             |             ',
  '             |    _.--.    ',
  '             | .-\'    /    ',
  '             |/____.-`     ',
  '             |             ',
  '          ___|___          ',
];

export const CURATED_FLOWERS: AsciiFlower[] = [
  {
    id: 'lily-bouquet',
    slug: 'lily-bouquet',
    name: 'Romantic Lily Bouquet',
    category: 'Bouquet',
    summary: 'Stargazer lilies, sunflowers, and ruffled organza ribbon.',
    defaultPalette: 'sakura',
    lines: lilyBouquetLines,
    mask: buildMask(lilyBouquetLines, (ch, r) => {
      if (r >= 9) return 'M';
      if (ch === 'o' || ch === '@') return 'C';
      if (ch === '*' && r <= 3) return 'A';
      if (ch === '~') return 'M';
      if (ch === '\\' || ch === '/' || ch === '|' || ch === '^') return 'S';
      return 'P';
    }),
    recommendedNote: 'For my favorite person, every single day.',
  },
  {
    id: 'rose-classic',
    slug: 'rose',
    name: 'Classic Rose',
    category: 'Classic',
    summary: 'Layered terminal rose with curled stem leaves.',
    defaultPalette: 'botanical',
    lines: classicRoseLines,
    mask: buildMask(classicRoseLines, (ch, r) => {
      if (r <= 5) {
        if (ch === 'O') return 'C';
        return 'P';
      }
      if (r === 17) return 'S';
      return 'S';
    }),
    recommendedNote: 'Good morning. May your build stay green.',
  },
  {
    id: 'rose-detailed',
    slug: 'briar-rose',
    name: 'Briar Rose',
    category: 'Classic',
    summary: 'Open-petal line rose suited for README headers.',
    defaultPalette: 'sakura',
    lines: detailedRoseLines,
    mask: buildMask(detailedRoseLines, (ch, r) => {
      if (r <= 6) {
        if (ch === 'o') return 'C';
        return 'P';
      }
      return 'S';
    }),
    recommendedNote: 'Ship calmly.',
  },
  {
    id: 'sunflower',
    slug: 'sunflower',
    name: 'Sunflower',
    category: 'Classic',
    summary: 'Radiant stippled head with wide summer leaves.',
    defaultPalette: 'sunlit',
    lines: sunflowerLines,
    mask: buildMask(sunflowerLines, (ch, r) => {
      if (r === 17) return 'B';
      if (r <= 8) {
        if (ch === ':') return 'C';
        if (r === 7 && ch === '|') return 'S';
        if (r === 8 && ch === '|') return 'S';
        return 'P';
      }
      return 'S';
    }),
    recommendedNote: 'Keep facing the light.',
  },
  {
    id: 'lotus',
    slug: 'lotus',
    name: 'Water Lotus',
    category: 'Botanical',
    summary: 'Symmetric lotus floating on calm ASCII ripples.',
    defaultPalette: 'nord',
    lines: lotusLines,
    mask: buildMask(lotusLines, (ch, r) => {
      if (r >= 11) return 'B';
      if (ch === '*') return 'C';
      return 'P';
    }),
    recommendedNote: 'Breathe before you deploy.',
  },
  {
    id: 'tulip',
    slug: 'tulip',
    name: 'Spring Tulip',
    category: 'Classic',
    summary: 'Cupped three-point tulip flanked by tall blades.',
    defaultPalette: 'dracula',
    lines: tulipLines,
    mask: buildMask(tulipLines, (_ch, r) => (r <= 6 ? 'P' : 'S')),
    recommendedNote: 'Fresh branch, fresh start.',
  },
  {
    id: 'sakura',
    slug: 'sakura',
    name: 'Sakura Branch',
    category: 'Botanical',
    summary: 'Sweeping cherry blossom bough with drifting petals.',
    defaultPalette: 'sakura',
    lines: sakuraLines,
    mask: buildMask(sakuraLines, (ch, r, c) => {
      if (ch === '*') return 'A';
      if (ch === '@') return 'C';
      if (ch === '(' || ch === ')' || ch === '^') return 'P';
      if ((r === 0 || r === 2 || r === 3 || r === 4 || r === 5 || r === 6 || r === 7 || r === 8 || r === 10 || r === 11 || r === 12) &&
          (ch === '.' || ch === '-' || ch === '`') &&
          ((r <= 1 && c >= 15) || (r === 2 && c >= 25) || (r === 3 && c <= 10) || (r === 4 && c <= 10) || (r === 5 && c <= 11) || (r === 6 && c >= 24) || (r === 7 && c >= 26) || (r === 8 && c >= 24) || (r >= 10 && c <= 10))) {
        return 'P';
      }
      return 'B';
    }),
    recommendedNote: 'Transient code, lasting craft.',
  },
  {
    id: 'daisy',
    slug: 'daisy',
    name: 'Field Daisy',
    category: 'Classic',
    summary: 'Clean rounded petals with a bright stippled disk.',
    defaultPalette: 'sunlit',
    lines: daisyLines,
    mask: buildMask(daisyLines, (ch, r) => {
      if (r === 14 && ch !== '|') return 'B';
      if (r <= 6) {
        if (ch === 'o') return 'C';
        return 'P';
      }
      return 'S';
    }),
    recommendedNote: 'Simple works best.',
  },
  {
    id: 'bouquet',
    slug: 'bouquet',
    name: 'Wrapped Bouquet',
    category: 'Bouquet',
    summary: 'Five-stem floral bundle tied with a ribbon bow.',
    defaultPalette: 'botanical',
    lines: bouquetLines,
    mask: buildMask(bouquetLines, (ch, r) => {
      if (ch === '@' || ch === '*' || ch === '+' || ch === 'o') return 'C';
      if (r >= 10) return 'B';
      if (r <= 2 || r === 4 || r === 5 || r === 6) {
        if (ch === '\\' || ch === '/' || ch === '|') return 'S';
        return 'P';
      }
      return 'S';
    }),
    recommendedNote: 'For a teammate who saved the release.',
  },
  {
    id: 'cactus',
    slug: 'cactus',
    name: 'Desert Cactus',
    category: 'Botanical',
    summary: 'Potted saguaro topped with a small star bloom.',
    defaultPalette: 'gruvbox',
    lines: cactusLines,
    mask: buildMask(cactusLines, (ch, r) => {
      if (r <= 2) return ch === '*' ? 'C' : 'P';
      if (r >= 11) return 'B';
      if (ch === '\'') return 'A';
      return 'S';
    }),
    recommendedNote: 'Low maintenance, high resilience.',
  },
  {
    id: 'lavender',
    slug: 'lavender',
    name: 'Lavender Trio',
    category: 'Bouquet',
    summary: 'Three slender spikes gathered toward the base.',
    defaultPalette: 'dracula',
    lines: lavenderLines,
    mask: buildMask(lavenderLines, (ch, r) => {
      if (r <= 8 && (ch === '(' || ch === ')')) return 'P';
      return 'S';
    }),
    recommendedNote: 'Quiet focus.',
  },
  {
    id: 'dandelion',
    slug: 'dandelion',
    name: 'Dandelion',
    category: 'Botanical',
    summary: 'Airy seed head releasing tiny floating tufts.',
    defaultPalette: 'mono',
    lines: dandelionLines,
    mask: buildMask(dandelionLines, (ch, r, c) => {
      if (r >= 5 && c >= 18) return 'A';
      if (ch === '*') return 'C';
      if (r <= 4) return ch === '.' ? 'A' : 'P';
      return 'S';
    }),
    recommendedNote: 'Make a wish before running npm test.',
  },
  {
    id: 'orchid',
    slug: 'orchid',
    name: 'Moth Orchid',
    category: 'Botanical',
    summary: 'Symmetric winged bloom on an arched stem.',
    defaultPalette: 'sakura',
    lines: orchidLines,
    mask: buildMask(orchidLines, (ch, r) => {
      if (r === 13 && ch !== '|') return 'B';
      if (r <= 7) {
        if (ch === 'o') return 'C';
        return 'P';
      }
      return 'S';
    }),
    recommendedNote: 'Patience makes clean architecture.',
  },
  {
    id: 'pocket-garden',
    slug: 'garden',
    name: 'Pocket Garden',
    category: 'Compact',
    summary: 'Tiny 5-row wildflower strip for MOTD or .bashrc.',
    defaultPalette: 'botanical',
    lines: pocketGardenLines,
    mask: buildMask(pocketGardenLines, (ch, r) => {
      if (r === 4) return 'B';
      if (r <= 1) {
        if (ch === '*' || ch === 'o' || ch === 'O') return 'C';
        return 'P';
      }
      return 'S';
    }),
    recommendedNote: 'Three small blooms in five rows.',
  },
  {
    id: 'compact-rose',
    slug: 'oneline',
    name: 'One-Line Rose',
    category: 'Compact',
    summary: 'Classic single-line ASCII rose for prompts and chat.',
    defaultPalette: 'botanical',
    lines: compactRoseLines,
    mask: buildMask(compactRoseLines, (ch) => (ch === '@' ? 'P' : 'S')),
    recommendedNote: 'Fits inside a shell prompt or commit message.',
  },
];

export const FLOWER_CATEGORIES = ['All', 'Classic', 'Botanical', 'Bouquet', 'Compact'] as const;
