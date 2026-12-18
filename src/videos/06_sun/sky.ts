// PATH: code/src/videos/06_sun/sky.ts   (NEW - WORLD v12 "real sky")
// Physically inspired DAY sky drawn in a shader (HDR, linear light):
//  - Rayleigh-style gradient: deep blue zenith -> pale hazy horizon that equals the fog colour (buildings melt into the same haze)
//  - the SUN as a real HDR disc (limb darkened) + Mie forward-scatter glow around it -> bloom turns it into a real bright sun
//  - volumetric-looking cumulus (fbm on a cloud plane): sun-lit tops, blue-grey bases, silver lining near the sun, thinning at the horizon
//  - the sun disc always stays clear of clouds (story: the audience must SEE the Sun before it goes out)
import * as THREE from 'three';

const vert = `varying vec3 vDir;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vDir = wp.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * wp; }`;

const frag = `uniform vec3 uSun; uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSunCol; uniform float uTime; uniform float uDisc; uniform float uCloud; uniform float uExp; uniform float uSunK;
varying vec3 vDir;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 6; i++){ s += a * n2(p); p = m * p; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir); float h = d.y; float mu = dot(d, normalize(uSun));
  // --- sky gradient (zenith -> horizon haze), slightly brighter towards the sun's side of the horizon
  float hp = max(h, 0.0);
  vec3 sky = mix(uHorizon, uZenith, pow(smoothstep(0.0, 0.7, hp), 0.7));   // wide pale haze band: far fogged buildings melt into it
  sky = mix(sky, uHorizon * 1.04, smoothstep(0.3, 0.0, hp) * 0.45 * (0.7 + 0.3 * max(mu, 0.0)));
  if (h < 0.0) sky = uHorizon * mix(1.0, 0.82, smoothstep(0.0, -0.25, h));
  // --- Mie forward scattering (Henyey-Greenstein) = the bright haze around the sun
  float g = 0.78, hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5);
  sky += uSunCol * 0.009 * hg * uSunK;                      // (was 0.018: washed the whole sun side grey, the disc did not read)
  sky += uSunCol * uSunK * (1.6 * pow(max(mu, 0.0), 700.0) + 0.22 * pow(max(mu, 0.0), 90.0));   // tight bright aureole right around the disc
  // --- clouds on a plane ~1.6 km up: fbm cumulus, thinning at the horizon, none on the sun
  float cl = 0.0; vec3 cc = vec3(0.0);
  if (h > 0.015) {
    vec2 uv = d.xz / (h + 0.06) * 0.9 + vec2(uTime * 0.006, uTime * 0.002);
    float base = fbm(uv * 1.3);
    float den = smoothstep(0.52, 0.78, base) * uCloud;
    den *= smoothstep(0.015, 0.16, h);                         // thin out into the haze
    den *= smoothstep(0.9993, 0.9955, mu);                     // keep the sun disc + its glow clear (~5 deg)
    float top = fbm(uv * 1.3 + normalize(uSun.xz) * 0.06);     // self-shadow: brighter on the sun side of each puff
    float lit = clamp(0.55 + (base - top) * 6.0, 0.0, 1.0);
    vec3 shade = mix(uZenith * 2.2 + vec3(0.16, 0.17, 0.2), uSunCol * 1.15, lit);
    shade += uSunCol * 1.6 * pow(max(mu, 0.0), 10.0) * (1.0 - den);   // silver lining near the sun
    cl = den; cc = mix(shade, uHorizon * 1.05, smoothstep(0.25, 0.02, h) * 0.6);
  }
  vec3 col = mix(sky, cc, cl);
  // --- the sun disc (HDR): limb darkened, crisp edge
  float ang = acos(clamp(mu, -1.0, 1.0)), r = ang / (uDisc * (0.4 + 0.6 * uSunK));
  float disc = smoothstep(1.0, 0.94, r);
  float limb = pow(max(1.0 - r * r, 0.0), 0.25);
  col = mix(col, uSunCol * (40.0 + 30.0 * limb) * uSunK, disc * smoothstep(0.0, 0.15, uSunK));
  gl_FragColor = vec4(col * uExp, 1.0);
}`;

export type SkyU = {uSun: {value: THREE.Vector3}; uZenith: {value: THREE.Color}; uHorizon: {value: THREE.Color}; uSunCol: {value: THREE.Color};
  uTime: {value: number}; uSunK: {value: number}; uDisc: {value: number}; uCloud: {value: number}; uExp: {value: number}};

/** day sky material. sunDir: world direction TO the sun. horizon: the fog colour (sRGB hex) so the haze matches. */
export function daySkyMaterial(sunDir: THREE.Vector3, horizon: string): {mat: THREE.ShaderMaterial; u: SkyU} {
  const u: SkyU = {
    uSun: {value: sunDir.clone().normalize()},
    uZenith: {value: new THREE.Color('#3a72c4')},
    uHorizon: {value: new THREE.Color(horizon)},
    uSunCol: {value: new THREE.Color('#fff1dc')},
    uTime: {value: 0},
    uSunK: {value: 1},
    uDisc: {value: THREE.MathUtils.degToRad(1.55)},   // angular radius (real Sun 0.27 deg; 0.95 reads on a phone like RC's suns)
    uCloud: {value: 1.0},
    uExp: {value: 1.0},
  };
  const mat = new THREE.ShaderMaterial({vertexShader: vert, fragmentShader: frag, uniforms: u as unknown as Record<string, THREE.IUniform>,
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: true});
  return {mat, u};
}
