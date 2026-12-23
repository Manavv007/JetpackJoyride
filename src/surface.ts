import { rebuildRidge } from "./ridge";
import * as T from "three";
import type { Job as Grid } from "./wash";

// One texel per simulation cell. UV origin on the near fringe.
const pixels = new Uint8Array(128 * 192 * 4);
const field = new T.DataTexture(pixels, 128, 192);
field.magFilter = field.minFilter = T.LinearFilter;
const reacting = { value: false };
const guide = { value: false };
// Loosening dirt exposes fibres without deleting the mass the blade must push.
// Each pass starts at the previous pass's endpoint. Dense piles stay opaque.
export function visibleSoil(g: Grid, i: number) {
  const treated = g.coverage[i];
  const mass = g.slurry[i] + g.bound[i];
  const dry = g.heavy ? 0.72 : 1;
  let density = 0.24;
  switch (g.stage) {
    case 7:
      density = treated ? 0.59 : 1;
      break;
    case 8:
      density = treated ? dry : 0.59;
      break;
    case 0:
      density = treated ? 0.54 : dry;
      break;
    case 1:
      density = treated ? 0.38 : 0.54;
      break;
  }
  if (g.stage === 2 && !treated) density = 0.38;
  return mass * density + Math.max(0, g.slurry[i] - 1);
}
export function refresh(g: Grid, overlay: boolean) {
  guide.value = overlay;
  reacting.value = g.stage === 7 || g.stage === 8;
  rebuildRidge(g);
  for (let i = 0; i < g.slurry.length; i++) {
    const s = g.slurry[i];
    pixels[i * 4] = Math.min(255, Math.round(visibleSoil(g, i) * 250));
    pixels[i * 4 + 1] = Math.min(255, Math.round(g.water[i] * 210));
    pixels[i * 4 + 2] = Math.min(255, Math.max(0, (s - 1) * 24));
    pixels[i * 4 + 3] = Math.round(g.foam[i] * 255);
  }

  field.needsUpdate = true;
}

// Layered deterministic value noise, shared between ceramic, pile and mud.
const size = 512;
const bytes = new Uint8Array(size * size * 4);
let seed = 42;
const rand = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const noise = Float32Array.from({ length: size * size }, rand);
function sample(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = x - i,
    b = y - j;
  const at = (u: number, v: number) => noise[(u & 511) + 512 * (v & 511)];
  return T.MathUtils.lerp(
    T.MathUtils.lerp(at(i, j), at(i + 1, j), a),
    T.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), a),
    b,
  );
}
for (let y = 0; y < size; y++)
  for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    let height = 0;
    for (let f = 64; f >= 1; f /= 2)
      height += sample(x / f, y / f) * Math.sqrt(f);
    bytes[i] = height * 10;
    bytes[i + 1] = noise[i / 4] * 255;
    bytes[i + 2] = sample(x / 2, y / 3) * 255;
    bytes[i + 3] = 255;
  }
const detail = new T.DataTexture(bytes, size, size);
detail.magFilter = T.LinearFilter;
detail.minFilter = T.LinearMipmapLinearFilter;
detail.generateMipmaps = true;
detail.wrapS = detail.wrapT = T.RepeatWrapping;
detail.needsUpdate = true;

export function wetSurface(mat: T.MeshStandardMaterial, rug: boolean) {
  mat.customProgramCacheKey = () => (rug ? "tuft" : "ceramic");
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      field: { value: field },
      detail: { value: detail },
      guide,
      reacting,
    });
    shader.fragmentShader =
      "uniform sampler2D field, detail; uniform bool guide, reacting;\n" +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
vec2 st=vMapUv;
vec3 n=texture2D(detail,st*${rug ? "vec2(1.,1.5)" : "0.38"}).rgb;
float wet=0.;
float relief=0.;
` +
            (rug
              ? `
vec4 state=texture2D(field,st);
float mud=smoothstep(.02,.76,state.r);
float ridges=state.b;
float yarn=.76+n.g*.35+.09*sin(st.y*2150.);
diffuseColor.rgb*=yarn;
float lather=smoothstep(.65,.78,n.r+.17*ridges+.08*n.b);
vec3 soil=mix(vec3(.046,.022,.011),vec3(.29,.157,.074),smoothstep(.18,.85,n.r));
soil=mix(soil,vec3(.84,.77,.61),lather*(.54+.46*n.g));
diffuseColor.rgb=mix(diffuseColor.rgb,soil,mud);
float suds=state.a;
float bubbles=smoothstep(.25,.83,n.r+.13*n.b);
vec3 soap=mix(vec3(.37,.19,.074),vec3(.96,.97,.94),smoothstep(.69,.94,suds));
if(suds<.4)soap=vec3(.86,.9,.92);
diffuseColor.rgb=mix(diffuseColor.rgb,soap*(.52+.48*bubbles),suds*(.12+.21*bubbles)+.045*smoothstep(.01,.08,suds)*(1.-suds));
if(reacting)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.46,.028),suds*(.33+.37*n.r));
wet=clamp(state.g*1.19,0.,1.);
diffuseColor.rgb*=1.-wet*.34;


relief=mix(n.b*.0014,n.r*.022+n.b*.0014+ridges*.017,mud)+suds*.019*n.r;
if(guide && min(fract(st.x*8.),fract(st.y*12.))<.025)diffuseColor.rgb=vec3(1.);
`
              : `
vec2 edge=abs(fract(st)-.5);
float joint=smoothstep(.472,.498,max(edge.x,edge.y));
wet=smoothstep(.43,.62,n.r)*(1.-joint);
diffuseColor.rgb*=.98-.18*wet-.4*joint+.08*n.b;
relief=n.b*.0003-joint*.003+n.r*.002;
`),
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
roughnessFactor=mix(.78,.16,wet);`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
vec3 rx=cross(dy,normal),ry=cross(normal,dx);
float det=dot(dx,rx);
normal=normalize(normal-sign(det)*(dFdx(relief)*rx+dFdy(relief)*ry)/max(abs(det),1.e-9));`,
        );
  };
}
