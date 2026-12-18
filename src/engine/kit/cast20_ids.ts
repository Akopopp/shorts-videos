// CAST 20 ids + labels (pure data, NO imports: sheet layouts / timelines can read it at module load without import cycles)
export const CAST20_META: Record<string, {name: string; role: string; wide: number; scale: number}> = {
  zain: {name: 'Zain', role: 'hero', wide: 1.1, scale: 1.0}, bilal: {name: 'Bilal', role: 'tall', wide: 0.88, scale: 1.2}, bhola: {name: 'Bhola', role: 'big', wide: 1.42, scale: 1.06},
  chotu: {name: 'Chotu', role: 'short', wide: 1.1, scale: 0.8}, dada: {name: 'Dada', role: 'grandpa', wide: 1.1, scale: 0.92}, rocky: {name: 'Rocky', role: 'athlete', wide: 1.35, scale: 1.06},
  kisan: {name: 'Kisan', role: 'farmer', wide: 1.15, scale: 1.0}, hakeem: {name: 'Hakeem', role: 'doctor', wide: 1.1, scale: 1.02}, seth: {name: 'Seth', role: 'rich man', wide: 1.3, scale: 0.98},
  kaptan: {name: 'Kaptan', role: 'army officer', wide: 1.15, scale: 1.08}, ustad: {name: 'Ustad', role: 'mechanic', wide: 1.25, scale: 1.0}, rafay: {name: 'Rafay', role: 'teen', wide: 1.0, scale: 0.88},
  bablu: {name: 'Bablu', role: 'boy', wide: 1.1, scale: 0.64}, gudiya: {name: 'Gudiya', role: 'girl', wide: 1.05, scale: 0.62}, ayesha: {name: 'Ayesha', role: 'heroine', wide: 1.05, scale: 0.96},
  sana: {name: 'Sana', role: 'office', wide: 1.0, scale: 1.0}, mahi: {name: 'Mahi', role: 'teen girl', wide: 1.0, scale: 0.88}, khala: {name: 'Khala', role: 'auntie', wide: 1.32, scale: 0.94},
  zara: {name: 'Zara', role: 'police', wide: 0.98, scale: 1.08}, nani: {name: 'Nani', role: 'grandma', wide: 1.2, scale: 0.86},
};
/** lineup order: rows front (short) -> back (tall / big) */
export const CAST20_ROWS: string[][] = [
  ['bablu', 'gudiya', 'chotu', 'nani', 'rafay'],
  ['mahi', 'ayesha', 'khala', 'sana', 'dada'],
  ['zain', 'hakeem', 'kisan', 'rocky', 'ustad'],
  ['zara', 'bhola', 'seth', 'kaptan', 'bilal'],
];
export const CAST20 = CAST20_ROWS.flat();
