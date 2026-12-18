// ENGINE props/props3d: reusable 3D toon world props (same toon shading + InkPass outlines as grocery/downtown kits).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../look/look';
import {drawPlaque, drawRegister, drawTag, drawWood} from '../look/draw';
import {Cart, type Mats} from '../kits/grocery/store';
import {CART_K} from '../chars/charparts';
import {cl, pop, type V3} from '../core/clock';
import type {
  Calendar3DSpec,
  CashStack3DSpec,
  CratesStack3DSpec,
  FoldingChair3DSpec,
  Prop3DSpec,
  Register3DSpec,
  SignEasel3DSpec,
  StandaloneCartSpec,
  Stroller3DSpec,
} from './types';

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
const plane = new THREE.PlaneGeometry(1, 1);
const sph = new THREE.SphereGeometry(0.5, 12, 10);

const M: React.FC<{
  g?: THREE.BufferGeometry;
  m: THREE.Material;
  p: V3;
  s: V3;
  r?: V3;
  sh?: boolean;
  rc?: boolean;
}> = ({g = box, m, p, s, r, sh = true, rc = true}) => (
  <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow={rc} />
);

// ---------- 1. Standalone Cart (empty by default, optional fluttering ribbon) ----------
export const StandaloneCartProp: React.FC<{spec: StandaloneCartSpec; m: Mats; f: number}> = ({spec, m, f}) => {
  const ribbonMat = useMemo(
    () => lookToon({color: spec.ribbonColor ?? '#c8432a', side: THREE.DoubleSide}),
    [spec.ribbonColor],
  );
  const sc = spec.scale ?? 1;
  const flutter = Math.sin(f * 0.24) * 0.16;

  return (
    <group>
      <Cart
        m={m}
        f={f}
        c={{
          p: spec.p,
          ry: spec.ry ?? 0,
          sc,
          wood: spec.wood ?? 0,
          wheels: spec.wheels ?? 1,
          b1: spec.b1 ?? 1,
          b2: spec.b2 ?? 1,
          fill: spec.fill ?? 0,
          dust: spec.dust ?? 0,
          spin: spec.spin ?? 0,
        }}
      />
      {spec.ribbon && (
        <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]} scale={sc * CART_K}>
          <M m={ribbonMat} p={[-0.3, 1.0, 0.16]} s={[0.045, 0.045, 0.045]} />
          <M
            m={ribbonMat}
            g={plane}
            p={[-0.36, 0.91, 0.17]}
            s={[0.14, 0.04, 1]}
            r={[0, 0.25 + flutter, -0.9 + flutter * 0.5]}
            sh={false}
          />
          <M
            m={ribbonMat}
            g={plane}
            p={[-0.34, 0.89, 0.15]}
            s={[0.12, 0.04, 1]}
            r={[0, -0.25 - flutter, -1.25 - flutter * 0.4]}
            sh={false}
          />
        </group>
      )}
    </group>
  );
};

// ---------- 2. Folding Chair (3D wooden chair, open or folded) ----------
export const FoldingChair3D: React.FC<{spec: FoldingChair3DSpec}> = ({spec}) => {
  const mats = useMemo(() => {
    const wood = lookToon({map: drawWood(spec.color ?? '#a86f3e', {planks: 3, seed: 41})});
    const dark = lookToon({color: spec.accent ?? '#5e351e'});
    const metal = lookToon({color: '#484c56'});
    return {wood, dark, metal};
  }, [spec.color, spec.accent]);

  const fold = cl(spec.folded ?? 0, 0, 1);
  const spread = 0.22 * (1 - fold * 0.78);
  const seatRot = fold * 1.35;

  return (
    <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]} scale={spec.scale ?? 1}>
      {[-0.2, 0.2].map((z) => (
        <group key={z}>
          {/* Back upright */}
          <M m={mats.wood} p={[-spread * 0.6, 0.46, z]} s={[0.032, 0.92, 0.032]} r={[0, 0, 0.08 * (1 - fold)]} />
          {/* Front leg */}
          <M m={mats.dark} p={[spread * 0.6, 0.25, z]} s={[0.03, 0.52, 0.03]} r={[0, 0, -0.22 * (1 - fold)]} />
          {/* Hinge rivet */}
          <M m={mats.metal} g={cyl} p={[0, 0.44, z]} s={[0.024, 0.04, 0.024]} r={[Math.PI / 2, 0, 0]} sh={false} />
        </group>
      ))}
      {/* Backrest slats */}
      {[0.68, 0.78, 0.88].map((y) => (
        <M key={y} m={mats.wood} p={[-spread * 0.7, y, 0]} s={[0.022, 0.068, 0.42]} />
      ))}
      {/* Hinged seat */}
      <group position={[-spread * 0.4, 0.45, 0]} rotation={[0, 0, seatRot]}>
        <M m={mats.wood} p={[0.2, 0, 0]} s={[0.42, 0.028, 0.4]} />
      </group>
    </group>
  );
};

// ---------- 3. Crates Stack (3D stacked produce crates) ----------
export const CratesStack3D: React.FC<{spec: CratesStack3DSpec}> = ({spec}) => {
  const mats = useMemo(() => {
    const crate = lookToon({map: drawWood(spec.color ?? '#c79a5c', {planks: 3, seed: 14})});
    const trim = lookToon({color: spec.accent ?? '#7a4b26'});
    return {crate, trim};
  }, [spec.color, spec.accent]);

  const count = cl(Math.round(spec.count ?? 3), 1, 6);
  const h = 0.28;

  return (
    <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]} scale={spec.scale ?? 1}>
      {Array.from({length: count}, (_, i) => {
        const yaw = ((i * 1.73) % 1 - 0.5) * 0.14;
        const dx = ((i % 2) * 2 - 1) * 0.015;
        return (
          <group key={i} position={[dx, h / 2 + i * h, 0]} rotation={[0, yaw, 0]}>
            <M m={mats.crate} p={[0, 0, 0]} s={[0.52, h - 0.01, 0.38]} />
            {[-0.24, 0.24].map((x) => (
              <M key={x} m={mats.trim} p={[x, 0, 0]} s={[0.04, h, 0.4]} sh={false} />
            ))}
          </group>
        );
      })}
    </group>
  );
};

// ---------- 4. Cash Stack (height scales with value) ----------
export const CashStack3D: React.FC<{spec: CashStack3DSpec}> = ({spec}) => {
  const mats = useMemo(
    () => ({
      bill: lookToon({color: spec.color ?? '#6da962'}),
      billSide: lookToon({color: '#e8e2c8'}),
      band: lookToon({color: spec.accent ?? '#e9b64a'}),
    }),
    [spec.color, spec.accent],
  );
  const h = cl(spec.height ?? 0.22, 0.03, 1.2);
  const bundles = Math.max(1, Math.round(h / 0.045));
  const bh = h / bundles;

  return (
    <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]} scale={spec.scale ?? 1}>
      {Array.from({length: bundles}, (_, i) => {
        const yaw = ((i * 0.618) % 1 - 0.5) * 0.16;
        return (
          <group key={i} position={[0, bh / 2 + i * bh, 0]} rotation={[0, yaw, 0]}>
            <M m={mats.billSide} p={[0, 0, 0]} s={[0.16, bh * 0.92, 0.075]} />
            <M m={mats.bill} p={[0, bh * 0.44, 0]} s={[0.162, bh * 0.12, 0.077]} sh={false} />
            <M m={mats.band} p={[0, 0, 0]} s={[0.036, bh * 0.98, 0.08]} sh={false} />
          </group>
        );
      })}
    </group>
  );
};

// ---------- 5. Sign Easel (custom hand-painted text + optional arrow) ----------
export const SignEasel3D: React.FC<{spec: SignEasel3DSpec}> = ({spec}) => {
  const mats = useMemo(() => {
    const wood = lookToon({color: '#6e3b22'});
    const lines: [string, number, string?][] = [[spec.text, 2.2, spec.accent ?? '#b2391f']];
    if (spec.subtext) lines.push([spec.subtext, 1.0, '#241726']);
    if (spec.arrow === 'left') lines.push(['<---', 1.6, spec.accent ?? '#b2391f']);
    if (spec.arrow === 'right') lines.push(['--->', 1.6, spec.accent ?? '#b2391f']);
    const boardTex = drawPlaque(lines, {
      w: 512,
      h: 640,
      bg: spec.color ?? '#f4ead6',
      border: spec.accent ?? '#b2391f',
      inner: '#241726',
    });
    return {wood, board: lookToon({map: boardTex})};
  }, [spec.text, spec.subtext, spec.arrow, spec.color, spec.accent]);

  return (
    <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]} scale={spec.scale ?? 1}>
      {/* Tripod legs */}
      <M m={mats.wood} p={[-0.24, 0.62, 0.04]} s={[0.045, 1.32, 0.045]} r={[-0.1, 0, -0.14]} />
      <M m={mats.wood} p={[0.24, 0.62, 0.04]} s={[0.045, 1.32, 0.045]} r={[-0.1, 0, 0.14]} />
      <M m={mats.wood} p={[0, 0.6, -0.24]} s={[0.045, 1.3, 0.045]} r={[0.32, 0, 0]} />
      {/* Ledge */}
      <M m={mats.wood} p={[0, 0.56, 0.09]} s={[0.76, 0.045, 0.08]} />
      {/* Sign board */}
      <group position={[0, 0.94, 0.06]} rotation={[-0.1, 0, 0]}>
        <M m={mats.wood} p={[0, 0, -0.015]} s={[0.72, 0.84, 0.03]} />
        <M m={mats.board} g={plane} p={[0, 0, 0.005]} s={[0.66, 0.78, 1]} sh={false} />
      </group>
    </group>
  );
};

// ---------- 6. Calendar Prop (customizable date, e.g. JUNE 4 1937) ----------
export const Calendar3D: React.FC<{spec: Calendar3DSpec}> = ({spec}) => {
  const mats = useMemo(() => {
    const lines: [string, number, string?][] = [
      [spec.month.toUpperCase(), 1.2, spec.accent ?? '#c8432a'],
      [spec.day, 3.2, '#241726'],
    ];
    if (spec.year) lines.push([spec.year, 1.0, '#241726']);
    const pageTex = drawPlaque(lines, {
      w: 512,
      h: 640,
      bg: spec.color ?? '#fbf3e0',
      border: '#241726',
      inner: spec.accent ?? '#c8432a',
    });
    return {
      page: lookToon({map: pageTex}),
      header: lookToon({color: spec.accent ?? '#c8432a'}),
      back: lookToon({color: '#e8d8b0'}),
      pin: lookToon({color: '#2e2a33'}),
    };
  }, [spec.month, spec.day, spec.year, spec.color, spec.accent]);

  return (
    <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]} scale={spec.scale ?? 1}>
      <M m={mats.back} p={[0, 0, -0.015]} s={[0.42, 0.52, 0.025]} />
      <M m={mats.page} g={plane} p={[0, -0.02, 0.004]} s={[0.4, 0.48, 1]} sh={false} />
      <M m={mats.header} p={[0, 0.25, 0.0]} s={[0.44, 0.06, 0.04]} />
      <M m={mats.pin} g={sph} p={[0, 0.31, 0.01]} s={[0.032, 0.032, 0.032]} sh={false} />
    </group>
  );
};

// ---------- 7. 1930s Stroller / Pram ----------
export const Stroller3D: React.FC<{spec: Stroller3DSpec}> = ({spec}) => {
  const mats = useMemo(
    () => ({
      body: lookToon({color: spec.color ?? '#3f8a86'}),
      hood: lookToon({color: spec.accent ?? '#241726'}),
      chrome: lookToon({color: '#cfd6dc'}),
      tire: lookToon({color: '#1f1a26'}),
      cushion: lookToon({color: '#f4ead6'}),
    }),
    [spec.color, spec.accent],
  );
  const spin = spec.spin ?? 0;

  return (
    <group position={spec.p} rotation={[0, spec.ry ?? 0, 0]} scale={spec.scale ?? 1}>
      {/* Four large 1930s pram wheels */}
      {[
        [-0.28, -0.22],
        [-0.28, 0.22],
        [0.28, -0.22],
        [0.28, 0.22],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.16, z]} rotation={[Math.PI / 2, 0, spin]}>
          <M m={mats.tire} g={cyl} p={[0, 0, 0]} s={[0.32, 0.035, 0.32]} />
          <M m={mats.chrome} g={cyl} p={[0, 0, 0]} s={[0.22, 0.04, 0.22]} sh={false} />
        </group>
      ))}
      {/* Chassis struts */}
      <M m={mats.chrome} p={[0, 0.22, 0]} s={[0.62, 0.03, 0.4]} />
      <M m={mats.chrome} p={[-0.24, 0.34, 0]} s={[0.03, 0.24, 0.36]} />
      <M m={mats.chrome} p={[0.24, 0.34, 0]} s={[0.03, 0.24, 0.36]} />
      {/* Pram tub */}
      <M m={mats.body} p={[0, 0.56, 0]} s={[0.74, 0.3, 0.44]} />
      <M m={mats.cushion} p={[0.04, 0.68, 0]} s={[0.64, 0.08, 0.38]} sh={false} />
      {/* Folding hood */}
      <M m={mats.hood} p={[-0.2, 0.84, 0]} s={[0.34, 0.32, 0.46]} />
      {/* Push handle */}
      <M m={mats.chrome} p={[-0.46, 0.74, -0.2]} s={[0.025, 0.52, 0.025]} r={[0, 0, 0.55]} />
      <M m={mats.chrome} p={[-0.46, 0.74, 0.2]} s={[0.025, 0.52, 0.025]} r={[0, 0, 0.55]} />
      <M m={mats.hood} g={cyl} p={[-0.58, 0.94, 0]} s={[0.035, 0.44, 0.035]} r={[Math.PI / 2, 0, 0]} />
    </group>
  );
};

// ---------- 8. Register Prop (standalone brass register with animated ka-ching pop) ----------
export const Register3D: React.FC<{spec: Register3DSpec; f: number}> = ({spec, f}) => {
  const mats = useMemo(
    () => ({
      body: lookToon({color: spec.color ?? '#d8a648'}),
      cream: lookToon({color: '#f4ecd2'}),
      iron: lookToon({color: '#2e2a33'}),
      keys: lookToon({map: drawRegister()}),
      tag: new THREE.MeshBasicMaterial({
        map: spec.amountText
          ? drawPlaque([[spec.amountText, 1.5, '#f6e7b4']], {w: 256, h: 96, bg: '#241726', border: '#e9b64a'})
          : drawTag(),
      }),
    }),
    [spec.color, spec.amountText],
  );

  const popElapsed = spec.popFrame !== undefined ? f - spec.popFrame : -1;
  const k = popElapsed >= 0 ? pop(popElapsed / 8) : 0;
  const drawerZ = cl((spec.openDrawer ?? 0) + (popElapsed >= 0 ? k : 0), 0, 1) * 0.22;
  const bounceY = popElapsed >= 0 && popElapsed < 14 ? Math.sin((popElapsed / 14) * Math.PI) * 0.05 : 0;
  const tagY = 0.41 + (popElapsed >= 0 ? k * 0.07 : 0);

  return (
    <group position={[spec.p[0], spec.p[1] + bounceY, spec.p[2]]} rotation={[0, spec.ry ?? 0, 0]} scale={spec.scale ?? 1}>
      <M m={mats.body} p={[0, 0.1, 0]} s={[0.5, 0.2, 0.42]} />
      {/* Sliding cash drawer */}
      <group position={[0, 0.07, drawerZ]}>
        <M m={mats.cream} p={[0, 0, 0.215]} s={[0.42, 0.07, 0.18]} />
        <M m={mats.iron} p={[0, 0, 0.31]} s={[0.05, 0.03, 0.02]} sh={false} />
      </group>
      <M m={mats.body} p={[0, 0.27, -0.02]} s={[0.46, 0.15, 0.34]} />
      <M m={mats.keys} g={plane} p={[0, 0.27, 0.16]} s={[0.42, 0.14, 1]} r={[-0.5, 0, 0]} sh={false} />
      <M m={mats.body} p={[0, 0.4, -0.04]} s={[0.34, 0.14, 0.14]} />
      <M m={mats.tag} g={plane} p={[0, tagY, 0.032]} s={[0.28, 0.1, 1]} sh={false} />
      <M m={mats.body} p={[0, 0.49, -0.04]} s={[0.38, 0.035, 0.18]} />
    </group>
  );
};

// ---------- Renderer for Stage.props3d ----------
export const Prop3DRenderer: React.FC<{props3d?: Prop3DSpec[]; m: Mats; f: number}> = ({props3d, m, f}) => {
  if (!props3d || props3d.length === 0) return null;
  return (
    <group>
      {props3d.map((spec, i) => {
        switch (spec.kind) {
          case 'standaloneCart':
            return <StandaloneCartProp key={i} spec={spec} m={m} f={f} />;
          case 'foldingChair':
            return <FoldingChair3D key={i} spec={spec} />;
          case 'cratesStack':
            return <CratesStack3D key={i} spec={spec} />;
          case 'cashStack':
            return <CashStack3D key={i} spec={spec} />;
          case 'signEasel':
            return <SignEasel3D key={i} spec={spec} />;
          case 'calendar':
            return <Calendar3D key={i} spec={spec} />;
          case 'stroller':
            return <Stroller3D key={i} spec={spec} />;
          case 'register':
            return <Register3D key={i} spec={spec} f={f} />;
        }
      })}
    </group>
  );
};

