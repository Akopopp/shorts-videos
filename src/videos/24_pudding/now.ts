// 24_pudding v33 (full story): which SET the current frame is in. stage(f) sets NOW.shot first thing every frame, so look.ts
// (INTERIOR getters), set.tsx and the lights all agree on the set without passing the frame around.
export type SetName = 'market' | 'street' | 'shop' | 'attic' | 'cabin';
export const SET_OF: Record<string, SetName> = {a: 'market', b: 'market', c: 'market', d: 'market', e: 'market', f: 'market', g: 'market', h: 'market',
  i: 'street', j: 'market', k: 'market', l: 'market', m: 'market', n: 'market', o: 'shop', p: 'shop', q: 'shop',
  r: 'attic', s: 'attic', t: 'attic', u: 'street', v: 'street', w: 'street', x: 'street', y: 'cabin', z: 'cabin'};
export const NOW = {shot: 'a'};
export const setNow = (): SetName => SET_OF[NOW.shot] ?? 'market';
