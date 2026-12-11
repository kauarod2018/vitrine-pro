import type { StoreTheme } from './types';

function hashStr(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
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
  theme: StoreTheme;
  accentColor: string;
  pixDiscountPercent: number;
  setupPriceBrl: number;
  monthlyPriceBrl: number;
}

const ACCENT_POOL = [
  '#10b981', // Emerald
  '#0ea5e9', // Sky
  '#f59e0b', // Amber
  '#ea580c', // Orange
  '#e11d48', // Rose
  '#14b8a6', // Teal
];

const THEMES: StoreTheme[] = [
  'minimal-luxe',
  'urbano-bold',
  'organico-fresh',
  'tech-moderno',
];

export function generateRngStoreStyle(seedKey: string): RngStylePreset {
  const rng = mulberry32(hashStr(seedKey));
  const theme = THEMES[Math.floor(rng() * THEMES.length)];
  const accentColor = ACCENT_POOL[Math.floor(rng() * ACCENT_POOL.length)];
  const pixOptions = [5, 8, 10];
  const pixDiscountPercent = pixOptions[Math.floor(rng() * pixOptions.length)];
  const setupOptions = [297, 397, 497, 597];
  const setupPriceBrl = setupOptions[Math.floor(rng() * setupOptions.length)];
  const monthlyOptions = [49, 69, 79, 99];
  const monthlyPriceBrl = monthlyOptions[Math.floor(rng() * monthlyOptions.length)];

  return {
    theme,
    accentColor,
    pixDiscountPercent,
    setupPriceBrl,
    monthlyPriceBrl,
  };
}
