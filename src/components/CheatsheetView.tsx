import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { RenderedGrid, TerminalPalette } from '../types/flora';
import { exportGrid } from '../lib/exporter';

interface CheatsheetViewProps {
  grid: RenderedGrid;
  palette: TerminalPalette;
  slug: string;
  onCopyText: (text: string, label: string) => void;
}

interface Recipe {
  id: string;
  title: string;
  description: string;
  code: string;
}

export function CheatsheetView({ grid, palette, slug, onCopyText }: CheatsheetViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const ansiScript = exportGrid(grid, palette, 'ansi', slug);

  const recipes: Recipe[] = [
    {
      id: 'welcome',
      title: '1. Show on every new terminal tab (.bashrc / .zshrc)',
      description: 'Save the exported ANSI script to your home folder and run it once when an interactive shell opens.',
      code: `# Save the copied ANSI script to ~/.config/floratty/${slug}.sh\nmkdir -p ~/.config/floratty\nchmod +x ~/.config/floratty/${slug}.sh\n\n# Add this line to ~/.bashrc or ~/.zshrc:\n[ -t 1 ] && ~/.config/floratty/${slug}.sh`,
    },
    {
      id: 'fish',
      title: '2. Fish shell greeting',
      description: 'Replace your default Fish welcome line with your ASCII flower.',
      code: `# In ~/.config/fish/config.fish\nfunction fish_greeting\n    ~/.config/floratty/${slug}.sh\nend`,
    },
    {
      id: 'fastfetch',
      title: '3. Fastfetch / Neofetch custom logo',
      description: 'Save the Plain tab output as a text file and pass it as a custom ASCII logo.',
      code: `# Fastfetch\nfastfetch --logo ~/.config/floratty/${slug}.txt --logo-type file\n\n# Neofetch\nneofetch --ascii ~/.config/floratty/${slug}.txt`,
    },
    {
      id: 'oneliner',
      title: '4. Quick one-line rose prompt',
      description: 'A compact classic flower you can paste directly into commit messages, SSH banners, or chat.',
      code: `printf '\\033[38;2;244;143;177m@\\033[38;2;102;194;143m}>->---\\033[0m\\n'`,
    },
    {
      id: 'motd',
      title: '5. Print via SSH message of the day (Linux)',
      description: 'Drop the plain ASCII file into /etc/motd for a quiet login banner.',
      code: `sudo cp ${slug}.txt /etc/motd`,
    },
    {
      id: 'current',
      title: `6. Ready-to-run script for "${slug}"`,
      description: `Complete ANSI script using the ${palette.name} palette. Paste straight into bash or zsh.`,
      code: ansiScript,
    },
  ];

  const handleCopy = (recipe: Recipe) => {
    onCopyText(recipe.code, recipe.title);
    setCopiedId(recipe.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === recipe.id ? null : prev)), 1400);
  };

  return (
    <section className="space-y-8 max-w-4xl">
      <div className="space-y-2 border-b border-white/[0.08] pb-5">
        <h2 className="text-2xl font-semibold tracking-tight text-[#E6EDF3]">
          Terminal Integration Guide
        </h2>
        <p className="text-sm text-[#8B949E] leading-relaxed">
          Practical commands for displaying your selected ASCII flower in Bash, Zsh, Fish, Fastfetch, or SSH banners. TrueColor escape codes require a modern terminal (iTerm2, Kitty, WezTerm, Alacritty, Windows Terminal, or VS Code).
        </p>
      </div>

      <div className="space-y-6">
        {recipes.map((recipe) => {
          const isCopied = copiedId === recipe.id;
          return (
            <article
              key={recipe.id}
              className="rounded-xl border border-white/[0.08] bg-[#11161C] overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-white/[0.06]">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[#E6EDF3]">{recipe.title}</h3>
                  <p className="text-xs text-[#8B949E]">{recipe.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(recipe)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#C9D1D9] bg-[#181F27] hover:bg-[#222B36] hover:text-[#E6EDF3] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4EBA8B]"
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-[#4EBA8B]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="ascii-pre px-5 py-4 text-xs leading-[1.55] text-[#D0D7DE] overflow-x-auto max-h-72 bg-[#0C1014]">
                {recipe.code}
              </pre>
            </article>
          );
        })}
      </div>
    </section>
  );
}
