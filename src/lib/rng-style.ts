import type { HeroPattern, StoreTheme } from './types';

export function hashStr(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface RngStylePreset {
  rngSeed: number;
  theme: StoreTheme;
  heroPattern: HeroPattern;
  accentColor: string;
  secondaryColor: string;
  pixDiscountPercent: number;
  setupPriceBrl: number;
  monthlyPriceBrl: number;
}

const COLOR_PAIRS = [
  { accent: '#10b981', secondary: '#06b6d4' }, // Emerald -> Cyan
  { accent: '#0ea5e9', secondary: '#38bdf8' }, // Electric Sky
  { accent: '#f59e0b', secondary: '#fb7185' }, // Solar Amber -> Coral
  { accent: '#ea580c', secondary: '#f59e0b' }, // Ember Orange -> Gold
  { accent: '#14b8a6', secondary: '#3b82f6' }, // Cyber Teal -> Cobalt
  { accent: '#e11d48', secondary: '#f97316' }, // Crimson -> Tangerine
];

const THEMES: StoreTheme[] = [
  'tech-moderno',
  'urbano-bold',
  'minimal-luxe',
  'organico-fresh',
];

const PATTERNS: HeroPattern[] = [
  'orbital-rings',
  'laser-mesh',
  'prism-waves',
];

export function generateRngStoreStyle(
  seedKey: string,
  explicitSeed?: number
): RngStylePreset {
  const rngSeed = explicitSeed ?? hashStr(seedKey);
  const rng = mulberry32(rngSeed);
  const theme = THEMES[Math.floor(rng() * THEMES.length)];
  const heroPattern = PATTERNS[Math.floor(rng() * PATTERNS.length)];
  const pair = COLOR_PAIRS[Math.floor(rng() * COLOR_PAIRS.length)];
  const pixOptions = [5, 8, 10, 12];
  const pixDiscountPercent = pixOptions[Math.floor(rng() * pixOptions.length)];
  const setupOptions = [297, 397, 497, 597];
  const setupPriceBrl = setupOptions[Math.floor(rng() * setupOptions.length)];
  const monthlyOptions = [49, 69, 79, 99];
  const monthlyPriceBrl = monthlyOptions[Math.floor(rng() * monthlyOptions.length)];

  return {
    rngSeed,
    theme,
    heroPattern,
    accentColor: pair.accent,
    secondaryColor: pair.secondary,
    pixDiscountPercent,
    setupPriceBrl,
    monthlyPriceBrl,
  };
}
