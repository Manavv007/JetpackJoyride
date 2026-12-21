import * as T from "three";
import type { Job } from "./wash";

// One draw call. Each patch has stable seed positions and its own birth time.
const count = 2400;
const geo = new T.PlaneGeometry();
const time = { value: 0 };
const material = new T.ShaderMaterial({
  uniforms: { time },
  transparent: true,
  depthWrite: false,
  vertexShader: `
 attribute vec4 life;
 varying vec2 p;
 varying vec2 style;
 uniform float time;
 void main(){
   p=uv*2.-1.;
   float age=max(0.,time-life.x);
   float seed=life.y;
   float bloom=smoothstep(0.,.42+seed*.55,age);
   float pulse=fract(age*(.19+.22*seed)+seed*17.);
   float pop=smoothstep(0.,.09,pulse)*(1.-smoothstep(.94,1.,pulse));
   float acid=life.w;
   float size=bloom*mix(1.,pop,step(.61,seed))*(1.+.075*sin(age*4.+seed*52.));
   vec4 center=instanceMatrix*vec4(0.,0.,0.,1.);
   center.y+=size*(.024+acid*(.06+.09*seed));
   center.x+=.012*sin(seed*31.+age*2.)*size;
   vec4 eye=modelViewMatrix*center;
   eye.xy+=p*life.z*size;
   style=vec2(seed,acid);
   gl_Position=projectionMatrix*eye;
 }`,
  fragmentShader: `
 varying vec2 p;
 varying vec2 style;
 void main(){
   float r=length(p);
   if(r>1.)discard;
   vec3 normal=vec3(p,sqrt(max(0.,1.-r*r)));
   float edge=smoothstep(.65,.96,r);
   float shine=pow(max(0.,dot(normal,normalize(vec3(-.44,.56,.71)))),24.);
   float arc=smoothstep(.67,.8,r)*(1.-smoothstep(.82,.94,r))*max(0.,-p.y);
   vec3 tint=mix(vec3(.21,.46,.61),vec3(.065,.46,.41),style.y);
   vec3 col=mix(tint,vec3(.99,1.,1.),.06+.38*normal.y+edge*.81);
   col+=vec3(.73,.70,.62)*shine+vec3(.54,.4,.43)*arc;
   float a=(.65+.29*edge+.8*shine+.4*arc)*(1.-smoothstep(.93,1.,r));
   gl_FragColor=vec4(col,a);
   #include <colorspace_fragment>
 }`,
});
export const bubbles = new T.InstancedMesh(geo, material, count);
bubbles.frustumCulled = false;
bubbles.renderOrder = 2;
const life = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4);
geo.setAttribute("life", life);
const birth = new Float32Array(128 * 192).fill(-1);
const matrix = new T.Matrix4();
export function tickBubbles(t: number) {
  time.value = t;
}
export function rebuildBubbles(g: Job) {
  const acid = g.stage === 7 || g.stage === 8;
  for (let i = 0; i < birth.length; i++) {
    if (g.foam[i] < 0.16) birth[i] = -1;
    else if (birth[i] < 0) birth[i] = time.value;
  }
  let n = 0;
  for (let j = 0; j < count; j++) {
    const u = (j * 0.754877666) % 1,
      v = (j * 0.569840291) % 1;
    const i = Math.floor(u * 128) + 128 * Math.floor(v * 192);
    const seed = (j * 0.61803398875) % 1;
    if (birth[i] < 0 || (!acid && (j * 0.45671) % 1 > g.foam[i] * 0.8))
      continue;
    const x = u * 2 - 1,
      z = 1.5 - v * 3;
    const clump =
      0.65 + 0.19 * Math.sin(18 * x + 4 * z) + 0.15 * Math.sin(16 * z - 8 * x);
    const size = (0.017 + 0.106 * seed ** 4) * clump * (acid ? 1.52 : 1.04);
    bubbles.setMatrixAt(
      n,
      matrix.makeTranslation(x, 0.062 + clump * (acid ? 0.11 : 0.043), z),
    );
    life.setXYZW(n++, birth[i], seed, size, acid ? 1 : 0);
  }
  bubbles.visible = n > 0;
  bubbles.count = n;
  life.needsUpdate = true;
  bubbles.instanceMatrix.needsUpdate = true;
}
