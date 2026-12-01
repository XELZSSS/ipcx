export const ACCENTS = [
  { id: 'moss', light: '11 132 84', dark: '62 220 136' },
  { id: 'indigo', light: '67 56 202', dark: '129 140 248' },
  { id: 'cyan', light: '14 116 144', dark: '34 211 238' },
  { id: 'violet', light: '109 40 217', dark: '167 139 250' },
  { id: 'magenta', light: '190 24 93', dark: '244 114 182' },
  { id: 'graphite', light: '51 65 85', dark: '148 163 184' },
];

export const DEFAULT_ACCENT = 'moss';

export const accentOf = (id) => ACCENTS.find((item) => item.id === id) || ACCENTS.find((item) => item.id === DEFAULT_ACCENT);

export const nextAccent = (id) => {
  const found = ACCENTS.findIndex((item) => item.id === id);
  const base = found === -1 ? ACCENTS.findIndex((item) => item.id === DEFAULT_ACCENT) : found;
  return ACCENTS[(base + 1) % ACCENTS.length].id;
};

export function applyAccent(id) {
  const accent = accentOf(id);
  document.documentElement.style.setProperty('--accent-light', accent.light);
  document.documentElement.style.setProperty('--accent-dark', accent.dark);
}