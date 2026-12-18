// RC PAINTED SKY v2 (measured on Rick Clips "The Strangest Tree of World War I", 5.9-9.1 s): a few BIG soft cloud masses with swirling,
// brushed shapes, white sunlit tops, lavender-grey shaded sides, open deep-blue gaps, clouds shrinking into a pale haze at the
// horizon. Built procedurally once per page: a cloud layer seen in perspective (plane coordinates = azimuth * cot(elevation)), domain
// warped fBm for the swirls, a sun-ward offset sample for self-shading, 3 soft tone bands for the painted look.
// Equirect canvas 4096x2048: u = azimuth, row 0 = zenith, row 1024 = horizon (same mapping as the trench sky shader).
import * as THREE from 'three';
import {rng} from './mats';

export type SkyOpts = {
  /** cloud feature scale (smaller = bigger clouds) */ K?: number;
  /** coverage threshold of the fBm (0.45 overcast .. 0.6 sparse) */ cov?: number;
  /** horizon lift in degrees: keeps low clouds from collapsing into slivers */ lift?: number;
  /** azimuth rotation of the cloud field (deg): turns a chosen part of the field into the camera's view */ rot?: number;
  /** sky colours: zenith, mid, horizon haze */ zen?: string; mid?: string; hor?: string;
  /** ground half (below the horizon) */ ground?: string;
};

export function paintedSky(seed: number, o: SkyOpts = {}): THREE.CanvasTexture {
  const K = o.K ?? 0.5, cov = o.cov ?? 0.46, lift = ((o.lift ?? 12) * Math.PI) / 180, rot = ((o.rot ?? 0) * Math.PI) / 180;
  const W = 2048, H = 512, r = rng(seed), T = new Float32Array(256 * 256);
  for (let i = 0; i < T.length; i++) T[i] = r();
  const vn = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = xi & 255, y0 = yi & 255, x1 = (xi + 1) & 255, y1 = (yi + 1) & 255;
    const a = T[y0 * 256 + x0], b = T[y0 * 256 + x1], c = T[y1 * 256 + x0], d = T[y1 * 256 + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const fbm = (x: number, y: number, oc: number) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oc; i++) { s += a * vn(x * f + i * 17.3, y * f + i * 9.1); a *= 0.5; f *= 2.03; } return s / 0.97; };
  // plain sRGB hex -> 0..1 (no colour management: these values go straight into canvas bytes)
  const col = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
  const Z = col(o.zen ?? '#1f5fd6'), M = col(o.mid ?? '#3380eb'), Hz = col(o.hor ?? '#9ec2f2');
  const TOP = [0.975, 0.975, 0.995], MID = [0.8, 0.82, 0.94], DARK = [0.56, 0.58, 0.78];
  const src = document.createElement('canvas'); src.width = W; src.height = H; const sg = src.getContext('2d')!;
  const img = sg.createImageData(W, H), px = img.data;
  for (let j = 0; j < H; j++) {
    const el = (1 - (j + 0.5) / H) * (Math.PI / 2), e = (el * 180) / Math.PI, s = 1 / Math.tan(Math.max(el, 0.021) + lift);
    // sky gradient: zenith -> mid at 30 deg -> haze at the horizon
    const sky = e > 30 ? Z.map((z, k) => z + (M[k] - z) * Math.min(1, (60 - Math.min(60, e)) / 30)) : M.map((m, k) => m + (Hz[k] - m) * Math.pow((30 - e) / 30, 1.6));
    const fade = Math.max(0, Math.min(1, (e - 1.5) / 7));
    for (let i = 0; i < W; i++) {
      const az = (2 * Math.PI * i) / W + rot, X = Math.cos(az) * s * K * 0.75, Y = Math.sin(az) * s * K;
      const wx = fbm(X * 0.6 + 3.1, Y * 0.6 + 1.7, 4), wy = fbm(X * 0.6 + 8.4, Y * 0.6 + 5.2, 4);
      const ux = X + 1.9 * wx, uy = Y + 1.9 * wy, q = fbm(ux, uy, 5);
      let d = Math.max(0, Math.min(1, (q - cov) / 0.09)); d = d * d * (3 - 2 * d) * fade;
      let R = sky[0], G = sky[1], B = sky[2];
      if (d > 0.002) {
        const ql = fbm(ux - 0.18, uy - 0.08, 5);
        let sh = Math.max(0, Math.min(1, (q - ql) * 7 + 0.18 + (q - cov) * 1.0));
        const t = sh * 3, fl = Math.floor(t); sh = (0.55 * (fl + Math.max(0, Math.min(1, (t - fl - 0.35) / 0.3)))) / 3 + 0.45 * sh;
        const c = sh < 0.5 ? TOP.map((a, k) => a + (MID[k] - a) * (sh / 0.5)) : MID.map((a, k) => a + (DARK[k] - a) * ((sh - 0.5) / 0.5));
        R += (c[0] - R) * d; G += (c[1] - G) * d; B += (c[2] - B) * d;
      }
      const p = (j * W + i) * 4; px[p] = R * 255; px[p + 1] = G * 255; px[p + 2] = B * 255; px[p + 3] = 255;
    }
  }
  sg.putImageData(img, 0, 0);
  const OW = 4096, OH = 2048, c = document.createElement('canvas'); c.width = OW; c.height = OH; const g = c.getContext('2d')!;
  g.fillStyle = o.ground ?? '#d8cbb8'; g.fillRect(0, 0, OW, OH);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, OW, OH / 2);
  // soft horizon band so the haze meets the ground colour without a seam
  const hc = col(o.hor ?? '#9ec2f2').map((v) => Math.round(v * 255)).join(',');
  const hb = g.createLinearGradient(0, OH / 2 - 24, 0, OH / 2 + 24); hb.addColorStop(0, `rgba(${hc},0)`); hb.addColorStop(0.5, `rgba(${hc},1)`); hb.addColorStop(1, o.ground ?? '#d8cbb8');
  g.fillStyle = hb; g.fillRect(0, OH / 2 - 24, OW, 48);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
