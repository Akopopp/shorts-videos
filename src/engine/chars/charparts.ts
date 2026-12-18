// PATH: code/src/engine/chars_full/charparts.ts   (REPLACES the old file - part 9a of the RC character redesign v2)
// Cut-out character PARTS hub. The parts now live in small modules (no import cycles: every module imports only cp_core or modules
// listed before it). Every old export name still comes from here: LOOKS, SHAPES, SK, EXPR, INK, all *Tex functions, types ...
//   cp_core      skeleton, cast, ink system, texture cache, turnaround projection
//   cp_head      head ball + hair per head yaw (+ ears)
//   cp_face      expressions + every face card
//   cp_body      bean, body cards per body yaw, shape map, outfit painting context (OUTFITS registry)
//   cp_outfits1  suit / whitesuit / vest / overalls / dress / kid      (register into OUTFITS)
//   cp_outfits2  sweater / plaid / police / parka / labcoat / pilot   (register into OUTFITS)
//   cp_hats      hats per head yaw (back + front layers), goggles
//   cp_limbs     mitten hands, shoes per foot yaw, legacy limbs, basket, sweat, ice block, stretcher
export * from './cp_core';
export * from './cp_head';
export * from './cp_face';
export * from './cp_body';
export * from './cp_outfits1';
export * from './cp_outfits2';
export * from './cp_hats';
export * from './cp_limbs';

