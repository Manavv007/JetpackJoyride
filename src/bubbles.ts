import * as T from "three";
import type { Job } from "./wash";

// A continuous surface, aligned with the wash grid. A low skirt at the
// perimeter gives the expanding foam a rounded edge even at grazing angles.
const geo = new T.PlaneGeometry(2, 3, 128, 192);
geo.rotateX(-Math.PI / 2);
const time = { value: 0 };
const material = new T.ShaderMaterial({
  uniforms: { time, still: { value: false } },
  side: T.DoubleSide,
  vertexShader: `
 attribute vec3 patchData;
 uniform float time;uniform bool still;
 varying vec3 point;
 varying vec2 tint;
 void main(){
 float age=max(0.,time-patchData.x);
 float rise=still?1.:smoothstep(0.,.3+patchData.y*2.8,age);
 point=position;
 point.y=.034+patchData.y*rise*(1.+(still?0.:.026)*sin(age*3.+position.x*21.+position.z*12.));
 tint=vec2(patchData.z,patchData.y);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
 }`,
  fragmentShader: `
 varying vec3 point;
 varying vec2 tint;
 float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
 vec2 i=floor(p), f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
 vec2 uv=point.xz+point.y*.22;
 float grain=noise(uv*115.);
 float fold=noise(uv*38.);
 vec3 pos=point;
 pos.y+=.009*fold+.003*grain;
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
 if(point.y<.037)discard;
 float dirty=clamp(-tint.x,0.,1.);
 float acid=max(0.,tint.x);
 float crest=smoothstep(.005,.045+.105*acid,point.y-.035);
 float light=.56+.28*dot(n,normalize(vec3(-.55,1.,-.48)))+.18*crest;
 vec3 base=mix(vec3(.91,.925,.89),vec3(.59,.41,.26),dirty);
 base=mix(base,vec3(.94,.73,.29),acid*(1.-crest)*.85);
 vec3 col=base*light*(.74+.19*fold+.12*grain);
 col+=.15*smoothstep(.84,.99,grain);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
});
export const bubbles = new T.Mesh(geo, material);
bubbles.frustumCulled = false;
const count = geo.attributes.position.count;
const data = new T.BufferAttribute(new Float32Array(count * 3), 3);
geo.setAttribute("patchData", data);
const birth = new Float32Array(128 * 192).fill(-1);
export function tickBubbles(t: number, still = false) {
  time.value = still ? 0 : t;
  material.uniforms.still.value = still;
}

function random(x: number, y: number) {
  const a = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return a - Math.floor(a);
}
function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y);
  const u = T.MathUtils.smoothstep(x - i, 0, 1),
    v = T.MathUtils.smoothstep(y - j, 0, 1);
  return T.MathUtils.lerp(
    T.MathUtils.lerp(random(i, j), random(i + 1, j), u),
    T.MathUtils.lerp(random(i, j + 1), random(i + 1, j + 1), u),
    v,
  );
}
// Warp the foam banks and carve small craters at several different scales.
const banks = Float32Array.from({ length: count }, (_, i) => {
  const x = i % 129,
    y = Math.floor(i / 129);
  const u = x + 6 * noise(x / 11, y / 11),
    v = y + 5 * noise(y / 9, x / 9);
  const h =
    0.5 * noise(u / 19, v / 19) +
    0.31 * noise(u / 7, v / 7) +
    0.19 * noise(u / 3, v / 3);
  return h * T.MathUtils.smoothstep(h, 0.29, 0.49);
});
export function rebuildBubbles(g: Job) {
  const acid = g.stage === 7 || g.stage === 8;
  let visible = false;
  for (let i = 0; i < birth.length; i++) {
    if (g.foam[i] < 0.16) birth[i] = -1;
    else if (birth[i] < 0) birth[i] = time.value;
  }
  for (let k = 0; k < count; k++) {
    const x = k % 129,
      y = Math.floor(k / 129);
    const i = Math.min(127, x) + 128 * Math.max(0, 191 - y);
    const scrub = g.foam[i] < 0.8;
    const edge = Math.min(x, y, 128 - x, 192 - y);
    const h =
      birth[i] < 0
        ? 0
        : Math.min(1, edge * 0.52) *
          Math.max(0, banks[k] - (acid ? 0 : scrub ? 0.5 : 0.38)) *
          (acid ? 0.34 : 0.16);
    data.setXYZ(k, birth[i], h, acid ? 1 : scrub ? -1 : 0);
    visible ||= h > 0;
  }
  bubbles.visible = visible;
  data.needsUpdate = true;
}
