import * as T from "three";
import type { Grid } from "./sim/contracts";

// A single height field stays attached to the slurry when the blade lifts.
// Spread is visual only, so smoothing cannot create or destroy drain credit.
const geo = new T.PlaneGeometry(2, 3, 128, 192);
geo.rotateX(-Math.PI / 2);
const pos = geo.getAttribute("position");
const heights = new Float32Array(pos.count);
const material = new T.MeshStandardMaterial({
  color: 0x794025,
  roughness: 0.31,
});
export const ridge = new T.Mesh(geo, material);
ridge.frustumCulled = false;
ridge.receiveShadow = true;
material.onBeforeCompile = (s) => {
  s.vertexShader =
    "varying vec3 patchPos;\n" +
    s.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\npatchPos=position;",
    );
  s.fragmentShader =
    `
 varying vec3 patchPos;
 float hash2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float ripple(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);
 }
 ` +
    s.fragmentShader.replace(
      "#include <color_fragment>",
      `
 if(patchPos.y<.0365)discard;
 vec2 p=patchPos.xz;
 float a=ripple(p*29.),b=ripple(p*105.);
 float swirl=ripple(p*vec2(11.,52.)+a);
 float edge=1.-smoothstep(.038,.064,patchPos.y);
 float froth=smoothstep(.62,.85,.46*swirl+.35*b+.27*a+.16*edge);
 vec3 liquid=mix(vec3(.068,.028,.011),vec3(.27,.122,.044),swirl);
 diffuseColor.rgb=mix(liquid,vec3(.87,.72,.5),froth);
 `,
    );
};
export function rebuildRidge(g: Grid) {
  heights.fill(0);
  let any = false;
  for (let p = 0; p < g.slurry.length; p++) {
    const amount = g.active[p] ? g.slurry[p] - 1 : g.slurry[p] * 3;
    if (amount <= 0) continue;
    any = true;
    const x = (p % 128) + 0.5,
      z = 191.5 - Math.floor(p / 128);
    const size = Math.min(1, Math.sqrt(amount / 85));
    const radius =
      (2.3 + size * 5.4) *
      (1 +
        0.14 * Math.sin(x * 0.38 + z * 0.2) +
        0.08 * Math.sin(x * 1.07 - z * 0.4));
    for (
      let j = Math.max(0, Math.floor(z - radius));
      j <= Math.min(192, z + radius);
      j++
    )
      for (
        let i = Math.max(0, Math.floor(x - radius));
        i <= Math.min(128, x + radius);
        i++
      ) {
        const d =
          ((x - i) ** 2 + ((z - j) * (j > z ? 1.8 : 1)) ** 2) /
          (radius * radius);
        if (d < 1)
          heights[j * 129 + i] +=
            ((0.026 + 0.066 * size) * (1 - d) ** 2) / radius;
      }
  }
  ridge.visible = any;
  if (!any) return;
  for (let i = 0; i < heights.length; i++) {
    const x = i % 129,
      z = Math.floor(i / 129);
    const uneven =
      1 +
      0.12 * Math.sin(x * 0.57 + z * 0.66) +
      0.07 * Math.cos(x * 1.33 - z * 0.4);
    pos.setY(i, 0.035 + Math.min(0.105, heights[i]) * uneven);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}
