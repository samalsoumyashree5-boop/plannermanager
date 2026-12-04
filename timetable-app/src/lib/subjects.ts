export interface SubjectMeta {
  code: string;
  name: string;
  category: "core" | "lab" | "elective" | "humanities";
  accentBg: string;
  accentBorder: string;
  accentText: string;
  dotColor: string;
  glowColor: string;
}

export const SUBJECT_CATALOG: Record<string, SubjectMeta> = {
  AI: {
    code: "AI",
    name: "Artificial Intelligence",
    category: "core",
    accentBg: "bg-indigo-500/15 dark:bg-indigo-500/15",
    accentBorder: "border-indigo-500/35",
    accentText: "text-indigo-700 dark:text-indigo-300",
    dotColor: "bg-indigo-500",
    glowColor: "shadow-indigo-500/10",
  },
  AIL: {
    code: "AIL",
    name: "Artificial Intelligence Lab",
    category: "lab",
    accentBg: "bg-violet-500/15 dark:bg-violet-500/15",
    accentBorder: "border-violet-500/35",
    accentText: "text-violet-700 dark:text-violet-300",
    dotColor: "bg-violet-500",
    glowColor: "shadow-violet-500/10",
  },
  ML: {
    code: "ML",
    name: "Machine Learning",
    category: "core",
    accentBg: "bg-cyan-500/15 dark:bg-cyan-500/15",
    accentBorder: "border-cyan-500/35",
    accentText: "text-cyan-700 dark:text-cyan-300",
    dotColor: "bg-cyan-500",
    glowColor: "shadow-cyan-500/10",
  },
  ADL: {
    code: "ADL",
    name: "Applications Development Lab",
    category: "lab",
    accentBg: "bg-emerald-500/15 dark:bg-emerald-500/15",
    accentBorder: "border-emerald-500/35",
    accentText: "text-emerald-700 dark:text-emerald-300",
    dotColor: "bg-emerald-500",
    glowColor: "shadow-emerald-500/10",
  },
  UHV: {
    code: "UHV",
    name: "Universal Human Values",
    category: "humanities",
    accentBg: "bg-amber-500/15 dark:bg-amber-500/15",
    accentBorder: "border-amber-500/35",
    accentText: "text-amber-700 dark:text-amber-300",
    dotColor: "bg-amber-500",
    glowColor: "shadow-amber-500/10",
  },
  WMC: {
    code: "WMC",
    name: "Wireless & Mobile Computing",
    category: "core",
    accentBg: "bg-sky-500/15",
    accentBorder: "border-sky-500/35",
    accentText: "text-sky-700 dark:text-sky-300",
    dotColor: "bg-sky-500",
    glowColor: "shadow-sky-500/10",
  },
  WCNL: {
    code: "WCNL",
    name: "Wireless Comm & Networks Lab",
    category: "lab",
    accentBg: "bg-teal-500/15",
    accentBorder: "border-teal-500/35",
    accentText: "text-teal-700 dark:text-teal-300",
    dotColor: "bg-teal-500",
    glowColor: "shadow-teal-500/10",
  },
  APL: {
    code: "APL",
    name: "Advanced Programming Lab",
    category: "lab",
    accentBg: "bg-lime-500/15",
    accentBorder: "border-lime-500/35",
    accentText: "text-lime-700 dark:text-lime-300",
    dotColor: "bg-lime-500",
    glowColor: "shadow-lime-500/10",
  },
  CD: {
    code: "CD",
    name: "Compiler Design",
    category: "core",
    accentBg: "bg-blue-500/15",
    accentBorder: "border-blue-500/35",
    accentText: "text-blue-700 dark:text-blue-300",
    dotColor: "bg-blue-500",
    glowColor: "shadow-blue-500/10",
  },
  AAM: {
    code: "AAM",
    name: "Algorithm Analysis & Modeling",
    category: "core",
    accentBg: "bg-purple-500/15",
    accentBorder: "border-purple-500/35",
    accentText: "text-purple-700 dark:text-purple-300",
    dotColor: "bg-purple-500",
    glowColor: "shadow-purple-500/10",
  },
  AAML: {
    code: "AAML",
    name: "AAM Lab",
    category: "lab",
    accentBg: "bg-fuchsia-500/15",
    accentBorder: "border-fuchsia-500/35",
    accentText: "text-fuchsia-700 dark:text-fuchsia-300",
    dotColor: "bg-fuchsia-500",
    glowColor: "shadow-fuchsia-500/10",
  },
  DSA: {
    code: "DSA",
    name: "Data Structures & Algorithms",
    category: "core",
    accentBg: "bg-sky-500/15",
    accentBorder: "border-sky-500/35",
    accentText: "text-sky-700 dark:text-sky-300",
    dotColor: "bg-sky-500",
    glowColor: "shadow-sky-500/10",
  },
  DAL: {
    code: "DAL",
    name: "Data Analytics Lab",
    category: "lab",
    accentBg: "bg-emerald-500/15",
    accentBorder: "border-emerald-500/35",
    accentText: "text-emerald-700 dark:text-emerald-300",
    dotColor: "bg-emerald-500",
    glowColor: "shadow-emerald-500/10",
  },
  CC: {
    code: "CC",
    name: "Cloud Computing",
    category: "elective",
    accentBg: "bg-blue-500/15",
    accentBorder: "border-blue-500/35",
    accentText: "text-blue-700 dark:text-blue-300",
    dotColor: "bg-blue-500",
    glowColor: "shadow-blue-500/10",
  },
  NLP: {
    code: "NLP",
    name: "Natural Language Processing",
    category: "elective",
    accentBg: "bg-rose-500/15",
    accentBorder: "border-rose-500/35",
    accentText: "text-rose-700 dark:text-rose-300",
    dotColor: "bg-rose-500",
    glowColor: "shadow-rose-500/10",
  },
  CV: {
    code: "CV",
    name: "Computer Vision",
    category: "elective",
    accentBg: "bg-pink-500/15",
    accentBorder: "border-pink-500/35",
    accentText: "text-pink-700 dark:text-pink-300",
    dotColor: "bg-pink-500",
    glowColor: "shadow-pink-500/10",
  },
  DMDW: {
    code: "DMDW",
    name: "Data Mining & Data Warehousing",
    category: "elective",
    accentBg: "bg-orange-500/15",
    accentBorder: "border-orange-500/35",
    accentText: "text-orange-700 dark:text-orange-300",
    dotColor: "bg-orange-500",
    glowColor: "shadow-orange-500/10",
  },
  ASD: {
    code: "ASD",
    name: "Agile Software Development",
    category: "elective",
    accentBg: "bg-rose-500/15",
    accentBorder: "border-rose-500/35",
    accentText: "text-rose-700 dark:text-rose-300",
    dotColor: "bg-rose-500",
    glowColor: "shadow-rose-500/10",
  },
  PCRY: {
    code: "PCRY",
    name: "Applied Cryptography",
    category: "elective",
    accentBg: "bg-red-500/15",
    accentBorder: "border-red-500/35",
    accentText: "text-red-700 dark:text-red-300",
    dotColor: "bg-red-500",
    glowColor: "shadow-red-500/10",
  },
  RL: {
    code: "RL",
    name: "Reinforcement Learning",
    category: "elective",
    accentBg: "bg-fuchsia-500/15",
    accentBorder: "border-fuchsia-500/35",
    accentText: "text-fuchsia-700 dark:text-fuchsia-300",
    dotColor: "bg-fuchsia-500",
    glowColor: "shadow-fuchsia-500/10",
  },
  SPM: {
    code: "SPM",
    name: "Software Project Management",
    category: "elective",
    accentBg: "bg-orange-500/15",
    accentBorder: "border-orange-500/35",
    accentText: "text-orange-700 dark:text-orange-300",
    dotColor: "bg-orange-500",
    glowColor: "shadow-orange-500/10",
  },
};

const FALLBACK_PALETTES = [
  {
    accentBg: "bg-indigo-500/15",
    accentBorder: "border-indigo-500/35",
    accentText: "text-indigo-700 dark:text-indigo-300",
    dotColor: "bg-indigo-500",
    glowColor: "shadow-indigo-500/10",
  },
  {
    accentBg: "bg-cyan-500/15",
    accentBorder: "border-cyan-500/35",
    accentText: "text-cyan-700 dark:text-cyan-300",
    dotColor: "bg-cyan-500",
    glowColor: "shadow-cyan-500/10",
  },
  {
    accentBg: "bg-emerald-500/15",
    accentBorder: "border-emerald-500/35",
    accentText: "text-emerald-700 dark:text-emerald-300",
    dotColor: "bg-emerald-500",
    glowColor: "shadow-emerald-500/10",
  },
  {
    accentBg: "bg-rose-500/15",
    accentBorder: "border-rose-500/35",
    accentText: "text-rose-700 dark:text-rose-300",
    dotColor: "bg-rose-500",
    glowColor: "shadow-rose-500/10",
  },
];

export function getSubjectMeta(code: string, isLab?: boolean): SubjectMeta {
  const normalized = code.trim().toUpperCase();
  if (SUBJECT_CATALOG[normalized]) {
    return SUBJECT_CATALOG[normalized];
  }
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = FALLBACK_PALETTES[Math.abs(hash) % FALLBACK_PALETTES.length];
  return {
    code: normalized || "SUB",
    name: normalized || "Custom Subject",
    category: isLab ? "lab" : "core",
    ...palette,
  };
}

export const TRACK_LABELS: Record<string, string> = {
  "CS-S6": "CSE Core",
  "CSCE-S6": "CSCE Core",
  "CSSE-S6": "CSSE Core",
  "IT-S6": "IT Core",
  "ASD-S6-PE3": "PE-3 · Agile Software Dev",
  "CC-S6-PE3": "PE-3 · Cloud Computing",
  "CV-S6-PE3": "PE-3 · Computer Vision",
  "DMDW-S6-PE3": "PE-3 · Data Mining & DW",
  "NLP-S6-PE3": "PE-3 · Natural Language Processing",
  "PCRY-S6-PE3": "PE-3 · Applied Cryptography",
  "RL-S6-PE3": "PE-3 · Reinforcement Learning",
  "SPM-S6-PE3": "PE-3 · Software Project Mgmt",
};
