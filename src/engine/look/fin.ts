// mix style FINAL grade (from the skill's LightPost FIN): contrast round mid grey, a touch more saturation,
// violet blacks, a soft vignette. Runs last, in display (gamma) space. FIN.on = false -> pass-through (old look).
import * as THREE from 'three';
import {Effect, BlendFunction} from 'postprocessing';
export const FIN = {on: false, con: 1.16, sat: 1.14, lift: [0.016, 0.009, 0.042] as [number, number, number], vig: 0.24, exp: 1};
const FRAG = `uniform vec4 fin; uniform vec3 lift; uniform float fexp;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec3 c = max(inputColor.rgb, 0.0);
  if (fin.x > 0.5) {
    c *= fexp;
    c = pow(c, vec3(1.0/2.2));
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, fin.z);
    c = (c - 0.5) * fin.y + 0.5;
    float l2 = clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0);
    c += lift * pow(1.0 - l2, 3.0);
    vec2 q = uv - 0.5; q.x *= 0.75; c *= 1.0 - fin.w * smoothstep(0.18, 0.62, length(q));
    c = pow(max(c, 0.0), vec3(2.2));
  }
  outputColor = vec4(c, inputColor.a);
}`;
export class FinEffect extends Effect {
  constructor() { super('FinEffect', FRAG, {blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, THREE.Uniform>([
    ['fin', new THREE.Uniform(new THREE.Vector4(0, 1, 1, 0))], ['lift', new THREE.Uniform(new THREE.Vector3())], ['fexp', new THREE.Uniform(1)]])}); }
  sync() { (this.uniforms.get('fin')!.value as THREE.Vector4).set(FIN.on ? 1 : 0, FIN.con, FIN.sat, FIN.vig); (this.uniforms.get('lift')!.value as THREE.Vector3).set(...FIN.lift); this.uniforms.get('fexp')!.value = FIN.exp; }
}
