import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ================= War damage: burning wrecks and buildings, smoke columns, rubble, scorch marks =================
   Fire, embers and smoke are instanced camera-facing quads animated entirely on the GPU. */

const WIND = new THREE.Vector3(1, 0, .35).normalize();

const BB_VERT = `
attribute vec4 aSrc; attribute vec4 aSeed;
uniform float uTime, uLife, uRise, uSize, uSpread, uWindK, uGrow;
varying vec2 vUv; varying float vT; varying float vSeed; varying float vFogD;
void main() {
  float sc = aSrc.w, life = uLife * (.75 + aSeed.y * .5) * pow(sc, .25);
  float t = fract(uTime / life + aSeed.x);
  vec3 c = aSrc.xyz;
  float a0 = aSeed.z * 6.2832, r0 = aSeed.w * uSpread * sc;
  c += vec3(cos(a0) * r0, 0., sin(a0) * r0);
  c.y += t * uRise * pow(sc, .8) * (.75 + aSeed.y * .5);
  c += vec3(${WIND.x.toFixed(3)}, 0., ${WIND.z.toFixed(3)}) * pow(t, 1.6) * uWindK * sc;
  c.x += sin(uTime * .35 + aSeed.x * 40.) * t * .9 * sc; c.z += cos(uTime * .3 + aSeed.z * 30.) * t * .9 * sc;
  float size = sc * uSize * (1. + t * uGrow) * (.8 + aSeed.w * .4);
  vec4 mvPosition = modelViewMatrix * vec4(c, 1.);
  float rot = aSeed.z * 6.2832 + t * (aSeed.y - .5) * 2.;
  vec2 q = vec2(cos(rot) * position.x - sin(rot) * position.y, sin(rot) * position.x + cos(rot) * position.y);
  mvPosition.xy += q * size;
  gl_Position = projectionMatrix * mvPosition;
  vUv = uv; vT = t; vSeed = aSeed.y; vFogD = -mvPosition.z;
}`;
/* flames: upright billboards (they turn round the vertical only) playing a 40-frame fire animation from a texture atlas
   (a/fire.webp: 2 x 40 frames, 10 x 8 cells of 96 x 128), two frames blended; the grey picture is coloured like real fire,
   hottest at the base and cooling to red at the tips */
const FLAME_VERT = `
attribute vec4 aSrc; attribute vec4 aSeed;
uniform float uTime, uSize; uniform vec2 uCell;
varying vec2 vA; varying vec2 vB; varying float vMix; varying float vY; varying float vSeed; varying float vFogD;
vec2 cellUv(float i, vec2 uv) { float col = mod(i, 10.), row = floor(i / 10.); return vec2((col + uv.x) * uCell.x, 1. - (row + 1. - uv.y) * uCell.y); }
void main() {
  float sc = aSrc.w; vec3 c = aSrc.xyz;
  float a0 = aSeed.z * 6.2832, r0 = aSeed.w * .32 * sqrt(sc);
  c += vec3(cos(a0) * r0, 0., sin(a0) * r0);
  vec3 wc = (modelMatrix * vec4(c, 1.)).xyz, d = wc - cameraPosition; d.y = 0.; d = length(d) > .0001 ? normalize(d) : vec3(0., 0., 1.);
  vec3 right = vec3(-d.z, 0., d.x);
  float w = sc * uSize * (.75 + aSeed.y * .5), h = w * 1.6, fl = .9 + .1 * sin(uTime * (5. + aSeed.x * 4.) + aSeed.z * 30.);
  vec3 wp = wc + right * position.x * w + vec3(0., (position.y + .42) * h * fl, 0.);
  wp.xz += vec2(${WIND.x.toFixed(3)}, ${WIND.z.toFixed(3)}) * (position.y + .5) * .3 * w;
  vec4 mv = viewMatrix * vec4(wp, 1.); gl_Position = projectionMatrix * mv;
  float f = uTime * (17. + aSeed.y * 9.) + aSeed.x * 40., f0 = mod(floor(f), 40.), f1 = mod(f0 + 1., 40.), v = aSeed.z > .5 ? 40. : 0.;
  vec2 uv2 = vec2(aSeed.w > .5 ? uv.x : 1. - uv.x, uv.y);
  vA = cellUv(f0 + v, uv2); vB = cellUv(f1 + v, uv2); vMix = fract(f); vY = uv.y; vSeed = aSeed.y; vFogD = -mv.z;
}`;
const FLAME_FRAG = `
uniform sampler2D uMap; uniform vec3 fogColor; uniform float fogDensity; uniform float uHot;
varying vec2 vA; varying vec2 vB; varying float vMix; varying float vY; varying float vSeed; varying float vFogD;
vec3 ramp(float t) { t = clamp(t, 0., 1.); vec3 c = mix(vec3(.25, .02, 0.), vec3(.95, .22, .02), clamp((t - .05) / .35, 0., 1.));
  c = mix(c, vec3(1., .55, .12), clamp((t - .4) / .3, 0., 1.)); return mix(c, vec3(1., .86, .55), clamp((t - .72) / .28, 0., 1.)); }
void main() {
  vec4 s = mix(texture2D(uMap, vA), texture2D(uMap, vB), vMix);
  if (s.a < .01) discard;
  float heat = s.r * pow(1.05 - .6 * vY, 1.2) * (.9 + vSeed * .2);
  vec3 col = ramp(heat) * uHot * .78 * (.35 + heat) * s.a;
  float ff = 1. - exp(-fogDensity * fogDensity * vFogD * vFogD);
  gl_FragColor = vec4(col * (1. - ff * .7), 1.);
}`;
const SMOKE_FRAG = `
uniform sampler2D uMap; uniform vec3 fogColor; uniform float fogDensity; uniform float uGlow;
varying vec2 vUv; varying float vT; varying float vSeed; varying float vFogD;
void main() {
  vec4 s = texture2D(uMap, vUv);
  float a = s.a * smoothstep(0., .07, vT) * pow(1. - vT, 1.15) * .78;
  if (a < .004) discard;
  vec3 base = mix(vec3(.075, .07, .066), vec3(.2, .19, .18), vSeed * .6 + vT * .5);
  vec3 col = base * (.55 + s.r * 1.1) + vec3(1., .42, .12) * smoothstep(.16, 0., vT) * uGlow;
  float ff = 1. - exp(-fogDensity * fogDensity * vFogD * vFogD);
  gl_FragColor = vec4(mix(col, fogColor, ff * .85), a);
}`;
const FIRE_FRAG = `
uniform sampler2D uMap; uniform vec3 fogColor; uniform float fogDensity; uniform float uHot;
varying vec2 vUv; varying float vT; varying float vSeed; varying float vFogD;
void main() {
  vec4 s = texture2D(uMap, vUv);
  vec3 col = mix(vec3(1., .86, .55), vec3(1., .28, .04), smoothstep(0., .7, vT)) * (1. - vT) * uHot;
  float ff = 1. - exp(-fogDensity * fogDensity * vFogD * vFogD);
  gl_FragColor = vec4(col * s.a * (1. - ff * .7), 1.);
}`;

const AMB_VERT = `
attribute vec4 aOff; uniform float uTime, uSize, uFall, uWindK, uBox, uSpin;
varying vec2 vUv; varying float vSeed; varying float vFogD;
void main() {
  vec3 p = aOff.xyz + vec3(${WIND.x.toFixed(3)}, 0., ${WIND.z.toFixed(3)}) * uTime * uWindK * (.6 + aOff.w * .8) + vec3(sin(uTime * .7 + aOff.w * 40.), -uFall * (.6 + aOff.w * .8) * uTime, cos(uTime * .5 + aOff.w * 30.)) ;
  vec3 b = vec3(uBox, uBox * .5, uBox), c0 = cameraPosition - b * .5;
  p = mod(p - c0, b) + c0;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.);
  float rot = aOff.w * 6.28 + uTime * uSpin * (aOff.w - .5) * 4.;
  vec2 q = vec2(cos(rot) * position.x - sin(rot) * position.y, sin(rot) * position.x + cos(rot) * position.y) * vec2(1., .6 + .4 * sin(uTime * uSpin * 3. + aOff.w * 20.));
  mvPosition.xy += q * uSize * (.6 + aOff.w * .8);
  gl_Position = projectionMatrix * mvPosition; vUv = uv; vSeed = aOff.w; vFogD = -mvPosition.z;
}`;
function ambient(scene, rnd, tex) {
  const dot = tex(32, (x, S) => { const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }, false);
  const sheet = tex(32, (x, S) => { x.clearRect(0, 0, S, S); x.fillStyle = 'rgba(255,255,255,1)'; x.fillRect(4, 7, S - 8, S - 14); x.fillStyle = 'rgba(120,110,100,.6)'; for (let i = 0; i < 4; i++) x.fillRect(8, 11 + i * 3, S - 16 - (i % 2) * 6, 1); }, false);
  const mk = (n, box, u, frag, blend) => {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([rnd() * box, rnd() * box * .5, rnd() * box, rnd()], i * 4);
    g.setAttribute('aOff', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: AMB_VERT, fragmentShader: frag, transparent: true, depthWrite: false, blending: blend, fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uBox: { value: box }, ...u }]) }));
    m.frustumCulled = false; m.renderOrder = 5; scene.add(m); m.userData.n = n; return m;
  };
  const FOG = 'float ff = 1. - exp(-fogDensity * fogDensity * vFogD * vFogD);';
  const ash = mk(1400, 60, { uMap: { value: dot }, uSize: { value: .07 }, uFall: { value: .55 }, uWindK: { value: 1.6 }, uSpin: { value: .4 }, uCol: { value: new THREE.Color(.55, .52, .5) } },
    `uniform sampler2D uMap; uniform vec3 uCol, fogColor; uniform float fogDensity; varying vec2 vUv; varying float vSeed; varying float vFogD; void main(){ float a = texture2D(uMap, vUv).a * .55; ${FOG} gl_FragColor = vec4(mix(uCol * (.6 + vSeed * .6), fogColor, ff), a * (1. - ff * .5)); }`, THREE.NormalBlending);
  const emb = mk(420, 50, { uMap: { value: dot }, uSize: { value: .06 }, uFall: { value: -.9 }, uWindK: { value: 2.4 }, uSpin: { value: 0 }, uHot: { value: 2.2 } },
    `uniform sampler2D uMap; uniform float uHot, uTime, fogDensity; varying vec2 vUv; varying float vSeed; varying float vFogD; void main(){ float a = texture2D(uMap, vUv).a; float fl = .55 + .45 * sin(uTime * (6. + vSeed * 9.) + vSeed * 50.); ${FOG} gl_FragColor = vec4(vec3(1., .45, .12) * a * fl * uHot * (1. - ff), 1.); }`, THREE.AdditiveBlending);
  const paper = mk(36, 70, { uMap: { value: sheet }, uSize: { value: .32 }, uFall: { value: .35 }, uWindK: { value: 3.2 }, uSpin: { value: 1.2 }, uCol: { value: new THREE.Color(.8, .78, .72) } },
    `uniform sampler2D uMap; uniform vec3 uCol, fogColor; uniform float fogDensity; varying vec2 vUv; varying float vSeed; varying float vFogD; void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < .5) discard; ${FOG} gl_FragColor = vec4(mix(uCol * t.rgb * (.5 + vSeed * .5), fogColor, ff), 1.); }`, THREE.NormalBlending);
  return [ash, emb, paper];
}
function billboards(list, per, mat, rnd) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const n = list.reduce((a, s) => a + Math.round(per * Math.sqrt(s[3])), 0), src = new Float32Array(n * 4), seed = new Float32Array(n * 4);
  let k = 0;
  for (const s of list) for (let i = 0, m = Math.round(per * Math.sqrt(s[3])); i < m; i++, k++) { src.set([s[0], s[1], s[2], s[3]], k * 4); seed.set([i / m + rnd() * .02, rnd(), rnd(), rnd()], k * 4); }
  for (let i = n - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; for (let c = 0; c < 4; c++) { let t = src[i * 4 + c]; src[i * 4 + c] = src[j * 4 + c]; src[j * 4 + c] = t; t = seed[i * 4 + c]; seed[i * 4 + c] = seed[j * 4 + c]; seed[j * 4 + c] = t; } }   // shuffled: a lower count thins every column evenly
  g.setAttribute('aSrc', new THREE.InstancedBufferAttribute(src, 4)); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}

export function buildWar(scene, o) {
  const { W, solid, rects, rnd, tex, MT, hulkProto, put, wbox, q, mergeObj } = o;
  const fires = [], smokes = [], far = [];
  const uTime = { value: 0 }, fogU = THREE.UniformsLib.fog;

  /* ---- textures ---- */
  const smokeTex = tex(128, (x, S) => {
    x.clearRect(0, 0, S, S);
    for (let i = 0; i < 14; i++) {
      const a = rnd() * 6.28, r = rnd() * S * .2, cx = S / 2 + Math.cos(a) * r, cy = S / 2 + Math.sin(a) * r, R = S * (.16 + rnd() * .16);
      const g = x.createRadialGradient(cx - R * .25, cy - R * .3, 0, cx, cy, R), l = 150 + rnd() * 105 | 0;
      g.addColorStop(0, `rgba(${l},${l},${l},.55)`); g.addColorStop(1, `rgba(${l * .5 | 0},${l * .5 | 0},${l * .5 | 0},0)`); x.fillStyle = g; x.fillRect(0, 0, S, S);
    }
  }, false);
  const flameTex = tex(64, (x, S) => {
    x.clearRect(0, 0, S, S); const g = x.createRadialGradient(S / 2, S * .62, 0, S / 2, S * .55, S * .45);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.save(); x.translate(S / 2, S / 2); x.scale(.75, 1.15); x.translate(-S / 2, -S / 2); x.fillStyle = g; x.fillRect(0, 0, S, S); x.restore();
  }, false);
  const scorchTex = tex(128, (x, S) => {
    x.clearRect(0, 0, S, S);
    for (let i = 0; i < 9; i++) { const cx = S / 2 + (rnd() - .5) * S * .3, cy = S / 2 + (rnd() - .5) * S * .3, R = S * (.2 + rnd() * .25), g = x.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, 'rgba(8,7,6,.85)'); g.addColorStop(.6, 'rgba(15,12,10,.45)'); g.addColorStop(1, 'rgba(20,16,12,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }
  }, true);
  const scorchMat = new THREE.MeshStandardMaterial({ map: scorchTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 });
  // the marks laid while the city is built are merged into one mesh; the ones missiles leave later reuse 40 instanced slots (oldest first)
  const scorchGeos = [], so = new THREE.Object3D(); let scorchPool = null, spK = 0;
  const scorch = (x, y, z, r, nx = 0, nz = 0, h = 0) => {
    so.position.set(x, y, z); so.rotation.set(0, 0, 0); so.scale.set(1, 1, 1);
    if (!nx && !nz) { so.rotation.x = -Math.PI / 2; so.rotation.z = (scorchPool ? Math.random() : rnd()) * 6.28; } else so.rotation.y = Math.atan2(nx, nz);
    if (scorchPool) { so.scale.set(r * 2, h || r * 2, 1); so.updateMatrix(); scorchPool.setMatrixAt(spK % 40, so.matrix); spK++; scorchPool.count = Math.min(40, spK); scorchPool.instanceMatrix.needsUpdate = true; return; }
    so.updateMatrix(); scorchGeos.push(new THREE.PlaneGeometry(r * 2, (h || r * 2)).applyMatrix4(so.matrix));
  };

  /* ---- burnt-out car wrecks (cover) ---- */
  const charred = new THREE.MeshStandardMaterial({ color: 0x1c1916, roughness: .95, metalness: .3 }), rust = new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 1 });
  const HULKS = [[-2.7, -25, .5], [7.9, 72, 2.6], [-7.9, 84, 3.5], [58, 40.6, 1.35], [-80, -61.5, -.4]];
  for (const [x, z, ry] of HULKS) {
    let h;
    if (hulkProto) { h = hulkProto.clone(true); h.traverse(c => { if (c.isMesh) { c.material = /glass|lamp|head|tail|plate/i.test(c.material.name || '') ? charred : rnd() < .5 ? charred : rust; c.castShadow = c.receiveShadow = true; } }); if (mergeObj) mergeObj(h); }
    else { h = new THREE.Mesh(wbox(1.8, 1.2, 4.5), charred); h.position.y = .6; const g = new THREE.Group(); g.add(h); h = g; }
    h.position.set(x, -.06, z); h.rotation.set((rnd() - .5) * .06, ry, (rnd() - .5) * .08); scene.add(h);
    const L = 4.5, Wd = 1.8, ca = Math.abs(Math.cos(ry)), sa = Math.abs(Math.sin(ry)), hx = (sa * L + ca * Wd) / 2, hz = (ca * L + sa * Wd) / 2;
    solid(x - hx, z - hz, x + hx, z + hz, -1, 1.3, 'metal'); rects.push([x - hx, z - hz, hx * 2, hz * 2, '#3a2e28']);
    scorch(x, .015, z, 3.6); fires.push([x, .7, z, 1.15]); smokes.push([x, 1.3, z, 1.3]);
  }

  /* ---- burning floors in a few avenue-front buildings, with soot streaks up the facade ---- */
  const cand = (W.spec && W.spec.bld || []).filter(b => !b.open && b.h > 18 && Math.abs((b.z0 + b.z1) / 2) < 110 && (Math.abs(b.x0) < 17 || Math.abs(b.x1) < 17));
  for (let i = 0; i < Math.min(3, cand.length); i++) {
    const b = cand.splice((rnd() * cand.length) | 0, 1)[0], nx = b.x1 < 0 ? 1 : -1, xf = nx > 0 ? b.x1 : b.x0, zf = b.z0 + (b.z1 - b.z0) * (.3 + rnd() * .4);
    const floors = Math.max(1, Math.floor((b.h - 8) / 3.4)), y = 4.6 + 3.4 * (1 + ((rnd() * (floors - 1)) | 0)) + 1.1;
    for (const dz of [-1.6, 0, 1.6]) fires.push([xf + nx * .45, y + rnd() * .3, zf + dz, .95]);
    smokes.push([xf + nx * 1.2, y + 1.8, zf, 1.7]);
    scorch(xf + nx * .09, y + 3.2, zf, 3.2, nx, 0, 7);
  }

  /* ---- debris fires on the sidewalks ---- */
  for (const [x, z] of [[13.6, -45], [-13.6, 52]]) { fires.push([x, .35, z, .7]); smokes.push([x, .9, z, .8]); scorch(x, .175, z, 1.8); }

  /* ---- craters and rubble ---- */
  const chunks = [];
  const pile = (x, z, r, n, y = 0) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r, s = .12 + rnd() * .45 * (1 - d / r * .6); chunks.push([x + Math.cos(a) * d, y + s * .3 * (1 - d / r) + (1 - d / r) * r * .18, z + Math.sin(a) * d, s, rnd()]); } };
  for (const [x, z] of [[4.5, -30], [-5, 12], [6, 45], [-4, 95], [0, -92], [-30, 40], [70, -60]]) { scorch(x, .014, z, 3.2); pile(x, z, 2.4, 26); }
  for (const b of (W.spec && W.spec.bld || [])) if (rnd() < .3) { const nx = b.x1 < 0 ? 1 : -1, xf = (nx > 0 ? b.x1 : b.x0) + nx * 1.1, zf = b.z0 + (b.z1 - b.z0) * rnd(); pile(xf, zf, 1.4, 14, .16); }
  for (const [x, , z] of HULKS) pile(x + 2, z + 1.5, 1.2, 10);
  if (chunks.length) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MT.conc, chunks.length), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler();
    chunks.forEach(([x, y, z, s, r], i) => { m4.compose(new THREE.Vector3(x, y, z), qq.setFromEuler(e.set(r * 3, r * 7, r * 5)), new THREE.Vector3(s, s * (.4 + r * .5), s * (.7 + r * .4))); im.setMatrixAt(i, m4); });
    im.castShadow = im.receiveShadow = true; scene.add(im);
  }

  /* ---- smoke columns on the skyline ---- */
  for (const [x, z, s] of [[-170, -260, 5], [200, -170, 4], [-230, 150, 4.5], [150, 320, 5], [30, -430, 6], [-60, 380, 4]]) { far.push([x, 0, z, s]); smokes.push([x, 2, z, s]); fires.push([x, 1, z, s * .8]); }

  /* ---- GPU particles ---- */
  const mk = (frag, u, blend) => new THREE.ShaderMaterial({ vertexShader: BB_VERT, fragmentShader: frag, transparent: true, depthWrite: false, blending: blend, fog: true,
    uniforms: THREE.UniformsUtils.merge([fogU, u]) });
  const smokeM = mk(SMOKE_FRAG, { uTime: { value: 0 }, uMap: { value: smokeTex }, uLife: { value: 11 }, uRise: { value: 21 }, uSize: { value: 1.7 }, uSpread: { value: .6 }, uWindK: { value: 10 }, uGrow: { value: 5 }, uGlow: { value: .9 } }, THREE.NormalBlending);
  const fireAtlas = new THREE.TextureLoader().load('a/fire.webp'); fireAtlas.generateMipmaps = false; fireAtlas.minFilter = THREE.LinearFilter;
  const fireM = new THREE.ShaderMaterial({ vertexShader: FLAME_VERT, fragmentShader: FLAME_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true,
    uniforms: THREE.UniformsUtils.merge([fogU, { uTime: { value: 0 }, uMap: { value: null }, uSize: { value: 1.55 }, uHot: { value: 1.6 }, uCell: { value: new THREE.Vector2(96 / 1024, 128 / 1024) } }]) });
  fireM.uniforms.uMap.value = fireAtlas;
  const emberM = mk(FIRE_FRAG, { uTime: { value: 0 }, uMap: { value: flameTex }, uLife: { value: 2.8 }, uRise: { value: 7 }, uSize: { value: .09 }, uSpread: { value: .7 }, uWindK: { value: 3 }, uGrow: { value: -.3 }, uHot: { value: 3 } }, THREE.AdditiveBlending);
  const smokeMesh = billboards(smokes, 52, smokeM, rnd);
  { const n = fires.reduce((a, s) => a + Math.round(20 * Math.sqrt(s[3])), 0); for (let i = 0; i < n * 5 - 1; i++) rnd(); }   // the old fire particles' share of rnd
  const fireMesh = billboards(fires, 5, fireM, Math.random), emberMesh = billboards(fires, 12, emberM, rnd);
  smokeMesh.renderOrder = 3; fireMesh.renderOrder = 2; emberMesh.renderOrder = 4; scene.add(fireMesh, emberMesh, smokeMesh);
  const amb = ambient(scene, rnd, tex), mats = [smokeM, fireM, emberM, ...amb.map(m => m.material)];
  let night = false;

  /* ---- firelight: three lights move to the fires nearest the camera ---- */
  const near = fires.filter(f => !far.some(d => d[0] === f[0] && d[2] === f[2]));
  const lights = (q === 'low' ? [] : q === 'high' ? [0, 1] : [0]).map(() => { const l = new THREE.PointLight(0xff7a2a, 0, 16, 2); scene.add(l); return { l, f: null }; });
  let pick = 0;
  // extra fire/smoke emitters made at run time (exploded cars, damaged engines); positions are in the parent's space
  const fx = (kind, list) => { const m = billboards(list, kind === 'smoke' ? 52 : kind === 'ember' ? 12 : 5, kind === 'smoke' ? smokeM : kind === 'ember' ? emberM : fireM, rnd); m.renderOrder = kind === 'smoke' ? 3 : 2; return m; };
  if (scorchGeos.length) { const m = new THREE.Mesh(mergeGeometries(scorchGeos), scorchMat); m.receiveShadow = true; scene.add(m); }
  scorchPool = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), scorchMat, 40); scorchPool.count = 0; scorchPool.frustumCulled = false; scorchPool.receiveShadow = true; scene.add(scorchPool);
  return {
    fires: near, far, fx, charred, scorch, fireAtlas,
    setNight(on) { night = on; smokeM.uniforms.uGlow.value = on ? 1.6 : .9; fireM.uniforms.uHot.value = on ? 2.1 : 1.6; amb[0].material.uniforms.uCol.value.setRGB(on ? .3 : .55, on ? .27 : .52, on ? .25 : .5); amb[2].material.uniforms.uCol.value.setRGB(on ? .45 : .8, on ? .42 : .78, on ? .38 : .72); },
    setQuality(k) { const f = k === 'low' ? .45 : k === 'mid' ? .75 : 1; for (const m of [smokeMesh, fireMesh, emberMesh, ...amb]) { m.userData.n = m.userData.n || m.geometry.instanceCount; m.geometry.instanceCount = Math.round(m.userData.n * (m === fireMesh ? Math.max(f, .8) : f)); } },
    update(t, dt, cam) {
      for (const m of mats) m.uniforms.uTime.value = t;
      // each light keeps its fire; when the nearest fires change it fades out, moves, and fades back in (no popping)
      if ((pick -= dt) <= 0) { pick = 1.5; const s = near.map(f => [f, (f[0] - cam.x) ** 2 + (f[2] - cam.z) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, lights.length).filter(e => e[1] < 75 * 75).map(e => e[0]);
        const free = lights.filter(L => !L.f || !s.includes(L.f)); for (const f of s) if (!lights.some(L => L.f === f || L.next === f)) { const L = free.shift(); if (L) L.next = f; } }
      lights.forEach((L, i) => {
        L.k = L.k || 0; const target = L.next !== undefined ? 0 : L.f ? 1 : 0; L.k += (target - L.k) * Math.min(1, dt * 4);
        if (L.next !== undefined && L.k < .03) { L.f = L.next; L.next = undefined; }
        if (!L.f) { L.l.intensity = 0; return; }
        L.l.position.set(L.f[0], L.f[1] + .8, L.f[2]);
        L.l.intensity = (night ? 30 : 20) * L.f[3] * L.k * (.9 + .1 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3 + i));
      });
    },
  };
}
