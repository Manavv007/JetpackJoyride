import * as T from "three";
import type { Grid } from "./sim/contracts";

// One texel per simulation cell. UV origin on the near fringe.
const pixels = new Uint8Array(128 * 192 * 4);
const field = new T.DataTexture(pixels, 128, 192);
field.magFilter = field.minFilter = T.LinearFilter;
const guide = { value: false };
export function refresh(g: Grid, overlay: boolean) {
  guide.value = overlay;
  piles.count = 0;
  for (let i = 0; i < g.slurry.length; i++) {
    const s = g.slurry[i];
    if (s > 1) {
      const h = Math.min(0.07, 0.01 + 0.008 * Math.sqrt(s));
      cell.position.set(
        ((i % g.w) + 0.5) / 64 - 1,
        0.039,
        1.5 - (Math.floor(i / g.w) + 0.5) / 64,
      );
      cell.scale.set(0.017, h * (0.85 + 0.15 * Math.sin(i * 33)), h * 1.15);
      cell.updateMatrix();
      piles.setMatrixAt(piles.count++, cell.matrix);
    }
    pixels[i * 4] = Math.min(255, Math.round((s + (g.bound?.[i] ?? 0)) * 250));
    pixels[i * 4 + 1] = Math.min(255, Math.round(g.water[i] * 210));
    pixels[i * 4 + 2] = Math.min(255, Math.max(0, (s - 1) * 24));
    pixels[i * 4 + 3] = 255;
  }
  piles.instanceMatrix.needsUpdate = true;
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
    });
    shader.fragmentShader =
      "uniform sampler2D field, detail; uniform bool guide;\n" +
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
vec3 state=texture2D(field,st).rgb;
float mud=smoothstep(.02,.76,state.r);
float ridges=state.b;
float yarn=.76+n.g*.35+.09*sin(st.y*2150.);
diffuseColor.rgb*=yarn;
float lather=smoothstep(.65,.78,n.r+.17*ridges+.08*n.b);
vec3 soil=mix(vec3(.046,.022,.011),vec3(.29,.157,.074),smoothstep(.18,.85,n.r));
soil=mix(soil,vec3(.84,.77,.61),lather*(.54+.46*n.g));
diffuseColor.rgb=mix(diffuseColor.rgb,soil,mud);
wet=clamp(.27+state.g*.75,0.,1.);
relief=mix(n.b*.0014,n.r*.022+n.b*.0014+ridges*.017,mud);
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

// Persistent ridges are reconstructed from the actual loose mud after each stroke.
const cell = new T.Object3D();
export const piles = new T.InstancedMesh(
  new T.SphereGeometry(1, 8, 5),
  new T.MeshStandardMaterial({ color: 0x76432a, roughness: 0.21 }),
  128 * 192,
);
piles.frustumCulled = false;
piles.count = 0;
