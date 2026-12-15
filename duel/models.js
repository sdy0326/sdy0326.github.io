import * as THREE from 'three';
const R = Math.random;

/* ---------- procedural textures ---------- */
export function tex(size, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/* ---------- tileable value-noise data texture ---------- */
function vnoise(size, cells, seed) {
  const g = new Float32Array(cells * cells); let s = seed;
  for (let i = 0; i < g.length; i++) { s = (s * 16807) % 2147483647; g[i] = s / 2147483647; }
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * cells, fy = y / size * cells, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), x1 = (ix + 1) % cells, y1 = (iy + 1) % cells;
    const a = g[iy * cells + ix], b = g[iy * cells + x1], c = g[y1 * cells + ix], d = g[y1 * cells + x1];
    out[y * size + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }
  return out;
}
function fbm(size, base, seed) {
  const o = new Float32Array(size * size); let amp = .5, tot = 0;
  for (let k = 0; k < 5; k++) { const n = vnoise(size, base << k, seed + k * 101); for (let i = 0; i < o.length; i++) o[i] += n[i] * amp; tot += amp; amp *= .5; }
  for (let i = 0; i < o.length; i++) o[i] /= tot;
  return o;
}
export function noiseData() {
  const S = 256, ch = [fbm(S, 4, 11), fbm(S, 8, 23), fbm(S, 2, 37), fbm(S, 16, 51)], d = new Uint8Array(S * S * 4);
  for (let i = 0; i < S * S; i++) for (let c = 0; c < 4; c++) d[i * 4 + c] = Math.max(0, Math.min(255, (ch[c][i] - .5) * 2 * 255 + 128));
  const t = new THREE.DataTexture(d, S, S);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  // water normal map from channel 1
  const n = new Uint8Array(S * S * 4), h = ch[1];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, dx = (h[y * S + (x + 1) % S] - h[y * S + (x + S - 1) % S]) * 6, dy = (h[((y + 1) % S) * S + x] - h[((y + S - 1) % S) * S + x]) * 6;
    const l = Math.hypot(dx, dy, 1);
    n[i * 4] = (-dx / l * .5 + .5) * 255; n[i * 4 + 1] = (-dy / l * .5 + .5) * 255; n[i * 4 + 2] = (1 / l * .5 + .5) * 255; n[i * 4 + 3] = 255;
  }
  const nt = new THREE.DataTexture(n, S, S);
  nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.magFilter = THREE.LinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true;
  return { noise: t, waterNormal: nt };
}

/* ---------- assets (photo textures and scanned models from Poly Haven, CC0) ---------- */
const TEX = ['plaster_d', 'plaster_n', 'plaster2_d', 'plaster2_n', 'brick_d', 'brick_n', 'bark_d', 'bark_n',
  'asph_d', 'asph_n', 'pave_d', 'pave_n', 'conc_d', 'conc_n', 'fac1_d', 'fac1_n', 'fac2_d', 'fac2_n', 'fac3_d', 'fac3_n', 'fac4_d', 'fac4_n', 'roofc_d', 'roofc_n',
  'rifle_d', 'rifle_n', 'rifle_arm', 'acc_d', 'acc_n', 'acc_arm', 'pistol_d', 'pistol_n', 'pistol_arm', 'fpa0_d', 'fpa0_n', 'fpa1_d', 'fpa1_n'];
const url = f => new URL('./a/' + f, import.meta.url).href;
export async function loadAssets(onProg) {
  const L = new THREE.TextureLoader(), tx = {}, list = [...TEX.map(n => [n, n + '.jpg']), ['leaf', 'leaf.webp'], ['sky', 'sky.jpg']];
  let done = 0; const total = list.length + 4, tick = () => onProg(++done, total);
  const mj = fetch(url('models.json')).then(r => { if (!r.ok) throw new Error('models ' + r.status); return r.json(); }).then(j => { tick(); return j; });
  const swat = fetch(url('swat.json')).then(r => { if (!r.ok) throw new Error('swat ' + r.status); return r.json(); }).then(j => { tick(); return j; });
  const city = fetch(url('city.json')).then(r => r.ok ? r.json() : null).then(async j => { tick(); if (!j) return null; const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'); const b = atob(j.glb), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return (await new GLTFLoader().parseAsync(u.buffer, '')).scene; }).catch(e => { console.warn('city glb', e); return null; });
  const anims = fetch(url('anims.json')).then(r => { if (!r.ok) throw new Error('anims ' + r.status); return r.json(); }).then(j => { tick(); return decodeAnims(j); });
  await Promise.all(list.map(async ([n, f]) => {
    const t = await L.loadAsync(url(f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (!n.endsWith('_n') && !n.endsWith('_arm') && n !== 'sky') t.colorSpace = THREE.SRGBColorSpace;
    tx[n] = t; tick();
  }));
  tx.sky.generateMipmaps = false; tx.sky.minFilter = THREE.LinearFilter; tx.sky.wrapT = THREE.ClampToEdgeWrapping; tx.sky.anisotropy = 1;
  const models = await mj, pbr = n => new THREE.MeshStandardMaterial({ map: tx[n + '_d'], normalMap: tx[n + '_n'], aoMap: tx[n + '_arm'], roughnessMap: tx[n + '_arm'], metalnessMap: tx[n + '_arm'], roughness: 1, metalness: 1 });
  const geo = {}, geoLo = {}; for (const w of ['rifle', 'pistol']) { geo[w] = {}; for (const k in models[w]) geo[w][k] = geoFrom(models[w][k]); geoLo[w] = {}; for (const k in models[w]) geoLo[w][k] = models.lo && models.lo[w] && models.lo[w][k] ? geoFrom(models.lo[w][k]) : geo[w][k]; }
  const guns = { geo, geoLo, rifle: pbr('rifle'), acc: pbr('acc'), pistol: pbr('pistol'), glass: new THREE.MeshStandardMaterial({ color: 0x0a1622, roughness: .04, metalness: .9 }) };
  return { tx, models, guns, swat: await swat, anims: await anims, cityGLB: await city };
}
const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
export function geoFrom(m) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(dec(m.p, Float32Array), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(dec(m.n, Float32Array), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(dec(m.uv, Float32Array), 2));
  g.setIndex(new THREE.BufferAttribute(dec(m.i, Uint16Array), 1));
  return g;
}

/* ---------- materials ---------- */
export function makeMaterials(tx) {
  const std = (n, o = {}) => new THREE.MeshStandardMaterial({ map: tx[n + '_d'], normalMap: tx[n + '_n'] || null, roughness: .9, metalness: 0, ...o });
  for (const k of Object.keys(tx)) if (!tx[k]) delete tx[k];
  return {
    plaster: std('plaster', { color: 0xf2e6cf }), plaster2: std('plaster2', { color: 0xe9dcc6 }), plaster3: std('plaster', { color: 0xc6cdb8 }),
    brick: std('brick'), planks: std('planks'), siding: std('siding'), planksDark: std('planks2', { color: 0x9a8f80 }), barn: std('planks', { color: 0xc0564a }),
    roof: std('roof', { roughness: .8 }), roofB: std('slate', { roughness: .7 }),
    stone: std('stone'), blocks: std('blocks'), hay: std('hay', { color: 0xe8cf8a }),
    wood: std('wood', { color: 0x9a8468 }), bark: std('bark'), pinebark: std('pinebark', { color: 0x9a8a7a }),
    rock1: std('rock1', { roughness: .95 }), rock2: std('rock2', { roughness: .95 }), barrel: std('barrel', { roughness: .75 }), crate: std('crate', { roughness: .85 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1f1c1a, roughness: .9 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x0e1418, roughness: .05, metalness: .6 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x3a3c40, metalness: .7, roughness: .4 }),
  };
}

/* ---------- geometry helpers ---------- */
// box whose UVs follow world size (s metres per texture repeat)
export function wbox(w, h, d, s = 2) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / s, uv.getY(i) * dims[f][1] / s); }
  return g;
}
export function wcyl(r1, r2, h, seg, s = 2) {
  const g = new THREE.CylinderGeometry(r1, r2, h, seg), uv = g.attributes.uv, k = Math.max(1, Math.round(Math.PI * (r1 + r2) / s));
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * h / s);
  return g;
}
const Y = new THREE.Vector3(0, 1, 0);
export function limb(a, b, r, mat, parent) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(.01, L - r), 4, 8), mat);
  m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.castShadow = true;
  parent.add(m); return m;
}

/* ---------- weapons: photo-scanned bolt-action rifle and service pistol (Poly Haven, CC0) ---------- */
export const WEAPONS = [
  { id: 'rifle', name: '저격 소총', dmg: 70, head: 150, cool: 1.25, mag: 5, reload: 2.6, hip: .03, adsS: .0004, move: .025, fov: 15, scope: true, kick: .04,
    vHip: [.11, -.2, -.4], vAds: [0, -.085, -.16], muzzle: [0, .047, -.9], port: [.035, .05, -.06], tp: [.12, -.04, -.25], twist: -.55, fp: [0, -1.7, .09, -.75],
    hr: { p: [.04, .029, .167], f: [0, -.64, -.77], n: [-1, 0, 0], curl: 1.5 }, hl: { p: [-.03, -.08, -.22], f: [.3, .05, -.95], n: [.2, .98, 0], curl: 1.6 } },   // support hand under the handguard, fingers wrapped up its side
  { id: 'pistol', name: '권총', dmg: 26, head: 60, cool: .16, mag: 8, reload: 1.5, hip: .014, adsS: .005, move: .01, fov: 60, scope: false, kick: .02,
    vHip: [.15, -.15, -.45], vAds: [0, -.062, -.38], muzzle: [0, .04, -.13], port: [.02, .045, -.02], tp: [.2, .03, -.5], twist: .4, fp: [.1, -1.66, .02, -.25],
    hr: { p: [.03, -.045, .155], f: [-.15, .1, -.98], n: [-1, 0, 0], curl: 1.9 }, hl: null,
    hl3: { p: [-.045, -.065, .145], f: [.35, .15, -.92], n: [.9, .4, 0], curl: 1.25 }, aim3: [.16, .12, -.44] },   // support hand cupped under the shooting hand
  // combat knife and frag grenade: held in the right hand where the pistol grip sits
  { id: 'knife', name: '칼', dmg: 55, head: 100, cool: .55, mag: 0, reload: 0, hip: 0, adsS: 0, move: 0, fov: 75, scope: false, kick: 0, melee: true, range: 2.3,
    vHip: [.11, -.16, -.4], vAds: [.11, -.16, -.4], muzzle: [0, .12, -.02], port: [0, 0, 0], tp: [.2, .03, -.5], twist: .4, fp: [.1, -1.66, .02, -.25], rot: [-.95, .15, .2],
    hr: { p: [.03, -.045, .155], f: [-.15, .1, -.98], n: [-1, 0, 0], curl: 2.0 }, hl: null, hl3: null, aim3: [.18, .02, -.36] },
  { id: 'nade', name: '수류탄', dmg: 0, head: 0, cool: .9, mag: 3, reload: 0, hip: 0, adsS: 0, move: 0, fov: 75, scope: false, kick: 0, throwable: true,
    vHip: [.09, -.1, -.34], vAds: [.09, -.1, -.34], muzzle: [0, .05, .06], port: [0, 0, 0], tp: [.2, .03, -.5], twist: .4, fp: [.1, -1.66, .02, -.25], rot: [-.2, 0, .1],
    hr: { p: [.03, -.045, .155], f: [-.15, .1, -.98], n: [-1, 0, 0], curl: 1.7 }, hl: null, hl3: null, aim3: [.18, .02, -.36] },
  // supply-drop weapons: two-handed like the rifle (right hand on the rear grip, left on a front grip), no reload, gone when empty or when you die
  { id: 'minigun', name: '미니건', dmg: 13, head: 24, cool: .055, mag: 240, reload: 0, hip: .028, adsS: .018, move: .03, fov: 62, scope: false, kick: .006, auto: true, special: true, spin: .45,
    vHip: [.13, -.21, -.42], vAds: [.04, -.15, -.34], muzzle: [0, .025, -.68], port: [.06, .03, -.01], tp: [.12, -.06, -.3], twist: -.55, fp: [0, -1.7, .09, -.75],
    hr: { p: [.04, .029, .167], f: [0, -.64, -.77], n: [-1, 0, 0], curl: 1.7 }, hl: { p: [-.015, -.07, -.17], f: [.25, .1, -.95], n: [.2, .98, 0], curl: 1.7 } },
  { id: 'flame', name: '화염방사기', dmg: 6, head: 6, cool: .06, mag: 200, reload: 0, hip: 0, adsS: 0, move: 0, fov: 70, scope: false, kick: 0, auto: true, special: true, flame: true, range: 9,
    vHip: [.13, -.21, -.41], vAds: [.05, -.16, -.34], muzzle: [0, .022, -.65], port: [0, 0, 0], tp: [.12, -.06, -.3], twist: -.55, fp: [0, -1.7, .09, -.75],
    hr: { p: [.04, .029, .167], f: [0, -.64, -.77], n: [-1, 0, 0], curl: 1.7 }, hl: { p: [-.015, -.07, -.17], f: [.25, .1, -.95], n: [.2, .98, 0], curl: 1.7 } },
  // PUBG standard primaries & tactical smoke grenade (indices 6, 7, 8 preserve 0..5 network/supply indices)
  { id: 'ar', name: 'M416 돌격소총', dmg: 23, head: 54, cool: .088, mag: 30, reload: 2.15, hip: .019, adsS: .0022, move: .016, fov: 55, scope: false, holo: true, kick: .015, auto: true, selFire: true,
    vHip: [.115, -.175, -.39], vAds: [0, -.092, -.21], muzzle: [0, .034, -.64], port: [.034, .036, -.01], tp: [.12, -.04, -.26], twist: -.55, fp: [0, -1.7, .09, -.75],
    hr: { p: [.036, -.035, .125], f: [0, -.64, -.77], n: [-1, 0, 0], curl: 1.65 }, hl: { p: [-.022, -.085, -.22], f: [.28, .08, -.95], n: [.2, .98, 0], curl: 1.75 }, aim3: [.15, .08, -.32] },
  { id: 'shotgun', name: 'S1897 산탄총', dmg: 16, head: 28, pellets: 8, spread: .046, adsSpread: .031, cool: .82, mag: 5, reload: 2.4, hip: .012, adsS: .006, move: .012, fov: 62, scope: false, kick: .052, pump: true,
    vHip: [.115, -.18, -.39], vAds: [0, -.066, -.23], muzzle: [0, .038, -.66], port: [.032, .038, -.03], tp: [.12, -.04, -.26], twist: -.55, fp: [0, -1.7, .09, -.75],
    hr: { p: [.038, -.018, .155], f: [0, -.64, -.77], n: [-1, 0, 0], curl: 1.6 }, hl: { p: [-.025, -.025, -.31], f: [.3, .05, -.95], n: [.2, .98, 0], curl: 1.65 }, aim3: [.15, .08, -.32] },
  { id: 'smoke', name: 'M18 연막탄', dmg: 0, head: 0, cool: .9, mag: 2, reload: 0, hip: 0, adsS: 0, move: 0, fov: 75, scope: false, kick: 0, throwable: true, isSmoke: true,
    vHip: [.09, -.1, -.34], vAds: [.09, -.1, -.34], muzzle: [0, .05, .06], port: [0, 0, 0], tp: [.2, .03, -.5], twist: .4, fp: [.1, -1.66, .02, -.25], rot: [-.2, 0, .1],
    hr: { p: [.03, -.045, .155], f: [-.15, .1, -.98], n: [-1, 0, 0], curl: 1.7 }, hl: null, hl3: null, aim3: [.18, .02, -.36] },
];
let TAC = null;
function tacticalParts() {
  if (TAC) return TAC;
  const M = (c, mt, r, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: mt, roughness: r, ...o });
  const rec = M(0x22252a, .78, .36), ano = M(0x17191c, .65, .44), poly = M(0x1b1d20, .18, .72), steel = M(0x7c8288, .92, .26),
    chrome = M(0xc8cdd2, .95, .18), brass = M(0xc89b3c, .9, .3), shellRed = M(0xa81c18, .15, .52), wood = M(0x4e331e, .08, .68),
    smokeCan = M(0x55624a, .25, .62), smokeBand = M(0xd8c24a, .15, .55),
    holoGlass = new THREE.MeshStandardMaterial({ color: 0x102430, roughness: .05, metalness: .4, transparent: true, opacity: .26, depthWrite: false });
  const holoTex = tex(128, (x, S) => {
    x.clearRect(0, 0, S, S); const c = S / 2;
    x.strokeStyle = 'rgba(255,58,36,.95)'; x.lineWidth = 3.2;
    x.beginPath(); x.arc(c, c, S * .26, 0, Math.PI * 2); x.stroke();
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      x.beginPath(); x.moveTo(c + Math.cos(a) * S * .21, c + Math.sin(a) * S * .21);
      x.lineTo(c + Math.cos(a) * S * .32, c + Math.sin(a) * S * .32); x.stroke();
    }
    x.fillStyle = '#ff4428'; x.beginPath(); x.arc(c, c, 3.6, 0, Math.PI * 2); x.fill();
  });
  const holoRet = new THREE.MeshBasicMaterial({ map: holoTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
  const beadMat = new THREE.MeshBasicMaterial({ color: 0x55ff88, fog: false, toneMapped: false });
  const cyl = (r0, r1, len, seg = 14) => { const g = new THREE.CylinderGeometry(r0, r1, len, seg); g.rotateX(Math.PI / 2); return g; };
  const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
  const box = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };

  // --- M416 Tactical Assault Rifle (optical center at x = 0, y = 0.092) ---
  const arRec = [
    box(.044, .048, .21, 0, .028, .01),              // upper receiver
    box(.042, .042, .15, 0, -.014, .035),            // lower receiver
    box(.046, .038, .068, 0, -.032, -.018, .08),     // flared magwell
    box(.014, .014, .024, .026, .03, .055),          // brass deflector & forward assist
    box(.028, .012, .045, 0, .054, .09),             // T-charging handle
    at(cyl(.017, .017, .16, 12), 0, .024, .19),      // buffer tube
    // Quad-rail machined M-LOK / Picatinny handguard
    box(.046, .05, .28, 0, .026, -.235),
    box(.052, .012, .27, 0, .026, -.235),            // side Picatinny rails
  ];
  for (let k = 0; k < 18; k++) arRec.push(box(.024, .006, .008, 0, .055, -.36 + k * .024)); // machined top Picatinny teeth
  const arPoly = [
    box(.032, .105, .046, 0, -.072, .095, -.26),     // ergonomic angled pistol grip
    box(.008, .006, .046, 0, -.04, .045),            // trigger guard
    // HK416 SOPMOD telescoping stock
    box(.042, .052, .14, 0, .022, .265),
    box(.038, .095, .04, 0, -.004, .322, .08),
    box(.044, .102, .014, 0, -.005, .344, .08),      // rubber buttpad
    // Vertical tactical foregrip under handguard
    at(new THREE.CylinderGeometry(.014, .015, .086, 12), 0, -.044, -.22),
    box(.032, .014, .042, 0, -.004, -.22),
    // EOTech Holographic Sight housing (center y = 0.092)
    box(.046, .018, .082, 0, .064, -.015),           // sight base & battery box
    box(.05, .046, .052, -.0235 * 0 - .023, .092, -.005), // left hood wall (replaced by clean arch below)
  ];
  arPoly.pop(); // clean U-shaped EOTech hood around the clear sight window:
  arPoly.push(
    box(.006, .044, .052, -.022, .092, -.005),       // left protective hood
    box(.006, .044, .052, .022, .092, -.005),        // right protective hood
    box(.05, .006, .052, 0, .114, -.005),            // top protective hood
  );
  const arSteel = [
    at(cyl(.0105, .0105, .24, 14), 0, .034, -.49),   // 14.5" barrel
    box(.02, .026, .032, 0, .038, -.39),             // low-profile gas block
    at(cyl(.0135, .0135, .048, 12), 0, .034, -.625), // birdcage flash hider
    box(.005, .02, .008, 0, -.026, .048, -.3),       // curved trigger
  ];
  // Curved 30-round STANAG magazine (separate mesh so it animates out during reload!)
  const arMagParts = [
    box(.025, .085, .058, 0, -.072, -.022, .1),
    box(.025, .085, .058, 0, -.144, -.035, .24),
  ];
  const arBolt = mergeQuick([box(.006, .018, .058, .021, .034, -.01)]); // chrome/steel bolt carrier visible in ejection port

  // --- S1897 / M870 Tactical Pump Shotgun (sight line at x = 0, y = 0.066) ---
  const sgRec = [
    box(.044, .056, .21, 0, .024, .0),               // machined steel receiver
    box(.022, .01, .024, 0, .056, .075),             // ghost-ring rear sight base
    box(.004, .012, .008, -.007, .065, .075),        // ghost-ring left ear
    box(.004, .012, .008, .007, .065, .075),         // ghost-ring right ear
    box(.006, .024, .11, -.025, .024, -.005),        // side-saddle shell carrier plate
  ];
  const sgSteel = [
    at(cyl(.0125, .012, .55, 14), 0, .038, -.375),   // 18.5" 12-gauge barrel
    at(cyl(.0115, .0115, .47, 12), 0, .008, -.335),  // under-barrel 5-shell tubular magazine
    at(cyl(.013, .013, .018, 12), 0, .008, -.575),   // mag tube endcap
    box(.026, .044, .016, 0, .023, -.51),            // barrel-to-mag clamp
    at(cyl(.0155, .0155, .28, 12), 0, .041, -.25),   // perforated barrel heatshield
    box(.006, .01, .012, 0, .056, -.635),            // front sight ramp
  ];
  const sgPoly = [
    box(.034, .092, .048, 0, -.045, .125, -.38),     // tactical pistol grip
    box(.038, .056, .16, 0, .002, .21, .12),         // synthetic buttstock Comb
    box(.038, .098, .12, 0, -.018, .285, .06),       // stock rear
    box(.042, .106, .016, 0, -.02, .348, .06),       // thick rubber recoil pad
    box(.008, .006, .044, 0, -.016, .065),           // trigger guard
  ];
  // Ribbed pump forend (`mover` — slides along Z with left hand!)
  const sgPumpList = [at(cyl(.021, .021, .17, 14), 0, .008, -.31)];
  for (let k = 0; k < 8; k++) sgPumpList.push(at(cyl(.0235, .0235, .011, 14), 0, .008, -.38 + k * .02));
  // 4 red 12-gauge shells on the side-saddle + brass bases
  const sgShellRed = [], sgShellBrass = [];
  for (let k = 0; k < 4; k++) {
    const z = -.042 + k * .024;
    sgShellRed.push(at(new THREE.CylinderGeometry(.0085, .0085, .044, 10), -.032, .022, z));
    sgShellBrass.push(at(new THREE.CylinderGeometry(.009, .009, .014, 10), -.032, .046, z));
  }

  // --- M18 Tactical Smoke Grenade ---
  const smBody = new THREE.CylinderGeometry(.029, .029, .108, 18); smBody.translate(0, -.022, .066);
  const smBand = new THREE.CylinderGeometry(.0296, .0296, .022, 18); smBand.translate(0, -.01, .066);
  const smRimT = new THREE.CylinderGeometry(.0305, .0305, .007, 18); smRimT.translate(0, .031, .066);
  const smRimB = new THREE.CylinderGeometry(.0305, .0305, .007, 18); smRimB.translate(0, -.075, .066);
  const smFuse = new THREE.CylinderGeometry(.011, .013, .022, 14); smFuse.translate(0, .043, .066);
  const smThrown = mergeQuick([smBody.clone(), smRimT.clone(), smRimB.clone(), smFuse.clone()]);

  TAC = {
    mats: { rec, ano, poly, steel, chrome, brass, shellRed, wood, holoGlass, holoRet, beadMat, smokeCan, smokeBand },
    ar: { rec: mergeQuick(arRec), poly: mergeQuick(arPoly), steel: mergeQuick(arSteel), mag: mergeQuick(arMagParts), bolt: arBolt },
    sg: { rec: mergeQuick(sgRec), steel: mergeQuick(sgSteel), poly: mergeQuick(sgPoly), pump: mergeQuick(sgPumpList), shells: mergeQuick(sgShellRed), brass: mergeQuick(sgShellBrass) },
    sm: { body: smBody, band: smBand, rimT: smRimT, rimB: smRimB, fuse: smFuse, thrown: smThrown },
  };
  return TAC;
}
export function smokeThrownGeo() { return tacticalParts().sm.thrown; }
export function smokeMat() { return tacticalParts().mats.smokeCan; }
let SPX = null;
function specialParts() {
  if (SPX) return SPX;
  const M = (c, mt, r) => new THREE.MeshStandardMaterial({ color: c, metalness: mt, roughness: r });
  const gun = M(0x2b2e31, .75, .38), steel = M(0x8d9094, .9, .28), black = M(0x151617, .4, .6), olive = M(0x4a5233, .15, .7), brass = M(0xb8893a, .9, .35), red = M(0x8e2318, .35, .45), tan = M(0x6f6248, .1, .8);
  const cyl = (r0, r1, len, seg = 14) => { const g = new THREE.CylinderGeometry(r0, r1, len, seg); g.rotateX(Math.PI / 2); return g; };
  const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
  // --- minigun: receiver with a motor drum behind, a six-barrel cluster up front, carry handle, ammo box and belt on the left
  const mg = {
    gun: [at(new THREE.BoxGeometry(.13, .14, .36), 0, .03, .04), at(cyl(.065, .065, .16, 18), 0, .035, .28), at(cyl(.075, .075, .02, 18), 0, .035, .2), at(cyl(.06, .055, .1, 18), 0, .035, -.17)],
    black: [at(new THREE.BoxGeometry(.034, .12, .05).rotateX(.2), 0, -.075, .17), at(new THREE.BoxGeometry(.03, .12, .04), 0, -.1, -.24)],   // rear grip, front grip
    steel: [at(new THREE.TorusGeometry(.036, .008, 6, 14, Math.PI), 0, .095, .04)],
    olive: [at(new THREE.BoxGeometry(.075, .13, .17), -.115, -.02, .06)],
    brass: [], spin: []
  };
  for (let k = 0; k < 8; k++) mg.brass.push(at(new THREE.BoxGeometry(.012, .03, .018), -.085 + k * .009, .045 + Math.sin(k * .5) * .012, .02 + k * .002));   // belt of rounds feeding the gun
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; mg.spin.push(at(cyl(.0105, .0105, .72, 8), Math.cos(a) * .032, Math.sin(a) * .032, -.58)); }
  for (const z of [-.33, -.6, -.9]) mg.spin.push(at(cyl(.048, .048, .03, 16), 0, 0, z));
  // --- flamethrower: long wand with a heat shield, a fuel canister slung underneath, valve and hose, pilot flame at the tip
  const ft = {
    olive: [at(new THREE.BoxGeometry(.1, .11, .34), 0, .02, .05)],
    black: [at(new THREE.BoxGeometry(.034, .12, .05).rotateX(.2), 0, -.075, .17), at(new THREE.BoxGeometry(.03, .12, .04), 0, -.1, -.24), at(new THREE.TorusGeometry(.07, .012, 6, 14, Math.PI * 1.2).rotateY(Math.PI / 2), -.06, -.07, -.04)],
    steel: [at(cyl(.016, .02, .6, 10), 0, .03, -.48), at(cyl(.028, .022, .08, 12), 0, .03, -.82), at(cyl(.024, .024, .03, 12), 0, .03, -.13)],
    gun: [at(cyl(.034, .034, .32, 16), 0, .03, -.44)],   // the perforated heat shield (dark sleeve)
    red: [at(cyl(.055, .055, .3, 18), 0, -.1, -.03), at(new THREE.SphereGeometry(.055, 14, 8), 0, -.1, -.18), at(new THREE.SphereGeometry(.055, 14, 8), 0, -.1, .12)],
    tan: [at(new THREE.BoxGeometry(.11, .015, .2), 0, -.155, -.03)],   // strap over the canister
    brass: [at(cyl(.014, .014, .05, 10).rotateZ(.4), .04, -.05, .05)],   // valve
  };
  const pilot = new THREE.MeshBasicMaterial({ color: 0x66aaff, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false });
  // built a size too big: bring both down to rifle scale (positions shrink with them)
  for (const set of [mg, ft]) for (const list of Object.values(set)) for (const g of list) g.scale(.72, .72, .72);
  SPX = { mats: { gun, steel, black, olive, brass, red, tan }, mg, ft, pilot };
  return SPX;
}
let KN = null;
function knifeParts() {
  if (KN) return KN;
  // built in knife space (x: along the blade from the guard, y: across it, spine up, z: thickness), then laid along the grip axis so
  // the blade comes out of the top of the fist. A clip-point fighting knife: black-coated blade with a bright ground edge and a fuller,
  // an oval steel guard, a stacked-leather grip with ridges, a steel pommel
  const ax = new THREE.Vector3(0, .085, -.045).normalize(), side = new THREE.Vector3(0, .045, .085).normalize(), top = new THREE.Vector3(0, .004, .043);
  const toGrip = new THREE.Matrix4().makeBasis(ax, side, new THREE.Vector3(1, 0, 0)).setPosition(top);
  const sh = new THREE.Shape();
  sh.moveTo(0, -.0115); sh.lineTo(.1, -.013); sh.quadraticCurveTo(.168, -.0125, .186, .0045);   // straight edge, then the belly sweeping up to the point
  sh.quadraticCurveTo(.168, .0085, .146, .0118); sh.lineTo(.028, .0138); sh.lineTo(0, .0138); sh.lineTo(0, -.0115);   // the clip, the spine, the ricasso
  const blade = new THREE.ExtrudeGeometry(sh, { depth: .0016, bevelEnabled: true, bevelThickness: .0016, bevelSize: .0042, bevelSegments: 2, curveSegments: 14 }); blade.translate(0, 0, -.0008);
  const fs = new THREE.Shape(); fs.moveTo(.022, .0058); fs.lineTo(.112, .0058); fs.quadraticCurveTo(.12, .0078, .112, .0098); fs.lineTo(.022, .0098); fs.quadraticCurveTo(.016, .0078, .022, .0058);
  const fuller = [-1, 1].map(sd => { const g = new THREE.ShapeGeometry(fs, 6); if (sd < 0) { g.index.array.reverse(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setZ(i, -1); } g.translate(0, 0, sd * .00252); return g; });
  const guard = new THREE.CylinderGeometry(.0105, .0105, .0055, 20); guard.scale(1, 1, 1); guard.rotateZ(Math.PI / 2); guard.scale(1, 2.45, 1.05); guard.translate(-.003, .001, 0);
  const lathe = (pts, seg = 16) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.rotateZ(-Math.PI / 2); return g; };
  // stacked leather washers: a ridge every 8 mm, the grip swelling a little in the middle
  const gp = [[.0001, -.0075], [.0118, -.0075]]; for (let k = 0; k <= 12; k++) { const y = -.009 - k * .0078, sw = 1 + .1 * Math.sin(k / 12 * Math.PI); gp.push([.0124 * sw, y], [.0131 * sw, y - .0022], [.0131 * sw, y - .0052], [.0124 * sw, y - .0074]); } gp.push([.0118, -.1135], [.0001, -.1135]);
  const handle = lathe(gp, 18); handle.scale(1, 1.13, .9);
  const spacer = lathe([[.0001, -.0055], [.0112, -.0055], [.0114, -.009], [.0001, -.009]], 16); spacer.scale(1, 1.12, .9);
  const pommel = lathe([[.0001, -.113], [.0122, -.113], [.0128, -.118], [.0122, -.124], [.0085, -.1285], [.0001, -.1295]], 16); pommel.scale(1, 1.12, .92);
  for (const g of [blade, ...fuller, guard, handle, spacer, pommel]) g.applyMatrix4(toGrip);
  // grenade: an M67-style frag. Body, fuse well and cap, the curved spoon along the side, the pull ring and its pin
  const body = new THREE.SphereGeometry(.033, 20, 14); body.scale(1, 1.22, 1); body.translate(0, -.03, .066);
  const neck = new THREE.CylinderGeometry(.011, .014, .012, 14); neck.translate(0, .009, .066);
  const fuse = new THREE.CylinderGeometry(.0105, .0115, .016, 14); fuse.translate(0, .021, .066);
  const sp = new THREE.Shape(); sp.moveTo(-.006, 0); sp.lineTo(.006, 0); sp.lineTo(.0055, .07); sp.lineTo(-.0055, .07); sp.lineTo(-.006, 0);
  const lever = new THREE.ExtrudeGeometry(sp, { depth: .0018, bevelEnabled: false }); lever.rotateX(-Math.PI / 2 - .12); lever.translate(0, .026, .056);
  { const P = lever.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = (y - .026) / -.07; P.setZ(i, P.getZ(i) - .012 * Math.sin(Math.min(1, Math.max(0, k)) * Math.PI) - .006 * k); } lever.computeVertexNormals(); }
  const ring = new THREE.TorusGeometry(.0115, .0016, 6, 18); ring.rotateY(Math.PI / 2); ring.translate(.019, .03, .066);
  const pin = new THREE.CylinderGeometry(.0011, .0011, .03, 6); pin.rotateZ(Math.PI / 2); pin.translate(.006, .022, .066);
  const thrown = mergeQuick([body.clone(), neck.clone(), fuse.clone()]);
  KN = { blade, fuller, guard, handle, spacer, pommel, body, neck, fuse, lever, ring, pin, thrown,
    coat: new THREE.MeshStandardMaterial({ color: 0x2a2c2f, metalness: .55, roughness: .42 }), edge: new THREE.MeshStandardMaterial({ color: 0xd6dadd, metalness: 1, roughness: .16 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x151617, metalness: .5, roughness: .55 }), steel: new THREE.MeshStandardMaterial({ color: 0x8a8c8f, metalness: .9, roughness: .3 }),
    grip: new THREE.MeshStandardMaterial({ color: 0x5c3d25, roughness: .78, metalness: 0 }),
    olive: new THREE.MeshStandardMaterial({ color: 0x4b5435, roughness: .62, metalness: .08 }), metal: new THREE.MeshStandardMaterial({ color: 0x8d8c84, metalness: .8, roughness: .35 }) };
  return KN;
}
// a few small geometries with the same attributes as one (position, normal, uv)
function mergeQuick(list) {
  const geos = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of geos) n += g.attributes.position.count;
  const out = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const sz = geos[0].attributes[k].itemSize, arr = new Float32Array(n * sz); let o = 0; for (const g of geos) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, sz)); }
  return out;
}
export function nadeThrownGeo() { return knifeParts().thrown; }
export function nadeMats() { const K = knifeParts(); return { olive: K.olive, metal: K.metal }; }
// lo: the lighter copy of the rifle / pistol (about a fifth of the triangles), for guns in other players' hands
export function makeWeapon(i, A, shadow = true, lo = false) {
  const W = WEAPONS[i], G = A.guns, g = new THREE.Group(), GS = lo && G.geoLo ? G.geoLo : G.geo;
  const add = (part, mat) => { const o = new THREE.Mesh(GS[W.id][part], mat); o.castShadow = shadow; g.add(o); return o; };
  let mover, hotMesh = null;
  const addG = (geo, mat) => { const o = new THREE.Mesh(geo, mat); o.castShadow = shadow; g.add(o); return o; };
  const mkHot = (r0, r1, len, y, z, parent = g) => {
    if (lo) return null;
    const cg = new THREE.CylinderGeometry(r0, r1, len, 12, 1, true); cg.rotateX(Math.PI / 2);
    const hm = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: 0xff3b08, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    hm.position.set(0, y, z); hm.visible = false; parent.add(hm); return hm;
  };
  if (W.id === 'rifle') { add('body', G.rifle); mover = add('bolt', G.rifle); add('scope', G.acc); add('glass', G.glass); hotMesh = mkHot(.0108, .0118, .36, .047, -.66); }
  else if (W.id === 'knife') { const K = knifeParts(); addG(K.blade, [K.coat, K.edge]); for (const f of K.fuller) addG(f, K.dark); addG(K.guard, K.steel); addG(K.spacer, K.steel); addG(K.handle, K.grip); addG(K.pommel, K.steel); mover = new THREE.Object3D(); g.add(mover); }
  else if (W.id === 'nade') { const K = knifeParts(); addG(K.body, K.olive); addG(K.neck, K.olive); addG(K.fuse, K.metal); addG(K.lever, K.metal); mover = new THREE.Group(); g.add(mover); const r = new THREE.Mesh(K.ring, K.metal), p = new THREE.Mesh(K.pin, K.metal); mover.add(r, p); mover.userData.ring = true; }   // mover: the ring and pin, pulled away when the pin comes out
  else if (W.id === 'minigun' || W.id === 'flame') {
    const S = specialParts(), set = W.id === 'minigun' ? S.mg : S.ft;
    for (const [k, list] of Object.entries(set)) if (k !== 'spin') for (const geo of list) addG(geo, S.mats[k]);
    mover = new THREE.Group(); mover.position.set(0, .035 * .72, 0); g.add(mover);
    if (W.id === 'minigun') { for (const b of S.mg.spin) { const m = new THREE.Mesh(b, S.mats.steel); m.castShadow = shadow; mover.add(m); } hotMesh = mkHot(.034, .034, .44, 0, -.42, mover); }
    else { const p = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 6), S.pilot); p.position.set(0, -.009, -.63); mover.add(p); mover.userData.pilot = p; }
  }
  else if (W.id === 'ar') {
    const T = tacticalParts(), M = T.mats;
    addG(T.ar.rec, M.rec); addG(T.ar.poly, M.poly); addG(T.ar.steel, M.steel);
    const mag = addG(T.ar.mag, M.ano); g.userData_mag = mag;
    mover = addG(T.ar.bolt, M.chrome);
    hotMesh = mkHot(.0114, .0114, .24, .034, -.49);
    if (!lo) {
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(.036, .032), M.holoGlass); glass.position.set(0, .092, -.005); g.add(glass);
      const ret = new THREE.Mesh(new THREE.PlaneGeometry(.024, .024), M.holoRet); ret.position.set(0, .092, -.008); ret.renderOrder = 8; g.add(ret);
    }
  }
  else if (W.id === 'shotgun') {
    const T = tacticalParts(), M = T.mats;
    addG(T.sg.rec, M.rec); addG(T.sg.steel, M.steel); addG(T.sg.poly, M.poly);
    addG(T.sg.shells, M.shellRed); addG(T.sg.brass, M.brass);
    const boltM = new THREE.Mesh(new THREE.BoxGeometry(.006, .016, .062), M.chrome); boltM.position.set(.02, .034, -.02); g.add(boltM);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(.0028, 6, 6), M.beadMat); bead.position.set(0, .064, -.635); g.add(bead);
    mover = addG(T.sg.pump, M.poly);
    hotMesh = mkHot(.0132, .0128, .34, .038, -.46);
  }
  else if (W.id === 'smoke') {
    const T = tacticalParts(), M = T.mats, K = knifeParts();
    addG(T.sm.body, M.smokeCan); addG(T.sm.band, M.smokeBand); addG(T.sm.rimT, K.metal); addG(T.sm.rimB, K.metal); addG(T.sm.fuse, K.metal);
    const lv = addG(K.lever, K.metal); lv.position.y += .02;
    mover = new THREE.Group(); g.add(mover); const r = new THREE.Mesh(K.ring, K.metal), p = new THREE.Mesh(K.pin, K.metal); r.position.y += .02; p.position.y += .02; mover.add(r, p); mover.userData.ring = true;
  }
  else { add('body', G.pistol); mover = add('slide', G.pistol); }
  const o = p => { const x = new THREE.Object3D(); x.position.fromArray(p); g.add(x); return x; };
  g.userData = { W, mover, hotMesh, mag: g.userData_mag || null, muzzle: o(W.muzzle), port: o(W.port), hr: o(W.hr.p), hl: W.hl ? o(W.hl.p) : null, hl3: W.hl3 ? o(W.hl3.p) : null };
  if (W.id === 'rifle') { const b = G.geo.rifle.scope.boundingBox || (G.geo.rifle.scope.computeBoundingBox(), G.geo.rifle.scope.boundingBox); g.userData.lens = o([(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.min.z - .005]); }
  return g;
}

/* ---------- the players: SWAT character driven by the retargeted clips ---------- */
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _e = new THREE.Vector3(), _d1 = new THREE.Vector3(), _d2 = new THREE.Vector3(), _p = new THREE.Vector3(), _t = new THREE.Vector3(), _pole = new THREE.Vector3();
const _qp = new THREE.Quaternion(), _qw = new THREE.Quaternion(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qa = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Yup = new THREE.Vector3(0, 1, 0);
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
function rotWorld(bone, q) {   // turn a bone by a world-space rotation
  bone.parent.getWorldQuaternion(_qp); bone.getWorldQuaternion(_qw);
  bone.quaternion.copy(_qp.invert()).multiply(q).multiply(_qw); bone.updateWorldMatrix(false, true);
}
function reach(upper, fore, hand, target, pole) {   // two-bone IK: put the hand on the target, elbow toward the pole
  upper.getWorldPosition(_a); fore.getWorldPosition(_b); hand.getWorldPosition(_c);
  const lab = _a.distanceTo(_b), lcb = _b.distanceTo(_c), lat = Math.min(Math.max(_a.distanceTo(target), .05), (lab + lcb) * .999);
  _d1.subVectors(target, _a).normalize(); _p.copy(pole).addScaledVector(_d1, -pole.dot(_d1)).normalize();
  const cosA = Math.min(1, Math.max(-1, (lab * lab + lat * lat - lcb * lcb) / (2 * lab * lat))), sinA = Math.sqrt(1 - cosA * cosA);
  _e.copy(_a).addScaledVector(_d1, lab * cosA).addScaledVector(_p, lab * sinA);
  _d1.subVectors(_b, _a).normalize(); _d2.subVectors(_e, _a).normalize(); rotWorld(upper, _q.setFromUnitVectors(_d1, _d2));
  fore.getWorldPosition(_b); hand.getWorldPosition(_c);
  _d1.subVectors(_c, _b).normalize(); _d2.subVectors(target, _b).normalize(); rotWorld(fore, _q.setFromUnitVectors(_d1, _d2));
}
function rig(model) {
  const bone = n => model.getObjectByName('mixamorig' + n);
  const side = S => ({ arm: bone(S + 'Arm'), fore: bone(S + 'ForeArm'), hand: bone(S + 'Hand'), idx: bone(S + 'HandIndex1'), mid: bone(S + 'HandMiddle1'), pinky: bone(S + 'HandPinky1'),
    thumb: [1, 2, 3].map(k => bone(S + 'HandThumb' + k)).filter(Boolean), chains: ['Index', 'Middle', 'Ring', 'Pinky'].map(f => [1, 2, 3].map(k => bone(S + 'Hand' + f + k)).filter(Boolean)) });
  const B = { spine: bone('Spine1'), head: bone('Head'), R: side('Right'), L: side('Left') };
  if (!(B.spine && B.head && [B.R, B.L].every(s => s.arm && s.fore && s.hand && s.idx && s.mid && s.pinky))) return null;
  // remember, in the forearm's own frame, which way the palm faces at rest: used to roll the forearm with the hand
  model.updateMatrixWorld(true);
  for (const [S, right] of [[B.R, true], [B.L, false]]) { palm(S, right, _d2); S.ref = _d2.clone().applyQuaternion(S.fore.getWorldQuaternion(_qg).invert()); }
  return B;
}
const _F = new THREE.Vector3(), _N = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), _ax = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _qg = new THREE.Quaternion();
function palm(S, right, out) {   // unit normal pointing out of the palm
  S.hand.getWorldPosition(_a); S.idx.getWorldPosition(_c); S.pinky.getWorldPosition(_e);
  out.subVectors(_c, _a).cross(_p.subVectors(_e, _a)); if (!right) out.negate(); return out.normalize();
}
function curlChain(ch, toward, a0, a1) {   // bend a finger about one fixed axis so it closes toward `toward`
  if (ch.length < 1) return; const nx0 = ch[1] || ch[0].children[0]; if (!nx0) return;
  ch[0].getWorldPosition(_a); nx0.getWorldPosition(_b); _ax.subVectors(_b, _a).normalize().cross(toward); if (_ax.lengthSq() < 1e-6) return; _ax.normalize();
  for (let j = 0; j < ch.length; j++) rotWorld(ch[j], _q.setFromAxisAngle(_ax, j ? a1 : a0));
}
// put one hand on the weapon: wrist to its target, palm and knuckles turned the given way, forearm rolled to match, fingers closed
function hold(S, right, gun, pole, third = false, skipFingers = false) {
  const U = gun.userData, sup = third && !U.hl && U.hl3, h = right ? U.W.hr : sup ? U.W.hl3 : U.W.hl;
  (right ? U.hr : sup ? U.hl3 : U.hl).getWorldPosition(_t);
  gun.getWorldQuaternion(_qg); _F.fromArray(h.f).normalize().applyQuaternion(_qg); _N.fromArray(h.n).applyQuaternion(_qg);
  holdAt(S, right, _t, _F, _N, h.curl, pole, skipFingers);
}
// hand on a world point, fingers pointing along F with the palm facing N, fingers closed by `curl`
function holdAt(S, right, target, F, N, curl, pole, skipFingers = false) {
  _F.copy(F).normalize(); _N.copy(N); _N.addScaledVector(_F, -_N.dot(_F)).normalize();
  reach(S.arm, S.fore, S.hand, target, pole);
  palm(S, right, _d2); S.hand.getWorldPosition(_a); S.mid.getWorldPosition(_b); _d1.subVectors(_b, _a).normalize();
  _d2.addScaledVector(_d1, -_d2.dot(_d1)).normalize();
  _m1.makeBasis(_d1, _d2, _s1.crossVectors(_d1, _d2)); _m2.makeBasis(_F, _N, _s2.crossVectors(_F, _N));
  rotWorld(S.hand, _q.setFromRotationMatrix(_m2.multiply(_m1.transpose())));
  // roll the forearm about its own length toward the hand, so the wrist does not twist like a wrung cloth
  S.fore.getWorldPosition(_a); S.hand.getWorldPosition(_b); _d1.subVectors(_b, _a).normalize();
  _s1.copy(S.ref).applyQuaternion(S.fore.getWorldQuaternion(_qg)); _s1.addScaledVector(_d1, -_s1.dot(_d1)); _s2.copy(_N).addScaledVector(_d1, -_N.dot(_d1));
  if (_s1.lengthSq() > 1e-4 && _s2.lengthSq() > 1e-4) {
    _s1.normalize(); _s2.normalize(); const ang = Math.atan2(_p.crossVectors(_s1, _s2).dot(_d1), _s1.dot(_s2)) * .8;
    rotWorld(S.fore, _q.setFromAxisAngle(_d1, ang)); rotWorld(S.hand, _q.setFromAxisAngle(_d1, -ang));
  }
  if (!skipFingers) {
    for (const ch of S.chains) curlChain(ch, _N, curl * .8, curl);
    _s1.copy(_F).multiplyScalar(.9).addScaledVector(_N, .35).normalize(); curlChain(S.thumb, _s1, .3, .3);
  }
}
/* ---------- retargeted Mixamo clips (Pro Rifle Pack, prone, reload, hit, deaths), blended by hand ---------- */
function decodeAnims(j) {
  const clips = {};
  for (const k in j.clips) {
    const c = j.clips[k], q = dec(c.q, Int16Array), h = dec(c.h, Int16Array), Q = new Float32Array(q.length), Hp = new Float32Array(h.length);
    for (let i = 0; i < q.length; i++) Q[i] = q[i] / 32767; for (let i = 0; i < h.length; i++) Hp[i] = h[i] / 10;
    clips[k] = { n: c.n, dur: c.dur, loop: !!c.loop, spd: Math.hypot(c.v[0], c.v[1]), Q, H: Hp };
  }
  return { bones: j.bones, fps: j.fps, clips };
}
class Pose {
  constructor(model, AN) {
    this.AN = AN; this.b = AN.bones.map(n => model.getObjectByName(n)); this.nb = this.b.length; this.ok = this.b.every(Boolean);
    this.acc = new Float32Array(this.nb * 4); this.w = new Float32Array(this.nb); this.hp = new Float32Array(3); this.hw = 0;
    this.upper = AN.bones.map(n => /Spine|Neck|Head|Shoulder|Arm|Hand/.test(n));
    this.arms = AN.bones.map(n => /Shoulder|Arm|Hand/.test(n));
  }
  begin() { this.acc.fill(0); this.w.fill(0); this.hp.fill(0); this.hw = 0; }
  add(key, t, wt, mask = null) {   // clip at time t (s), weight wt; mask limits it to some bones
    const c = this.AN.clips[key]; if (!c || wt <= 1e-3) return;
    let f = t * this.AN.fps; f = c.loop ? ((f % c.n) + c.n) % c.n : Math.min(Math.max(f, 0), c.n - 1);
    const i0 = Math.floor(f), i1 = c.loop ? (i0 + 1) % c.n : Math.min(i0 + 1, c.n - 1), a = f - i0, Q = c.Q, nb = this.nb, A = this.acc;
    for (let k = 0; k < nb; k++) {
      if (mask && !mask[k]) continue;
      const o0 = (i0 * nb + k) * 4, o1 = (i1 * nb + k) * 4, o = k * 4, sg = Q[o0] * Q[o1] + Q[o0 + 1] * Q[o1 + 1] + Q[o0 + 2] * Q[o1 + 2] + Q[o0 + 3] * Q[o1 + 3] < 0 ? -1 : 1;
      let x = Q[o0] + (Q[o1] * sg - Q[o0]) * a, y = Q[o0 + 1] + (Q[o1 + 1] * sg - Q[o0 + 1]) * a, z = Q[o0 + 2] + (Q[o1 + 2] * sg - Q[o0 + 2]) * a, w = Q[o0 + 3] + (Q[o1 + 3] * sg - Q[o0 + 3]) * a;
      const l = Math.hypot(x, y, z, w) || 1, s2 = (A[o] * x + A[o + 1] * y + A[o + 2] * z + A[o + 3] * w < 0 ? -wt : wt) / l;
      A[o] += x * s2; A[o + 1] += y * s2; A[o + 2] += z * s2; A[o + 3] += w * s2; this.w[k] += wt;
    }
    if (!mask) { const H = c.H, h0 = i0 * 3, h1 = i1 * 3; for (let j = 0; j < 3; j++) this.hp[j] += (H[h0 + j] + (H[h1 + j] - H[h0 + j]) * a) * wt; this.hw += wt; }
  }
  fade(f, mask = null) {   // scale down what is there, to lay another clip over it
    for (let k = 0; k < this.nb; k++) { if (mask && !mask[k]) continue; const o = k * 4; this.acc[o] *= f; this.acc[o + 1] *= f; this.acc[o + 2] *= f; this.acc[o + 3] *= f; this.w[k] *= f; }
    if (!mask) { this.hp[0] *= f; this.hp[1] *= f; this.hp[2] *= f; this.hw *= f; }
  }
  end() {
    const A = this.acc;
    for (let k = 0; k < this.nb; k++) { const o = k * 4, l = Math.hypot(A[o], A[o + 1], A[o + 2], A[o + 3]); if (l > 1e-6) this.b[k].quaternion.set(A[o] / l, A[o + 1] / l, A[o + 2] / l, A[o + 3] / l); }
    if (this.hw > 1e-6) this.b[0].position.set(this.hp[0] / this.hw, this.hp[1] / this.hw, this.hp[2] / this.hw);
  }
}
const DIRS = ['f', 'fr', 'r', 'br', 'b', 'bl', 'l', 'fl'];
export const DEATHS = ['d_fh', 'd_bh', 'd_r', 'd_b', 'd_f', 'd_ch', 'd_p'];
// weights of [idle, tier1, tier2, ...] for a ground speed, given each tier's own speed
function tierW(spd, sp, out) {
  out.fill(0); if (spd <= 0) { out[0] = 1; return out; }
  for (let i = 0; i < sp.length; i++) {
    const lo = i ? sp[i - 1] : 0;
    if (spd <= sp[i]) { const f = (spd - lo) / (sp[i] - lo); out[i] = 1 - f; out[i + 1] = f; return out; }
  }
  out[sp.length] = 1; return out;
}
const _gq = new THREE.Quaternion(), _gq2 = new THREE.Quaternion(), _hq = new THREE.Quaternion(), _gp = new THREE.Vector3(), _gp2 = new THREE.Vector3(), _ax2 = new THREE.Vector3(), _eu = new THREE.Euler();
export function makeSoldier(color, A) {
  const AN = A.anims, C = AN.clips, g = new THREE.Group(), model = makeSwat(A); g.add(model);
  const mats = model.userData.mats; model.userData.mesh.castShadow = true; model.userData.mesh.receiveShadow = true;
  const setTeam = c => { for (const m of mats) m.color.set(0xffffff).lerp(new THREE.Color(c), .22); }; setTeam(color);
  const B = rig(model), P = new Pose(model, AN), bone = n => model.getObjectByName('mixamorig' + n);
  // Pre-curl 3rd-person fingers once into a natural weapon grip before capturing restPose (saves 30 recursive bone IK traversals/frame per soldier!)
  if (B) {
    model.updateMatrixWorld(true);
    for (const [S, right] of [[B.R, true], [B.L, false]]) {
      palm(S, right, _N);
      for (const ch of S.chains) curlChain(ch, _N, 1.15, 1.45);
    }
  }
  const reset = restPose(model);
  const spine = ['Spine', 'Spine1', 'Spine2'].map(bone), chest = bone('Spine2'), hips = bone('Hips'), head = bone('Head');
  const legs = ['Left', 'Right'].map(s => [bone(s + 'UpLeg'), bone(s + 'Leg'), bone(s + 'Foot')]), arms = ['Left', 'Right'].map(s => [bone(s + 'Arm'), bone(s + 'ForeArm')]);
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLINT(), color: new THREE.Color(9, 8, 6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, sizeAttenuation: false, fog: false, toneMapped: false }));
  glint.scale.setScalar(.06); glint.visible = false;
  const guns = Array(WEAPONS.length).fill(null);
  const ensureGun = i => {
    if (!guns[i]) {
      const o = makeWeapon(i, A, true, true); o.visible = false; g.add(o);
      if (i === 0 && o.userData.lens) o.userData.lens.add(glint);
      guns[i] = o;
    }
    return guns[i];
  };
  // Single idle pose evaluation computes hip height & all weapon hand-offsets at once
  P.begin(); P.add('idle', 0, 1); P.end(); g.updateMatrixWorld(true);
  const hipY = hips.getWorldPosition(new THREE.Vector3()).y;
  B.R.hand.getWorldPosition(_gp); B.R.hand.getWorldQuaternion(_hq);
  const hi0 = _hq.clone().invert();
  const offs = WEAPONS.map(W => {
    const gpos = _gp.clone().sub(new THREE.Vector3().fromArray(W.hr.p));
    return { q: hi0.clone(), p: gpos.sub(_gp).applyQuaternion(hi0) };
  });
  let cur = 0, ph = Math.random(), pph = 0, it = Math.random() * 3, airT = 0, wAim = 1, wRel = 0, wHit = 0, wSeat = 0;
  ensureGun(0).visible = true;
  const helm = makeHelmetMesh(); helm.castShadow = true; g.add(helm);
  const setHelmet = on => { helm.visible = !!on; };
  const _wl = new THREE.Vector3(), _wr = new THREE.Vector3(), _wf = new THREE.Vector3(), _wn = new THREE.Vector3(), _wp = new THREE.Vector3();
  const ws = [1, 0, 0], tw = new Float32Array(4), hb = [...Array(11)].map(() => [0, 0, 0, 0, 0]);
  const setWeapon = i => { i = Math.max(0, Math.min(WEAPONS.length - 1, i | 0)); if (i !== cur) { if (guns[cur]) guns[cur].visible = false; cur = i; ensureGun(cur).visible = true; } };
  const sets = [{ idle: 'idle', tiers: ['w_', 'r_', 's_'] }, { idle: 'ci', tiers: ['c_'] }];
  sets.forEach(S => { S.sp = S.tiers.map(t => C[t + 'f'].spd); S.dur = S.tiers.map(t => C[t + 'f'].dur); });
  // s: { vx, vz: ground velocity in the body's own frame (forward is -z), st: 0 stand 1 crouch 2 prone, air, sprint, pitch,
  //      rel: reload progress 0..1 or -1, hit: seconds since last hit, dead: { k, t } or null, glint: 0..1 }
  function update(dt, s) {
    if (!P.ok || !B) return;
    const spd = Math.hypot(s.vx, s.vz), dead = s.dead;
    for (let k = 0; k < 3; k++) ws[k] += ((s.st === k ? 1 : 0) - ws[k]) * Math.min(1, dt * 6);
    airT = s.air ? airT + dt : 0; const wAir = s.st === 0 ? Math.min(1, airT * 6) : 0;
    let ang = Math.atan2(s.vx, -s.vz) / (Math.PI / 4); ang = (ang % 8 + 8) % 8; const i0 = Math.floor(ang) % 8, df = ang - Math.floor(ang), d0 = DIRS[i0], d1 = DIRS[(i0 + 1) % 8];
    it += dt; reset(); P.begin();
    // standing and crouched sets share one gait phase, so feet stay in step while the blend shifts
    let rate = 0, rw = 0;
    for (let k = 0; k < 2; k++) {
      const S = sets[k], wk = ws[k] * (1 - wAir); if (wk <= 1e-3) continue;
      tierW(spd, S.sp, tw); P.add(S.idle, it, wk * tw[0]);
      for (let j = 0; j < S.tiers.length; j++) {
        const wt = wk * tw[j + 1]; if (wt <= 1e-3) continue;
        rate += wt * Math.min(1.7, Math.max(.55, spd / S.sp[j])) / S.dur[j]; rw += wt;
        const t = ph * C[S.tiers[j] + 'f'].dur; P.add(S.tiers[j] + d0, t, wt * (1 - df)); P.add(S.tiers[j] + d1, t, wt * df);
      }
    }
    if (rw > 0) ph = (ph + dt * rate / rw) % 1;
    if (ws[2] > 1e-3) {   // prone: crawl forward, or the same crawl run backward when moving back
      const back = Math.abs(ang - 4) < 2, mv = Math.min(1, spd / .25);
      pph += dt * (back ? -1 : 1) * Math.min(2.4, spd / C.pf.spd) / C.pf.dur * (spd > .05 ? 1 : 0); pph -= Math.floor(pph);
      P.add('pi', it, ws[2] * (1 - mv)); P.add('pf', pph * C.pf.dur, ws[2] * mv);
    }
    if (wAir > 0) P.add('jl', airT + .2, wAir);
    // upper-body layers: reload, flinch
    const relOn = s.rel >= 0 && !dead; wRel += ((relOn ? 1 : 0) - wRel) * Math.min(1, dt * 10);
    if (wRel > 1e-3 && s.rel >= 0) { const m = s.st === 2 ? P.arms : P.upper; P.fade(1 - wRel, m); P.add('rel', Math.min(1, s.rel) * C.rel.dur, wRel, m); }
    wHit = !dead && s.hit < .75 ? Math.sin(Math.PI * s.hit / .75) * (s.st === 2 ? .4 : .8) : 0;
    if (wHit > 1e-3) { P.fade(1 - wHit, P.upper); P.add('hit', .25 + s.hit * 1.1, wHit, P.upper); }
    if (dead) { const e = Math.max(0, dead.t), wd = Math.min(1, e / .12); P.fade(1 - wd); P.add(dead.k, e, wd); }
    P.end();
    g.updateMatrixWorld(true); g.getWorldQuaternion(_qa);
    // aim: bend the spine toward where the player looks, plus Q/E tactical peek lean on foot
    const aimOn = !dead && !s.sprint && !relOn && !s.swim;
    wAim += ((aimOn ? 1 : 0) - wAim) * Math.min(1, dt * 9);
    if (!dead) {
      const pk = s.pitch * (s.st === 2 ? .22 : .33) * (1 - .6 * (s.sprint ? 1 : 0)); _t.copy(X).applyQuaternion(_qa);
      for (const b of spine) rotWorld(b, _q.setFromAxisAngle(_t, pk));
      if (!s.seat && s.lean) { _wf.set(0, 0, -1).applyQuaternion(_qa); for (const b of spine) rotWorld(b, _q.setFromAxisAngle(_wf, -s.lean * .14)); }
    }
    // vaulting: chest drops forward, knees tuck up, the left hand reaches down for the top of the obstacle
    if (!dead && s.vault > 0) { const v = Math.sin(Math.min(1, s.vault) * Math.PI); _t.copy(X).applyQuaternion(_qa);
      for (const b of spine) rotWorld(b, _q.setFromAxisAngle(_t, -.22 * v));
      legs.forEach(([up, low], i) => { rotWorld(up, _q.setFromAxisAngle(_t, (1.25 + i * .25) * v)); rotWorld(low, _q.setFromAxisAngle(_t, -(1.5 + i * .3) * v)); });
      rotWorld(arms[0][0], _q.setFromAxisAngle(_t, .9 * v)); rotWorld(arms[0][1], _q.setFromAxisAngle(_t, .3 * v)); }
    // seated in a car (s.seat 1 = driving, 2 = riding along): thighs level, shins down, back against the seat;
    // the driver's hands on the wheel and the gun put away, a passenger leans out of the window (s.lean: -1 left, 1 right) to shoot
    wSeat += ((s.seat && !dead ? 1 : 0) - wSeat) * Math.min(1, dt * 8);
    const seated = wSeat > .02 && !dead;
    if (seated) { const v = wSeat; _t.copy(X).applyQuaternion(_qa); _wf.set(0, 0, -1).applyQuaternion(_qa);
      for (const b of spine) rotWorld(b, _q.setFromAxisAngle(_t, (s.seat === 1 ? .06 : -.02) * v));
      if (s.seat === 2 && s.lean) for (const b of spine) rotWorld(b, _q.setFromAxisAngle(_wf, -s.lean * .15 * v * wAim));
      legs.forEach(([up, low, ft], i) => { rotWorld(up, _q.setFromAxisAngle(_t, 1.75 * v)); rotWorld(up, _q.setFromAxisAngle(_wf, (i ? -.05 : .05) * v)); rotWorld(low, _q.setFromAxisAngle(_t, -1.25 * v)); if (ft) rotWorld(ft, _q.setFromAxisAngle(_t, .2 * v)); });
    }
    const driving = seated && s.seat === 1 && wSeat > .5;
    const gun = ensureGun(cur);
    for (let i = 0; i < guns.length; i++) if (guns[i]) guns[i].visible = i === cur && !driving;
    if (driving) {   // hands at a quarter to three on the wheel, in front of the chest
      const w = s.wheel || [0, .23, -.42]; _wp.set(w[0], w[1], w[2]); g.localToWorld(_wp);
      _wl.set(-.16, .02, 0).applyQuaternion(_qa).add(_wp); _wr.set(.16, .02, 0).applyQuaternion(_qa).add(_wp);
      _wn.set(1, 0, .2).applyQuaternion(_qa); holdAt(B.L, false, _wl, _wf.set(0, .55, -1).applyQuaternion(_qa), _wn, 1.25, _pole.set(-.7, -1, .4).applyQuaternion(_qa), true);
      _wn.set(-1, 0, .2).applyQuaternion(_qa); holdAt(B.R, true, _wr, _wf.set(0, .55, -1).applyQuaternion(_qa), _wn, 1.25, _pole.set(.7, -1, .4).applyQuaternion(_qa), true);
    }
    // the gun: carried by the right hand as the clip moves it, or held on the line of sight while aiming
    const u = gun.userData, off = offs[cur];
    B.R.hand.getWorldPosition(_gp); B.R.hand.getWorldQuaternion(_hq);
    _gq.copy(_hq).multiply(off.q); _gp2.copy(off.p).applyQuaternion(_hq).add(_gp);   // gun as the hand carries it (world)
    if (wAim > 1e-3) {
      _gq2.setFromEuler(_eu.set(s.pitch, 0, 0, 'YXZ')).premultiply(_qa);
      if (u.W.aim3) { chest.getWorldPosition(_gp); _gp.add(_ax2.fromArray(u.W.aim3).applyQuaternion(_gq2)); _gp2.lerp(_gp, wAim); }
      _gq.slerp(_gq2, wAim);
    }
    gun.position.copy(g.worldToLocal(_gp2)); gun.quaternion.copy(_qa).invert().multiply(_gq); gun.updateMatrixWorld(true);
    if (!dead && !driving) {
      hold(B.R, true, gun, _pole.set(.5, -1, .25).applyQuaternion(_qa), true, true);
      if ((u.hl || u.hl3) && wRel < .5 && wHit < .5) hold(B.L, false, gun, _pole.set(-.6, -1, .1).applyQuaternion(_qa), true, true);
    }
    // lens glint
    if (u.lens) { glint.visible = s.glint > .02; glint.material.opacity = s.glint; glint.material.rotation += dt * .7; }
    // hit spheres that follow the body: [x, y, z, radius, head]
    const set = (i, a, b, r, hd) => { const h = hb[i]; a.getWorldPosition(_a); if (b) { b.getWorldPosition(_b); _a.lerp(_b, .5); } h[0] = _a.x; h[1] = _a.y; h[2] = _a.z; h[3] = r; h[4] = hd; };
    set(0, head, null, .14, 1); _b.set(0, .09, 0).applyQuaternion(head.getWorldQuaternion(_q)); hb[0][0] += _b.x; hb[0][1] += _b.y; hb[0][2] += _b.z;
    if (helm.visible) { _gp.set(hb[0][0], hb[0][1], hb[0][2]); helm.position.copy(g.worldToLocal(_gp)); helm.quaternion.copy(_qa).invert().multiply(_q); }
    set(1, chest, null, .2, 0); set(2, spine[0], null, .19, 0); set(3, hips, null, .18, 0);
    set(4, legs[0][0], legs[0][1], .11, 0); set(5, legs[1][0], legs[1][1], .11, 0); set(6, legs[0][1], legs[0][2], .09, 0); set(7, legs[1][1], legs[1][2], .09, 0);
    set(8, arms[0][0], arms[0][1], .07, 0); set(9, arms[1][0], arms[1][1], .07, 0); set(10, chest, head, .12, 0);
  }
  g.userData = { setTeam, setWeapon, setHelmet, update, gun: () => ensureGun(cur), hb, chest, head, hipY };
  return g;
}
// 3D Tactical Ballistic Helmet (FAST Ops-Core style dome + brim + front NVG shroud + side accessory rails) for worn & headshot pop-off physics
let _helmGeo = null, _helmMat = null;
export function makeHelmetMesh() {
  if (!_helmGeo) {
    const dome = new THREE.SphereGeometry(.138, 16, 10, 0, Math.PI * 2, 0, Math.PI * .58);
    dome.scale(.96, 1.02, 1.08); dome.translate(0, .01, -.006);
    const brim = new THREE.TorusGeometry(.132, .011, 6, 18);
    brim.rotateX(Math.PI / 2 + .08); brim.scale(.96, 1.08, 1); brim.translate(0, .004, -.004);
    const nvg = new THREE.BoxGeometry(.044, .036, .022); nvg.translate(0, .056, .134);
    const railL = new THREE.BoxGeometry(.014, .022, .11); railL.rotateX(.12); railL.translate(-.128, .034, -.01);
    const railR = new THREE.BoxGeometry(.014, .022, .11); railR.rotateX(.12); railR.translate(.128, .034, -.01);
    _helmGeo = mergeQuick([dome, brim, nvg, railL, railR]);
    _helmMat = new THREE.MeshStandardMaterial({ color: 0x262926, roughness: .52, metalness: .32 });
  }
  return new THREE.Mesh(_helmGeo, _helmMat);
}
// 3D Multi-Fin Volumetric Muzzle Flash: 3 crossed axial flame blades + forward starburst disc (1 draw call!)
let _muzGeo = null;
export function makeMuzzle3D(flashTex) {
  if (!_muzGeo) {
    const disc = new THREE.PlaneGeometry(.34, .34); disc.translate(0, 0, -.03);
    const fins = [0, Math.PI / 3, Math.PI * 2 / 3].map(a => {
      const p = new THREE.PlaneGeometry(.42, .22);
      p.rotateY(Math.PI / 2); p.rotateZ(a); p.translate(0, 0, -.21);
      return p;
    });
    _muzGeo = mergeQuick([disc, ...fins]);
  }
  const mat = new THREE.MeshBasicMaterial({
    map: flashTex, color: new THREE.Color(6.2, 4.1, 1.9),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, side: THREE.DoubleSide, fog: false, toneMapped: true
  });
  const m = new THREE.Mesh(_muzGeo, mat);
  m.visible = false;
  return m;
}
let _cloth = null;
function CLOTH() {   // olive field-jacket weave with soft camouflage blotches
  if (_cloth) return _cloth;
  _cloth = tex(256, (x, s) => {
    x.fillStyle = '#4b4a36'; x.fillRect(0, 0, s, s);
    const blot = (c, n, r) => { x.fillStyle = c; for (let i = 0; i < n; i++) { const cx = Math.random() * s, cy = Math.random() * s, rr = r * (.5 + Math.random()); for (const [dx, dy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) { x.beginPath(); x.ellipse(cx + dx, cy + dy, rr, rr * (.4 + Math.random() * .5), Math.random() * 3, 0, 6.3); x.fill(); } } };
    blot('#5d5a3d', 14, 26); blot('#37382a', 10, 20); blot('#6b6146', 6, 14);
    const im = x.getImageData(0, 0, s, s), d = im.data;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const k = (j * s + i) * 4, w = ((i + j) % 4 < 2 ? 10 : -10) + (Math.random() - .5) * 18; d[k] += w; d[k + 1] += w; d[k + 2] += w; }
    x.putImageData(im, 0, 0);
  });
  _cloth.repeat.set(2, 1); return _cloth;
}
let _glint = null;
function GLINT() {
  if (_glint) return _glint;
  _glint = tex(128, (x, s) => {
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,240,200,.8)'); g.addColorStop(.4, 'rgba(255,220,150,.12)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s); x.globalCompositeOperation = 'lighter';
    for (const [w, a] of [[s * .5, 0], [s * .5, Math.PI / 2], [s * .28, Math.PI / 4], [s * .28, -Math.PI / 4]]) { x.save(); x.translate(s / 2, s / 2); x.rotate(a); const l = x.createLinearGradient(-w, 0, w, 0); l.addColorStop(0, 'rgba(255,240,210,0)'); l.addColorStop(.5, 'rgba(255,250,235,.9)'); l.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = l; x.fillRect(-w, -1.5, w * 2, 3); x.restore(); }
  });
  return _glint;
}
/* the player's own arms in first person, hands placed on the weapon in view */
/* ---------- the SWAT character (Mixamo "Swat Guy"): skinned mesh rebuilt from its bind pose ---------- */
// arms: only the forearms and gloved hands, for the first-person view
function swatGeometry(A, arms) {
  const key = arms ? 'armsGeo' : 'bodyGeo'; if (A.swat[key]) return A.swat[key];
  const j = arms && A.swat.arms ? A.swat.arms : A.swat, gm = new THREE.BufferGeometry(), si = dec(j.si, Uint8Array), sw = dec(j.sw, Uint8Array);
  gm.setAttribute('position', new THREE.BufferAttribute(dec(j.v, Float32Array), 3)); gm.setAttribute('normal', new THREE.BufferAttribute(dec(j.n, Float32Array), 3));
  gm.setAttribute('uv', new THREE.BufferAttribute(dec(j.uv, Float32Array), 2)); gm.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Array.from(si), 4));
  gm.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  let idx = dec(j.i, Uint16Array), groups = j.groups;
  if (arms && !A.swat.arms) {
    const keep = new Set(j.bones.map((b, i) => /ForeArm|Hand/.test(b[0]) ? i : -1).filter(i => i >= 0));
    const dom = v => { let bi = 0, bw = -1; for (let c = 0; c < 4; c++) if (sw[v * 4 + c] > bw) { bw = sw[v * 4 + c]; bi = si[v * 4 + c]; } return bi; };
    const out = [], ng = [];
    for (const [st, ct, mi] of groups) { const s0 = out.length; for (let i = st; i < st + ct; i += 3) if (keep.has(dom(idx[i])) && keep.has(dom(idx[i + 1])) && keep.has(dom(idx[i + 2]))) out.push(idx[i], idx[i + 1], idx[i + 2]); ng.push([s0, out.length - s0, mi]); }
    idx = new Uint16Array(out); groups = ng;
  }
  gm.setIndex(new THREE.BufferAttribute(idx, 1)); for (const [st, ct, mi] of groups) gm.addGroup(st, ct, mi);
  gm.computeBoundingSphere();
  return (A.swat[key] = gm);
}
function swatMaterials(A) {
  const T = A.tx;
  return [new THREE.MeshStandardMaterial({ map: T.fpa0_d, normalMap: T.fpa0_n, roughness: .9 }), new THREE.MeshStandardMaterial({ map: T.fpa1_d, normalMap: T.fpa1_n, roughness: .7 })];
}
// every frame starts from the bind pose, so finger curls and wrist turns never pile up on last frame's
function restPose(model) {
  const list = []; model.traverse(o => { if (o.isBone) list.push([o, o.position.clone(), o.quaternion.clone()]); });
  return () => { for (const [o, p, q] of list) { o.position.copy(p); o.quaternion.copy(q); } };
}
function makeSwat(A, arms = false) {
  const j = A.swat, root = new THREE.Group(); root.name = 'Character'; root.scale.setScalar(.01); root.rotation.y = Math.PI;   // cm -> m, turned to face -Z like the rest of the game
  const Wb = j.bones.map(b => new THREE.Matrix4().fromArray(b[2])), bones = j.bones.map(b => { const o = new THREE.Bone(); o.name = b[0]; return o; }), m = new THREE.Matrix4();
  j.bones.forEach((b, i) => { const p = b[1]; m.copy(p >= 0 ? Wb[p] : new THREE.Matrix4()).invert().multiply(Wb[i]); m.decompose(bones[i].position, bones[i].quaternion, bones[i].scale); (p >= 0 ? bones[p] : root).add(bones[i]); });
  const mats = swatMaterials(A), mesh = new THREE.SkinnedMesh(swatGeometry(A, arms), mats); root.add(mesh);
  if (arms) mesh.frustumCulled = false; else mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 90, 0), 150);   // cm, in the rig's own space: covers crouching, prone, vaulting and death poses
  const g = new THREE.Group(); g.add(root); g.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones));
  g.userData = { mesh, mats }; return g;
}
export function makeFpBody(A) {
  const g = new THREE.Group(), model = makeSwat(A, true); g.add(model);
  const B = rig(model), reset = restPose(model);
  const len = S => S.fore.position.length() * .01 + S.hand.position.length() * .01;   // bone offsets are in the rig's centimetres
  const anchor = { R: new THREE.Vector3(.24, -.5, .12), L: new THREE.Vector3(-.3, -.5, -.02) }, _sh = new THREE.Vector3(), _cp = new THREE.Vector3();
  // hand poses in the gun's own frame: p wrist position, f finger direction, n palm direction
  const P = {
    bolt: { p: [.1, -.005, .03], f: [-.45, -.05, -.89], n: [-.7, .65, .1], curl: 1.25 },        // right hand on the bolt knob (follows the bolt)
    feed: { p: [-.035, .1, -.01], f: [.35, -.35, -.87], n: [.25, -.95, .1], curl: .7 },         // left hand pressing rounds in from the top
    mag: { p: [-.02, -.13, .13], f: [.3, .45, -.84], n: [.2, .4, .3], curl: 1.1 },             // left hand on the pistol's magazine well
    rack: { p: [-.05, .11, .15], f: [.55, -.4, -.73], n: [.5, -.85, 0], curl: 1.2 },           // left hand gripping the pistol slide from above
  };
  const tP = new THREE.Vector3(), tF = new THREE.Vector3(), tN = new THREE.Vector3(), oP = new THREE.Vector3(), oF = new THREE.Vector3(), oN = new THREE.Vector3(), gq = new THREE.Quaternion(), down = new THREE.Vector3();
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // a hand pose from the gun: position (optionally on a moving part) and directions, all in world space
  const pose = (gun, spec, outP, outF, outN, part) => { (part || gun).localToWorld(outP.fromArray(spec.p)); gun.getWorldQuaternion(gq); outF.fromArray(spec.f).normalize().applyQuaternion(gq); outN.fromArray(spec.n).normalize().applyQuaternion(gq); };
  const mix = (w, p2, f2, n2) => { tP.lerp(p2, w); tF.lerp(f2, w).normalize(); tN.lerp(n2, w).normalize(); };
  // a: { bolt: hand-on-bolt weight 0..1, rel: reload progress 0..1 or -1 }
  g.userData.update = (dt, gun, qView, a = {}) => {
    if (!B) return;
    reset(); g.updateMatrixWorld(true);
    const U = gun.userData, W = U.W, rifle = W.id === 'rifle', rel = a.rel ?? -1;
    g.parent.getWorldPosition(_cp); down.set(0, -.75, -.15).applyQuaternion(qView).add(_cp);   // below the bottom edge of the view
    // right hand: grip, or the bolt while working it
    const spR = W.hr; pose(gun, spR, tP, tF, tN); let curlR = spR.curl;
    const wb = a.bolt || 0; if (wb > 0 && U.mover) { pose(gun, P.bolt, oP, oF, oN, U.mover); mix(wb, oP, oF, oN); curlR += (P.bolt.curl - curlR) * wb; }
    shoulderAt(B.R, tP, anchor.R, qView); holdAt(B.R, true, tP, tF, tN, curlR, _pole.set(.6, -1, .4).applyQuaternion(qView));
    // left hand: two-handed weapons (rifle, M416 AR, S1897 shotgun, minigun, flamethrower) or pistol reload choreography
    if (U.mag) U.mag.position.set(0, 0, 0);
    let wl = 0;
    if (W.hl) {
      pose(gun, W.hl, tP, tF, tN); wl = 1; let curl = W.hl.curl;
      if (W.pump && U.mover) {
        // Left hand rides along with the shotgun pump forend!
        tP.addScaledVector(_d1.set(0, 0, 1).applyQuaternion(gq), U.mover.position.z);
      }
      if (rifle && rel >= 0) {
        const away = sm(.16, .3, rel) * (1 - sm(.36, .48, rel)), feed = sm(.4, .5, rel) * (1 - sm(.7, .8, rel));
        oP.copy(down); mix(away, oP, tF, tN);
        if (feed > 0) { pose(gun, P.feed, oP, oF, oN); oP.y -= Math.max(0, Math.sin((rel - .5) / .2 * Math.PI * 3)) * .025; mix(feed, oP, oF, oN); curl += (P.feed.curl - curl) * feed; }
      } else if (W.id === 'ar' && rel >= 0) {
        // M416 mag swap: pull curved STANAG mag down to pouch, seat fresh mag, slap bolt release!
        const grab = sm(.06, .16, rel) * (1 - sm(.68, .78, rel)), pull = sm(.18, .34, rel) * (1 - sm(.44, .58, rel)), slap = sm(.76, .84, rel) * (1 - sm(.91, .98, rel));
        if (U.mag) U.mag.position.set(0, -pull * .32, pull * .05);
        if (grab > 0) { pose(gun, { p: [-.018, -.11, -.025], f: [.3, .25, -.92], n: [.2, .4, .3], curl: 1.4 }, oP, oF, oN); oP.y -= pull * .34; mix(grab, oP, oF, oN); curl = 1.4; }
        if (slap > 0) { pose(gun, { p: [-.042, .03, .01], f: [.4, .1, -.9], n: [1, 0, 0], curl: .8 }, oP, oF, oN); mix(slap, oP, oF, oN); curl = .85; }
      } else if (W.pump && rel >= 0) {
        // S1897 shell loading: thumb 12-gauge shells rapidly into the bottom receiver port, then rack pump
        const load = sm(.08, .18, rel) * (1 - sm(.76, .85, rel));
        if (load > 0) {
          const cyc = Math.sin(rel * Math.PI * 7);
          pose(gun, { p: [-.024, -.045, .01], f: [.35, .35, -.87], n: [.3, .85, .1], curl: 1.1 }, oP, oF, oN);
          oP.y -= Math.max(0, -cyc) * .16;
          mix(load, oP, oF, oN); curl = 1.15;
        }
      }
      shoulderAt(B.L, tP, anchor.L, qView); holdAt(B.L, false, tP, tF, tN, curl, _pole.set(-.5, -1, .25).applyQuaternion(qView));
    } else if (rel >= 0) {   // pistol: free hand comes up to swap the magazine, then racks the slide
      const up1 = sm(.04, .16, rel) * (1 - sm(.24, .34, rel)), up2 = sm(.4, .52, rel) * (1 - sm(.62, .68, rel)), rk = sm(.64, .72, rel) * (1 - sm(.86, .96, rel));
      tP.copy(down); pose(gun, P.mag, oP, oF, oN); tF.copy(oF); tN.copy(oN);
      const magW = Math.max(up1, up2); oP.y -= (rel > .2 && rel < .3 ? (rel - .2) * .6 : 0); mix(magW, oP, oF, oN);
      if (rk > 0) { pose(gun, P.rack, oP, oF, oN); oP.addScaledVector(_d1.set(0, 0, 1).applyQuaternion(gq), sm(.76, .82, rel) * .04 * (1 - sm(.84, .88, rel))); mix(rk, oP, oF, oN); }
      wl = Math.max(magW, rk, .001);
      shoulderAt(B.L, tP, anchor.L, qView); holdAt(B.L, false, tP, tF, tN, P.mag.curl, _pole.set(-.5, -1, .25).applyQuaternion(qView));
    }
    if (!wl) { B.L.arm.position.set(0, -500, 0); B.L.arm.updateMatrixWorld(true); }   // free arm out of sight
  };
  function shoulderAt(S, target, anc, qView) {
    g.parent.getWorldPosition(_cp); _sh.copy(anc).applyQuaternion(qView).add(_cp);
    const L = len(S) * .9, d = _sh.distanceTo(target); if (d > L) _sh.sub(target).multiplyScalar(L / d).add(target);
    S.arm.position.copy(S.arm.parent.worldToLocal(_sh)); S.arm.updateMatrixWorld(true);
  }
  g.userData.anchor = anchor;
  return g;
}
