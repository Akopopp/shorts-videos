// 15_world light: interior at night. The engine's interior rig = one shadow spot from the pendant (INTERIOR.lamp) + a cool fill;
// the set adds the neon (pink), the fridge (cool white) and the TV (green) practicals. Outside sun is dimmed by the interior factors.
import type {Tod} from '../../engine/look/look';
import type {MoodName, Practical} from '../../engine/look/premium';
import {SHOP_LAMP} from '../../engine/kits/rcworld/shop';

export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = {shots: ['wide', 'tv', 'ticket'] as string[], centre: [0, -1] as [number, number], pool: [-0.2, 0, -0.2] as [number, number, number],
  lamp: [SHOP_LAMP[0], SHOP_LAMP[1] - 0.05, SHOP_LAMP[2]] as [number, number, number], lampPt: [SHOP_LAMP[0], SHOP_LAMP[1] + 0.25, SHOP_LAMP[2]] as [number, number, number],
  cool: [2.6, 1.6, -2.4] as [number, number, number], warm: [0, 2.4, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const GRADE: [number, MoodName][] = [[0, 'night']];
export const PRACTICALS = (_f: number): Practical[] => [];
export const PFX = {dof: true, bloom: true, dust: true, grain: false};
