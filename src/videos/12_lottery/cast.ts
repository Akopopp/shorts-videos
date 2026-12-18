// 12_lottery cast: the hero is the channel's recurring RAY (engine LOOKS.ray: red cap backwards, teal jacket).
// Two INVESTORS registered here (suits, no red, no apron) so the engine cast stays untouched.
import {LOOKS, SHAPES} from '../../engine/chars/charparts';
const L = LOOKS as unknown as Record<string, object>, S = SHAPES as unknown as Record<string, object>;
const add = (who: string, look: object, shape: object) => { L[who] = look; S[who] = shape; };
add('inv1', {skin: '#f4dcc6', hair: '#8a8480', hairStyle: 'part', hat: 'bowler', hatCol: '#2a2430', hatBand: '#1a1620', outfit: 'suit', main: '#3d4a66',
  second: '#f4ead6', accent: '#e0b040', pants: '#2c3449', mustache: 'walrus', ears: true, shoe: '#2a1d1a', wide: 1.12, scale: 1.02},
  {w: 1.06, h: 0.96, jaw: 0.14, sq: 2.3, sk: 0.02, lean: 0.02, tilt: 0.06});
add('inv2', {skin: '#e2b48e', hair: '#2a1f1a', hairStyle: 'slick', hat: 'fedora', hatCol: '#6b5240', hatBand: '#2a1f1a', outfit: 'suit', main: '#6a5a4a',
  second: '#f4ead6', accent: '#2f6f73', pants: '#4a4036', glasses: true, shoe: '#2a1d1a', scale: 0.97},
  {w: 0.98, h: 1.01, jaw: -0.04, sq: 2.15, sk: -0.03, lean: -0.01, tilt: -0.1});
// store CLERK (green cap forward, shop apron, brush mustache) and the store-chain MANAGER (grey vest, glasses)
add('clerk', {skin: '#e9c09a', hair: '#3a2418', hairStyle: 'part', hat: 'cap', hatCol: '#2f8a4a', hatBand: '#1d5a30', outfit: 'suit', main: '#2f8a4a',
  second: '#f4ead6', accent: '#f2b234', pants: '#3a3a48', apron: true, mustache: 'brush', ears: true, shoe: '#2a1d1a', wide: 1.05},
  {w: 1.04, h: 1.0, jaw: 0.1, sq: 2.2, sk: 0.03, lean: 0.03, tilt: 0.08});
add('mgr', {skin: '#f2d4b8', hair: '#6a5a50', hairStyle: 'part', outfit: 'vest', main: '#6a7a8a', second: '#f4ead6', accent: '#c8202a', pants: '#2c3449',
  glasses: true, mustache: 'handlebar', ears: true, shoe: '#1a1618', scale: 1.0},
  {w: 1.0, h: 1.03, jaw: 0.0, sq: 2.1, sk: -0.02, lean: 0.0, tilt: -0.05});
// Characters use the engine's own designs unchanged (he prefers them over the RC redesign, 2026-12-12).
export const CAST = ['ray', 'inv1', 'inv2', 'clerk', 'mgr'];
