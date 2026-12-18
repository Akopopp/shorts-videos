// 13_charkit CAST: our own characters drawn in the Rick Clips STYLE (not copies of theirs). Style rules (Abdullah, 2026-12-12):
// big wide heads that are neither round nor square (superellipse ~2.5, a little wider at the jaw, flat-ish top), small dot eyes,
// small mouth, bright marker colours, detailed clothes. Every future Short registers its people the same way.
import {LOOKS, SHAPES, EXPR} from '../../engine/chars/charparts';
// natural resting face (RC): calm open eyes, level brows, a soft hint of a smile - the engine default read as grumpy
const nf = EXPR.neutral.f as unknown as Record<string, unknown>;
EXPR.neutral.e = 'dot'; EXPR.neutral.f = {...EXPR.neutral.f, u: [0.02, 0.02], t: [0, 0], ba: [-0.04, -0.04], bh: [0.016, 0.016], ms: 0.25, mt: 0.15} as typeof EXPR.neutral.f; void nf;
const L = LOOKS as unknown as Record<string, object>, S = SHAPES as unknown as Record<string, object>;
const add = (who: string, look: object, shape: object) => { L[who] = look; S[who] = shape; };
// NOVA - the channel's recurring guy: brown quiff, mustard jacket over a cream tee, navy jeans, white sneakers
add('nova', {skin: '#e9bf98', hair: '#3a2416', hairStyle: 'quiff', outfit: 'jacket', main: '#e8a23a', second: '#f6f1e6', accent: '#2f8f8a',
  pants: '#34507e', shoe: '#f4f4f4', headK: 1.14, wide: 1.04, ears: true},
  {w: 1.12, h: 0.95, jaw: 0.1, sq: 2.55, sk: 0.02, lean: -0.02, tilt: -0.08});
// BEA - the friend: copper bob, green polka-dot dress
add('bea', {skin: '#f6dcc4', hair: '#c4462a', hairStyle: 'bob', outfit: 'dress', main: '#3f9a6c', second: '#f6efe0', accent: '#f2b234', dots: '#f4e7c4',
  shoe: '#7a3b22', headK: 1.1, scale: 0.96},
  {w: 1.06, h: 0.97, jaw: -0.02, sq: 2.35, sk: -0.02, lean: 0.015, tilt: 0.12});
// OTTO - the big old boss / worker: grey hair, walrus moustache, blue overalls
add('otto', {skin: '#efc9a8', hair: '#d8d4d0', hairStyle: 'part', outfit: 'overalls', main: '#3a6ea8', second: '#e9e2d0', accent: '#d0532f',
  pants: '#3a6ea8', mustache: 'walrus', shoe: '#4a2c1c', headK: 1.12, wide: 1.18, ears: true, bigArms: true},
  {w: 1.16, h: 0.93, jaw: 0.2, sq: 2.7, sk: 0.03, lean: 0.02, tilt: 0.05});
// REMY - the money man: fedora, burgundy suit, glasses
add('remy', {skin: '#dcae8c', hair: '#2a1f1a', hairStyle: 'slick', hat: 'fedora', hatCol: '#3f3446', hatBand: '#e0b040', outfit: 'suit', main: '#8a2f42',
  second: '#f6f1e6', accent: '#e0b040', pants: '#2c2a3a', glasses: true, shoe: '#1e1618', headK: 1.1},
  {w: 1.04, h: 1.0, jaw: 0.04, sq: 2.45, sk: -0.03, lean: -0.01, tilt: -0.1});
export const CAST = ['nova', 'bea', 'otto', 'remy'];
