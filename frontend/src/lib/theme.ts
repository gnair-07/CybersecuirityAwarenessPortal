export interface AccentTheme {
  text: string;
  bg: string;
  softBg: string;
  border: string;
  bar: string;
  glow: string;
  iconBg: string;
  selected: string;
}

export const accentThemes: Record<string, AccentTheme> = {
  cyan: {
    text: 'text-cyan-300',
    bg: 'bg-cyan-400',
    softBg: 'bg-cyan-500/10',
    border: 'border-cyan-400/30',
    bar: 'bg-gradient-to-r from-cyan-400 to-teal-400',
    glow: 'shadow-cyan-500/20',
    iconBg: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/30',
    selected: 'border-cyan-400/70 bg-cyan-500/15',
  },
  violet: {
    text: 'text-violet-300',
    bg: 'bg-violet-400',
    softBg: 'bg-violet-500/10',
    border: 'border-violet-400/30',
    bar: 'bg-gradient-to-r from-violet-400 to-fuchsia-400',
    glow: 'shadow-violet-500/20',
    iconBg: 'bg-violet-500/15 text-violet-300 ring-violet-400/30',
    selected: 'border-violet-400/70 bg-violet-500/15',
  },
  amber: {
    text: 'text-amber-300',
    bg: 'bg-amber-400',
    softBg: 'bg-amber-500/10',
    border: 'border-amber-400/30',
    bar: 'bg-gradient-to-r from-amber-400 to-orange-400',
    glow: 'shadow-amber-500/20',
    iconBg: 'bg-amber-500/15 text-amber-300 ring-amber-400/30',
    selected: 'border-amber-400/70 bg-amber-500/15',
  },
  rose: {
    text: 'text-rose-300',
    bg: 'bg-rose-400',
    softBg: 'bg-rose-500/10',
    border: 'border-rose-400/30',
    bar: 'bg-gradient-to-r from-rose-400 to-pink-400',
    glow: 'shadow-rose-500/20',
    iconBg: 'bg-rose-500/15 text-rose-300 ring-rose-400/30',
    selected: 'border-rose-400/70 bg-rose-500/15',
  },
  emerald: {
    text: 'text-emerald-300',
    bg: 'bg-emerald-400',
    softBg: 'bg-emerald-500/10',
    border: 'border-emerald-400/30',
    bar: 'bg-gradient-to-r from-emerald-400 to-teal-400',
    glow: 'shadow-emerald-500/20',
    iconBg: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
    selected: 'border-emerald-400/70 bg-emerald-500/15',
  },
  sky: {
    text: 'text-sky-300',
    bg: 'bg-sky-400',
    softBg: 'bg-sky-500/10',
    border: 'border-sky-400/30',
    bar: 'bg-gradient-to-r from-sky-400 to-blue-400',
    glow: 'shadow-sky-500/20',
    iconBg: 'bg-sky-500/15 text-sky-300 ring-sky-400/30',
    selected: 'border-sky-400/70 bg-sky-500/15',
  },
  orange: {
    text: 'text-orange-300',
    bg: 'bg-orange-400',
    softBg: 'bg-orange-500/10',
    border: 'border-orange-400/30',
    bar: 'bg-gradient-to-r from-orange-400 to-amber-400',
    glow: 'shadow-orange-500/20',
    iconBg: 'bg-orange-500/15 text-orange-300 ring-orange-400/30',
    selected: 'border-orange-400/70 bg-orange-500/15',
  },
};

export function getAccent(name: string | undefined | null): AccentTheme {
  return accentThemes[name ?? 'cyan'] ?? accentThemes.cyan;
}
