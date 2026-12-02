export const BASE_SCORE = 100;

export const KIND_PENALTY = {
  native: 0,
  hosting: 16,
  broadcast: 34,
  proxy: 52,
  unknown: 26,
};

export const DELTA = {
  torExit: -20,
  reserved: -24,
  rpkiInvalid: -16,
  rpkiUnknown: -4,
  asndropHit: -20,
  listHit: -26,
  forumSpam: -12,
  registryMissing: -5,
  sourceDisagree: -4,
};

const GRADES = [
  { min: 90, id: 'A' },
  { min: 75, id: 'B' },
  { min: 55, id: 'C' },
  { min: 35, id: 'D' },
  { min: 0, id: 'F' },
];

export const gradeOf = (score) => (GRADES.find((entry) => score >= entry.min) || GRADES[GRADES.length - 1]).id;

export const scoreOf = (findings) =>
  Math.max(0, Math.min(100, BASE_SCORE + findings.reduce((total, finding) => total + finding.delta, 0)));

export const toneOf = (delta) => (delta <= -16 ? 'danger' : delta <= -1 ? 'warn' : 'ok');
