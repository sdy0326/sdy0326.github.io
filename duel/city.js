import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wbox, wcyl, tex } from './models.js?v=12151428';
import { buildWar } from './war.js?v=12151428';

/* ================= Downtown avenue at golden hour =================
   A wide four-lane avenue running north-south (along Z), two cross streets, service alleys,
   mid- and high-rise blocks with glass, shopfronts and vertical signs, a pedestrian bridge,
   guardrails, street lights, utility poles and wires, parked cars and barriers for cover. */

export const HALF = 300, EDGE = 235, WATER = -60;
export const BOUND = { x0: -96, x1: 96, z0: -116, z1: 116 };
export function H() { return 0; }
export function terrainNormal(x, z, out) { return out.set(0, 1, 0); }
const GLSL_H = 'float Hh(vec2 p){return 0.;}';

let seed = 20261210;
export const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[(rnd() * a.length) | 0];

export const W = { circles: [], boxes: [], ladders: [], rayBoxes: [], rayCyl: [], raySph: [], spawns: [], rects: [], paths: [], village: [0, 0], blades: null, bound: BOUND, parks: [], cars: [], glass: [] };
const { circles, boxes, rayBoxes, rayCyl, spawns, rects } = W;
const V3 = THREE.Vector3;
// axis-aligned solid: corners, bottom, top, surface kind
const solid = (x0, z0, x1, z1, b, t, m = 'stone', ray = true, col = true) => {
  const o = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), b, t, m };
  if (col) boxes.push(o); if (ray) rayBoxes.push(o); return o;
};

/* ---- layout ---- */
const AV = 11, SW = 5;                       // avenue half-width, sidewalk width
const CROSS = [-62, 40], CR = 6, CSW = 3.5;  // cross street centres, half-width, sidewalk width
const ALLEY = [[44, 50], [-50, -44]];        // service alleys (x ranges) behind the avenue frontage
export const STREET = { AV, SW, CROSS, CR, CSW };

export function groundKind(x, z) { for (const p of W.parks) if (x > p[0] && x < p[2] && z > p[1] && z < p[3]) return 'grass'; return 'stone'; }
const _sa = [];
export function surfaceAt(x, y, z) {
  for (const b of boxesNear(x - .2, z - .2, x + .2, z + .2, false, _sa)) if (y >= b.t - .25 && y <= b.t + .3 && x > b.x0 - .1 && x < b.x1 + .1 && z > b.z0 - .1 && z < b.z1 + .1) return b.m || 'stone';
  return groundKind(x, z);
}

/* ---- canvas art: signs and vending machines (original lettering) ---- */
function signAtlas(vertical) {
  const words = vertical ? ['ラーメン', '居酒屋', '薬局', 'カラオケ', '歯科医院', '焼肉', '書店', '不動産'] : ['コンビニ 24H', '喫茶 ひだまり', 'CAFE & BAR', 'ホテル 桜', 'スーパー', '本屋', '駐車場 P', 'クリーニング'];
  const cols = ['#b3261e', '#1d3f8f', '#f2c230', '#2f7d4a', '#e8e4da', '#7a1f5c', '#151515', '#d4562a'], fg = ['#fff', '#fff', '#1a1a1a', '#fff', '#1d3f8f', '#ffd9f0', '#f2c230', '#fff'];
  return tex(1024, (x, s) => {
    for (let i = 0; i < 8; i++) {
      const [cx, cy, cw, ch] = vertical ? [i * 128, 0, 128, 1024] : [0, i * 128, 1024, 128];
      x.fillStyle = cols[i]; x.fillRect(cx, cy, cw, ch); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 6; x.strokeRect(cx + 8, cy + 8, cw - 16, ch - 16);
      x.fillStyle = fg[i]; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${vertical ? 96 : 84}px "Noto Sans JP","Noto Sans KR","Hiragino Sans","Yu Gothic",sans-serif`;
      if (vertical) { const ch2 = [...words[i]], step = Math.min(200, 900 / ch2.length); ch2.forEach((c, k) => x.fillText(c, cx + 64, cy + 512 + (k - (ch2.length - 1) / 2) * step)); }
      else x.fillText(words[i], 512, cy + 68);
    }
  });
}
function vendingTex() {
  return tex(256, (x, s) => {
    x.fillStyle = '#e9edf0'; x.fillRect(0, 0, s, s); x.fillStyle = '#1b5fb4'; x.fillRect(0, 0, s, 34);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      x.fillStyle = ['#d23', '#2a6', '#fa3', '#38c', '#eee', '#a52'][(r * 7 + c * 3) % 6]; x.fillRect(18 + c * 37, 48 + r * 44, 22, 34);
      x.fillStyle = '#333'; x.fillRect(16 + c * 37, 84 + r * 44, 26, 4);
    }
    x.fillStyle = '#222'; x.fillRect(30, 230, 196, 20);
  });
}

export function buildWorld(scene, M, A, noise) {
  const tx = A.tx;
  /* ---- static batching per material ---- */
  // VIS: draw the city here; when the Blender-built map is loaded, its parts are skipped (OFF) but every layout decision is still made, so collisions match it
  const VIS = !A.cityGLB; let OFF = false;
  const SP = W.spec = { ruin: [], mil: [], sw: [], bld: [], rail: [], light: [], pole: [], tl: [], car: [], bar: [], vend: [], plant: [], stair: [], land: [], lot: [], park: [], bus: [], bridge: null };
  const gl = f => (...a) => { const o = OFF; OFF = !VIS; try { return f(...a); } finally { OFF = o; } };
  const batches = new Map(), mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), P = new V3(), S = new V3();
  function put(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    if (OFF) return;
    mtx.compose(P.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), S.set(1, 1, 1));
    let g = geo.clone().applyMatrix4(mtx); if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!batches.has(mat)) batches.set(mat, []); batches.get(mat).push(g); if (curRec) curRec.geos.push([mat, g]);
  }
  const mat = (d, n, o = {}) => new THREE.MeshStandardMaterial({ map: tx[d], normalMap: n ? tx[n] : null, roughness: .9, metalness: 0, ...o });
  const MT = {
    asph: mat('asph_d', 'asph_n', { color: 0xa8a8ac, roughness: .9, metalness: .04, envMapIntensity: .5, normalScale: new THREE.Vector2(.85, .85) }), pave: mat('pave_d', 'pave_n', { roughness: .82, color: 0xe6ddd0 }), conc: mat('conc_d', 'conc_n', { color: 0xd8d3ca }),
    fac1: mat('fac1_d', 'fac1_n', { roughness: .55, metalness: .25 }), fac2: mat('fac2_d', 'fac2_n', { roughness: .7 }), fac3: mat('fac3_d', 'fac3_n', { roughness: .8 }), fac4: mat('fac4_d', 'fac4_n', { color: 0xe3ddd2 }),
    roof: mat('roofc_d', 'roofc_n'), plaster: M.plaster, plaster2: M.plaster2, brick: M.brick,
    glass: new THREE.MeshStandardMaterial({ color: 0x1b2630, roughness: .06, metalness: .9, envMapIntensity: 1.3 }),
    glassLit: new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: .25, metalness: .3, emissive: new THREE.Color(1, .62, .32), emissiveIntensity: .55 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa0a4, roughness: .45, metalness: .75 }), dark: new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: .6, metalness: .4 }),
    paintW: new THREE.MeshStandardMaterial({ color: 0xd9d8cf, roughness: .75, polygonOffset: true, polygonOffsetFactor: -2 }),
    paintY: new THREE.MeshStandardMaterial({ color: 0xd6a12c, roughness: .75, polygonOffset: true, polygonOffsetFactor: -2 }),
    rail: new THREE.MeshStandardMaterial({ color: 0xd3d6d6, roughness: .5, metalness: .55 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: new THREE.Color(1, .85, .6), emissiveIntensity: 1.6 }),
    awning: [0x8e2a22, 0x23466e, 0x2f5a3a, 0x6b6b6b, 0xb5862e].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .8 })),
    signV: null, signH: null, vend: null,
  };
  MT.shop = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: .05, metalness: .85, emissive: new THREE.Color(1, .74, .45), emissiveIntensity: .12 });
  if (A.cityGLB) {   // shop interiors seen through the Blender shopfront glass: shelves, goods and ceiling lights (one tile = 3 m x 2.86 m of glass)
    const it = tex(512, (x, S) => {
      const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#3a2c20'); g.addColorStop(.55, '#1d1814'); g.addColorStop(1, '#0d0b0a'); x.fillStyle = g; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(255,236,200,.95)'; x.fillRect(20 + i * 128, 10, 88, 10); x.fillStyle = 'rgba(255,214,160,.14)'; x.fillRect(i * 128, 20, 128, 70); }
      const cols = ['#c8463a', '#e7c15a', '#4f8fc0', '#e9e3d6', '#5aa36a', '#d77a3a', '#8a5ab0'];
      for (const [x0, w] of [[18, 150], [196, 120], [345, 150]]) {
        x.fillStyle = '#2b2420'; x.fillRect(x0, 150, w, 330);
        for (let r = 0; r < 5; r++) { const y = 165 + r * 62; x.fillStyle = '#4a4038'; x.fillRect(x0, y + 46, w, 6); for (let k = 0; k < w - 8; k += 11 + ((k * 7 + r * 13) % 9)) { x.fillStyle = cols[(k + r * 3 + x0) % cols.length]; x.fillRect(x0 + 4 + k, y + 14 + ((k * 5) % 12), 8, 32 - ((k * 5) % 12)); } }
      }
      x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.moveTo(0, S); x.lineTo(S * .3, 0); x.lineTo(S * .42, 0); x.lineTo(S * .12, S); x.fill();
    });
    it.repeat.set(1 / 3, 1 / 2.86); it.offset.set(0, -.32 / 2.86);
    MT.shop = new THREE.MeshStandardMaterial({ map: it, emissiveMap: it, emissive: 0xffffff, emissiveIntensity: .6, color: 0x8a847c, roughness: .08, metalness: .35, envMapIntensity: .8 });
  }
  // Wet war-torn asphalt puddles + dynamic storm raindrop ripples: procedural glossy patches reflect city buildings, neon signs, fires & lightning
  const asphU = { uStorm: { value: 0 }, uTime: { value: 0 }, uCamXZ: { value: new THREE.Vector2() } };
  MT.asph.onBeforeCompile = sh => {
    sh.uniforms.uAsphNoise = { value: noise };
    sh.uniforms.uStorm = asphU.uStorm;
    sh.uniforms.uRainT = asphU.uTime;
    sh.uniforms.uCamXZ = asphU.uCamXZ;
    sh.vertexShader = 'varying vec2 vAsphW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvAsphW = (modelMatrix * vec4(transformed, 1.)).xz;');
    sh.fragmentShader = `uniform sampler2D uAsphNoise; uniform float uStorm, uRainT; uniform vec2 uCamXZ; varying vec2 vAsphW;
      vec2 ripGrad(vec2 p, float t, float sc) {
        vec2 q = p * sc, cell = floor(q), f = fract(q) - .5;
        float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
        vec2 c = (vec2(h, fract(h * 19.31)) - .5) * .46;
        vec2 d = f - c; float r = length(d) + 1e-4;
        float ph = fract(t * 1.55 + h);
        float w = sin((r - ph * .44) * 48.) * exp(-r * 8.5) * (1. - ph) * smoothstep(0., .07, ph);
        return (d / r) * w;
      }\n` + sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float pN = texture2D(uAsphNoise, vAsphW * .018).r * .65 + texture2D(uAsphNoise, vAsphW * .067).g * .35;
        float wet = clamp(smoothstep(.58, .75, pN) + uStorm * .78, 0., 1.);
        roughnessFactor = mix(roughnessFactor, mix(.17, .095, uStorm), wet * .86);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float pN2 = texture2D(uAsphNoise, vAsphW * .018).r * .65 + texture2D(uAsphNoise, vAsphW * .067).g * .35;
        diffuseColor.rgb *= mix(1., .52, clamp(smoothstep(.56, .75, pN2) + uStorm * .7, 0., 1.));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float pN3 = texture2D(uAsphNoise, vAsphW * .018).r * .65 + texture2D(uAsphNoise, vAsphW * .067).g * .35;
          float wet3 = clamp(smoothstep(.60, .76, pN3) + uStorm * .78, 0., 1.);
          normal = normalize(mix(normal, nonPerturbedNormal, wet3 * .74));
          if (uStorm > .01) {
            float cd = length(vAsphW - uCamXZ);
            if (cd < 24.) {
              float rf = (1. - smoothstep(8., 24., cd)) * uStorm * wet3;
              vec2 rg = ripGrad(vAsphW, uRainT, 1.9) + ripGrad(vAsphW + vec2(3.7, 1.9), uRainT * 1.27, 2.8) * .75;
              normal = normalize(normal + vec3(rg.x, 0., rg.y) * (.24 * rf));
            }
          } }`);
  };
  MT.asph.customProgramCacheKey = () => 'wet_asph_v3';
  /* a city at war: most shopfronts are shut. Each 3 m pane picks, from its place on the street, a rolled-down shutter (some half open),
     boarded-up planks (a few missing), a dark looted interior, or now and then a shop that still has its lights on */
  MT.shop.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vShopW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 sw = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nsw = instanceMatrix * sw;\n#endif\nvShopW = (modelMatrix * sw).xyz; }');
    sh.fragmentShader = 'varying vec3 vShopW;\nfloat shH(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float along = (vShopW.x + vShopW.z) / 3.0, cell = floor(along + .001), u = fract(along), py = clamp((vShopW.y - .3) / 2.9, 0., 1.);
  vec2 id = vec2(cell, floor(vShopW.x * .013) * 7. + floor(vShopW.z * .013)); float v = shH(id), v2 = shH(id + 17.3);
  if (v < .4 && !(v2 < .3 && py < .42)) {   // roller shutter
    float rib = .78 + .22 * step(.45, fract(py * 34.)), rust = smoothstep(.55, 1., shH(vec2(floor(u * 18.), cell)) * (1. - py * .6));
    vec3 c = mix(vec3(.30, .31, .32), vec3(.34, .2, .12), rust * .8) * rib * (.75 + .25 * py); if (py < .035) c *= .45;
    diffuseColor.rgb = c; roughnessFactor = .75; metalnessFactor = .55; totalEmissiveRadiance *= 0.;
  } else if (v < .64) {   // boarded up
    float pk = floor(py * 6.5), f = fract(py * 6.5), miss = step(shH(vec2(pk, cell + 3.)), .14);
    vec3 w = vec3(.36, .25, .15) * (.7 + .45 * shH(vec2(pk, cell))) * (.85 + .15 * sin(u * 40. + pk * 3.));
    float gap = step(f, .07); diffuseColor.rgb = mix(w * (1. - gap * .75), diffuseColor.rgb * .12, miss); roughnessFactor = mix(.9, .3, miss); metalnessFactor = 0.; totalEmissiveRadiance *= miss * .03;
  } else if (v < .88 || (v2 < .3 && py < .42)) {   // dark, looted
    diffuseColor.rgb *= .22; totalEmissiveRadiance *= .04; roughnessFactor = max(roughnessFactor, .15);
  } else totalEmissiveRadiance *= .65;   // still lit
}`);
  };
  MT.shop.customProgramCacheKey = () => 'shopwar';
  const sv = signAtlas(true), sh = signAtlas(false);
  MT.signV = new THREE.MeshStandardMaterial({ map: sv, emissiveMap: sv, emissive: 0xffffff, emissiveIntensity: .55, roughness: .6 });
  MT.signH = new THREE.MeshStandardMaterial({ map: sh, emissiveMap: sh, emissive: 0xffffff, emissiveIntensity: .5, roughness: .6 });
  const vt = vendingTex(); MT.vend = new THREE.MeshStandardMaterial({ map: vt, emissiveMap: vt, emissive: 0xffffff, emissiveIntensity: .45, roughness: .4 });

  /* ---- quads (windows, markings, sign faces) ---- */
  function quad(cx, cy, cz, ux, uz, w, h, nx, nz, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    // vertical quad: centre, along (ux,uz), width w, height h, facing (nx,nz)
    const g = new THREE.BufferGeometry(), hw = w / 2, hh = h / 2;
    const p = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([a, b]) => [cx + ux * a, cy + b, cz + uz * a]);
    const flip = (ux * nz - uz * nx) < 0;   // keep the front face toward the normal
    const ord = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3], uvs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    g.setAttribute('position', new THREE.Float32BufferAttribute(ord.flatMap(i => p[i]), 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(ord.flatMap(() => [nx, 0, nz]), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(ord.flatMap(i => uvs[i]), 2));
    return g;
  }
  function flat(x0, z0, x1, z1, y, m) {   // horizontal marking
    const g = new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0)); g.rotateX(-Math.PI / 2); put(g, m, (x0 + x1) / 2, y, (z0 + z1) / 2);
  }
  const addQ = (g, m) => { if (OFF) return; if (g && g.index) g = g.toNonIndexed(); if (!batches.has(m)) batches.set(m, []); batches.get(m).push(g); if (curRec) curRec.geos.push([m, g]); };
  let curRec = null;
  const lawn = new THREE.MeshStandardMaterial({ color: 0x3d4a26, roughness: 1 });

  /* ---- ground: asphalt everywhere, raised sidewalks with curbs ---- */
  { const g = new THREE.PlaneGeometry(900, 900); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 900 / 7, uv.getY(i) * 900 / 7);
    const m = new THREE.Mesh(g, MT.asph); m.receiveShadow = true; scene.add(m); }
  const sidewalk = gl(function (x0, z0, x1, z1) {
    SP.sw.push([x0, z0, x1, z1]);
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0); put(wbox(w, .16, d, 2.4), MT.pave, (x0 + x1) / 2, .08, (z0 + z1) / 2); solid(x0, z0, x1, z1, -1, .16, 'stone', false);
    rects.push([Math.min(x0, x1), Math.min(z0, z1), w, d, '#8d8a84']);
  });
  const FAR = 400;
  // avenue sidewalks (broken at the cross streets)
  const zCuts = [-FAR, ...CROSS.flatMap(c => [c - CR, c + CR]), FAR];
  for (let i = 0; i < zCuts.length; i += 2) for (const s of [-1, 1]) sidewalk(s * AV, zCuts[i], s * (AV + SW), zCuts[i + 1]);
  // cross street sidewalks
  for (const c of CROSS) for (const s of [-1, 1]) for (const side of [-1, 1]) sidewalk(side * (AV + SW), c + s * CR, side * 160, c + s * (CR + CSW));
  rects.push([-AV, -FAR, AV * 2, FAR * 2, '#4b4d52']); for (const c of CROSS) rects.push([-160, c - CR, 320, CR * 2, '#4b4d52']);
  for (const [a, b] of ALLEY) for (const s of [-1, 1]) rects.push([s > 0 ? a : -b, -130, b - a, 260, '#55575c']);

  /* ---- road markings ---- */
  const inCross = z => CROSS.some(c => Math.abs(z - c) < CR + 1);
  for (let z = -FAR; z < FAR; z += 2) if (!inCross(z) && !inCross(z + 2)) { flat(-.32, z, -.17, z + 2, .012, MT.paintY); flat(.17, z, .32, z + 2, .012, MT.paintY); for (const s of [-1, 1]) flat(s * 10.4, z, s * 10.55, z + 2, .012, MT.paintW); }
  for (let z = -FAR; z < FAR; z += 9) if (!inCross(z) && !inCross(z + 5)) for (const s of [-1, 1]) flat(s * 5.4, z, s * 5.55, z + 5, .012, MT.paintW);
  for (const c of CROSS) for (const s of [-1, 1]) {
    for (let x = -AV + .4; x < AV - .4; x += .9) flat(x, c + s * (CR + 1.2), x + .45, c + s * (CR + 4.2), .012, MT.paintW);   // zebra crossing
    flat(s < 0 ? -AV + .3 : .3, c + s * (CR + 5), s < 0 ? -.3 : AV - .3, c + s * (CR + 5.4), .012, MT.paintW);              // stop line
    for (let x = -150; x < 150; x += 8) if (Math.abs(x) > AV + 1) flat(x, c - .07, x + 4, c + .07, .012, MT.paintW);
  }

  /* ---- buildings ---- */
  const gq0 = [], gq1 = [];   // window quads: plain reflective, lit
  function windows(ox, oz, ux, uz, nx, nz, len, y0, top, fl = 3.4) {
    const n = Math.max(1, Math.round(len / 3.1)), bay = len / n, lit = rnd() < .5 ? .1 : .03, ww = bay * (.55 + rnd() * .25);
    for (let y = y0; y + 2 < top - .6; y += fl) for (let i = 0; i < n; i++) {
      const a = (i + .5) * bay, cx = ox + ux * a + nx * .035, cz = oz + uz * a + nz * .035;
      const L = rnd() < lit; if (!OFF) (L ? gq1 : gq0).push(quad(cx, y + 1.25, cz, ux, uz, ww, fl * .58, nx, nz));
    }
  }
  const facades = [
    { m: 'fac1', s: 12 }, { m: 'fac2', s: 13 }, { m: 'fac4', s: 6 }, { m: 'fac2', s: 10 }, { m: 'plaster', s: 2.6 }, { m: 'fac3', s: 8 }, { m: 'plaster2', s: 2.6 }, { m: 'brick', s: 2.2 },
  ];
  let signI = 0;
  // b: x0 z0 x1 z1, height, which sides face a street ('N','S','E','W'), options
  function building(x0, z0, x1, z1, h, fronts = '', o = {}) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const F = o.fac || (h > 28 ? pick(facades.slice(0, 4)) : h > 14 ? pick(facades.slice(1, 6)) : pick(facades.slice(2)));
    // buildings inside the arena come from the Blender map; the far ones down the avenue are drawn here
    const far = Math.abs(cz) > 131 || Math.abs(cx) > 95, rec = { x0, z0, x1, z1, h, f: F.m, s: F.s, fronts: o.noshop ? '' : fronts, roof: !!o.roof, ac: [], aw: {} }; if (!far) SP.bld.push(rec); const BOFF = !VIS && !far; OFF = BOFF; rec.geos = []; curRec = rec;
    put(wbox(w, h, d, F.s), MT[F.m], cx, h / 2, cz); rec.box = solid(x0, z0, x1, z1, -1, h, 'stone');
    rects.push([x0, z0, w, d, h > 25 ? '#2a2c31' : '#3a3c41']);
    // roof: slab, parapet, plant
    put(wbox(w - .2, .12, d - .2, 4), MT.roof, cx, h + .06, cz);
    for (const [px, pz, pw, pd] of [[cx, z0 + .12, w, .24], [cx, z1 - .12, w, .24], [x0 + .12, cz, .24, d], [x1 - .12, cz, .24, d]]) { put(wbox(pw, .9, pd, 2), MT.conc, px, h + .45, pz); if (o.roof) solid(px - pw / 2, pz - pd / 2, px + pw / 2, pz + pd / 2, h, h + .9, 'stone'); }
    if (o.roof || rnd() < .6) for (let k = 0; k < 2 + rnd() * 3; k++) {
      const ax = x0 + 1.5 + rnd() * (w - 3), az = z0 + 1.5 + rnd() * (d - 3), aw = 1.2 + rnd() * 1.6, ad = 1 + rnd() * 1.2, ah = .9 + rnd() * .9;
      rec.ac.push([ax, az, aw, ad, ah]); put(wbox(aw, ah, ad, 2), MT.metal, ax, h + .12 + ah / 2, az); if (o.roof) solid(ax - aw / 2, az - ad / 2, ax + aw / 2, az + ad / 2, h, h + .12 + ah, 'metal');
    }
    // windows on all four faces; shopfronts on the street faces
    const faces = { S: [x0, z1, 1, 0, 0, 1, w], N: [x1, z0, -1, 0, 0, -1, w], E: [x1, z1, 0, -1, 1, 0, d], W: [x0, z0, 0, 1, -1, 0, d] };
    for (const [k, [ox, oz, ux, uz, nx, nz, len]] of Object.entries(faces)) {
      const shop = fronts.includes(k) && !o.noshop;
      windows(ox, oz, ux, uz, nx, nz, len, shop ? 4.6 : 1.2, h);
      if (shop) {
        const sw = len - 1.2, c2x = ox + ux * len / 2, c2z = oz + uz * len / 2;
        addQ(quad(c2x + nx * .04, 1.75, c2z + nz * .04, ux, uz, sw, 2.9, nx, nz), MT.shop);
        const awm = pick(MT.awning); rec.aw[k] = MT.awning.indexOf(awm); put(wbox(Math.abs(ux) * sw + Math.abs(nx) * 1.3 + .01, .12, Math.abs(uz) * sw + Math.abs(nz) * 1.3 + .01, 2), awm, c2x + nx * .65, 3.45, c2z + nz * .65);
        OFF = false; const si = signI++ % 8, sgw = Math.min(sw * .8, 7);
        addQ(quad(c2x + nx * .06, 4.05, c2z + nz * .06, ux, uz, sgw, .9, nx, nz, 0, 1 - (si + 1) / 8, 1, 1 - si / 8), MT.signH);
        if (h > 12 && rnd() < .7) {   // vertical sign board at the corner, standing out from the facade
          const vi = (si * 3 + 1) % 8, vx = ox + ux * 1.2 + nx * .75, vz = oz + uz * 1.2 + nz * .75, vh = Math.min(h - 6, 7 + rnd() * 5);
          put(wbox(Math.abs(nx) * 1.3 + Math.abs(ux) * .16, vh, Math.abs(nz) * 1.3 + Math.abs(uz) * .16, 2), MT.dark, vx, 5.5 + vh / 2, vz);
          for (const sd of [-1, 1]) addQ(quad(vx + ux * sd * .09, 5.5 + vh / 2, vz + uz * sd * .09, nx, nz, 1.2, vh - .2, ux * sd, uz * sd, vi / 8, 0, (vi + 1) / 8, 1), MT.signV);
        }
        OFF = BOFF;
      }
    }
    OFF = false; curRec = null;
  }

  /* ---- props ---- */
  const guardrail = gl(function (x0, z0, x1, z1) {
    SP.rail.push([x0, z0, x1, z1]);
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, ang = Math.atan2(ux, uz);
    for (let a = 0; a <= L + .01; a += 2) put(wcyl(.03, .03, 1, 6, 1), MT.rail, x0 + ux * a, .66, z0 + uz * a);
    for (const y of [1.12, .62]) put(wbox(.05, .05, L, 2), MT.rail, (x0 + x1) / 2, y, (z0 + z1) / 2, 0, ang);
    solid(x0 - .06, z0 - .06, x1 + .06, z1 + .06, -1, 1.15, 'metal', false);
  });
  function railRun(x, z0, z1) { for (let z = z0; z < z1 - 3; z += 14) guardrail(x, z, x, Math.min(z + 10, z1)); }
  const lights = [];
  const streetLight = gl(function (x, z, side) {
    SP.light.push([x, z, side]);
    put(wcyl(.08, .12, 8.4, 10, 2), MT.dark, x, 4.2, z); put(wbox(1.9, .1, .1, 2), MT.dark, x - side * .95, 8.3, z);
    put(wbox(.7, .14, .32, 2), MT.dark, x - side * 1.85, 8.22, z); put(wbox(.6, .03, .24, 2), MT.lamp, x - side * 1.85, 8.14, z);
    rayCyl.push({ x, z, r: .11, y0: 0, y1: 8.4, m: 'metal' }); circles.push({ x, z, r: .15 }); lights.push([x - side * 1.85, z]);
  });
  const poleTops = [];
  const pole = gl(function (x, z) {
    put(wcyl(.13, .18, 11, 10, 2), MT.conc, x, 5.5, z); put(wbox(1.8, .12, .12, 2), MT.dark, x, 10.2, z); put(wbox(1.4, .1, .1, 2), MT.dark, x, 9.5, z);
    const tr = rnd() < .4; SP.pole.push([x, z, tr ? 1 : 0]); if (tr) put(wcyl(.28, .28, .9, 10, 2), MT.metal, x + .35, 8.6, z);
    rayCyl.push({ x, z, r: .16, y0: 0, y1: 11, m: 'stone' }); circles.push({ x, z, r: .2 }); poleTops.push([x, z]);
  });
  const wires = [];
  function wireSpan(a, b, ys, offs) {
    for (let k = 0; k < ys.length; k++) {
      const o = offs[k], N = 10;
      for (let i = 0; i < N; i++) {
        const t0 = i / N, t1 = (i + 1) / N, sag = t => -Math.sin(t * Math.PI) * .45;
        wires.push(a[0] + (b[0] - a[0]) * t0 + o[0], ys[k] + sag(t0), a[1] + (b[1] - a[1]) * t0 + o[1], a[0] + (b[0] - a[0]) * t1 + o[0], ys[k] + sag(t1), a[1] + (b[1] - a[1]) * t1 + o[1]);
      }
    }
  }
  const trafficLight = gl(function (x, z, sx, sz) {   // pole on the corner, arm out over the road
    SP.tl.push([x, z, sx, sz]);
    put(wcyl(.1, .13, 6.2, 10, 2), MT.dark, x, 3.1, z);
    const L = 5.5, ax = x + sx * L / 2, az = z + sz * L / 2;
    put(wbox(Math.abs(sx) * L + .1, .12, Math.abs(sz) * L + .1, 2), MT.dark, ax, 6, az);
    const hx = x + sx * (L - .4), hz = z + sz * (L - .4);
    put(wbox(Math.abs(sz) * 1.2 + .35, .4, Math.abs(sx) * 1.2 + .35, 2), MT.dark, hx, 5.6, hz);
    rayCyl.push({ x, z, r: .12, y0: 0, y1: 6.2, m: 'metal' }); circles.push({ x, z, r: .15 });
  });
  // cars: one shared body, instanced with colours
  const carItems = [], vanItems = [];
  function car(x, z, ry, color, van = false) {
    const it = { x, z, c: new THREE.Color(color), m: new THREE.Matrix4().compose(new V3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), ry), new V3(1, 1, 1)) };
    (van ? vanItems : carItems).push(it); SP.car.push([x, z, ry, it.c.getHex(), van ? 1 : 0]);
    const L = van ? 4.7 : 4.5, Wd = 1.8, ca = Math.abs(Math.cos(ry)), sa = Math.abs(Math.sin(ry)), hx = (sa * L + ca * Wd) / 2, hz = (ca * L + sa * Wd) / 2;
    const box = solid(x - hx, z - hz, x + hx, z + hz, -1, van ? 1.95 : 1.42, 'metal'); const rec = { i: W.cars.length, x, z, yaw: ry, v: 0, steer: 0, L, Wd, H: van ? 1.95 : 1.42, van, box, obj: null, driver: null, home: [x, z, ry], env: 0, base: 0, dead: false }; box.car = rec; W.cars.push(rec); rects.push([x - hx, z - hz, hx * 2, hz * 2, '#6d7078']);
  }
  const barrier = gl(function (x, z, along) {   // concrete jersey barrier, 3 m
    SP.bar.push([x, z, along]);
    const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.3, 0), new THREE.Vector2(.3, 0), new THREE.Vector2(.25, .25), new THREE.Vector2(.12, .82), new THREE.Vector2(-.12, .82), new THREE.Vector2(-.25, .25)]), { depth: 3, bevelEnabled: false });
    g.translate(0, 0, -1.5); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2);
    put(g, MT.conc, x, 0, z, 0, along === 'x' ? Math.PI / 2 : 0);
    along === 'x' ? solid(x - 1.5, z - .3, x + 1.5, z + .3, -1, .82, 'stone') : solid(x - .3, z - 1.5, x + .3, z + 1.5, -1, .82, 'stone');
  });
  const vending = gl(function (x, z, face) {   // face: direction the front looks (+1/-1 along x)
    SP.vend.push([x, z, face]);
    put(wbox(.9, 1.85, .75, 2), MT.paintW, x, .16 + .925, z); addQ(quad(x + face * .38, 1.1, z, 0, 1, .72, 1.4, face, 0), MT.vend);
    solid(x - .45, z - .38, x + .45, z + .38, -1, 2.0, 'metal');
  });
  const planter = gl(function (x, z) { SP.plant.push([x, z]); put(wbox(1.4, .55, 1.4, 1.5), MT.conc, x, .16 + .27, z); solid(x - .7, z - .7, x + .7, z + .7, -1, .7, 'stone'); trees.push([x, z]); });
  const trees = [];
  const stairs = gl(function (x0, x1, zBot, zTop, y0, y1) {   // straight flight between two levels, rising from zBot to zTop
    SP.stair.push([x0, x1, zBot, zTop, y0, y1]);
    const n = Math.ceil((y1 - y0) / .3), dz = (zTop - zBot) / n, rise = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const za = zBot + dz * i, zb = za + dz, t = y0 + rise * (i + 1);
      put(wbox(x1 - x0, .12, Math.abs(dz) + .02, 2), MT.metal, (x0 + x1) / 2, t - .06, (za + zb) / 2); solid(x0, za, x1, zb, t - .5, t, 'metal');
    }
    for (const x of [x0, x1]) { const L = Math.hypot(zTop - zBot, y1 - y0); put(wbox(.05, .05, L, 2), MT.rail, x, (y0 + y1) / 2 + 1, (zBot + zTop) / 2, Math.atan2(y1 - y0, zTop - zBot) * (zTop > zBot ? -1 : 1)); }
  });

  /* ---- the blocks ---- */
  const B = [-130, ...CROSS.flatMap(c => [c - CR - CSW, c + CR + CSW]), 130];   // z ranges of the blocks
  const tall = (a, b) => a + rnd() * (b - a);
  for (const side of [-1, 1]) {
    for (let bi = 0; bi < B.length; bi += 2) {
      const zA = B[bi], zB = B[bi + 1];
      // frontage along the avenue: x from 16 to 44 (mirrored for the west side)
      let z = zA;
      while (z < zB - 6) {
        const wz = Math.min(zB - z, 13 + rnd() * 15), za = z + (z === zA ? 0 : .0), zb = z + wz, xa = AV + SW + .2, xb = ALLEY[0][0] - .3;
        const x0 = side > 0 ? xa : -xb, x1 = side > 0 ? xb : -xa, front = side > 0 ? 'W' : 'E';
        const r = rnd(), fr = front + (zA === z && zA > -130 ? 'N' : '') + (zb >= zB - .5 && zB < 130 ? 'S' : '');
        if (r < .12 && wz > 16) {   // open lot: parking with cars and a low wall
          for (let k = 0; k < 3; k++) car((x0 + x1) / 2 + (k - 1) * 3 * side * 0 + (rnd() - .5) * 4, za + 3 + k * (wz - 6) / 2, Math.PI / 2 + (rnd() - .5) * .3, pick([0xe9e9e9, 0x1e1f22, 0x8a8f96, 0x5b1e1e, 0x2f4a6b]));
          SP.lot.push([x0, za, x1, zb]); OFF = !VIS; addQ(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).scale(Math.abs(x1 - x0), 1, wz).translate((x0 + x1) / 2, .01, (za + zb) / 2), MT.conc); OFF = false;
        } else {
          const h = Math.abs(za) > 100 || rnd() < .55 ? tall(26, 62) : tall(12, 26);
          building(x0, za, x1, zb, h, fr);
        }
        z = zb + (rnd() < .35 ? 2.2 : 0);   // narrow gaps between some buildings
      }
      // back lots beyond the alley, up to the map edge
      z = zA;
      while (z < zB - 6) {
        const wz = Math.min(zB - z, 16 + rnd() * 18), zb = z + wz, xa = ALLEY[0][1] + .3, xb = 104;
        const x0 = side > 0 ? xa : -xb, x1 = side > 0 ? xb : -xa;
        const r = rnd();
        if (r < .22 && wz > 18 && W.parks.length < 2) {   // small park: lawn, trees, benches
          const pa = side > 0 ? [x0 + .5, z + .5, 95, zb - .5] : [-95, z + .5, x1 - .5, zb - .5];
          W.parks.push(pa); rects.push([pa[0], pa[1], pa[2] - pa[0], pa[3] - pa[1], '#4f6b3a']);
          SP.park.push(pa); OFF = !VIS; addQ(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).scale(pa[2] - pa[0], 1, pa[3] - pa[1]).translate((pa[0] + pa[2]) / 2, .012, (pa[1] + pa[3]) / 2), lawn); OFF = false;
          for (let k = 0; k < 4; k++) trees.push([pa[0] + 3 + rnd() * (pa[2] - pa[0] - 6), pa[1] + 3 + rnd() * (pa[3] - pa[1] - 6)]);
          building(side > 0 ? 96 : -112, z, side > 0 ? 112 : -96, zb, tall(20, 45), '', { noshop: true });
        } else if (r < .45 && W.ladders.length < 4) {   // low building with an outside stair to its roof
          const h = 7.6, bx0 = side > 0 ? x0 + 3.5 : x0, bx1 = side > 0 ? x1 : x1 - 3.5;
          building(bx0, z, bx1, zb, h, '', { roof: true, noshop: true, fac: pick(facades.slice(4)) });
          const sx0 = side > 0 ? x0 + .4 : x1 - 3.1, sx1 = sx0 + 2.7;
          stairs(sx0, sx1, zb - .5, z + 2.5, 0, h);
          solid(sx0, z + .3, sx1, z + 2.6, h - .5, h, 'metal'); SP.land.push([sx0, z + .3, sx1, z + 2.6, h]); OFF = !VIS; put(wbox(sx1 - sx0, .12, 2.3, 2), MT.metal, (sx0 + sx1) / 2, h - .06, z + 1.45); OFF = false;   // landing onto the roof
          W.ladders.push({ x0: sx0, x1: sx1, z0: z, z1: zb, b: -1, t: -1 });
        } else building(x0, z, x1, zb, tall(10, 48), (side > 0 ? 'W' : 'E') + (z === zA && zA > -130 ? 'N' : '') + (zb >= zB - .5 && zB < 130 ? 'S' : ''));
        z = zb;
      }
    }
  }
  // the avenue runs on past the playable area: buildings line it into the distance
  for (const end of [-1, 1]) for (const side of [-1, 1]) {
    let z = 132; while (z < FAR - 10) { const wz = 14 + rnd() * 20, h = tall(20, 70); const za = end * z, zb = end * (z + wz); building(side > 0 ? AV + SW + .2 : -60, Math.min(za, zb), side > 0 ? 60 : -(AV + SW + .2), Math.max(za, zb), h, side > 0 ? 'W' : 'E'); z += wz + 1; }
  }
  // cross streets end in buildings beyond the map edge
  for (const c of CROSS) for (const side of [-1, 1]) building(side > 0 ? 104 : -130, c - CR - CSW, side > 0 ? 130 : -104, c + CR + CSW, tall(25, 50), side > 0 ? 'W' : 'E');

  /* ---- war damage you can play on: two shelled buildings (a rubble ramp up to the shell, a broken upper floor) and
     military remains on the avenue (sandbag lines, anti-tank hedgehogs, a burnt tank and APC). The Blender city draws them. ---- */
  {
    const unsolid = b => { for (const L of [boxes, rayBoxes]) { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); } };
    const cand = SP.bld.filter(b => b.h >= 12 && b.h <= 30 && b.f !== 'fac1' && Math.abs((b.z0 + b.z1) / 2) < 100 && b.z1 - b.z0 > 13 && (Math.abs(b.x1) < 17 || Math.abs(b.x0) < 17));
    const pick2 = [cand.find(b => b.x1 < 0 && (b.z0 + b.z1) / 2 < 0), cand.find(b => b.x0 > 0 && (b.z0 + b.z1) / 2 > 0)].filter(Boolean);
    for (const b of pick2) {
      unsolid(b.box); b.ruin = 1; for (const [m, g] of b.geos || []) { const L = batches.get(m), i = L ? L.indexOf(g) : -1; if (i >= 0) L.splice(i, 1); }
      const fx = b.x1 < 0 ? b.x1 : b.x0, ix = b.x1 < 0 ? -1 : 1, bx = b.x1 < 0 ? b.x0 : b.x1, z0 = b.z0, z1 = b.z1, zm = (z0 + z1) / 2, X = a => fx + ix * a;
      const S = (a0, a1, za, zb, lo, hi, m = 'stone') => solid(Math.min(X(a0), X(a1)), za, Math.max(X(a0), X(a1)), zb, lo, hi, m);
      for (let i = 0; i < 12; i++) S(i * 8 / 12, 8, z0 + .8, z1 - .8, -1, .3 * (i + 1));                       // rubble slope from the street
      S(8, Math.abs(bx - fx), z0, z1, -1, 3.6);                                                                // the gutted ground floor, roof walkable
      for (let i = 0; i < 11; i++) S(8 + i * 4 / 11, 12, z0 + .5, zm, 3.3, 3.6 + .31 * (i + 1));               // debris up to the broken first floor
      S(12, Math.abs(bx - fx) - .4, z0, zm, 6.7, 7.0);                                                         // what is left of the first floor
      for (const zz of [z0, z1 - 4]) S(Math.abs(bx - fx) - .4, Math.abs(bx - fx), zz, zz + 4, -1, Math.min(b.h, 13));   // standing wall pieces at the back
      SP.ruin.push([b.x0, b.z0, b.x1, b.z1, b.h, fx, ix, b.f, b.s]);
    }
    const sand = [[-4.5, -32, 4.5, -32], [-4.5, -32, -4.5, -29.5], [4.5, -32, 4.5, -29.5], [5.2, 52, 10.6, 52], [-8.5, -108.5, -2.5, -108.5], [-1, 98.5, 5, 98.5], [-10.5, -44, -6.5, -44], [6.5, 84, 10.5, 84]];
    for (const [x0, z0, x1, z1] of sand) { const t = .45; solid(Math.min(x0, x1) - (x0 === x1 ? t : 0), Math.min(z0, z1) - (z0 === z1 ? t : 0), Math.max(x0, x1) + (x0 === x1 ? t : 0), Math.max(z0, z1) + (z0 === z1 ? t : 0), -1, 1.05, 'dirt'); SP.mil.push(['sand', x0, z0, x1, z1]); rects.push([Math.min(x0, x1) - .45, Math.min(z0, z1) - .45, Math.abs(x1 - x0) + .9, Math.abs(z1 - z0) + .9, '#8a7a5a']); }
    for (const [x, z, r] of [[-8, -49, .4], [-5.3, -47.5, 1.1], [9, -75, .2], [6.2, -78, .9], [-9, 13, .6], [8.6, 36, 1.3], [0, 76, .3], [-3, 79, 1]]) { solid(x - .7, z - .7, x + .7, z + .7, -1, 1.3, 'metal'); SP.mil.push(['hog', x, z, r]); }
    for (const [x0, z0, x1, z1] of [[-10.5, -46, -6.5, -46], [6.5, 86, 10.5, 86], [-4.5, -34.5, 4.5, -34.5]]) SP.mil.push(['wire', x0, z0, x1, z1]);
    const wreck = (kind, x, z, ry, L, Wd, Hh, tH) => { const ca = Math.abs(Math.cos(ry)), sa = Math.abs(Math.sin(ry)), hx = (sa * L + ca * Wd) / 2, hz = (ca * L + sa * Wd) / 2;
      solid(x - hx, z - hz, x + hx, z + hz, -1, Hh, 'metal'); if (tH) solid(x - 1.3, z - 1.3, x + 1.3, z + 1.3, Hh, tH, 'metal'); rects.push([x - hx, z - hz, hx * 2, hz * 2, '#3b3a33']); SP.mil.push([kind, x, z, ry]); };
    wreck('tank', 3, -1, .35, 7.2, 3.5, 1.9, 2.8); wreck('apc', -6.3, 71, 3.0, 6.6, 2.8, 2.3, 0);
  }

  /* ---- knocking pieces of the walk-in buildings out, and putting them back ---- */
  W.pieces = [];
  W.breakPieces = (P, R) => {   // every piece within R of P (measured to its nearest point) is gone; returns what broke
    const out = [], ray = new Set(rayBoxes);
    for (const p of W.pieces) {
      if (p.dead) continue; const dx = Math.max(p.a[0] - P.x, 0, P.x - p.b[0]), dy = Math.max(p.a[1] - P.y, 0, P.y - p.b[1]), dz = Math.max(p.a[2] - P.z, 0, P.z - p.b[2]);
      if (Math.hypot(dx, dy * 1.3, dz) > R) continue;
      p.dead = 1; const A = p.mesh.geometry.attributes.position; A.array.fill(0, p.s * 3, (p.s + p.n) * 3); A.needsUpdate = true;
      if (p.box) { p.ray = ray.has(p.box); for (const L of [boxes, rayBoxes]) { const i = L.indexOf(p.box); if (i >= 0) L.splice(i, 1); } }
      out.push(p);
    }
    if (out.length) W.boxV = (W.boxV || 0) + 1;
    return out;
  };
  W.restorePieces = () => {
    let any = false;
    for (const p of W.pieces) if (p.dead) { p.dead = 0; any = true; const A = p.mesh.geometry.attributes.position; A.array.set(p.orig.subarray(p.s * 3, (p.s + p.n) * 3), p.s * 3); A.needsUpdate = true;
      if (p.box) { boxes.push(p.box); if (p.ray) rayBoxes.push(p.box); } }
    if (any) W.boxV = (W.boxV || 0) + 1;
    return any;
  };

  /* ---- buildings you can walk into and fight through: two to four floors with windows to shoot from, doors to the
     street, the alley and any side street, switchback stairs up to a roof behind a parapet. Each replaces the Blender
     building on its lot; a lot deeper than ~28 m keeps a solid back block (that part is out of reach anyway). ---- */
  {
    const T = .3, FH = 3.6;
    const desk = new THREE.MeshStandardMaterial({ color: 0x5e4630, roughness: .7 }), crate = new THREE.MeshStandardMaterial({ color: 0x4f5536, roughness: .8 }), shelf = new THREE.MeshStandardMaterial({ color: 0x3b3f44, roughness: .6, metalness: .4 });
    const unsolid = b => { for (const L of [boxes, rayBoxes]) { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); } };
    // lot centre, floors, wall material: both avenue sides at the middle, both sides of the north cross street, one each side in the back blocks
    const LOTS = [[30, -45.7, 3, 'plaster'], [-29.5, 19.8, 3, 'plaster2'], [-29.5, 57, 3, 'brick'], [29.4, 61, 4, 'plaster'], [-60, -36, 2, 'plaster2'], [60, -41.6, 2, 'brick']];
    for (const [px, pz, NF, wm] of LOTS) {
      const b = SP.bld.find(b => px > b.x0 && px < b.x1 && pz > b.z0 && pz < b.z1 && !b.ruin && !b.open); if (!b) continue;
      unsolid(b.box); b.open = 1; for (const [m, g] of b.geos || []) { const L = batches.get(m), i = L ? L.indexOf(g) : -1; if (i >= 0) L.splice(i, 1); }
      const east = b.x0 > 0, fx = east ? b.x0 : b.x1, ix = east ? 1 : -1, DF = b.x1 - b.x0, D = Math.min(DF, 28), Wd = b.z1 - b.z0, z0 = b.z0, X = u => fx + ix * u, RY = FH * NF;
      const F = M[wm] || M.plaster, byMat = new Map();
      // u: depth from the street front, v: across the lot; box in those terms, drawn and solid. Every box is its own piece
      // (one slice of one merged mesh per material) so a missile can knock it out and the next raid cycle puts it back.
      const blk = (u0, u1, v0, v1, y0, y1, m, col = true, sc = 2.6, kind = 'stone') => {
        const xa = Math.min(X(u0), X(u1)), xb = Math.max(X(u0), X(u1)), za = z0 + Math.min(v0, v1), zb = z0 + Math.max(v0, v1);
        if (xb - xa < .01 || zb - za < .01 || y1 - y0 < .01) return;
        const g = wbox(xb - xa, y1 - y0, zb - za, sc).toNonIndexed(); g.translate((xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2);
        if (!byMat.has(m)) byMat.set(m, []); byMat.get(m).push({ g, box: col ? solid(xa, za, xb, zb, y0 < .05 ? -1 : y0, y1, kind) : null, a: [xa, y0, za], b: [xb, y1, zb] });
      };
      // a wall with openings: along 'v' at depth u, or along 'u' at side v; ops = [a0, a1, lo, hi] measured along the wall
      const wall = (along, at, len, fy, h, ops, m) => {
        const cuts = [0, len, ...ops.flatMap(o => [o[0], o[1]])].sort((a, c) => a - c);
        for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], c = cuts[i + 1]; if (c - a < .01) continue; const mid = (a + c) / 2, op = ops.find(o => mid > o[0] && mid < o[1]);
          const spans = op ? [[0, op[2]], [op[3], h]] : [[0, h]];
          for (const [lo, hi] of spans) if (hi - lo > .01) along === 'v' ? blk(at, at + T, a, c, fy + lo, fy + hi, m) : blk(a, c, at, at + T, fy + lo, fy + hi, m); }
      };
      const winOps = (len, doors = [], skip = null) => { const n = Math.max(2, Math.round(len / 3.4)), bay = len / n, ops = [], dk = new Set(doors.map(q => Math.min(n - 1, Math.max(0, Math.floor(q / bay)))));   // a door takes the bay it falls in
        for (let i = 0; i < n; i++) { const c = (i + .5) * bay; if (c < .9 || c > len - .9 || (skip && c > skip[0] && c < skip[1])) continue; ops.push(dk.has(i) ? [c - 1.1, c + 1.1, 0, 2.6] : [c - .8, c + .8, 1.0, 2.35]); } return ops; };
      // which long sides face open ground (a side street or a gap): those get a door too
      const openSide = v => !SP.bld.some(o => o !== b && o.x1 > Math.min(b.x0, b.x1) + 1 && o.x0 < Math.max(b.x0, b.x1) - 1 && (v === 0 ? Math.abs(o.z1 - b.z0) < 4 : Math.abs(o.z0 - b.z1) < 4));
      const sideDoor = [openSide(0), openSide(1)];
      // stairs: lane A (v 0.3-2.0) and lane B (v 2.2-3.9) along one side near the back; they switch back floor by floor
      const us = D - T - .5, run = 7.2, laneA = [T, T + 1.7], laneB = [T + 1.9, T + 3.6], hole = [us - run - .3, us + .2];
      // the facade's detail, outside each wall (out: which way is the street): a concrete sill and lintel at every window, a dark frame
      // inside the opening, a band at every floor, a dark plinth along the foot and a cornice on the parapet. Not solid; they break with the wall
      const C = MT.conc, DK = MT.dark;
      const trimBox = (along, at, out, a0, a1, d0, d1, y0, y1, m) => {   // a0..a1 along the wall; d0..d1 measured outward from its outer face
        const f0 = out < 0 ? at : at + T, u0 = f0 + out * d0, u1 = f0 + out * d1;
        if (along === 'v') blk(Math.min(u0, u1), Math.max(u0, u1), a0, a1, y0, y1, m, false, 2); else blk(a0, a1, Math.min(u0, u1), Math.max(u0, u1), y0, y1, m, false, 2); };
      const trim = (along, at, out, len, fy, ops, f) => {
        if (f > 0) trimBox(along, at, out, -.12, len + .12, -.02, .1, fy - .12, fy + .16, C);   // floor band
        else trimBox(along, at, out, -.06, len + .06, -.02, .06, 0, .55, DK);                   // plinth
        for (const [o0, o1, lo, hi] of ops) {
          if (lo > .5) { trimBox(along, at, out, o0 - .12, o1 + .12, -.03, .13, fy + lo - .09, fy + lo, C);   // sill
            trimBox(along, at, out, o0 + .02, o1 - .02, -T + .04, -.02, fy + lo, fy + lo + .05, DK); }       // frame bottom
          trimBox(along, at, out, o0 - .06, o1 + .06, -.02, .06, fy + hi, fy + hi + .16, C);                // lintel
          trimBox(along, at, out, o0, o0 + .06, -.16, -.04, fy + lo, fy + hi, DK); trimBox(along, at, out, o1 - .06, o1, -.16, -.04, fy + lo, fy + hi, DK);   // frame sides
          trimBox(along, at, out, o0, o1, -.16, -.04, fy + hi - .06, fy + hi, DK);                          // frame head
        }
      };
      for (let f = 0; f < NF; f++) {
        const fy = f * FH, oF = winOps(Wd, f === 0 ? [Wd * .25, Wd * .75] : []), oB = DF > D + .5 ? [] : winOps(Wd, f === 0 ? [Wd * .5] : []),
          o0 = winOps(D, f === 0 && sideDoor[0] ? [D * .35] : [], [hole[0] - .3, D]), o1 = winOps(D, f === 0 && sideDoor[1] ? [D * .35] : []);
        wall('v', 0, Wd, fy, FH, oF, F);                  // street front: two doors below
        wall('v', D - T, Wd, fy, FH, oB, F);              // back: a door to the alley (none on a deep lot: the solid block is behind)
        wall('u', 0, D, fy, FH, o0, F);                   // side with the stairs: no windows on the stairwell
        wall('u', Wd - T, D, fy, FH, o1, F);
        trim('v', 0, -1, Wd, fy, oF, f); if (!(DF > D + .5)) trim('v', D - T, 1, Wd, fy, oB, f);
        trim('u', 0, -1, D, fy, o0, f); trim('u', Wd - T, 1, D, fy, o1, f);
      }
      for (const [along, at, out, len] of [['v', 0, -1, Wd], ['v', D - T, 1, Wd], ['u', 0, -1, D], ['u', Wd - T, 1, D]]) {   // cornice on the parapet
        if (along === 'v' && at > 0 && DF > D + .5) continue; trimBox(along, at, out, -.2, len + .2, -.05, .22, RY + 1.05, RY + 1.22, C); trimBox(along, at, out, -.1, len + .1, -.02, .1, RY - .05, RY + .12, C); }
      for (const [along, at, len] of [['v', 0, Wd], ['v', D - T, Wd], ['u', 0, D], ['u', Wd - T, D]]) wall(along, at, len, RY, 1.05, [], F);   // roof parapet
      if (DF > D + .5) blk(D, DF, 0, Wd, 0, RY + .6, F, true, 2.6);   // the out-of-reach back of a deep lot stays a solid block
      const flight = (lane, fy, up) => { for (let i = 0; i < 12; i++) { const ua = up ? us - (i + 1) * .6 : us - run + i * .6, ub = ua + .6; blk(ua, ub, lane[0], lane[1], fy, fy + .3 * (i + 1), M.plaster2, true, 2.6); } };
      for (let f = 0; f < NF; f++) flight(f % 2 ? laneB : laneA, f * FH, !(f % 2));
      // floors (and the roof) with the stair hole over the flight that arrives there
      const slab = (y, ln) => { const parts = [[T, hole[0], T, Wd - T], [hole[1], D - T, T, Wd - T], [hole[0], hole[1], ln[1], Wd - T], [hole[0], hole[1], T, ln[0]]];
        for (const [u0, u1, v0, v1] of parts) { const nu = Math.max(1, Math.round((u1 - u0) / 4.5)), nv = Math.max(1, Math.round((v1 - v0) / 4.5));
          for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) blk(u0 + (u1 - u0) * i / nu, u0 + (u1 - u0) * (i + 1) / nu, v0 + (v1 - v0) * j / nv, v0 + (v1 - v0) * (j + 1) / nv, y - .3, y, MT.conc, true, 3); } };
      for (let f = 1; f <= NF; f++) slab(f * FH, (f - 1) % 2 ? laneB : laneA);
      blk(T, D - T, T, Wd - T, -.05, .02, MT.conc, false, 3);   // ground floor
      // rails along the open stair holes; the end where the next flight arrives stays open
      for (let f = 1; f <= NF; f++) { const y = f * FH, ln = (f - 1) % 2 ? laneB : laneA; blk(hole[0], hole[1], ln[1], ln[1] + .12, y, y + 1, MT.dark, true, 2, 'metal'); if ((f - 1) % 2) blk(hole[0] - .12, hole[0], ln[0], ln[1], y, y + 1, MT.dark, true, 2, 'metal'); }
      // inside: rooms and cover. Partitions with doorways split each floor (more in big floors); desks, crates and shelving
      // to fight around; lights under each slab
      const parts = D > 20 ? [D * .38, D * .7] : [D * .5];
      for (let f = 0; f < NF; f++) {
        const fy = f * FH, top = fy + FH - .3;
        parts.forEach((pu, k) => { if (f === 0 && k === 0) return;   // ground floor stays open at the front: the shop floor
          const v0 = T + 4.2, gapC = v0 + (Wd - T - v0) * (k % 2 ? .3 : .7); blk(pu, pu + .2, v0, gapC - .75, fy, top, M.plaster2); blk(pu, pu + .2, gapC + .75, Wd - T, fy, top, M.plaster2); blk(pu, pu + .2, gapC - .75, gapC + .75, fy + 2.3, top, M.plaster2); });
        if (Wd > 14 && f > 0) { const vm = Wd * .62, ua = parts[parts.length - 1] + .2, ud = ua + (D - T - ua) * .45; blk(ua, ud - .75, vm, vm + .2, fy, top, M.plaster2); blk(ud + .75, D - T, vm, vm + .2, fy, top, M.plaster2); blk(ud - .75, ud + .75, vm, vm + .2, fy + 2.3, top, M.plaster2); }   // a back room with its own door
        const nProps = Math.round(D * Wd / 70);
        for (let k = 0; k < nProps; k++) {
          const u = 1.8 + rnd() * (D - 4), v = T + 4.6 + rnd() * (Wd - T - 6), r = rnd();
          if (parts.some(pu => Math.abs(u - pu) < 1.6) || (u > hole[0] - 1 && v < T + 4.4)) continue;
          if (r < .35) blk(u, u + 1, v, v + 1, fy, fy + 1, crate, true, 1, 'wood');
          else if (r < .5 && f === 0) blk(u, u + .6, v, v + 3, fy, fy + 1.9, shelf, true, 1, 'metal');
          else if (r < .62) { blk(u, u + 1, v, v + 1, fy, fy + 1, crate, true, 1, 'wood'); blk(u + .1, u + .9, v + .1, v + .9, fy + 1, fy + 1.8, crate, true, 1, 'wood'); }
          else { blk(u, u + .8, v, v + 1.6, fy + .72, fy + .78, desk, true, 1, 'wood'); blk(u + .05, u + .75, v + .05, v + 1.55, fy, fy + .72, MT.dark, false); }
        }
        if (f === 0) blk(1.5, 2.3, Wd * .4, Wd * .6, 0, 1.05, desk, true, 1, 'wood');   // the shop counter by the front door
        for (const [lu, lv] of [[D * .22, Wd * .6], [D * .55, Wd * .6], [D * .8, Wd * .7], [D * .4, Wd * .3]]) blk(lu - .6, lu + .6, lv - .2, lv + .2, top - .06, top, MT.lamp, false, 1);
      }
      // merge each material's pieces into one mesh, remembering where every piece sits in it
      for (const [m, list] of byMat) {
        const geo = mergeGeometries(list.map(p => p.g)); if (!geo) continue; const mesh = new THREE.Mesh(geo, m); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
        const orig = geo.attributes.position.array.slice(); let at = 0;
        for (const p of list) { const n = p.g.attributes.position.count; W.pieces.push({ mesh, orig, s: at, n, box: p.box, a: p.a, b: p.b, dead: 0 }); at += n; p.g.dispose(); }
      }
      SP.open = SP.open || []; SP.open.push([b.x0, b.z0, b.x1, b.z1, RY]);
    }
  }

  /* ---- the edge of the playable area is a checkpoint line, not an invisible wall: concrete blocks and sandbags where streets leave the map ---- */
  {
    const o0 = OFF; OFF = false; const bag = new THREE.MeshStandardMaterial({ color: 0x7a6d4e, roughness: .95 }), B = W.bound;
    const line = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 2.7), alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, conc = i % 3 !== 2;
        const w = conc ? 2.3 : 2.0, h = conc ? 1.05 : .8, d = conc ? .6 : 1.0; put(alongX ? wbox(w, h, d, 2) : wbox(d, h, w, 2), conc ? MT.conc : bag, x, h / 2, z);
        if (!conc && i % 6 === 2) put(alongX ? wbox(1.6, .4, .8, 2) : wbox(.8, .4, 1.6, 2), bag, x, h + .2, z); } };
    line(-49, B.z0 + 1.2, 49, B.z0 + 1.2); line(-49, B.z1 - 1.2, 49, B.z1 - 1.2);
    for (const [za, zb] of [[-70.2, -53.8], [31.7, 48.2]]) { line(B.x0 + 1.2, za, B.x0 + 1.2, zb); line(B.x1 - 1.2, za, B.x1 - 1.2, zb); }
    OFF = o0;
  }

  /* ---- skyline past the edge of the map: rows of blocks (no collision, out of reach) so the city doesn't stop at a bare plain ---- */
  {
    const o0 = OFF; OFF = false; const facs = [MT.fac1, MT.fac2, MT.fac3, MT.fac4, MT.fac2], ground = MT.conc;
    const slab = (x0, z0, x1, z1) => put(wbox(x1 - x0, .2, z1 - z0, 6), ground, (x0 + x1) / 2, -.08, (z0 + z1) / 2);
    slab(-260, -300, -108, 300); slab(108, -300, 260, 300); slab(-108, -300, 108, -134); slab(-108, 134, 108, 300);
    // leave the avenue and the cross streets open, so they run on into the haze instead of ending at a wall
    const block = (cx, cz, w, d) => { if (Math.abs(cx) < 15 + w / 2 || Math.abs(cz + 62) < 6 + d / 2 || Math.abs(cz - 40) < 6 + d / 2) return; const h = 18 + rnd() * rnd() * 70; put(wbox(w, h, d, 3), facs[(rnd() * facs.length) | 0], cx, h / 2, cz); };
    for (let ring = 0; ring < 2; ring++) {
      const R0x = 116 + ring * 34, R0z = 142 + ring * 34;
      for (let z = -R0z; z <= R0z; z += 22 + rnd() * 8) { block(-R0x - rnd() * 8, z, 18 + rnd() * 10, 16 + rnd() * 6); block(R0x + rnd() * 8, z, 18 + rnd() * 10, 16 + rnd() * 6); }
      for (let x = -R0x + 20; x <= R0x - 20; x += 22 + rnd() * 8) { block(x, -R0z - rnd() * 8, 16 + rnd() * 6, 18 + rnd() * 10); block(x, R0z + rnd() * 8, 16 + rnd() * 6, 18 + rnd() * 10); }
    }
    OFF = o0;
  }

  /* ---- (the pedestrian bridge over the avenue is gone: its stairs blocked the sidewalks) ---- */
  const BZ = -18;

  /* ---- street furniture ---- */
  for (const s of [-1, 1]) {
    // guardrails at the curb, with gaps for crossing
    for (let i = 0; i < zCuts.length; i += 2) { const za = Math.max(zCuts[i], -125) + 2, zb = Math.min(zCuts[i + 1], 125) - 2; if (zb > za) railRun(s * (AV + .35), za, zb); }
    for (let z = -120; z <= 120; z += 26) if (!inCross(z) && !inCross(z + (s > 0 ? 13 : 0)) && Math.abs(z + (s > 0 ? 13 : 0) - BZ) > 5) streetLight(s * (AV + .9), z + (s > 0 ? 13 : 0), s);
    for (let z = -116; z <= 116; z += 30) if (!inCross(z) && Math.abs(z - BZ) > 6) { const px = s * (AV + SW - .6); pole(px, z); }
    for (let z = -110; z <= 110; z += 37) if (!inCross(z) && Math.abs(z - BZ) > 9) planter(s * (AV + SW - 1.7), z + 7 * s);
    for (const z of [-95, -30, 22, 75]) vending(s * (AV + SW - .5), z + s * 4, -s);
  }
  for (const c of CROSS) for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (sx === sz) trafficLight(sx * (AV + .8), c + sz * (CR + .8), -sx, 0);
  // wires: along each sidewalk between poles, and a few across the avenue
  for (const s of [-1, 1]) { const ps = poleTops.filter(p => Math.sign(p[0]) === s).sort((a, b) => a[1] - b[1]); for (let i = 0; i + 1 < ps.length; i++) if (Math.abs(ps[i + 1][1] - ps[i][1]) < 45) wireSpan(ps[i], ps[i + 1], [10.2, 10.2, 9.5], [[-.8, 0], [.8, 0], [.6, 0]]); }
  { const L = poleTops.filter(p => p[0] < 0), R = poleTops.filter(p => p[0] > 0); for (let i = 0; i < Math.min(L.length, R.length); i += 2) wireSpan(L[i], R[i], [10.2, 9.5], [[0, 0], [0, .3]]); }

  /* ---- cover on the avenue: stalled traffic, a bus, barriers ---- */
  const CC = [0xe9e9e9, 0x1e1f22, 0x8a8f96, 0x5b1e1e, 0x2f4a6b, 0xc9c3b0, 0x6b6f2f, 0xd4d0c8];
  const lanesS = [2.7, 7.9], lanesN = [-2.7, -7.9];
  for (const [zc, lane, ang, van] of [[-104, lanesS[0], 0, 0], [-97, lanesS[1], .08, 1], [-80, lanesN[0], -.05, 0], [-44, lanesS[0], .4, 0], [-37, lanesN[1], 0, 1], [-8, lanesS[1], -.1, 0],
    [8, lanesN[0], .12, 0], [16, lanesS[0], 0, 0], [24, lanesN[1], -.3, 1], [58, lanesS[1], 0, 0], [64, lanesN[0], .05, 0], [86, lanesS[0], -.6, 0], [101, lanesN[1], 0, 0], [110, lanesS[1], .2, 1]])
    car(lane, zc, ang + (lane > 0 ? 0 : Math.PI), pick(CC), !!van);
  for (const c of CROSS) for (const [x, ang] of [[38, Math.PI / 2], [-62, -Math.PI / 2 + .15], [72, Math.PI / 2 + .1]]) car(x, c + (rnd() - .5) * 6, ang, pick(CC));
  // city bus broadside across two lanes
  { const bx = 3.5, bz = 30, L = 10.5, Wd = 2.5, Hh = 3.1; SP.bus.push([bx, bz, L, Wd, Hh]); OFF = !VIS; put(wbox(Wd, Hh - .4, L, 2), MT.paintW, bx, .4 + (Hh - .4) / 2, bz);
    put(wbox(Wd + .02, 1.0, L - 1.2, 2), MT.glass, bx, 2.1, bz); put(wbox(Wd + .03, .25, L + .02, 2), new THREE.MeshStandardMaterial({ color: 0x2b7a4b, roughness: .5 }), bx, 1.1, bz);
    for (const wz of [-3.3, 3.6]) for (const sx of [-1, 1]) put(wcyl(.5, .5, .3, 14, 1).rotateZ(Math.PI / 2), MT.dark, bx + sx * 1.1, .5, bz + wz);
    solid(bx - Wd / 2, bz - L / 2, bx + Wd / 2, bz + L / 2, -1, Hh, 'metal'); rects.push([bx - Wd / 2, bz - L / 2, Wd, L, '#2b7a4b']); OFF = false; }
  for (const [x, z, al] of [[-6, -70, 'x'], [-3, -70, 'x'], [6.5, -12, 'z'], [-6.5, 50, 'z'], [0, 92, 'x'], [3, 92, 'x'], [-8, 104, 'x'], [9, 18, 'z']]) barrier(x, z, al);
  // map ends: barricades across the avenue and cross streets
  for (const zEnd of [BOUND.z0 - 1.5, BOUND.z1 + 1.5]) for (let x = -AV + 1.5; x < AV; x += 3.1) barrier(x, zEnd, 'x');
  for (const c of CROSS) for (const xEnd of [BOUND.x0 - 1.5, BOUND.x1 + 1.5]) for (let z = c - CR + 1.5; z < c + CR; z += 3.1) barrier(xEnd, z, 'z');

  /* ---- trees ---- */
  const uT = { value: 0 };
  {
    const leafM = new THREE.MeshStandardMaterial({ map: tx.leaf, alphaTest: .3, side: THREE.DoubleSide, roughness: .8 });
    leafM.onBeforeCompile = shd => { shd.uniforms.uTime = uT; shd.vertexShader = 'uniform float uTime;\n' + shd.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float ph=position.x*.4+position.z*.3; transformed.x+=sin(uTime*1.3+ph)*.05*max(0.,position.y-2.);'); };
    const cards = [];
    for (const [x, z] of trees) {
      const th = 2.8 + rnd(), base = W.parks.some(p => x > p[0] && x < p[2] && z > p[1] && z < p[3]) ? .012 : .7;
      put(wcyl(.1, .16, th, 8, 1.1), M.bark, x, base + th / 2, z); rayCyl.push({ x, z, r: .15, y0: 0, y1: base + th, m: 'wood' });
      for (let i = 0; i < 46; i++) {
        const a = rnd() * 6.28, y = rnd(), r = (1 - y * y) * 1.9 * (.5 + rnd() * .5), s = 1.3 + rnd() * .8;
        const g = new THREE.PlaneGeometry(s, s); const t = (rnd() * 4) | 0, uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (t % 2) * .5 + uv.getX(k) * .49, (t >> 1) * .5 + uv.getY(k) * .49);
        g.rotateX(rnd() * 3).rotateY(rnd() * 6.28).translate(x + Math.cos(a) * r, base + th + .6 + y * 2.6, z + Math.sin(a) * r);
        cards.push(g.toNonIndexed());
      }
    }
    if (cards.length) { const m = new THREE.Mesh(mergeGeometries(cards), leafM); m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  }

  /* ---- flush batches ---- */
  addQ(gq0.length ? mergeGeometries(gq0) : null, MT.glass); addQ(gq1.length ? mergeGeometries(gq1) : null, MT.glassLit);
  for (const [m, list] of batches) {
    const geos = list.filter(Boolean); if (!geos.length) continue;
    for (let i = 0; i < geos.length; i += 3000) {
      const g = mergeGeometries(geos.slice(i, i + 3000)); if (!g) continue;
      const mesh = new THREE.Mesh(g, m); const glow = m === MT.glass || m === MT.glassLit || m === MT.shop || m === MT.signV || m === MT.signH || m === MT.paintW || m === MT.paintY || m === MT.lamp;
      mesh.castShadow = !glow || m === MT.paintW && false; mesh.receiveShadow = true; scene.add(mesh);
    }
  }
  let hulkProto = null, mergeObjX = null;
  // the Blender-built city (golden-hour avenue): photo materials swapped in by name, repeated modules instanced, the rest merged per material
  if (A.cityGLB) {
    const root = A.cityGLB; root.updateMatrixWorld(true);
    const curb = mat('conc_d', 'conc_n', { color: 0xf0ede6 }), white = new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: .45, metalness: .1 });
    const byName = { M_fac1: MT.fac1, M_fac2: MT.fac2, M_fac3: MT.fac3, M_fac4: MT.fac4, M_plaster: MT.plaster, M_plaster2: MT.plaster2, M_brick: MT.brick, M_roof: MT.roof,
      M_conc: MT.conc, M_pave: MT.pave, M_curb: curb, M_glass: MT.glass, M_glass_lit: MT.glassLit, M_shopglass: MT.shop, M_lamp: MT.lamp, M_vend_front: MT.vend,
      M_dark: MT.dark, M_metal: MT.metal, M_rail: MT.rail, M_white: white, M_awn0: MT.awning[0], M_awn1: MT.awning[1], M_awn2: MT.awning[2], M_awn3: MT.awning[3], M_awn4: MT.awning[4] };
    const glowing = new Set([MT.glass, MT.glassLit, MT.shop, MT.lamp, MT.vend]), mats = new Map(), flipped = new Set();
    const pickMat = m => {
      const k = m.name || m.uuid; if (byName[k]) return byName[k];
      if (!mats.has(k)) {
        if (/^M_paint_/i.test(k) && !/taxi_lamp/i.test(k)) { m.roughness = Math.min(m.roughness ?? .4, .2); m.metalness = Math.max(m.metalness ?? .3, .48); m.envMapIntensity = 1.45; }
        else m.envMapIntensity = 1;
        mats.set(k, m);
      }
      return mats.get(k);
    };
    // the cars stay separate objects so they can be driven: P_<kind>_<paint>_<index of the car in the layout>
    // one mesh per material for a whole object (its own transform kept): a car goes from ~20 draw calls to a handful
    const mergeObj = o => {
      o.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(o.matrixWorld).invert(), by = new Map(), mx = new THREE.Matrix4(), keep = [];
      o.traverse(c => {
        if (!c.isMesh) return; if (!c.visible || Array.isArray(c.material) || c.material.vertexColors || c.isSkinnedMesh || c.isInstancedMesh) { keep.push(c); return; }
        const g = c.geometry.clone(); mx.multiplyMatrices(inv, c.matrixWorld); g.applyMatrix4(mx); g.morphAttributes = {};
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
        if (mx.determinant() < 0) { const I = g.index; for (let t = 0; t + 2 < I.count; t += 3) { const a = I.getX(t + 1); I.setX(t + 1, I.getX(t + 2)); I.setX(t + 2, a); } }   // a mirrored part keeps facing out
        if (!by.has(c.material)) by.set(c.material, { list: [], cast: false, recv: false }); const e = by.get(c.material); e.list.push(g); e.cast = e.cast || c.castShadow; e.recv = e.recv || c.receiveShadow;
      });
      const kept = keep.map(c => { c.updateMatrixWorld(true); const m = new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld); return [c, m]; });
      for (const c of [...o.children]) o.remove(c);
      for (const [m, e] of by) { const g = mergeGeometries(e.list); if (!g) continue; const ms = new THREE.Mesh(g, m); ms.castShadow = e.cast; ms.receiveShadow = e.recv; o.add(ms);
        // small details fade out with distance (lamps, plates, rims, the cabin seen through the glass); the tiny ones cast no shadow
        if (/head|tail|plate|lamp|rim/i.test(m.name || '')) { ms.userData.lod = 55; if (!/rim/i.test(m.name)) ms.castShadow = false; }
        else if (m.userData.cabin) ms.userData.lod = 32; }
      o.userData.lod = o.children.filter(c => c.userData.lod).map(c => [c, c.userData.lod]);
      for (const [c, m] of kept) { c.removeFromParent(); m.decompose(c.position, c.quaternion, c.scale); o.add(c); }
      return o;
    };
    mergeObjX = mergeObj;
    const carNodes = []; root.traverse(o => { const m = /^P_(SEDAN|HATCH|TAXI|MINIVAN)_.+_(\d+)$/.exec(o.name); if (m) carNodes.push([o, +m[2], m[1]]); });
    // cars get see-through windows, detailed cabin with turning steering wheel, independent 4-wheel steer/spin pivots, sprung chassis, headlights/taillights & boost exhaust
    const carGlass = new THREE.MeshStandardMaterial({ color: 0x31424c, roughness: .04, metalness: .3, transparent: true, opacity: .3, depthWrite: false, envMapIntensity: .8 });
    const crackTex = tex(128, (x, S) => {
      x.fillStyle = 'rgba(42,58,68,.52)'; x.fillRect(0, 0, S, S);
      x.strokeStyle = 'rgba(230,244,252,.9)'; x.lineWidth = 1.5;
      for (const [cx, cy] of [[S * .3, S * .45], [S * .72, S * .55]]) {
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * 6.283 + (i % 3) * .17;
          x.beginPath(); x.moveTo(cx, cy);
          x.lineTo(cx + Math.cos(a) * S * .22, cy + Math.sin(a + .11) * S * .22);
          x.lineTo(cx + Math.cos(a - .09) * S * .46, cy + Math.sin(a - .09) * S * .46);
          x.stroke();
        }
        for (const rr of [S * .08, S * .17, S * .28]) { x.beginPath(); x.arc(cx, cy, rr, 0, 6.283); x.stroke(); }
      }
    });
    const carGlassCracked = new THREE.MeshStandardMaterial({ map: crackTex, color: 0x9ab4c2, roughness: .22, metalness: .25, transparent: true, opacity: .68, depthWrite: false, envMapIntensity: .9 });
    const seatM = new THREE.MeshStandardMaterial({ color: 0x26282c, roughness: .88 }), dashM = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: .55, metalness: .25 });
    const dialM = new THREE.MeshStandardMaterial({ color: 0x11151a, emissive: 0x3dd6c6, emissiveIntensity: .55, roughness: .3 });
    seatM.userData.cabin = dashM.userData.cabin = dialM.userData.cabin = true;
    const wheelGeoSplit = (geo, mx) => {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(mx);
      const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, buckets = [[], [], [], []];
      for (let t = 0; t + 2 < P.count; t += 3) {
        const cx = (P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, cz = (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3;
        buckets[(cx > 0 ? 1 : 0) + (cz > 0 ? 2 : 0)].push(t);
      }
      return buckets.map(tris => {
        if (!tris.length) return null;
        const n = tris.length * 3, pa = new Float32Array(n * 3), na = new Float32Array(n * 3), ua = new Float32Array(n * 2);
        let k = 0;
        for (const t of tris) for (let j = 0; j < 3; j++, k++) {
          pa[k * 3] = P.getX(t + j); pa[k * 3 + 1] = P.getY(t + j); pa[k * 3 + 2] = P.getZ(t + j);
          if (N) { na[k * 3] = N.getX(t + j); na[k * 3 + 1] = N.getY(t + j); na[k * 3 + 2] = N.getZ(t + j); }
          if (U) { ua[k * 2] = U.getX(t + j); ua[k * 2 + 1] = U.getY(t + j); }
        }
        const out = new THREE.BufferGeometry();
        out.setAttribute('position', new THREE.BufferAttribute(pa, 3));
        out.setAttribute('normal', new THREE.BufferAttribute(na, 3));
        out.setAttribute('uv', new THREE.BufferAttribute(ua, 2));
        if (!N) out.computeVertexNormals();
        out.computeBoundingBox();
        return out;
      });
    };
    const hBeamGeo = new THREE.ConeGeometry(2.4, 15, 18, 1, true); hBeamGeo.rotateX(Math.PI / 2); hBeamGeo.translate(0, 0, -7.5);
    const hBeamMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying float vZ, vF; void main(){ vZ = clamp(-position.z / 15., 0., 1.); vec4 mv = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); vF = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying float vZ, vF; void main(){ float a = .14 * pow(1. - vZ, 1.55) * smoothstep(0., .06, vZ) * (.35 + .65 * vF); gl_FragColor = vec4(vec3(1., .93, .78) * a, 1.); }'
    });
    const hPoolTex = tex(128, (x, S) => {
      const g = x.createRadialGradient(S * .5, S * .86, S * .03, S * .5, S * .46, S * .5);
      g.addColorStop(0, 'rgba(255,244,214,.95)'); g.addColorStop(.38, 'rgba(255,230,175,.42)'); g.addColorStop(.75, 'rgba(255,210,130,.1)'); g.addColorStop(1, 'rgba(255,200,120,0)');
      x.fillStyle = g; x.fillRect(0, 0, S, S);
    });
    const hPoolGeo = new THREE.PlaneGeometry(13, 24).rotateX(-Math.PI / 2); hPoolGeo.translate(0, .035, -13.5);
    const hPoolMat = new THREE.MeshBasicMaterial({ map: hPoolTex, color: new THREE.Color(.85, .78, .62), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, fog: false });
    const boostConeGeo = new THREE.ConeGeometry(.12, .78, 10, 1, true); boostConeGeo.rotateX(Math.PI / 2); boostConeGeo.translate(0, 0, .39);
    const boostMat = new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const makeCabin = minivan => {
      const g = new THREE.Group(), add = (geo, m, x, y, z, rx = 0) => { const ms = new THREE.Mesh(geo, m); ms.position.set(x, y, z); ms.rotation.x = rx; ms.castShadow = false; ms.receiveShadow = true; g.add(ms); return ms; };
      for (const x of [-.4, .4]) { add(new THREE.BoxGeometry(.5, .14, .5), seatM, x, .52, -.02); add(new THREE.BoxGeometry(.5, .62, .12), seatM, x, .92, .27, -.15); add(new THREE.BoxGeometry(.26, .16, .1), seatM, x, 1.26, .33, -.15); }
      add(new THREE.BoxGeometry(1.45, .14, .5), seatM, 0, .52, 1.0); add(new THREE.BoxGeometry(1.45, .56, .12), seatM, 0, .9, 1.3, -.12);
      add(new THREE.BoxGeometry(1.52, .16, .48), dashM, 0, 1.0, -.98);
      add(new THREE.BoxGeometry(.42, .11, .16), dashM, .4, 1.07, -.88); // instrument binnacle hood
      add(new THREE.PlaneGeometry(.34, .09), dialM, .4, 1.065, -.798, -.18);
      add(new THREE.BoxGeometry(.18, .06, .03), dashM, 0, 1.34, -.72); // rearview mirror
      add(new THREE.BoxGeometry(.16, .18, .65), dashM, 0, .62, -.35);
      add(new THREE.CylinderGeometry(.028, .036, .3, 6), dashM, .4, 1.03, -.74, -1.15);
      if (minivan) g.scale.set(1.05, 1.14, 1.1);
      return g;
    };
    const steerWheelGeo = (() => {
      const ring = new THREE.TorusGeometry(.17, .024, 8, 20), hub = new THREE.CylinderGeometry(.045, .045, .03, 10).rotateX(Math.PI / 2);
      const sp1 = new THREE.BoxGeometry(.31, .026, .02), sp2 = new THREE.BoxGeometry(.028, .15, .02).translate(0, -.075, 0);
      return mergeGeometries([ring, hub, sp1, sp2]);
    })();
    for (const [o, i, kind] of carNodes) {
      o.removeFromParent();
      o.traverse(c => { if (c.isMesh) { c.material = c.material && c.material.name === 'M_glass' ? carGlass : pickMat(c.material); c.castShadow = c.receiveShadow = true; if (c.material === carGlass) c.castShadow = false; } });
      if (kind === 'SEDAN' && !hulkProto) hulkProto = o.clone(true);
      const c = W.cars[i]; if (!c) continue;
      // Split 4 wheels (tyre + rim) and per-car dynamic head/tail lamp materials
      o.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(o.matrixWorld).invert(), mx = new THREE.Matrix4();
      const tyreQ = [null, null, null, null], rimQ = [null, null, null, null];
      let tyreMat = MT.dark, rimMat = MT.metal, headMat = null, tailMat = null;
      const toRemove = [];
      o.traverse(m => {
        if (!m.isMesh || !m.material) return;
        const mn = m.material.name || '';
        if (mn === 'M_tyre' || mn === 'M_rim') {
          mx.multiplyMatrices(inv, m.matrixWorld);
          const parts = wheelGeoSplit(m.geometry, mx);
          if (mn === 'M_tyre') { tyreMat = m.material; parts.forEach((p, q) => { if (p) tyreQ[q] = p; }); }
          else { rimMat = m.material; parts.forEach((p, q) => { if (p) rimQ[q] = p; }); }
          toRemove.push(m);
        } else if (mn === 'M_head') {
          if (!headMat) { headMat = m.material.clone(); headMat.name = 'M_head'; headMat.emissive = new THREE.Color(0xfff1d6); headMat.emissiveIntensity = 0; }
          m.material = headMat;
        } else if (mn === 'M_tail') {
          if (!tailMat) { tailMat = m.material.clone(); tailMat.name = 'M_tail'; tailMat.emissive = new THREE.Color(0xff1e10); tailMat.emissiveIntensity = 0; }
          m.material = tailMat;
        }
      });
      for (const m of toRemove) m.removeFromParent();
      const chassis = new THREE.Group();
      for (const ch of [...o.children]) { o.remove(ch); chassis.add(ch); }
      chassis.add(makeCabin(kind === 'MINIVAN'));
      mergeObj(chassis);
      let glassMesh = null;
      chassis.traverse(m => { if (m.isMesh && m.material === carGlass) glassMesh = m; });
      const sw = new THREE.Mesh(steerWheelGeo, dashM);
      sw.position.set(.4 * (kind === 'MINIVAN' ? 1.05 : 1), 1.09 * (kind === 'MINIVAN' ? 1.14 : 1), -.58 * (kind === 'MINIVAN' ? 1.1 : 1));
      sw.rotation.x = -.38; sw.userData.lod = 32; chassis.add(sw);
      // Volumetric headlight beams + projected ground pool & twin boost exhaust flames attached to chassis (zero dynamic SpotLight cost!)
      const beams = new THREE.Group(); beams.visible = false;
      const hz = kind === 'HATCH' ? -2.16 : kind === 'MINIVAN' ? -2.36 : -2.31, hy = kind === 'MINIVAN' ? .74 : .64;
      for (const sx of [-.62, .62]) { const bm = new THREE.Mesh(hBeamGeo, hBeamMat); bm.position.set(sx, hy, hz); bm.rotation.x = -.045; beams.add(bm); }
      const gpMesh = new THREE.Mesh(hPoolGeo, hPoolMat); gpMesh.position.set(0, 0, hz + 1.2); beams.add(gpMesh);
      chassis.add(beams);
      const boostFlames = new THREE.Group(); boostFlames.visible = false;
      const tz = kind === 'HATCH' ? 2.04 : kind === 'MINIVAN' ? 2.38 : 2.33;
      for (const sx of [-.52, .52]) { const bf = new THREE.Mesh(boostConeGeo, boostMat); bf.position.set(sx, .27, tz); boostFlames.add(bf); }
      chassis.add(boostFlames);
      o.add(chassis);
      // Assemble 4 independent wheel steer & spin pivots
      const wheels = [];
      for (let q = 0; q < 4; q++) {
        const tg = tyreQ[q]; if (!tg) continue;
        const bb = tg.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, cz = (bb.min.z + bb.max.z) / 2, rad = Math.max(.24, (bb.max.y - bb.min.y) / 2);
        tg.translate(-cx, -cy, -cz);
        const steerG = new THREE.Group(); steerG.position.set(cx, cy, cz);
        const spinG = new THREE.Group(); steerG.add(spinG);
        const tm = new THREE.Mesh(tg, tyreMat); tm.castShadow = tm.receiveShadow = true; spinG.add(tm);
        let rm = null;
        if (rimQ[q]) { rimQ[q].translate(-cx, -cy, -cz); rm = new THREE.Mesh(rimQ[q], rimMat); rm.castShadow = false; rm.receiveShadow = true; rm.userData.lod = 55; spinG.add(rm); }
        else { rm = new THREE.Mesh(new THREE.CylinderGeometry(rad * .62, rad * .62, .18, 12).rotateZ(Math.PI / 2), rimMat); spinG.add(rm); }
        o.add(steerG);
        wheels.push({ steer: steerG, spin: spinG, front: cz < 0, rad, x: cx, y: cy, z: cz, rm, tm });
      }
      o.userData.lod = [...(chassis.userData.lod || []), [sw, 32], ...wheels.filter(w => w.rm).map(w => [w.rm, 55])];
      c.obj = o; c.kind = kind;
      o.userData.rig = { chassis, wheels, steerWheel: sw, headMat, tailMat, beams, boostFlames, hz, hy, tz, glassMesh, carGlass, carGlassCracked };
      o.userData.mats = []; o.traverse(m => { if (m.isMesh && m.material !== hBeamMat && m.material !== hPoolMat && m.material !== boostMat) o.userData.mats.push([m, m.material]); });
      o.position.set(c.x, 0, c.z); o.rotation.set(0, c.yaw, 0); o.scale.set(1, 1, 1); scene.add(o);
    }
    // props a car can smash through: jersey barriers, sandbags, barbed wire, guardrails, street and traffic lights, vending
    // machines. Each is tied to the collision boxes / circles it stands on. Identical props are drawn as one InstancedMesh
    // (few draw calls); a prop that gets hit is hidden there and its own copy is put in the scene to fly or topple.
    W.breaks = [];
    const flipUV = g => { if (flipped.has(g)) return; flipped.add(g); const uv = g.attributes.uv; if (uv) for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); };
    const TALL = { light: 1, tl: 1 }, BOXT = { vend: 2.2 };
    const linkBreak = (obj, bb, kind) => {
      const rec = { id: W.breaks.length, obj, kind, boxes: [], circles: [], broken: 0, x: (bb.min.x + bb.max.x) / 2, z: (bb.min.z + bb.max.z) / 2, pivot: new V3((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2), slots: [] }, area = (bb.max.x - bb.min.x + .4) * (bb.max.z - bb.min.z + .4);
      obj.userData.home = [obj.position.clone(), obj.quaternion.clone(), obj.scale.clone()];
      if (TALL[kind]) { for (const c of circles) if (c.x > bb.min.x - .3 && c.x < bb.max.x + .3 && c.z > bb.min.z - .3 && c.z < bb.max.z + .3) { rec.circles.push(c); c.brk = rec; } for (const c of rayCyl) if (c.x > bb.min.x - .3 && c.x < bb.max.x + .3 && c.z > bb.min.z - .3 && c.z < bb.max.z + .3) rec.circles.push(c); }
      else for (const b of boxes.slice()) if (b.t >= .3 && b.t < (BOXT[kind] || 1.6) && b.b < .2 && b.x0 < bb.max.x + .1 && b.x1 > bb.min.x - .1 && b.z0 < bb.max.z + .1 && b.z1 > bb.min.z - .1) {
        let bx = b;
        if ((b.x1 - b.x0) * (b.z1 - b.z0) >= area * 1.6 + .5) {   // one long box under a whole line of sandbags: give this piece its own box
          if (kind === 'bar' || kind === 'rail' || kind === 'vend') continue;
          bx = solid(Math.max(b.x0, bb.min.x - .05), Math.max(b.z0, bb.min.z - .05), Math.min(b.x1, bb.max.x + .05), Math.min(b.z1, bb.max.z + .05), b.b, b.t, b.m, rayBoxes.includes(b)); bigBoxes.add(b);
        }
        rec.boxes.push(bx); (bx.brk || (bx.brk = [])).push(rec);
      }
      if (!rec.boxes.length && !rec.circles.length) { if (kind === 'wire') rec.soft = true; else { scene.add(obj); return; } }
      W.breaks.push(rec); return rec;
    };
    const bigBoxes = new Set(), inst = new Map();
    const KIND = [[/^P_BAR(?![A-Za-z])/, 'bar'], [/^M_SANDS(?![A-Za-z])/, 'sand'], [/^M_WIRE(?![A-Za-z])/, 'wire'], [/^P_LIGHT(?![A-Za-z])/, 'light'], [/^P_TL(?![A-Za-z])/, 'tl'], [/^P_VEND(?![A-Za-z])/, 'vend']];
    const kindOf = n => { for (const [re, k] of KIND) if (re.test(n)) return k; return null; };
    const brk = []; root.traverse(o => { if (kindOf(o.name) && !brk.some(q => { for (let p = o.parent; p; p = p.parent) if (p === q) return true; return false; })) brk.push(o); });
    for (const o of brk) {
      const bb = new THREE.Box3().setFromObject(o), mw = o.matrixWorld.clone(); o.removeFromParent(); mw.decompose(o.position, o.quaternion, o.scale); o.updateMatrixWorld(true);
      o.traverse(c => { if (c.isMesh) { flipUV(c.geometry); c.material = pickMat(c.material); c.castShadow = c.receiveShadow = true; } });
      const rec = linkBreak(o, bb, kindOf(o.name)); if (!rec) continue;
      o.traverse(c => { if (!c.isMesh) return; const k = c.geometry.uuid + '|' + c.material.uuid; if (!inst.has(k)) inst.set(k, { g: c.geometry, m: c.material, list: [] }); const e = inst.get(k); rec.slots.push([e, e.list.length]); e.list.push(c.matrixWorld.clone()); });
    }
    for (const e of inst.values()) {
      const im = new THREE.InstancedMesh(e.g, e.m, e.list.length); e.list.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = e.list.length < 60; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); e.im = im;
    }
    const Z = new THREE.Matrix4().makeScale(0, 0, 0);
    W.propShow = (rec, loose) => {   // loose: hide the instanced copy and put the prop's own object in the scene (to animate); else back to the instances
      for (const [e, i] of rec.slots) { e.im.setMatrixAt(i, loose ? Z : e.list[i]); e.im.instanceMatrix.needsUpdate = true; }
      if (loose) { if (!rec.obj.parent) scene.add(rec.obj); } else { if (!rec.own) rec.obj.removeFromParent(); const h = rec.obj.userData.home; rec.obj.position.copy(h[0]); rec.obj.quaternion.copy(h[1]); rec.obj.scale.copy(h[2]); }
    };
    for (const b of bigBoxes) for (const L of [boxes, rayBoxes]) { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); }
    // the guardrails come as one node: cut it into one piece per rail run
    const railNode = root.getObjectByName('PROP_rails');
    if (railNode && SP.rail.length) {
      const R = SP.rail.map(([x0, z0, x1, z1]) => [Math.min(x0, x1) - .35, Math.min(z0, z1) - .35, Math.max(x0, x1) + .35, Math.max(z0, z1) + .35]), parts = R.map(() => []), rest = [];
      railNode.traverse(c => {
        if (!c.isMesh) return; const g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()); g.applyMatrix4(c.matrixWorld); flipped.delete(g); flipUV(g);
        const P = g.attributes.position, m = pickMat(c.material), pick = R.map(() => []), left = [];
        for (let t = 0; t + 2 < P.count; t += 3) { const x = (P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, z = (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3; const k = R.findIndex(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]); (k >= 0 ? pick[k] : left).push(t); }
        const sub = ts => { const o = new THREE.BufferGeometry(); for (const [n, A] of Object.entries(g.attributes)) { const arr = new Float32Array(ts.length * 3 * A.itemSize); ts.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let q = 0; q < A.itemSize; q++) arr[(j * 3 + v) * A.itemSize + q] = A.array[(t + v) * A.itemSize + q]; }); o.setAttribute(n, new THREE.BufferAttribute(arr, A.itemSize)); } return o; };
        pick.forEach((ts, k) => { if (ts.length) parts[k].push([sub(ts), m]); }); if (left.length) rest.push([sub(left), m]);
      });
      railNode.removeFromParent();
      parts.forEach((list, k) => { if (!list.length) return; const grp = new THREE.Group(), bb = new THREE.Box3(); for (const [g, m] of list) { g.computeBoundingBox(); bb.union(g.boundingBox); }
        const ctr = bb.getCenter(new V3()); ctr.y = 0; for (const [g, m] of list) { g.translate(-ctr.x, 0, -ctr.z); const ms = new THREE.Mesh(g, m); ms.castShadow = true; ms.receiveShadow = true; grp.add(ms); } grp.position.copy(ctr); scene.add(grp); const r = linkBreak(grp, bb, 'rail'); if (r) r.own = true; });
      for (const [g, m] of rest) { const ms = new THREE.Mesh(g, m); ms.receiveShadow = true; scene.add(ms); }
    }
    { const br = root.getObjectByName('BRIDGE'); if (br) br.removeFromParent();
      const st = root.getObjectByName('STAIRS');
      if (st) st.traverse(o => { if (!o.isMesh) return; const ng = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); ng.applyMatrix4(o.matrixWorld); const Pp = ng.attributes.position, keep = [];
        for (let t = 0; t + 2 < Pp.count; t += 3) { const x = (Pp.getX(t) + Pp.getX(t + 1) + Pp.getX(t + 2)) / 3, z = (Pp.getZ(t) + Pp.getZ(t + 1) + Pp.getZ(t + 2)) / 3; if (Math.abs(x) < 17 && z > -27 && z < -9) continue; keep.push(t); }
        const sub = new THREE.BufferGeometry(); for (const [n, A] of Object.entries(ng.attributes)) { const arr = new Float32Array(keep.length * 3 * A.itemSize); keep.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let q = 0; q < A.itemSize; q++) arr[(j * 3 + v) * A.itemSize + q] = A.array[(t + v) * A.itemSize + q]; }); sub.setAttribute(n, new THREE.BufferAttribute(arr, A.itemSize)); }
        o.geometry = sub; o.matrixWorld.identity(); }); }
    // the walk-in buildings replace the Blender ones on their lots: drop those walls, windows, balconies and signs
    const OPEN = SP.open || [];
    const _oa = new V3(), _ob = new V3(), _oc = new V3(), _od = new V3(), _on = new V3();
    const inLot = (x, z, px, pz) => OPEN.some(r => x > r[0] - px && x < r[2] + px && z > r[1] - pz && z < r[3] + pz);
    if (OPEN.length) {
      const drop = [];
      root.traverse(o => {
        if (!o.isMesh) return; for (let p = o; p; p = p.parent) if (/^PREVIEW/.test(p.name)) return;
        const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox.clone().applyMatrix4(o.matrixWorld), c = bb.getCenter(new V3()), sz = bb.getSize(new V3());
        if (!OPEN.some(r => bb.max.x > r[0] - 2 && bb.min.x < r[2] + 2 && bb.max.z > r[1] - 2 && bb.min.z < r[3] + 2)) return;
        if (Math.max(sz.x, sz.z) < 8) { if (inLot(c.x, c.z, 1.7, .3)) drop.push(o); return; }   // a window module, balcony or sign
        // a building or street mesh: keep the triangles outside the lot (sidewalk, curb), drop what stands in front of the facade
        const ng = g.index ? g.toNonIndexed() : g.clone(); ng.applyMatrix4(o.matrixWorld); const Pp = ng.attributes.position, keep = [];
        for (let t = 0; t + 2 < Pp.count; t += 3) { const x = (Pp.getX(t) + Pp.getX(t + 1) + Pp.getX(t + 2)) / 3, y = (Pp.getY(t) + Pp.getY(t + 1) + Pp.getY(t + 2)) / 3, z = (Pp.getZ(t) + Pp.getZ(t + 1) + Pp.getZ(t + 2)) / 3;
          if (inLot(x, z, -.2, -.2)) continue;   // well inside the lot: the old building
          if (inLot(x, z, .05, .05)) {   // on the lot's edge: the old building's outer wall goes, but a neighbour's wall on the same line
            // faces the lot and stays (a taller tower next door would otherwise stand open above the walk-in roof)
            _oa.fromBufferAttribute(Pp, t); _ob.fromBufferAttribute(Pp, t + 1); _oc.fromBufferAttribute(Pp, t + 2); _on.subVectors(_ob, _oa).cross(_od.subVectors(_oc, _oa));
            const r = OPEN.find(r => x > r[0] - .05 && x < r[2] + .05 && z > r[1] - .05 && z < r[3] + .05);
            if (_on.x * (x - (r[0] + r[2]) / 2) + _on.z * (z - (r[1] + r[3]) / 2) >= 0 || Math.abs(_on.y) > Math.hypot(_on.x, _on.z)) continue; keep.push(t); continue; }
          if (y > .3 && inLot(x, z, 1.6, .05)) continue; keep.push(t); }
        if (keep.length * 3 === Pp.count) return;
        const sub = new THREE.BufferGeometry(); for (const [n, A] of Object.entries(ng.attributes)) { const arr = new Float32Array(keep.length * 3 * A.itemSize); keep.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let q = 0; q < A.itemSize; q++) arr[(j * 3 + v) * A.itemSize + q] = A.array[(t + v) * A.itemSize + q]; }); sub.setAttribute(n, new THREE.BufferAttribute(arr, A.itemSize)); }
        o.geometry = sub; o.matrixWorld.identity();
      });
      for (const o of drop) o.removeFromParent();
    }
    // the bus was a closed shell with its glass laid flat on the paint, so see-through glass only showed paint: cut the openings and fit a cabin behind them
    const busCabin = [];
    {
      const found = []; root.traverse(o => { if (o.isMesh && o.material && o.material.name === 'M_paint_bus') found.push(o); });
      for (const o of found) {
        const gm = o.parent && o.parent.children.find(c => c.isMesh && c.material && c.material.name === 'M_glass'); if (!gm || !gm.geometry.index) continue;
        const GP = gm.geometry.attributes.position, gi = gm.geometry.index, holes = [];
        for (let q = 0; q + 5 < gi.count; q += 6) { const mn = new V3(1e9, 1e9, 1e9), mx = new V3(-1e9, -1e9, -1e9);
          for (let k = 0; k < 6; k++) { const p = new V3().fromBufferAttribute(GP, gi.getX(q + k)); mn.min(p); mx.max(p); }
          if (mx.x - mn.x < .03) holes.push(['x', Math.sign(mn.x), mn.z, mx.z, mn.y, mx.y]); else if (mx.z - mn.z < .03) holes.push(['z', Math.sign(mn.z), mn.x, mx.x, mn.y, mx.y]); }
        const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), P = src.attributes.position; src.computeBoundingBox();
        const X = src.boundingBox.max.x, Z = src.boundingBox.max.z, onX = i => Math.abs(Math.abs(P.getX(i)) - X) < .004, onZ = i => Math.abs(Math.abs(P.getZ(i)) - Z) < .004;
        let y0 = 1e9, y1 = -1e9; const arch = new Map(), sill = new Map();
        for (let i = 0; i < P.count; i++) { if (onX(i)) { y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); } }
        for (let i = 0; i < P.count; i++) if (onZ(i)) { const x = +P.getX(i).toFixed(3), y = P.getY(i); if (y > y1 - .001) arch.set(x, y); if (y < y0 + .001) sill.set(x, y); }
        const out = { p: [], n: [], u: [] }, ins = { p: [], n: [], c: [] }, tmp = [new V3(), new V3(), new V3()], nn = new V3(), e1 = new V3(), e2 = new V3();
        const tri = (a, b, c, N, col) => {   // one outside triangle facing N, and its twin on the inside, 3 cm in, facing back
          e1.subVectors(b, a); e2.subVectors(c, a); if (nn.crossVectors(e1, e2).dot(N) < 0) { const t = b; b = c; c = t; }
          for (const v of [a, b, c]) { out.p.push(v.x, v.y, v.z); out.n.push(N.x, N.y, N.z); out.u.push(v.x + v.z, v.y); }
          for (const v of [a, c, b]) { ins.p.push(v.x - N.x * .03, v.y - N.y * .03, v.z - N.z * .03); ins.n.push(-N.x, -N.y, -N.z); ins.c.push(...col); }
        };
        const WALL = [.62, .64, .66];
        const panel = (ax, s, U0, U1, V0, V1) => {   // a flat wall with its window openings left out, cut on a grid through the openings' edges
          const hs = holes.filter(h => h[0] === ax && h[1] === s), us = new Set([U0, U1]), vs = new Set([V0, V1]);
          for (const h of hs) { us.add(Math.max(U0, Math.min(U1, h[2]))); us.add(Math.max(U0, Math.min(U1, h[3]))); vs.add(Math.max(V0, Math.min(V1, h[4]))); vs.add(Math.max(V0, Math.min(V1, h[5]))); }
          const U = [...us].sort((a, b) => a - b), Vv = [...vs].sort((a, b) => a - b), N = ax === 'x' ? new V3(s, 0, 0) : new V3(0, 0, s), pos = (u, v) => ax === 'x' ? new V3(s * X, v, u) : new V3(u, v, s * Z);
          for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j + 1 < Vv.length; j++) {
            const cu = (U[i] + U[i + 1]) / 2, cv = (Vv[j] + Vv[j + 1]) / 2; if (U[i + 1] - U[i] < 1e-4 || Vv[j + 1] - Vv[j] < 1e-4) continue;
            if (hs.some(h => cu > h[2] && cu < h[3] && cv > h[4] && cv < h[5])) continue;
            const a = pos(U[i], Vv[j]), b = pos(U[i + 1], Vv[j]), c = pos(U[i + 1], Vv[j + 1]), d = pos(U[i], Vv[j + 1]); tri(a, b, c, N, WALL); tri(a, c, d, N, WALL);
          }
        };
        for (const s of [1, -1]) { panel('x', s, -Z, Z, y0, y1); panel('z', s, -X, X, y0, y1);
          const N = new V3(0, 0, s);   // the end's rounded top and bevelled foot, as fans
          for (const [M, yb] of [[arch, y1], [sill, y0]]) { const pts = [...M.entries()].sort((a, b) => a[0] - b[0]); for (let i = 0; i + 1 < pts.length; i++) tri(new V3(0, yb, s * Z), new V3(pts[i][0], pts[i][1], s * Z), new V3(pts[i + 1][0], pts[i + 1][1], s * Z), N, WALL); } }
        // keep everything of the old shell but its flat sides and ends
        const keep = { p: [], n: [], u: [] }, SN = src.attributes.normal, SU = src.attributes.uv;
        for (let t = 0; t + 2 < P.count; t += 3) { if ((onX(t) && onX(t + 1) && onX(t + 2)) || (onZ(t) && onZ(t + 1) && onZ(t + 2))) continue;
          for (let v = t; v < t + 3; v++) { keep.p.push(P.getX(v), P.getY(v), P.getZ(v)); keep.n.push(SN.getX(v), SN.getY(v), SN.getZ(v)); keep.u.push(SU ? SU.getX(v) : 0, SU ? SU.getY(v) : 0); } }
        const ng = new THREE.BufferGeometry();
        ng.setAttribute('position', new THREE.Float32BufferAttribute([...keep.p, ...out.p], 3)); ng.setAttribute('normal', new THREE.Float32BufferAttribute([...keep.n, ...out.n], 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute([...keep.u, ...out.u], 2));
        o.geometry = ng;
        // the cabin: floor, ceiling, and rows of seats facing the front (-z), none in front of the doors
        const parts = [], col = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
        const slab = (w, h, d, x, y, z, c) => parts.push(col(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c));
        slab(2 * X - .08, .04, 2 * Z - .08, 0, y0 + .1, 0, [.22, .22, .23]); slab(2 * X - .08, .04, 2 * Z - .08, 0, y1 + .12, 0, [.78, .78, .76]);
        const doors = holes.filter(h => h[0] === 'x' && h[4] < y0 + .2);
        for (let z = -Z + 1.3; z < Z - .5; z += .82) for (const sx of [1, -1]) {
          if (doors.some(h => sx === h[1] && z > h[2] - .45 && z < h[3] + .5)) continue;
          const x = sx * (X - .52); slab(.86, .1, .44, x, y0 + .5, z, [.16, .2, .34]); slab(.86, .62, .08, x, y0 + .82, z + .24, [.16, .2, .34]); slab(.06, .06, .5, x - sx * .45, y0 + .78, z, [.55, .56, .58]);
        }
        for (let z = -Z + 1.2; z < Z - .4; z += 2.4) slab(.04, y1 - y0, .04, X - 1.02, (y0 + y1) / 2 + .1, z, [.75, .72, .3]);   // handrails by the aisle
        const sg = new THREE.BufferGeometry();
        sg.setAttribute('position', new THREE.Float32BufferAttribute(ins.p, 3)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(ins.n, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(ins.p.length / 3 * 2).fill(0), 2)); sg.setAttribute('color', new THREE.Float32BufferAttribute(ins.c, 3));
        sg.setIndex([...Array(ins.p.length / 3).keys()]); parts.push(sg);
        const cab = mergeGeometries(parts); if (cab) busCabin.push(cab.applyMatrix4(o.matrixWorld));
      }
    }
    /* the two shelled buildings, rebuilt here instead of the Blender ones (whose gutted ground floor read as a black hole): a slope of
       rubble from the street over the collapsed front, the first-floor slab fallen onto the ground floor, a broken upper floor with
       rebar hanging off its edge, walls with torn tops and empty windows. It follows the colliders laid above, plus colliders for the walls */
    { const drop = []; root.traverse(o => { if (/^RUIN_/.test(o.name || '')) drop.push(o); }); for (const o of drop) o.parent && o.parent.remove(o); }
    const ruinGeo = new Map(), ruinAdd = (m, g) => { if (!ruinGeo.has(m)) ruinGeo.set(m, []); ruinGeo.get(m).push(g); };
    const worldUV = (g, sc) => { const P = g.attributes.position, N = g.attributes.normal, uv = new Float32Array(P.count * 2);   // texture laid by world position, so pieces meet seamlessly
      for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny >= nx && ny >= nz) { uv[i * 2] = x / sc; uv[i * 2 + 1] = z / sc; } else if (nx >= nz) { uv[i * 2] = z / sc; uv[i * 2 + 1] = y / sc; } else { uv[i * 2] = x / sc; uv[i * 2 + 1] = y / sc; } }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
    const flipTris = g => { if (g.index) { const I = g.index.array; for (let t = 0; t + 2 < I.length; t += 3) { const k = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = k; } return; }
      for (const A of Object.values(g.attributes)) { const n = A.itemSize, a = A.array; for (let t = 0; t + 2 < A.count; t += 3) for (let q = 0; q < n; q++) { const k = a[(t + 1) * n + q]; a[(t + 1) * n + q] = a[(t + 2) * n + q]; a[(t + 2) * n + q] = k; } } };
    const rubM = MT.conc.clone(); rubM.color.setHex(0xcfc6ba);
    const rustM = new THREE.MeshStandardMaterial({ color: 0x5b3c28, roughness: .75, metalness: .35 }), brickM = new THREE.MeshStandardMaterial({ color: 0x8a4a36, roughness: .9 });
    const chunks = [], rebars = [], bricks = [];   // [x, y, z, sx, sy, sz, rx, ry, rz]
    (SP.ruin || []).forEach(([x0r, z0r, x1r, z1r, hB, fx, ix, fName, fS], ri) => {
      let sd = 4242 + ri * 1009; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const D = Math.abs((ix > 0 ? x1r : x0r) - fx), z0 = z0r, z1 = z1r, zm = (z0 + z1) / 2, X = a => fx + ix * a, FM = MT[fName] || MT.plaster, top = Math.min(hB, 13);
      const FMv = FM.clone(); FMv.vertexColors = true;   // the wall material, darkened per vertex for soot and grime
      // ground: a heightfield laid in (a, z), a measured in from the street face
      const field = (a0, a1, za, zb, step, hf) => { const na = Math.max(2, Math.ceil((a1 - a0) / step)), nz = Math.max(2, Math.ceil((zb - za) / step)), pos = [], idx = [];
        for (let j = 0; j <= nz; j++) for (let i = 0; i <= na; i++) { const a = a0 + (a1 - a0) * i / na, z = za + (zb - za) * j / nz; pos.push(X(a), hf(a, z), z); }
        for (let j = 0; j < nz; j++) for (let i = 0; i < na; i++) { const k = j * (na + 1) + i, A = k, B = k + 1, C = k + na + 1, Dd = C + 1; if (ix > 0) idx.push(A, C, B, B, C, Dd); else idx.push(A, B, C, B, Dd, C); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return worldUV(g, 2.6); };
      const nz2 = () => (rn() - .5);
      const slope = (a, z) => { const e = Math.min(1, Math.min(z - z0, z1 - z) / 1.4), base = a < 0 ? Math.max(0, (a + 1.6) / 1.6) * .35 : Math.min(3.72, .45 * a + .33); return Math.max(0, base * (.55 + .45 * e) + nz2() * .14 + Math.sin(a * 2.1 + z * 1.3) * .08 + (a > 7.6 ? .1 : 0)); };
      ruinAdd(rubM, field(-1.6, 8.4, z0 + .25, z1 - .25, .55, slope));
      ruinAdd(rubM, field(8, D - .3, z0 + .3, z1 - .3, .8, (a, z) => 3.62 + Math.max(0, nz2()) * .12));                 // the fallen first floor lying on the ground floor
      ruinAdd(rubM, field(7.8, 12.3, z0 + .5, zm, .5, (a, z) => Math.min(7.05, 3.6 + Math.max(0, a - 8) * .85 + nz2() * .25) * (z > zm - .8 ? .96 : 1)));   // up to the broken floor
      // the broken first floor: a slab with a torn edge toward the open half and the front, rebar sticking out of the tear
      const slabShape = new THREE.Shape(); { const a0 = 12, a1 = D - .4, pts = [[a1, z0], [a1, zm]]; for (let k = 1; k < 9; k++) pts.push([a1 - (a1 - a0) * k / 9 + nz2() * .6, zm + nz2() * 1.1]);
        pts.push([a0 + nz2() * .4, zm - .6]); for (let k = 1; k < 5; k++) pts.push([a0 + nz2() * .9, zm - (zm - z0) * k / 5]); pts.push([a0, z0]);
        slabShape.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) slabShape.lineTo(p[0], p[1]);
        for (let k = 0; k < pts.length; k++) if (k > 1 && rn() < .8) for (let q = 0; q < 3; q++) { const [pa, pz] = pts[k]; rebars.push([X(pa), 6.8 + nz2() * .1, pz + nz2() * .4, 1, .5 + rn() * .9, 1, (rn() - .5) * 1.6, rn() * 6.3, (pz > zm - .5 ? 1 : -1) * (.9 + rn() * .6)]); } }
      const slab = new THREE.ExtrudeGeometry(slabShape, { depth: .3, bevelEnabled: false }); slab.rotateX(Math.PI / 2);   // shape (a, z) -> (x, -, z); extruded downward
      { const P = slab.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), z = P.getZ(i), y = P.getY(i); P.setXYZ(i, X(a), 7.0 + y, z); } if (ix < 0) flipTris(slab); slab.computeVertexNormals(); }
      ruinAdd(MT.conc, worldUV(slab, 2.6));
      for (const [a, z] of [[15.5, zm - .5], [D - 3.5, zm - .5], [D - 3.5, z0 + 3]]) if (a < D - 1) { const c = new THREE.BoxGeometry(.45, 3.15, .45); c.translate(X(a), 3.6 + 1.57, z); ruinAdd(MT.conc, worldUV(c, 2.6)); solid(X(a) - .23, z - .23, X(a) + .23, z + .23, 3.5, 6.75, 'stone'); }
      // walls: one extruded outline each, a torn top and empty windows; ax 'a' runs along the depth at a fixed z, 'z' runs across at a fixed depth
      const wall = (along, at, from, to, topOf, wins, solidAt = .2) => {
        const sh = new THREE.Shape(), N = Math.max(6, Math.round((to - from) / .45)); sh.moveTo(from, 0); sh.lineTo(to, 0);
        const tops = []; for (let k = N; k >= 0; k--) { const u = from + (to - from) * k / N, h = Math.max(.4, topOf(u) + nz2() * .55 + (rn() < .15 ? -rn() * 1.4 : 0)); tops.push([u, h]); sh.lineTo(u, h); }
        const tAt = u => { let best = 99; for (const [tu, th] of tops) if (Math.abs(tu - u) < 1.2) best = Math.min(best, th); return best; };
        for (const [w0, w1, y0, y1] of wins) if (w0 > from + .4 && w1 < to - .4 && tAt((w0 + w1) / 2) > y1 + .45 && tAt(w0) > y1 + .35 && tAt(w1) > y1 + .35) { const hl = new THREE.Path(); hl.moveTo(w0, y0); hl.lineTo(w0, y1); hl.lineTo(w1, y1); hl.lineTo(w1, y0); hl.lineTo(w0, y0); sh.holes.push(hl); }
        const g = new THREE.ExtrudeGeometry(sh, { depth: .32, bevelEnabled: false, curveSegments: 1 }), P = g.attributes.position;
        for (let i = 0; i < P.count; i++) { const u = P.getX(i), y = P.getY(i), d = P.getZ(i);
          if (along === 'a') P.setXYZ(i, X(u), y, at + (at < zm ? d : -d)); else P.setXYZ(i, X(at - (at > 1 ? d : -d)), y, u); }
        if ((along === 'a' ? ix * (at < zm ? 1 : -1) : (at > 1 ? ix : -ix)) < 0) flipTris(g);   // a mirrored mapping turns the faces inside out
        g.computeVertexNormals();
        { const P2 = g.attributes.position, col = new Float32Array(P2.count * 3);   // soot under the torn top and over the windows, grime low down, patches
          for (let i = 0; i < P2.count; i++) { const y = P2.getY(i), u = along === 'a' ? Math.abs(P2.getX(i) - fx) : P2.getZ(i), tt = tAt(u);
            let k = 1 - .55 * Math.max(0, 1 - (tt - y) / 2.2) - .18 * Math.max(0, 1 - y / 1.6); for (const [w0, w1, y0, y1] of wins) if (u > w0 - .6 && u < w1 + .6 && y > y1 - .1 && y < y1 + 1.8) k -= .3 * (1 - (y - y1) / 1.8);
            k *= .86 + .14 * Math.sin(u * 1.7 + y * .9) * Math.sin(u * .43 - y * 1.3); col.set([k, k * .97, k * .94], i * 3); }
          g.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
        ruinAdd(FMv, worldUV(g, fS || 2.6));
        for (let u = from; u < to - .1; u += 2) { const ue = Math.min(to, u + 2); let h = 99; for (const [tu, th] of tops) if (tu >= u - .01 && tu <= ue + .01) h = Math.min(h, th); h -= .15;   // what you can't walk through
          if (h > .5) { if (along === 'a') solid(Math.min(X(u), X(ue)), at < zm ? at : at - .32, Math.max(X(u), X(ue)), at < zm ? at + .32 : at, -1, h, 'stone'); else { const xa = X(at), xb = X(at - (at > 1 ? .32 : -.32)); solid(Math.min(xa, xb), u, Math.max(xa, xb), ue, -1, h, 'stone'); } } }
      };
      const winsA = []; for (let a = 10.5; a < D - 2; a += 3.2) winsA.push([a, a + 1.4, 4.6, 5.95], [a, a + 1.4, 8.2, 9.55]);
      const hi = Math.min(top, hB * .8 + 1.5);
      wall('a', z0, 0, D, a => a < 9 ? 1 + a * (hi - 1) / 9 : hi * (.88 + .12 * Math.sin(a * .9)), winsA);                 // the side under the broken floor: stands tallest
      wall('a', z1, 0, D, a => a < 10 ? .8 + a * .42 : Math.min(hi * .62, 6.2) + Math.sin(a * 1.3) * .6, winsA);          // the open side: torn down lower
      const back = []; for (let z = z0 + 5; z < z1 - 5; z += 3.2) back.push([z, z + 1.4, 4.6, 5.95]);
      wall('z', D - .02, z0, z1, z => (z < z0 + 4 || z > z1 - 4) ? top : Math.min(top, 6.8 + Math.sin(z * .8) * .8), back);   // the back, its two corners still standing
      wall('z', .02, z0, z0 + 2.2, z => 2.6 - (z - z0) * .7, []);                                                                // a stub of the front at the corner
      // the clutter: concrete chunks and slabs, loose bricks, a few leaning floor plates on the slope
      for (let i = 0; i < 230; i++) { const zone = rn(); let a, z, y;
        if (zone < .55) { a = -1 + rn() * 9.2; z = z0 + .6 + rn() * (z1 - z0 - 1.2); y = slope(a, z); } else if (zone < .85) { a = 8.2 + rn() * (D - 9); z = z0 + .6 + rn() * (z1 - z0 - 1.2); y = 3.62; } else { a = 8 + rn() * 4.2; z = z0 + .7 + rn() * (zm - z0 - 1); y = Math.min(7, 3.6 + Math.max(0, a - 8) * .85); }
        const s = rn() < .12 ? .9 + rn() * 1.2 : .18 + rn() * .55; chunks.push([X(a), y + s * .15, z, s * (1 + rn()), s * (.4 + rn() * .5), s * (1 + rn()), rn() * 1.2, rn() * 6.3, rn() * 1.2]); }
      for (let i = 0; i < 260; i++) { const a = -1.2 + rn() * 10, z = z0 + .5 + rn() * (z1 - z0 - 1); bricks.push([X(a), slope(a, z) + .05, z, 1, 1, 1, rn() * 3, rn() * 6.3, rn() * 3]); }
      for (let i = 0; i < 3; i++) { const a = 1.5 + i * 2.2 + rn(), z = z0 + 3 + rn() * (z1 - z0 - 6), sl = new THREE.BoxGeometry(3.2 + rn() * 2, .26, 2.2 + rn() * 1.5); sl.rotateX(nz2() * .5); sl.rotateZ(ix * (.35 + rn() * .35)); sl.rotateY(rn() * .8);
        sl.translate(X(a), slope(a, z) + .5, z); ruinAdd(MT.conc, worldUV(sl.toNonIndexed(), 2.6)); for (let q = 0; q < 5; q++) rebars.push([X(a + nz2() * 2), slope(a, z) + .7, z + nz2() * 2, 1, .4 + rn() * .7, 1, nz2() * 2, rn() * 6.3, nz2() * 2]); }
    });
    for (const [m, list] of ruinGeo) { const keep = m.vertexColors ? ['position', 'normal', 'uv', 'color'] : ['position', 'normal', 'uv']; const g = mergeGeometries(list.map(x => { const c = x.index ? x.toNonIndexed() : x; for (const k of Object.keys(c.attributes)) if (!keep.includes(k)) c.deleteAttribute(k); return c; })); if (!g) continue; const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; scene.add(me); }
    const scatter = (geo, m, L) => { if (!L.length) return; const im = new THREE.InstancedMesh(geo, m, L.length), o = new THREE.Object3D(); L.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.scale.set(q[3], q[4], q[5]); o.rotation.set(q[6], q[7], q[8]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); };
    { const cg = new THREE.DodecahedronGeometry(.5, 0); cg.scale(1, .7, 1); scatter(cg, rubM, chunks); }
    scatter(new THREE.CylinderGeometry(.014, .014, 1, 4).translate(0, .5, 0), rustM, rebars);
    scatter(new THREE.BoxGeometry(.23, .075, .11), brickM, bricks);
    const groups = new Map(), busGlass = new THREE.MeshStandardMaterial({ color: 0x31424c, roughness: .04, metalness: .3, transparent: true, opacity: .32, depthWrite: false, envMapIntensity: .8 });
    root.traverse(o => {
      if (!o.isMesh) return;
      for (let p = o; p; p = p.parent) if (/^PREVIEW/.test(p.name)) return;
      const g = o.geometry;
      if (!flipped.has(g)) { flipped.add(g); const uv = g.attributes.uv; if (uv) for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); }
      let bus = false; for (let p = o; p; p = p.parent) if (/^P_BUS/.test(p.name)) bus = true;
      const m = bus && o.material && o.material.name === 'M_glass' ? busGlass : pickMat(o.material), key = g.uuid + '|' + m.uuid;   // bus windows: see-through, like the cars'
      let bld = null; for (let p = o; p; p = p.parent) if (/^BLD_/.test(p.name)) bld = p.name;
      if (!groups.has(key)) groups.set(key, { g, m, list: [], blds: [] }); const G0 = groups.get(key); G0.list.push(o.matrixWorld.clone()); G0.blds.push(bld);
    });
    const statics = new Map(), _v = new V3(), _n = new V3(), _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3();
    // towers an air raid can bring down: tall, whole, not a walk-in lot. Each keeps its own triangles (still drawn in the merged city
    // meshes, but findable), its window modules, and a copy of all of it to drop when it falls
    const TW = W.towers = SP.bld.filter(b => b.h >= 26 && !b.open && !b.ruin && !(SP.open || []).some(r => r[0] < b.x1 + 1 && r[2] > b.x0 - 1 && r[1] < b.z1 + 1 && r[3] > b.z0 - 1))
      .map((b, id) => ({ id, rec: b, x0: b.x0, z0: b.z0, x1: b.x1, z1: b.z1, h: b.h, geos: new Map(), ranges: [], inst: [] }));
    const inTower = (t, x, y, z) => { const e = y > 2.2 ? 1.8 : .3; return y > -.5 && x > t.x0 - e && x < t.x1 + e && z > t.z0 - e && z < t.z1 + e; };
    const towerOf = (x, y, z) => TW.find(t => inTower(t, x, y, z));
    const addTowerGeo = (t, m, g) => { if (!t.geos.has(m)) t.geos.set(m, []); t.geos.get(m).push(g); };
    const splitByTower = c => {   // world-space geometry -> { rest, parts: [[tower, geo]] } by triangle centroid
      const ng = c.index ? c.toNonIndexed() : c, P = ng.attributes.position, buckets = new Map(); let any = false;
      for (let t = 0; t + 2 < P.count; t += 3) { const x = (P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3, y = (P.getY(t) + P.getY(t + 1) + P.getY(t + 2)) / 3, z = (P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3;
        const tw = towerOf(x, y, z), k = tw ? tw.id : -1; if (tw) any = true; if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(t); }
      if (!any) return null;
      const sub = tris => { const g = new THREE.BufferGeometry(); for (const [n, A] of Object.entries(ng.attributes)) { const arr = new Float32Array(tris.length * 3 * A.itemSize); tris.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let q = 0; q < A.itemSize; q++) arr[(j * 3 + v) * A.itemSize + q] = A.array[(t + v) * A.itemSize + q]; }); g.setAttribute(n, new THREE.BufferAttribute(arr, A.itemSize)); } g.setIndex([...Array(tris.length * 3).keys()]); return g; };
      return { rest: buckets.has(-1) ? sub(buckets.get(-1)) : null, parts: [...buckets.entries()].filter(([k]) => k >= 0).map(([k, tris]) => [TW[k], sub(tris)]) };
    };
    const pane = (Cc, U, V, N, kind) => W.glass.push({ c: Cc.clone(), u: U.clone().normalize(), v: V.clone().normalize(), n: N.clone().normalize(), w: U.length(), h: V.length(), kind, broken: false });
    for (const { g, m, list, blds } of groups.values()) {
      if ((m === MT.glass || m === MT.glassLit) && list.length >= 4) {   // window modules: one pane per instance, from the glass quad's box
        g.computeBoundingBox(); const bb = g.boundingBox, sz = bb.getSize(new V3()), ctr = bb.getCenter(new V3()), thin = sz.x < sz.y && sz.x < sz.z ? 0 : sz.y < sz.z ? 1 : 2;
        const ax = [0, 1, 2].filter(k => k !== thin), e = k => new V3(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0), nl = new V3().fromBufferAttribute(g.attributes.normal, 0);
        for (const mx of list) { const Cc = ctr.clone().applyMatrix4(mx), U = e(ax[0]).multiplyScalar(sz.getComponent(ax[0])).transformDirection(mx).multiplyScalar(sz.getComponent(ax[0])), V = e(ax[1]).transformDirection(mx).multiplyScalar(sz.getComponent(ax[1])), N = nl.clone().transformDirection(mx); pane(Cc, U, V, N, 'win'); }
      }
      if (m === MT.shop) for (const mx of list) {   // shopfronts: every quad of the glass is its own pane
        const P = g.attributes.position, I = g.index; if (!I) continue;
        for (let q = 0; q + 5 < I.count; q += 6) {
          const ids = [...new Set([I.getX(q), I.getX(q + 1), I.getX(q + 2), I.getX(q + 3), I.getX(q + 4), I.getX(q + 5)])]; if (ids.length !== 4) continue;
          const pts = ids.map(k => new V3().fromBufferAttribute(P, k).applyMatrix4(mx)), Cc = pts.reduce((a, b) => a.add(b), new V3()).multiplyScalar(.25);
          const mn = pts.reduce((a, b) => a.min(b), pts[0].clone()), mxp = pts.reduce((a, b) => a.max(b), pts[0].clone()), d = mxp.clone().sub(mn);
          const N = new V3().fromBufferAttribute(g.attributes.normal, ids[0]).transformDirection(mx), horiz = Math.abs(d.x) > Math.abs(d.z) ? new V3(d.x, 0, 0) : new V3(0, 0, d.z);
          pane(Cc, horiz, new V3(0, d.y, 0), N, 'shop');
        }
      }
      if (list.length >= 4) {
        // a module used all over the city (window frames: ~1300 of them) is split into 80 m tiles, so the tiles out of view are skipped
        const tri = (g.index ? g.index.count : g.attributes.position.count) / 3, CS = tri * list.length > 20000 ? 80 : 1e9, cast = !glowing.has(m) && list.length < 40, cells = new Map();
        for (const mx of list) { const k = Math.floor(mx.elements[12] / CS) + ',' + Math.floor(mx.elements[14] / CS); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(mx); }
        for (const part of cells.values()) { const im = new THREE.InstancedMesh(g, m, part.length); part.forEach((mx, i) => { im.setMatrixAt(i, mx); const t = TW.length && towerOf(mx.elements[12], mx.elements[13], mx.elements[14]); if (t) t.inst.push([im, i, mx.clone(), g, m]); }); im.computeBoundingSphere(); im.castShadow = cast; im.receiveShadow = true; scene.add(im);
          if (CS < 1e9) (W.detail || (W.detail = [])).push([im, im.boundingSphere.center.x, im.boundingSphere.center.z, im.boundingSphere.radius]); }   // far tiles of small detail are hidden (see game.js avatarLOD)
      } else list.forEach((mx, li) => { let c = g.clone().applyMatrix4(mx); if (!c.index) c.setIndex([...Array(c.attributes.position.count).keys()]); if (!statics.has(m)) statics.set(m, []);
        const sp = blds[li] && TW.length ? splitByTower(c) : null;
        if (!sp) { statics.get(m).push(c); return; }
        if (sp.rest) statics.get(m).push(sp.rest);
        for (const [t, tg] of sp.parts) { tg.userData.tw = t.id; statics.get(m).push(tg); addTowerGeo(t, m, tg); } });
    }
    if (busCabin.length) statics.set(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), busCabin);
    for (const [m, list] of statics) for (let i = 0; i < list.length; i += 400) {
      const chunk = list.slice(i, i + 400), g = mergeGeometries(chunk); if (!g) continue; const mesh = new THREE.Mesh(g, m); mesh.castShadow = !glowing.has(m); mesh.receiveShadow = true; scene.add(mesh);
      let vo = 0; for (const c of chunk) { const n = c.attributes.position.count; if (c.userData.tw != null) TW[c.userData.tw].ranges.push({ mesh, s: vo, n, orig: g.attributes.position.array.slice(vo * 3, (vo + n) * 3) }); vo += n; }
    }
    // a tower coming down: hide it where it stands (and its colliders), then bring it back for the next round
    const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
    W.towerDown = (id, down) => { const t = TW[id]; if (!t || !!t.down === down) return; t.down = down;
      const dirty = new Set();
      for (const r of t.ranges) { const A = r.mesh.geometry.attributes.position; if (down) A.array.fill(0, r.s * 3, (r.s + r.n) * 3); else A.array.set(r.orig, r.s * 3); A.needsUpdate = true; }
      for (const [im, i, mx] of t.inst) { im.setMatrixAt(i, down ? ZERO : mx); dirty.add(im); } for (const im of dirty) im.instanceMatrix.needsUpdate = true;
      const b = t.rec.box; if (b) for (const L of [boxes, rayBoxes]) { const i = L.indexOf(b); if (down && i >= 0) L.splice(i, 1); if (!down && i < 0) L.push(b); }
      W.boxV = (W.boxV || 0) + 1; };
    // the falling copy: the tower's own triangles and window modules, pivoting at the foot of its street face
    W.towerProxy = id => { const t = TW[id]; if (t.proxy) return t.proxy; const g = new THREE.Group(), cx = (t.x0 + t.x1) / 2, cz = (t.z0 + t.z1) / 2;
      for (const [, , mx, ig, m] of t.inst) addTowerGeo(t, m, ig.clone().applyMatrix4(mx));   // its window modules, copied only now
      for (const [m, list] of t.geos) { const mg = mergeGeometries(list.map(x => { const c = x.index ? x.toNonIndexed() : x.clone(); for (const k of Object.keys(c.attributes)) if (!['position', 'normal', 'uv'].includes(k)) c.deleteAttribute(k); if (!c.attributes.uv) c.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(c.attributes.position.count * 2), 2)); return c; }));
        if (!mg) continue; mg.translate(-cx, 0, -cz); const me = new THREE.Mesh(mg, m); me.castShadow = true; g.add(me); }
      g.position.set(cx, 0, cz); g.visible = false; scene.add(g); t.proxy = g; return g; };
    // what is left: a mound of broken concrete over the lot spilling into the street, slabs sticking out of it, a corner of wall still standing
    W.towerRubble = (id, k) => { const t = TW[id]; const show = k > 0;
      if (!t.rubble && show) { const w = t.x1 - t.x0 + 7, d = t.z1 - t.z0 + 7, hm = Math.min(9, t.h * .14 + 2.5), cx = (t.x0 + t.x1) / 2, cz = (t.z0 + t.z1) / 2;
        let sd = 1 + id * 977; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        const nx = Math.ceil(w / 1.6), nz = Math.ceil(d / 1.6), pg = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2), P = pg.attributes.position;
        for (let i = 0; i < P.count; i++) { const u = P.getX(i) / (w / 2), v = P.getZ(i) / (d / 2), e = Math.max(Math.abs(u), Math.abs(v)), f = 1 - Math.min(1, Math.max(0, (e - .5) / .5)) ** 1.6;
          P.setY(i, Math.max(0, hm * f * (.78 + rn() * .3) + (rn() - .5) * .5 - .2)); }
        pg.computeVertexNormals(); const g = new THREE.Group(); g.position.set(cx, 0, cz);
        const mound = new THREE.Mesh(pg, MT.conc); mound.castShadow = mound.receiveShadow = true; g.add(mound);
        const fac = [...t.geos.keys()].find(m => /fac|plaster|brick/.test(m.name || '')) || MT.conc;
        const slabs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MT.conc, 26), o = new THREE.Object3D();
        for (let i = 0; i < 26; i++) { const x = (rn() - .5) * w * .75, z = (rn() - .5) * d * .75; o.position.set(x, hm * .55 * (1 - Math.max(Math.abs(x) / w, Math.abs(z) / d) * 1.2) + .6, z); o.rotation.set((rn() - .5) * 1.4, rn() * 6.3, (rn() - .5) * 1.4); o.scale.set(2 + rn() * 4, .3 + rn() * .25, 1.2 + rn() * 2.5); o.updateMatrix(); slabs.setMatrixAt(i, o.matrix); }
        slabs.castShadow = slabs.receiveShadow = true; g.add(slabs);
        const wh = Math.min(t.h * .35, 16), wall = new THREE.Mesh(new THREE.BoxGeometry(5.5, wh, .4), fac); wall.position.set(-w / 2 + 6, wh / 2, -d / 2 + 3.6); wall.rotation.y = .04; wall.castShadow = true; g.add(wall);
        g.visible = false; scene.add(g); t.rubble = g; t.rubbleH = hm; t.wallH = wh; t.rubbleBoxes = []; }
      if (!t.rubble) return; t.rubble.visible = show; t.rubble.scale.y = Math.max(.02, Math.min(1, k));
      const want = k >= 1;
      if (want && !t.rubbleBoxes.length) { const w = t.x1 - t.x0 + 7, d = t.z1 - t.z0 + 7, cx = (t.x0 + t.x1) / 2, cz = (t.z0 + t.z1) / 2, hm = t.rubbleH;   // terraces you can climb
          for (let i = 0; i < 6; i++) { const f = 1 - i / 6, ex = w / 2 * (.5 + .5 * f), ez = d / 2 * (.5 + .5 * f); t.rubbleBoxes.push(solid(cx - ex, cz - ez, cx + ex, cz + ez, -1, hm * (i + 1) / 6.6, 'stone')); }
          t.rubbleBoxes.push(solid(cx - w / 2 + 3.25, cz - d / 2 + 3.4, cx - w / 2 + 8.75, cz - d / 2 + 3.8, -1, t.wallH, 'stone')); W.boxV = (W.boxV || 0) + 1; }
      if (!want && t.rubbleBoxes.length) { for (const b of t.rubbleBoxes) for (const L of [boxes, rayBoxes]) { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); } t.rubbleBoxes = []; W.boxV = (W.boxV || 0) + 1; } };
  }
  const war = buildWar(scene, { W, solid, rects, rnd, tex, MT, hulkProto, put, wbox, q: A.q, mergeObj: typeof mergeObjX === 'function' ? mergeObjX : null });
  // cars and vans: instanced, painted per instance
  {
    const body = (L, Hh, van) => {
      const s = new THREE.Shape(); const h = Hh, l = L / 2;
      if (van) { s.moveTo(-l, .32); s.lineTo(l, .32); s.lineTo(l, h - .2); s.quadraticCurveTo(l, h, l - .25, h); s.lineTo(-l + .9, h); s.lineTo(-l + .1, 1.05); s.lineTo(-l, .95); s.lineTo(-l, .32); }
      else { s.moveTo(-l, .32); s.lineTo(l, .32); s.lineTo(l, .82); s.quadraticCurveTo(l - .05, 1, l - .5, 1.02); s.lineTo(l - 1.25, 1.06); s.lineTo(l - 1.85, h); s.lineTo(-l + 1.55, h); s.lineTo(-l + .95, 1.02); s.lineTo(-l + .15, .98); s.quadraticCurveTo(-l, .9, -l, .7); s.lineTo(-l, .32); }
      const g = new THREE.ExtrudeGeometry(s, { depth: 1.76, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -.88); g.rotateY(Math.PI / 2); return g;
    };
    const glassG = (L, Hh, van) => { const g = new THREE.BoxGeometry(van ? 1.8 : 1.78, van ? .55 : .42, van ? L - 1.4 : 2.0); g.translate(0, van ? Hh - .45 : Hh - .28, van ? .35 : -.05); return g; };
    const wheels = () => mergeGeometries([[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => new THREE.CylinderGeometry(.33, .33, .24, 16).rotateZ(Math.PI / 2).translate(sx * .8, .33, sz * 1.38)));
    const paint = new THREE.MeshStandardMaterial({ roughness: .25, metalness: .6 }), tyre = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .9 });
    for (const [items, L, Hh, van] of [[carItems, 4.5, 1.45, false], [vanItems, 4.7, 1.95, true]]) {
      if (!items.length || !VIS) continue;
      for (const [geo, m, tint] of [[body(L, Hh, van), paint, true], [glassG(L, Hh, van), MT.glass, false], [wheels(), tyre, false]]) {
        const im = new THREE.InstancedMesh(geo, m, items.length);
        items.forEach((it, i) => { im.setMatrixAt(i, it.m); if (tint) im.setColorAt(i, it.c); });
        im.castShadow = true; im.receiveShadow = true; scene.add(im);
      }
    }
  }
  // wires
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x15161a }))); }

  /* ---- spawn points: sidewalks, alleys, the parks and roofs are not spawns ---- */
  for (const s of [-1, 1]) {
    for (let z = -108; z <= 108; z += 24) if (!inCross(z)) spawns.push([s * (AV + SW / 2), z + s * 6]);
    for (let z = -110; z <= 110; z += 36) if (!inCross(z)) spawns.push([s * (ALLEY[0][0] + ALLEY[0][1]) / 2, z]);
    for (const c of CROSS) spawns.push([s * 80, c + 7.5]);
  }
  for (let i = spawns.length - 1; i >= 0; i--) { const [x, z] = spawns[i]; if (boxes.some(b => b.t > .5 && x > b.x0 - .6 && x < b.x1 + .6 && z > b.z0 - .6 && z < b.z1 + .6)) spawns.splice(i, 1); }

  /* ---- grass (only in the parks) and the far-player grass patches ---- */
  const MS = 256, mask = new Uint8Array(MS * MS * 4);
  for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
    const x = -HALF + (i + .5) * 600 / MS, z = -HALF + (j + .5) * 600 / MS, k = (j * MS + i) * 4;
    mask[k] = groundKind(x, z) === 'grass' ? 255 : 0; mask[k + 3] = 255;
  }
  const maskTex = new THREE.DataTexture(mask, MS, MS); maskTex.magFilter = THREE.LinearFilter; maskTex.needsUpdate = true;
  const GP = 46, GMAX = 120000, blade = new THREE.InstancedBufferGeometry();
  {
    const pos = [], uvs = [], idx = [];
    for (let b = 0; b < 3; b++) {
      const a = b * 2.1 + .4, ca = Math.cos(a), sa = Math.sin(a), hh = [1, .78, .6][b], lean = [.22, .42, .5][b], wd = .022, i0 = pos.length / 3;
      for (const [sx, t] of [[-1, 0], [1, 0], [-.75, .5], [.75, .5], [0, 1]]) { const out = .03 + lean * t * t; pos.push(ca * out - sa * sx * wd, t * hh, sa * out + ca * sx * wd); uvs.push(0, t); }
      idx.push(i0, i0 + 1, i0 + 2, i0 + 2, i0 + 1, i0 + 3, i0 + 2, i0 + 3, i0 + 4);
    }
    blade.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); blade.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    blade.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); blade.setIndex(idx);
  }
  const off = new Float32Array(GMAX * 4); for (let i = 0; i < GMAX; i++) off.set([Math.random() * GP, Math.random() * GP, Math.random() * 6.28, Math.random()], i * 4);
  blade.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); blade.instanceCount = GMAX;
  const gU = { uPlayer: { value: new V3() }, uCam: { value: new V3() }, uTime: uT, uMask: { value: maskTex }, uNoise: { value: noise } };
  const grassMat = (U, Pz, patch) => {
    const gMat = new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide });
    gMat.onBeforeCompile = shd => {
      Object.assign(shd.uniforms, U);
      shd.vertexShader = `uniform vec3 uPlayer,uCam;uniform float uTime;uniform sampler2D uMask,uNoise;attribute vec4 aOff;varying vec3 vGC;\n${GLSL_H}\n` + shd.vertexShader
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
        .replace('#include <begin_vertex>', `
          float P=${Pz.toFixed(1)};
          vec2 wp=aOff.xy+P*floor((uPlayer.xz-aOff.xy)/P+.5);
          vec4 mk=texture2D(uMask,(wp+300.)/600.);
          float dist=length(wp-uPlayer.xz);
          vec4 nz=texture2D(uNoise,wp*.004);
          float s=step(.5,mk.r)*(1.-smoothstep(P*.28,P*.5,dist));
          ${patch ? `s*=smoothstep(${(GP * .28).toFixed(2)},${(GP * .5).toFixed(2)},length(wp-uCam.xz));` : ''}
          s*=(.25+aOff.w*.35)*(.55+nz.g*.7);
          float ca=cos(aOff.z),sa=sin(aOff.z);
          vec3 p=position*s; p.xz=vec2(ca*p.x-sa*p.z,sa*p.x+ca*p.z);
          float h=uv.y, wind=sin(uTime*1.6+wp.x*.13+wp.y*.09)*.55;
          p.x+=wind*h*h*.2*s;
          vec3 transformed=vec3(wp.x,.012,wp.y)+p;
          vGC=mix(vec3(.06,.1,.03),vec3(.22,.3,.08)*(.75+aOff.w*.5),h*h*.6+h*.4);`);
      shd.fragmentShader = 'varying vec3 vGC;\n' + shd.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vGC;');
    };
    gMat.customProgramCacheKey = () => 'cgrass' + Pz + (patch ? 'p' : ''); return gMat;
  };
  const grass = new THREE.Mesh(blade, grassMat(gU, GP, false)); grass.frustumCulled = false; grass.receiveShadow = true; scene.add(grass);
  const PP = 9, PN = 1600, pOff = new Float32Array(PN * 4);
  for (let i = 0; i < PN; i++) pOff.set([Math.random() * PP, Math.random() * PP, Math.random() * 6.28, Math.random()], i * 4);
  const pGeo = new THREE.InstancedBufferGeometry(); pGeo.index = blade.index; for (const k of ['position', 'normal', 'uv']) pGeo.setAttribute(k, blade.attributes[k]);
  pGeo.setAttribute('aOff', new THREE.InstancedBufferAttribute(pOff, 4)); pGeo.instanceCount = PN;
  function grassPatch() {
    const U = { uPlayer: { value: new V3() }, uCam: gU.uCam, uTime: uT, uMask: gU.uMask, uNoise: gU.uNoise };
    const m = new THREE.Mesh(pGeo, grassMat(U, PP, true)); m.frustumCulled = false; m.receiveShadow = true; m.visible = false; scene.add(m);
    return { mesh: m, at: U.uPlayer.value, dispose() { scene.remove(m); m.material.dispose(); } };
  }

  /* ---- minimap ---- */
  const map = document.createElement('canvas'); map.width = map.height = 300;
  { const x = map.getContext('2d'); x.fillStyle = '#2c2e33'; x.fillRect(0, 0, 300, 300);
    for (const [a, b, w, d, c] of rects) { x.fillStyle = c; x.fillRect((a + 300) / 2, (b + 300) / 2, Math.max(w / 2, .6), Math.max(d / 2, .6)); }
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1; x.strokeRect((BOUND.x0 + 300) / 2, (BOUND.z0 + 300) / 2, (BOUND.x1 - BOUND.x0) / 2, (BOUND.z1 - BOUND.z0) / 2); }

  const water = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial()); water.visible = false;
  return {
    map, water, grass, blade, GMAX, grassPatch, war, MT, asphU,
    update(t, dt, pos) { uT.value = t; asphU.uTime.value = t; asphU.uCamXZ.value.set(pos.x, pos.z); war.update(t, dt, pos); gU.uPlayer.value.copy(pos); gU.uCam.value.copy(pos); },
  };
}

/* ---- spatial grid over the collision boxes: queries look at nearby cells only. Rebuilt when the lists change
   (props smashed or restored bump W.boxV). ---- */
const GS = 8, grids = { b: null, r: null, c: null }; let stamp = 1;
function circleGrid() {
  const key = circles.length + ':' + (W.boxV || 0);
  if (grids.c && grids.c.key === key) return grids.c;
  const m = new Map();
  for (const c of circles) {
    const i0 = Math.floor((c.x - c.r) / GS), i1 = Math.floor((c.x + c.r) / GS), j0 = Math.floor((c.z - c.r) / GS), j1 = Math.floor((c.z + c.r) / GS);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * 4096 + j; let l = m.get(k); if (!l) m.set(k, l = []); l.push(c); }
  }
  return grids.c = { key, m };
}
export function circlesNear(x, z, r, out = []) {
  const G = circleGrid(); out.length = 0;
  const i0 = Math.floor((x - r) / GS), i1 = Math.floor((x + r) / GS), j0 = Math.floor((z - r) / GS), j1 = Math.floor((z + r) / GS);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = G.m.get(i * 4096 + j); if (l) for (const c of l) if (!out.includes(c)) out.push(c); }
  return out;
}
W.cNear = circlesNear;
function gridOf(ray) {
  const L = ray ? rayBoxes : boxes, key = L.length + ':' + (W.boxV || 0), G = grids[ray ? 'r' : 'b'];
  if (G && G.key === key) return G;
  const m = new Map();
  for (const b of L) if (!b.car) for (let i = Math.floor(b.x0 / GS); i <= Math.floor(b.x1 / GS); i++) for (let j = Math.floor(b.z0 / GS); j <= Math.floor(b.z1 / GS); j++) { const k = i * 4096 + j; let c = m.get(k); if (!c) m.set(k, c = []); c.push(b); }
  return grids[ray ? 'r' : 'b'] = { key, m };
}
export function boxesNear(x0, z0, x1, z1, ray = false, out = []) {
  const G = gridOf(ray), st = ++stamp; out.length = 0;
  for (let i = Math.floor(x0 / GS); i <= Math.floor(x1 / GS); i++) for (let j = Math.floor(z0 / GS); j <= Math.floor(z1 / GS); j++) { const c = G.m.get(i * 4096 + j); if (c) for (const b of c) if (b._st !== st) { b._st = st; out.push(b); } }
  for (const c of W.cars) { const b = c.box; if (b && b.x1 > x0 && b.x0 < x1 && b.z1 > z0 && b.z0 < z1 && (ray ? rayBoxes : boxes).includes(b)) out.push(b); }   // cars move: never in the grid
  return out;
}
W.near = boxesNear;

/* ---- bullets vs world: ground plane + analytic boxes and cylinders ---- */
const nOut = new THREE.Vector3();
const _rw = [];
export function rayWorld(o, d, max) {
  let best = max, n = null, m = 'stone', hb = null;
  if (d.y < -1e-6) { const t = -o.y / d.y; if (t > 0 && t < best) { best = t; n = [0, 1, 0]; } }
  const testBox = B => {
    let t0 = 0, t1 = best, ax = -1;
    const sl = (oo, dd, lo, hi, id) => { if (Math.abs(dd) < 1e-9) return oo >= lo && oo <= hi; let a = (lo - oo) / dd, b = (hi - oo) / dd; if (a > b) [a, b] = [b, a]; if (a > t0) { t0 = a; ax = id; } if (b < t1) t1 = b; return t0 <= t1; };
    if (sl(o.x, d.x, B.x0, B.x1, 0) && sl(o.y, d.y, B.b, B.t, 1) && sl(o.z, d.z, B.z0, B.z1, 2) && t0 > .05 && t0 < best) { best = t0; m = B.m || 'stone'; hb = B; n = ax === 0 ? [-Math.sign(d.x), 0, 0] : ax === 1 ? [0, -Math.sign(d.y), 0] : [0, 0, -Math.sign(d.z)]; }  };
  for (const c of W.cars) if (c.box && rayBoxes.includes(c.box)) testBox(c.box);   // cars move: tested on their own
  const hx = Math.hypot(d.x, d.z);
  if (hx < 1e-6) { for (const B of boxesNear(o.x - .01, o.z - .01, o.x + .01, o.z + .01, true, _rw)) testBox(B); }
  else {
    const G = gridOf(true), st = ++stamp; let cx = Math.floor(o.x / GS), cz = Math.floor(o.z / GS);
    const sx = d.x > 0 ? 1 : -1, sz = d.z > 0 ? 1 : -1, ddx = Math.abs(d.x) > 1e-9 ? GS / Math.abs(d.x) : Infinity, ddz = Math.abs(d.z) > 1e-9 ? GS / Math.abs(d.z) : Infinity;
    let tx = Math.abs(d.x) > 1e-9 ? ((cx + (sx > 0 ? 1 : 0)) * GS - o.x) / d.x : Infinity, tz = Math.abs(d.z) > 1e-9 ? ((cz + (sz > 0 ? 1 : 0)) * GS - o.z) / d.z : Infinity, tIn = 0;
    for (let n = 0; n < 400 && tIn <= best; n++) {
      const c = G.m.get(cx * 4096 + cz); if (c) for (const B of c) if (B._st !== st) { B._st = st; testBox(B); }
      if (tx < tz) { tIn = tx; tx += ddx; cx += sx; } else { tIn = tz; tz += ddz; cz += sz; }
    }
  }

  for (const c of rayCyl) {
    const ox = o.x - c.x, oz = o.z - c.z, A2 = d.x * d.x + d.z * d.z; if (A2 < 1e-9) continue;
    const Bq = ox * d.x + oz * d.z, Cq = ox * ox + oz * oz - c.r * c.r, D = Bq * Bq - A2 * Cq; if (D < 0) continue;
    const t = (-Bq - Math.sqrt(D)) / A2; if (t > .05 && t < best) { const y = o.y + d.y * t; if (y >= c.y0 && y <= c.y1) { best = t; m = c.m || 'stone'; hb = null; n = [(ox + d.x * t) / c.r, 0, (oz + d.z * t) / c.r]; } }
  }
  if (n) nOut.set(n[0], n[1], n[2]).normalize(); else nOut.set(-d.x, -d.y, -d.z);
  if (n && n[1] === 1 && m === 'stone') { const px = o.x + d.x * best, pz = o.z + d.z * best; m = groundKind(px, pz); }
  if (n && n[1] === 1 && !hb) hb = null;
  return { t: best, n: nOut, hit: !!n, m, b: hb };
}
