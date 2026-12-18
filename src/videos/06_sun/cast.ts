// PATH: code/src/videos/06_sun/cast.ts   (REPLACES v8 - WORLD v9)
// EXTRAS of the Sun video, registered into the engine cast at load time. NO caps (no hats at all) and NO red.
// v8: 17 extras. v9: + ext18 the delivery man (work vest).
import {LOOKS, SHAPES} from '../../engine/chars/charparts';
const L = LOOKS as unknown as Record<string, object>, S = SHAPES as unknown as Record<string, object>;
const add = (who: string, look: object, shape: object) => { L[who] = look; S[who] = shape; };
const sh = (w: number, h: number, jaw: number, tilt: number) => ({w, h, jaw, sq: 2.1 + jaw, sk: 0.02, lean: 0, tilt});
add('ext1', {skin: '#e7bd98', hair: '#2a1f1a', hairStyle: 'slick', outfit: 'sweater', main: '#4f7fa0', second: '#f4ead6', accent: '#2c3a5a', pants: '#3a3f4a', shoe: '#2a2a30'}, sh(1.0, 1.0, 0.04, -0.05));
add('ext2', {skin: '#fbeadb', hair: '#e0a040', hairStyle: 'wave', outfit: 'dress', main: '#3f9a8c', second: '#f4ead6', accent: '#2f6f73', dots: '#bfe3d8', scale: 0.97, shoe: '#5a3a24'}, sh(1.0, 0.99, -0.05, 0.05));
add('ext3', {skin: '#d9a47c', hair: '#4a2e1e', hairStyle: 'part', outfit: 'vest', main: '#e8c050', second: '#f4ead6', accent: '#2f6f73', pants: '#384a6b', glasses: true, shoe: '#3a2620'}, sh(1.02, 0.98, 0.06, -0.12));
add('ext4', {skin: '#f3d3b8', hair: '#3a2418', hairStyle: 'bob', outfit: 'sweater', main: '#8f6aa8', second: '#f4ead6', accent: '#5a4a7a', pants: '#2c3449', shoe: '#2a1d1a', scale: 0.96}, sh(1.01, 0.98, 0.0, 0.1));
add('ext5', {skin: '#f4dcc6', hair: '#c8c4c0', hairStyle: 'part', outfit: 'suit', main: '#5a6270', second: '#f4ead6', accent: '#2f6f73', pants: '#3a3f4a', glasses: true, mustache: 'brush', shoe: '#2a1d1a', scale: 1.04}, sh(1.03, 0.97, 0.1, 0.06));
add('ext6', {skin: '#f8e6d6', hair: '#7a4a2a', hairStyle: 'kid', outfit: 'kid', main: '#f2b234', second: '#4a6a9a', accent: '#3f6a5a', scale: 0.64, headK: 1.12, shoe: '#3a2620'}, sh(1.02, 0.97, 0.04, -0.2));
add('ext7', {skin: '#c98d68', hair: '#1e1612', hairStyle: 'shag', outfit: 'plaid', main: '#3f6a5a', second: '#e8dcc0', accent: '#e8c050', check: '#24423a', pants: '#4f6a8a', shoe: '#2a2a30', wide: 1.1}, sh(1.04, 0.97, 0.1, 0.08));
add('ext8', {skin: '#b98060', hair: '#141010', hairStyle: 'slick', outfit: 'sweater', main: '#6c7a84', second: '#e8e4dc', accent: '#2c3440', pants: '#2a2e38', shoe: '#1e1e24', scale: 1.02}, sh(0.98, 1.02, 0.02, 0.04));
add('ext9', {skin: '#f2d6bc', hair: '#9a6a3a', hairStyle: 'wave', outfit: 'vest', main: '#3f6a5a', second: '#f2ece0', accent: '#e8c050', pants: '#4a5a7a', shoe: '#3a2620', scale: 0.98}, sh(1.0, 0.99, -0.02, -0.06));
add('ext10', {skin: '#8a5a40', hair: '#141010', hairStyle: 'bob', outfit: 'dress', main: '#2f5a8a', second: '#f4ead6', accent: '#e8c050', dots: '#9fc4e8', shoe: '#2a1d1a', scale: 0.95}, sh(1.0, 1.0, -0.04, 0.08));
add('ext11', {skin: '#e9c3a0', hair: '#3a2a1a', hairStyle: 'kid', outfit: 'sweater', main: '#e8e8e2', second: '#2f6f73', accent: '#2f6f73', pants: '#26282e', shoe: '#f2f2f2', scale: 1.0}, sh(0.97, 1.02, 0.0, -0.08));
add('ext12', {skin: '#efd2bc', hair: '#e8e6e2', hairStyle: 'part', outfit: 'suit', main: '#6a5a4a', second: '#efe6d6', accent: '#3a4a5a', pants: '#4a4036', glasses: true, mustache: 'brush', shoe: '#2a1d1a', scale: 0.97}, sh(1.04, 0.96, 0.08, 0.1));
add('ext13', {skin: '#d2a07a', hair: '#5a3a24', hairStyle: 'wave', outfit: 'sweater', main: '#c8a050', second: '#f4ead6', accent: '#6a4a2a', pants: '#3a3f4a', shoe: '#2a2a30', scale: 0.96}, sh(1.0, 1.0, -0.03, 0.04));
add('ext14', {skin: '#f6dcc8', hair: '#2a1a12', hairStyle: 'shag', outfit: 'plaid', main: '#4a5a7a', second: '#e8dcc0', accent: '#e8c050', check: '#2a3450', pants: '#2c3449', shoe: '#2a2a30', scale: 1.03}, sh(1.02, 0.99, 0.05, -0.04));
add('ext15', {skin: '#c08a66', hair: '#1a1210', hairStyle: 'bob', outfit: 'dress', main: '#7a8a3a', second: '#f4ead6', accent: '#3a4a2a', dots: '#d0dc9a', shoe: '#3a2620', scale: 0.95}, sh(1.0, 1.0, -0.05, 0.06));
add('ext16', {skin: '#f0cfb0', hair: '#6a4a2a', hairStyle: 'slick', outfit: 'vest', main: '#5a4a7a', second: '#f2ece0', accent: '#e8c050', pants: '#384a6b', shoe: '#2a1d1a', scale: 1.05}, sh(1.03, 0.98, 0.07, -0.05));
add('ext17', {skin: '#a87050', hair: '#141010', hairStyle: 'shag', outfit: 'suit', main: '#f2ece0', second: '#2f6f73', accent: '#2f6f73', pants: '#2a2e38', shoe: '#1e1e24', mustache: 'brush', scale: 1.01, wide: 1.12}, sh(1.05, 0.97, 0.1, 0.02));
add('ext18', {skin: '#d8a882', hair: '#2a1a12', hairStyle: 'kid', outfit: 'vest', main: '#e8902a', second: '#3a4a5a', accent: '#f2f2f2', pants: '#2e3a4a', shoe: '#1e1e24', scale: 1.03, wide: 1.06}, sh(1.04, 0.98, 0.08, -0.03));
export const CAST_EXTRAS = Array.from({length: 18}, (_, i) => 'ext' + (i + 1));
