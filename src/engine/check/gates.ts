// PATH: code/src/engine/check/gates.ts   (REPLACES the file - v4 part B)
// ENGINE GATES: a version may only be rendered / sent when every gate is 0 (or explicitly waived by the story with a reason).
//   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts        (render.command runs it first)
// Hard gates: LOGIC FLOOR CAMIN CAMFACE CROP OCCL FGBLOCK + v4 CAPTION_OVERLAP (only for stories with CAPTION_STYLE 'rc2').
// v4: 'camera under floor' from check_framing is re-tested against the STORY ground (@story/solids GROUND): a camera inside an open
//     pit (10_longyearbyen ground cut-away) is in the air, not under the floor. Every other CAMIN rule is unchanged.
// Soft warnings (printed, never block): EDGE, OFFC, SIZE, HANDS, FEET, HEADROOM, CAPT, SIGN, MISS
import * as THREE from 'three';
import {TOTAL} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, oldF, charPts, ASPECT} from '../camera/camera';
import {check} from './check_framing';
import {logic} from './check_logic';
import * as SOLX from '@story/solids';
import * as TLX from '@story/timeline';
import {buildCaptions, checkCaptions} from '../render/captions';

const SOL = SOLX as unknown as {GATE_WAIVERS: {key: string; kind: string; why: string; f?: [number, number]}[]; GROUND?: (x: number, z: number) => number};
const TL = TLX as unknown as {WORDS: [string, number, number][]; CAPS: [number, number][]; CAPTION_STYLE?: string};
const HARD = ['LOGIC', 'FLOOR', 'CAMIN', 'CAMFACE', 'CROP', 'OCCL', 'FGBLOCK', 'CAPTION_OVERLAP'];
type G = {kind: string; key: string; f: number; msg: string};
const out: G[] = [];

// ---- LOGIC ----
for (const i of logic()) out.push({kind: 'LOGIC', key: i.shot, f: i.f, msg: i.msg});

// ---- FLOOR + CAMFACE (every real frame) ----
const cam = new THREE.PerspectiveCamera(40, ASPECT, 0.05, 80);
for (let fr = 0; fr < TOTAL; fr++) {
  const rt = fr / 30, f = oldF(rt), st = stage(f), vel = velocities(f, st), c = camAt(rt); applyCam(cam, c);
  st.people.forEach((p, i) => {
    if (!p.inCar && !p.sit && Math.abs(p.p[1]) > 0.02) out.push({kind: 'FLOOR', key: c.key, f: fr, msg: `${p.who} ${p.p[1] > 0 ? 'floating' : 'sunk'} y=${p.p[1].toFixed(2)}`});
    if (p.bg && Math.abs(p.p[0] - c.p.x) > 32) return;
    const q = charPts(p, f, c.p, vel[i]);
    if (q.basket && q.basket.y < -0.04) out.push({kind: 'FLOOR', key: c.key, f: fr, msg: `${p.who} basket sinks into the floor (bottom y=${q.basket.y.toFixed(2)})`});
    const d = q.head.distanceTo(c.p), n = q.head.clone().project(cam);
    if (d < 0.5 && n.z < 1 && Math.abs(n.x) < 1.3 && Math.abs(n.y) < 1.3) out.push({kind: 'CAMFACE', key: c.key, f: fr, msg: `camera ${d.toFixed(2)} m from ${p.who}'s head`});
  });
  st.carts.forEach((k, j) => { if (Math.abs(k.p[1]) > 0.02) out.push({kind: 'FLOOR', key: c.key, f: fr, msg: `cart ${j} y=${k.p[1].toFixed(2)}`}); });
  st.cars.forEach((k, j) => { if (Math.abs(k.p[1]) > 0.02) out.push({kind: 'FLOOR', key: c.key, f: fr, msg: `car ${j} y=${k.p[1].toFixed(2)}`}); });
}

// ---- framing (every 2nd real frame) ----
for (const i of check(2, 0, TOTAL)) {
  if (i.kind === 'CAMIN' && i.msg.startsWith('camera under floor') && SOL.GROUND) {
    const c = camAt(i.f / 30); if (c.p.y >= SOL.GROUND(c.p.x, c.p.z) + 0.05) continue;   // in an open pit of the story ground: air
  }
  out.push({kind: i.kind, key: i.key, f: i.f, msg: i.msg});
}

// ---- captions (v4) ----
if (TL.CAPTION_STYLE === 'rc2') for (const i of checkCaptions(buildCaptions(TL.WORDS, TL.CAPS, 1080), 1080)) out.push({kind: 'CAPTION_OVERLAP', key: 'captions', f: Math.round(i.t * 30), msg: i.msg});

// ---- report ----
// v29: a waiver may carry f: [first, last] (real frames) - only those frames are waived; each issue is counted on its own
const waived = (g: G) => SOL.GATE_WAIVERS.some((w) => w.key === g.key && w.kind === g.kind && (!w.f || (g.f >= w.f[0] && g.f <= w.f[1])));
const groups = new Map<string, G[]>();
for (const g of out) { const k = `${g.kind} ${g.key}`; if (!groups.has(k)) groups.set(k, []); groups.get(k)!.push(g); }
let hard = 0, soft = 0, wv = 0;
const lines: string[] = [];
for (const [k, l] of groups) {
  const g = l[0], isHard = HARD.includes(g.kind), nW = isHard ? l.filter(waived).length : 0, nH = isHard ? l.length - nW : 0;
  hard += nH; wv += nW; if (!isHard) soft += l.length;
  const bad = l.find((x) => isHard && !waived(x)) ?? g;
  lines.push(`${isHard ? (nH ? 'FAIL  ' : 'WAIVED') : 'warn  '} ${k.padEnd(22)} x${String(l.length).padStart(3)}${nW && nH ? ` (${nW} waived)` : ''}  f${l[0].f}-${l[l.length - 1].f}  ${bad.msg}`);
}
lines.sort();
console.log(lines.join('\n'));
console.log(`\nGATES: ${hard === 0 ? 'PASS' : 'FAIL'}  hard=${hard}  waived=${wv}  warnings=${soft}`);
process.exit(hard === 0 ? 0 : 1);

