import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { loadAssets, makeMaterials, makeWeapon, makeSoldier, makeFpBody, makeMuzzle3D, makeHelmetMesh, WEAPONS, DEATHS, noiseData, tex, nadeThrownGeo, nadeMats, smokeThrownGeo, smokeMat } from './models.js?v=12151428';
import { H, HALF, EDGE, WATER, W, buildWorld, rayWorld, surfaceAt } from './city.js?v=12151428';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const now = () => performance.now();
const num = (v, d = 0) => { v = Number(v); return Number.isFinite(v) ? v : d; };
const WIN = 100, PAL = ['#ff6b3d', '#3dd6c6', '#ffd23d', '#b07cff', '#5ab0ff'], TEAMC = ['#ff4d3d', '#3d8bff'], TEAMN = ['레드', '블루'];
const teamCol = t => t >= 0 ? TEAMC[t] : '#cbd2dc';
const say = t => { $('ntext').textContent = t; };
let A;
try { A = await loadAssets((d, t) => say(`실사 재료 불러오는 중… ${d} / ${t}`)); }
catch (e) { say('재료 파일을 불러오지 못했어요. 새로고침 해주세요.'); $('join').textContent = '불러오지 못했어요'; throw e; }
say('월드 만드는 중…');
await new Promise(r => setTimeout(r, 30));

/* ---------- renderer, sky, light ---------- */
const cv = $('game');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
try { if ((JSON.parse(localStorage.getItem('duel-field') || '{}') || {}).q !== 'high') R.shadowMap.type = THREE.PCFShadowMap; } catch (e) {}
const scene = new THREE.Scene(), vmScene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(75, 1, .05, 1500); cam.rotation.order = 'YXZ';
scene.fog = new THREE.FogExp2(new THREE.Color().setRGB(.78, .66, .54), .0042);   // golden-hour haze down the avenue
// sky photo: Poly Haven "kloppenheim_06_puresky"; the light follows the photo's sun, raised a little so shadows stay readable
// golden hour: a low sun at the far (south) end of the avenue, a little off its axis so the buildings throw long shadows across it
const SUN_AZ = Math.PI / 2 + .04, SUN_EL = 10.5 * Math.PI / 180, SKY_SUN = (0.6119 - .5) * Math.PI * 2;
const sunDir = new THREE.Vector3(Math.cos(SUN_EL) * Math.cos(SUN_AZ), Math.sin(SUN_EL), Math.cos(SUN_EL) * Math.sin(SUN_AZ)).normalize();
const skyU = { uSky: { value: A.tx.sky }, uI: { value: 1.0 }, uOff: { value: (SUN_AZ - SKY_SUN) / (Math.PI * 2) }, uNight: { value: 0 }, uFI: { value: 0 }, uFD: { value: new THREE.Vector3(1, 0, 0) } };
const MOON = new THREE.Vector3(-.35, .62, -.7).normalize(), SUN0 = sunDir.clone();
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D uSky;uniform float uI,uOff,uNight,uFI;uniform vec3 uFD;varying vec3 vD;
  void main(){vec3 d=normalize(vD);
    float u=fract(atan(d.z,d.x)*.15915494+.5-uOff), v=asin(clamp(d.y,-1.,1.))*.31830989+.5;
    float vt=(v-(1.-.5595703))/.5595703;
    vec3 tx=pow(texture2D(uSky,vec2(u,clamp(vt,.004,.999))).rgb,vec3(2.2));
    vec3 c=tx*6.*uI*mix(vec3(1.18,.9,.68),vec3(.95,1.,1.06),smoothstep(.0,.5,d.y));
    float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l)*vec3(1.15,.76,.5),.5);   // smoke over the sunset: ashen orange
    // night: smoke lit orange from the burning city below, a hazy moon, a few stars between the clouds
    float hz=exp(-max(d.y,0.)*6.), cl=dot(tx,vec3(.33)), az=sin(atan(d.z,d.x)*3.+1.)*.5+.5;
    vec3 n=vec3(.004,.006,.012)+vec3(.6,.2,.05)*hz*(.3+cl*1.8)*(.6+az*.6)+vec3(.035,.04,.055)*cl*smoothstep(.0,.6,d.y);
    vec3 md=normalize(vec3(-.35,.62,-.7)); float m=max(dot(d,md),0.); n+=vec3(.9,.92,1.)*(pow(m,1800.)*5.+pow(m,40.)*.06)*(1.-cl*.6);
    float st=fract(sin(dot(floor(d.xy*vec2(900.,700.)+d.z*300.),vec2(12.9898,78.233)))*43758.5453); n+=vec3(step(.9985,st))*.5*smoothstep(.2,.7,d.y)*(1.-cl*1.5);
    c=mix(c,n*uI*2.2,uNight);
    if(uFI>0.){vec3 hd=normalize(vec3(d.x,0.,d.z)+1e-5);float fa=max(dot(hd,uFD),0.);c+=vec3(1.,.55,.24)*uFI*(pow(fa,12.)*1.7+pow(fa,3.)*.14)*exp(-max(d.y,0.)*5.)*smoothstep(-.1,0.,d.y)*uI*(.35+uNight*.9);}
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.006;
    gl_FragColor=vec4(max(c,0.),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), skyMat); sky.renderOrder = -1; scene.add(sky);
function skyEnv() { const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat));
  skyU.uI.value = .45;   // the sky lights the scene only softly: the low sun (or moon) does the work, so shadows read
  const pm = new THREE.PMREMGenerator(R); const env = pm.fromScene(es, .02).texture; skyU.uI.value = 1; if (scene.environment) scene.environment.dispose(); scene.environment = env; vmScene.environment = env; pm.dispose(); }
skyEnv();
const hemi = new THREE.HemisphereLight(0x9fb6e0, 0x4a3a30, .14); scene.add(hemi);
const sun = new THREE.DirectionalLight(new THREE.Color().setRGB(1, .64, .38), 6.5); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 900 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
const vmHemi = new THREE.HemisphereLight(0xbfd4ff, 0x6a5537, .15); vmScene.add(vmHemi);
const vmSun = new THREE.DirectionalLight(new THREE.Color().setRGB(1, .7, .45), 2.6); vmScene.add(vmSun, vmSun.target);

/* ---------- world ---------- */
const M = makeMaterials(A.tx), ND = noiseData();
try { A.q = (JSON.parse(localStorage.getItem('duel-field') || '{}') || {}).q || 'mid'; } catch (e) { A.q = 'mid'; }
const world = buildWorld(scene, M, A, ND.noise);
// the city never moves: skip recomputing its matrices every frame
try { const seen = new Set(), tmpAdd = []; for (const r of W.breaks || []) if (!seen.has(r.kind) && !r.obj.parent) { seen.add(r.kind); scene.add(r.obj); tmpAdd.push(r.obj); } R.compile(scene, cam); for (const o of tmpAdd) o.removeFromParent(); } catch (e) {}
{ const carObjs = new Set(W.cars.map(c => c.obj)); for (const o of scene.children) if (o.isMesh && !carObjs.has(o)) { o.updateMatrix(); o.updateMatrixWorld(true); o.matrixAutoUpdate = false; } }
world.water.material.normalMap = ND.waterNormal; world.water.material.normalScale.set(.25, .25);
ND.waterNormal.repeat.set(60, 60); world.water.material.needsUpdate = true;

/* ---------- post ---------- */
const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 0 });
rt.depthTexture = new THREE.DepthTexture(1, 1);   // the scene's depth, kept for the ambient occlusion below
const composer = new EffectComposer(R, rt);
/* ambient occlusion: corners, the foot of walls, the gaps under cars and between rubble darken the way they do in real light. Worked out at
   half resolution from the depth buffer alone (no second render of the scene), then smoothed without bleeding across edges, and laid
   over the scene before the hands and gun are drawn */
class AOPass extends Pass {
  constructor() {
    super(); this.needsSwap = true; this.rtAO = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }); this.samples = 8;
    const common = `uniform sampler2D tDepth; uniform mat4 uPI; uniform vec2 uRes;
      vec3 vpos(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 p = uPI * vec4(uv * 2. - 1., d * 2. - 1., 1.); return p.xyz / p.w; }`;
    this.gen = new FullScreenQuad(new THREE.ShaderMaterial({ defines: { N: 8 },
      uniforms: { tDepth: { value: null }, uPI: { value: new THREE.Matrix4() }, uP11: { value: 1 }, uRes: { value: new THREE.Vector2(1, 1) }, uR: { value: 1.1 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: common + `uniform float uP11, uR; varying vec2 vUv;
        void main() {
          float d = texture2D(tDepth, vUv).x; if (d >= .99999) { gl_FragColor = vec4(1.); return; }
          vec3 P = vpos(vUv), n = normalize(cross(dFdx(P), dFdy(P)));
          float rpx = clamp(uR * uP11 * .5 * uRes.y / -P.z, 3., 80.), ang = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, occ = 0.;
          for (int i = 0; i < N; i++) { float t = (float(i) + .5) / float(N), a = ang + float(i) * 2.39996;
            vec2 o = vec2(cos(a), sin(a)) * rpx * t / uRes; vec3 v = vpos(vUv + o) - P; float vv = dot(v, v);
            occ += max(0., dot(v, n) + P.z * .002) / (vv + .02) * smoothstep(uR * uR * 4., uR * uR, vv); }
          gl_FragColor = vec4(vec3(clamp(1. - occ * 2.2 / float(N), 0., 1.)), 1.); }` }));
    this.mix = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, tAO: { value: null }, tDepth: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uK: { value: .75 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `uniform sampler2D tDiffuse, tAO, tDepth; uniform vec2 uRes; uniform float uK; varying vec2 vUv;
        void main() {
          vec4 c = texture2D(tDiffuse, vUv); float d0 = texture2D(tDepth, vUv).x;
          if (d0 >= .99999) { gl_FragColor = c; return; }
          float ws = 0., ao = 0.;
          for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
            vec2 uv = vUv + vec2(float(x), float(y)) * 2.2 / uRes;
            float w = exp(-abs(texture2D(tDepth, uv).x - d0) * 1400.) * (1. - .2 * float(abs(x) + abs(y)));
            ao += texture2D(tAO, uv).r * w; ws += w;
          }
          ao = ws > 0. ? ao / ws : 1.; gl_FragColor = vec4(c.rgb * mix(1., ao, uK), c.a); }` }));
  }
  setSize(w, h) { this.rtAO.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); this.gen.material.uniforms.uRes.value.set(Math.max(1, w >> 1), Math.max(1, h >> 1)); this.mix.material.uniforms.uRes.value.set(w, h); }
  render(renderer, writeBuffer, readBuffer) {
    const G = this.gen.material, M = this.mix.material; cam.updateMatrixWorld();
    G.uniforms.tDepth.value = M.uniforms.tDepth.value = readBuffer.depthTexture; G.uniforms.uPI.value.copy(cam.projectionMatrixInverse); G.uniforms.uP11.value = cam.projectionMatrix.elements[5];
    if (G.defines.N !== this.samples) { G.defines.N = this.samples; G.needsUpdate = true; }
    renderer.setRenderTarget(this.rtAO); this.gen.render(renderer);
    M.uniforms.tDiffuse.value = readBuffer.texture; M.uniforms.tAO.value = this.rtAO.texture; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.mix.render(renderer);
  }
}
const aoPass = new AOPass();
// the hands and gun are drawn with their own, narrower lens (as shooters do), so they keep natural proportions at any world zoom
const vmCam = new THREE.PerspectiveCamera(54, 1, .01, 10); vmCam.rotation.order = 'YXZ';
const vmPass = new RenderPass(vmScene, vmCam); vmPass.clear = false; vmPass.clearDepth = true;
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .24, .58, 1.05);
// film look after tone mapping: contrast-adaptive micro-sharpening, warm highlights, teal shadows, vignette, grain; red edges & suppression
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uHurt: { value: 0 }, uStun: { value: 0 }, uShock: { value: new THREE.Vector3() }, uShA: { value: 0 }, uSupp: { value: 0 }, uAsp: { value: 1 }, uSun: { value: new THREE.Vector3() }, uTexel: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, uSharp: { value: .28 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uHurt, uStun, uShA, uSupp, uAsp, uSharp; uniform vec2 uTexel; uniform vec3 uShock, uSun; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      if (uShA > 0.) { vec2 sd = vUv - uShock.xy; sd.x *= uAsp; float dd = length(sd), w = dd - uShock.z; uv -= sd / max(dd, 1e-4) * exp(-w * w * 260.) * uShA * .022 * vec2(1. / uAsp, 1.); }
      vec2 c = uv - .5; float r = length(c), ca = (.001 + uHurt * .006 + uStun * .005 + uSupp * .003) * r;
      vec3 col = vec3(texture2D(tDiffuse, uv + c * ca).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - c * ca).b);
      if (uSharp > 0. && uStun < .25) {
        vec3 nb = (texture2D(tDiffuse, uv + vec2(uTexel.x, 0.)).rgb + texture2D(tDiffuse, uv - vec2(uTexel.x, 0.)).rgb
                 + texture2D(tDiffuse, uv + vec2(0., uTexel.y)).rgb + texture2D(tDiffuse, uv - vec2(0., uTexel.y)).rgb) * .25;
        col += clamp(col - nb, -.14, .14) * uSharp;
        vec3 ana = vec3(0.); float sx = uTexel.x * 11.;
        for (int k = 1; k <= 4; k++) {
          float fk = float(k), w = 1.12 - fk * .21, dx = sx * fk * fk * .55;
          vec3 s1 = texture2D(tDiffuse, uv + vec2(dx, 0.)).rgb, s2 = texture2D(tDiffuse, uv - vec2(dx, 0.)).rgb;
          ana += (s1 * max(dot(s1, vec3(.299, .587, .114)) - .78, 0.) + s2 * max(dot(s2, vec3(.299, .587, .114)) - .78, 0.)) * w;
        }
        col += ana * vec3(.34, .66, 1.08) * .21;
      }
      if (uSun.z > 0.) { vec2 st = (uSun.xy - uv) / 14.; vec2 q = uv; float acc = 0., wg = 1.; for (int i = 0; i < 14; i++) { q += st; vec3 sm = texture2D(tDiffuse, q).rgb; acc += max(dot(sm, vec3(.299, .587, .114)) - .7, 0.) * wg; wg *= .9; } col += vec3(1., .7, .42) * acc * uSun.z * .2; }
      float l = dot(col, vec3(.299, .587, .114));
      col = mix(col, col * vec3(1.06, 1.0, .92), smoothstep(.35, 1., l));
      col = mix(col, col * vec3(.9, 1.0, 1.07), 1. - smoothstep(0., .42, l));
      col = mix(vec3(l), col, .96 - uStun * .65);
      col = clamp(col, 0., 1.); col = mix(col, col * col * (3. - 2. * col), .3);
      col *= 1. - smoothstep(.42, 1.0, r) * (.34 + uStun * .35);
      col = mix(col, vec3(.5, .02, .02), smoothstep(.45, 1.0, r) * uHurt * .55);
      col = mix(col, vec3(dot(col, vec3(.299, .587, .114))), uSupp * .3); col *= 1. - smoothstep(.22, .95, r) * uSupp * .3;
      col += (h(vUv * 1733. + fract(uTime) * 91.) - .5) * .024;
      gl_FragColor = vec4(col, 1.);
    }` });
// drifting ash and rising embers fill the air around the camera; each flake wraps inside a box that follows you, so a fixed set covers the whole city
const ASH = (() => {
  const U = { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uScale: { value: 500 }, uAsh: { value: new THREE.Color(.3, .28, .26) } };
  const mk = (n, ember) => {
    const g = new THREE.BufferGeometry(), pp = new Float32Array(n * 3), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) { pp[i * 3] = Math.random(); pp[i * 3 + 1] = Math.random(); pp[i * 3 + 2] = Math.random(); sd[i] = Math.random(); }
    g.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.setAttribute('seed', new THREE.BufferAttribute(sd, 1));
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, blending: ember ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `uniform float uT, uScale; uniform vec3 uCam; attribute float seed; varying float vA, vS;
        void main() { vec3 B = vec3(64., 30., 64.);
          vec3 w = position * B + ${ember ? 'vec3(.8, 1.3, .4)' : 'vec3(1.2, -.75, .6)'} * uT * (.6 + seed * .8) + vec3(sin(uT * .7 + seed * 40.), 0., cos(uT * .6 + seed * 31.)) * 1.3;
          vec3 rel = mod(w - uCam + B * .5, B) - B * .5; vec4 mv = viewMatrix * vec4(uCam + rel, 1.);
          vec3 e = abs(rel) / B; vA = (1. - smoothstep(.3, .5, max(max(e.x, e.y), e.z))) * smoothstep(.3, 2., -mv.z); vS = seed;
          gl_PointSize = clamp(${ember ? '(.02 + seed * .03)' : '(.025 + seed * .05)'} * uScale / max(-mv.z, .3), 1., 22.); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: ember
        ? `uniform float uT; varying float vA, vS; void main() { vec2 q = gl_PointCoord - .5; float r = dot(q, q) * 4.; if (r > 1.) discard; gl_FragColor = vec4(4.2, 1.6, .45, (1. - r) * vA * max(0., .45 + .55 * sin(uT * 7. + vS * 60.) * sin(uT * 3.1 + vS * 17.)));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
        : `uniform vec3 uAsh; varying float vA, vS; void main() { vec2 q = gl_PointCoord - .5; float r = dot(q, q) * 4.; if (r > 1.) discard; gl_FragColor = vec4(uAsh * (.7 + vS * .6), (1. - r * r) * vA * .5);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 2; scene.add(o); return o; };
  const ash = mk(1500, false), emb = mk(220, true);
  return { update(t) {
    const n = Q === QUAL.low ? [380, 60] : Q === QUAL.mid ? [850, 130] : [1500, 220]; ash.geometry.setDrawRange(0, n[0]); emb.geometry.setDrawRange(0, n[1]);
    U.uT.value = (t / 1000) % 3600; U.uCam.value.copy(cam.position); U.uScale.value = R.domElement.height * .5 / Math.tan(cam.fov * Math.PI / 360);
    if (TOD === 'day') U.uAsh.value.setRGB(.3, .28, .26); else U.uAsh.value.setRGB(.06, .045, .04);
  } };
})();
const sunV = new THREE.Vector3(), camF = new THREE.Vector3();
// a blast in view throws a ripple across the screen; bullets cracking past pull the colour and the edges in (suppression)
const shockV = new THREE.Vector3(); let shockT = 9, shockA = 0;
function shockAt(P, d0, maxD) { if (!(d0 < maxD)) return; shockV.set(P.x, P.y || 0, P.z).project(cam); if (!Number.isFinite(shockV.x + shockV.y)) return; if (shockV.z > 1 || Math.abs(shockV.x) > 1.3 || Math.abs(shockV.y) > 1.3) return; grade.uniforms.uShock.value.set(shockV.x * .5 + .5, shockV.y * .5 + .5, 0); shockT = 0; shockA = Math.pow(Math.max(0, 1 - d0 / maxD), .7); }
composer.addPass(new RenderPass(scene, cam)); composer.addPass(aoPass); composer.addPass(vmPass); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(grade);
// one fixed graphics setting for everyone. Big / high-DPI screens are rendered at a capped pixel count (~1.5 MP, about 1600x900) and scaled up,
// so a 1440p or 4K monitor costs the same as a laptop; dynamic resolution below quietly trims it further when frames run long
const PIX_BUDGET = 1.5e6, budgetPR = () => clamp(Math.sqrt(PIX_BUDGET / Math.max(1, innerWidth * innerHeight)), .5, 1);
const QUAL = {
  mid: { pr: budgetPR(), sh: 2048, post: true, grass: 13000, shN: 2, msaa: 0, ao: false }
};
QUAL.high = {}; QUAL.low = {};   // never selected: older code paths compare against these and so always take the balanced branch
let dynPR = 1, ftAvg = 16, ftT = 0, frameN = 0, slowN = 0;
R.shadowMap.autoUpdate = false;
let Q = QUAL.mid;
function resize() {
  { const p = budgetPR(); if (Math.abs(p - Q.pr) > .02) { Q.pr = p; R.setPixelRatio(Q.pr * dynPR); composer.setPixelRatio(Q.pr * dynPR); } }
  R.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight);
  cam.aspect = vmCam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); vmCam.updateProjectionMatrix();
  grade.uniforms.uTexel.value.set(1 / Math.max(1, R.domElement.width), 1 / Math.max(1, R.domElement.height));
}
function applyQuality() {
  const k = 'mid'; Q = QUAL.mid; dynPR = 1; Q.pr = budgetPR();
  aoPass.enabled = !!Q.ao; aoPass.samples = 8; rt.samples = Q.msaa || 0;
  grade.uniforms.uSharp.value = Q === QUAL.low ? 0 : .28;
  document.body.classList.toggle('lite', Q !== QUAL.high); R.setPixelRatio(Q.pr); composer.setPixelRatio(Q.pr); resize();
  if (world.war.setQuality) world.war.setQuality(k);
  sun.shadow.mapSize.set(Q.sh, Q.sh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  world.blade.instanceCount = Math.min(Q.grass, world.GMAX);
}
addEventListener('resize', resize);

/* ---------- reflections: the street itself, captured once per time of day, in glass, car paint and chrome ---------- */
let cityEnvT = null;
function captureCity() {
  const crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(1, 1200, crt); cc.position.set(0, 5, -8);
  sky.position.copy(cc.position); cc.update(R, scene);
  const pm = new THREE.PMREMGenerator(R), cityEnv = pm.fromCubemap(crt.texture).texture; pm.dispose(); crt.dispose(); if (cityEnvT) cityEnvT.dispose(); cityEnvT = cityEnv;
  const seen = new Set();
  scene.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m && m.isMeshStandardMaterial && !seen.has(m) && (m.metalness >= .3 || m.roughness <= .1)) { seen.add(m); m.envMap = cityEnv; m.envMapIntensity = m.roughness < .15 ? 1.25 : 1; m.needsUpdate = true; } });
  if (world.MT && world.MT.asph) { world.MT.asph.envMap = cityEnv; world.MT.asph.envMapIntensity = TOD === 'day' ? .42 : .72; world.MT.asph.needsUpdate = true; }
  world.cityEnv = cityEnv;
}
/* ---------- time of day & storm weather: smoky dusk, night lit by fires & flares, or torrential lightning storm ---------- */
let TOD = 'night', lampNight = null;   // lampNight: set once the street-lamp glow exists
const DAYL = { sun: [new THREE.Color().setRGB(1, .64, .38), 6.5], hemi: [0x9fb6e0, 0x4a3a30, .14], fog: [.78, .66, .54, .0042], exp: 1, bloom: .22, vm: [new THREE.Color().setRGB(1, .7, .45), 2.6, .15], lamp: 1.6, lit: .55, sign: .5 };
const NIGHTL = { sun: [new THREE.Color().setRGB(.55, .66, 1), 1.5], hemi: [0x2f4672, 0x2c211b, .46], fog: [.04, .045, .062, .0056], exp: 1.45, bloom: .42, vm: [new THREE.Color().setRGB(.75, .6, .5), 1.1, .45], lamp: 5, lit: .8, sign: 1.2 };
const STORML = { sun: [new THREE.Color().setRGB(.48, .64, .98), 1.15], hemi: [0x243858, 0x181c24, .42], fog: [.035, .048, .068, .0072], exp: 1.38, bloom: .44, vm: [new THREE.Color().setRGB(.62, .72, .9), 1.05, .42], lamp: 5.2, lit: .85, sign: 1.3 };
const curL = () => TOD === 'day' ? DAYL : TOD === 'storm' ? STORML : NIGHTL;
function applyTOD(k) {
  TOD = k === 'day' ? 'day' : k === 'storm' ? 'storm' : 'night'; const L = curL(), MT = world.MT;
  skyU.uNight.value = TOD === 'day' ? 0 : 1; sunDir.copy(TOD === 'day' ? SUN0 : MOON);
  sun.color.copy(L.sun[0]); sun.intensity = L.sun[1]; hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
  scene.fog.color.setRGB(L.fog[0], L.fog[1], L.fog[2]); scene.fog.density = L.fog[3]; R.toneMappingExposure = L.exp; bloom.strength = L.bloom;
  vmSun.color.copy(L.vm[0]); vmSun.intensity = L.vm[1]; vmHemi.intensity = L.vm[2];
  if (world.asphU) world.asphU.uStorm.value = TOD === 'storm' ? 1 : 0;
  if (cityEnvT) scene.traverse(o => { if (o.material && o.material.envMap === cityEnvT) o.material.envMapIntensity = o.material.roughness < .15 ? (TOD === 'day' ? 1.25 : .3) : (TOD === 'day' ? 1 : .45); });
  if (MT) { MT.lamp.emissiveIntensity = L.lamp; MT.glassLit.emissiveIntensity = L.lit; if (MT.signH) MT.signH.emissiveIntensity = L.sign; if (MT.signV) MT.signV.emissiveIntensity = L.sign + .05; if (MT.vend) MT.vend.emissiveIntensity = L.sign; }
  if (world.war.setNight) world.war.setNight(TOD !== 'day');
  if (lampNight) lampNight(TOD !== 'day');
  skyEnv(); captureCity();
  if (TOD !== 'day') scene.traverse(o => { if (o.material && o.material.envMap === cityEnvT) o.material.envMapIntensity = o.material.roughness < .15 ? .3 : .45; });
  if (MT && MT.asph) MT.asph.envMapIntensity = TOD === 'day' ? .42 : TOD === 'storm' ? .95 : .72;
}
/* single-draw-call GPU rain streaks + jagged 3D horizon lightning & distance-delayed thunder */
let rainG = null;
const STORM = (() => {
  const N = 1800, base = new THREE.PlaneGeometry(1, 1), ig = new THREE.InstancedBufferGeometry();
  ig.index = base.index; for (const k of ['position', 'normal', 'uv']) ig.setAttribute(k, base.attributes[k]);
  const sd = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) sd[i] = Math.random();
  ig.setAttribute('aSeed', new THREE.InstancedBufferAttribute(sd, 4)); ig.instanceCount = N;
  const U = { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uVel: { value: new THREE.Vector3() } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    vertexShader: `uniform float uT; uniform vec3 uCam, uVel; attribute vec4 aSeed; varying float vA; varying vec2 vUv;
      void main() {
        vUv = uv; vec3 B = vec3(38., 26., 38.);
        vec3 dropV = vec3(3.1, -25. - aSeed.w * 7., 1.5) - uVel * .42;
        vec3 w = aSeed.xyz * B + dropV * uT;
        vec3 rel = mod(w - uCam + B * .5, B) - B * .5;
        vec3 v0 = (viewMatrix * vec4(uCam + rel, 1.)).xyz;
        vec3 vVel = mat3(viewMatrix) * dropV;
        float sp2 = length(vVel.xy);
        vec2 dir2 = sp2 > 1e-3 ? vVel.xy / sp2 : vec2(0., -1.), perp2 = vec2(-dir2.y, dir2.x);
        float len = clamp(length(vVel) * .024, .32, .95), wid = .012 + aSeed.w * .008;
        v0.xy += dir2 * (position.x * len) + perp2 * (position.y * wid);
        vec3 e = abs(rel) / B;
        vA = (1. - smoothstep(.32, .5, max(max(e.x, e.y), e.z))) * smoothstep(.4, 1.8, -v0.z) * (.22 + aSeed.w * .2);
        gl_Position = projectionMatrix * vec4(v0, 1.);
      }`,
    fragmentShader: `varying float vA; varying vec2 vUv;
      void main() { float tp = sin(vUv.x * 3.14159) * (1. - abs(vUv.y * 2. - 1.)); gl_FragColor = vec4(vec3(.68, .8, .96), tp * vA); }`
  });
  const rainM = new THREE.Mesh(ig, mat); rainM.frustumCulled = false; rainM.visible = false; rainM.renderOrder = 5; scene.add(rainM);
  const bPts = new Float32Array(22 * 3), bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPts, 3));
  const bolt = new THREE.Line(bGeo, new THREE.LineBasicMaterial({ color: new THREE.Color(5, 7, 11), transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  bolt.frustumCulled = false; bolt.visible = false; bolt.renderOrder = 3; scene.add(bolt);
  let nextT = 3500, boltT = 9, boltDur = .35;
  return {
    strike(nowT) { nextT = nowT; },
    update(t, dt) {
      const on = TOD === 'storm';
      rainM.visible = on;
      if (rainG && AC) rainG.gain.setTargetAtTime(on ? .058 : 0, AC.currentTime, .25);
      if (!on) { bolt.visible = false; return; }
      ig.instanceCount = Q === QUAL.low ? 650 : Q === QUAL.mid ? 1250 : N;
      U.uT.value = (t / 1000) % 3600; U.uCam.value.copy(cam.position);
      U.uVel.value.set(me.car ? me.car.vx || 0 : me.vx || 0, me.vy || 0, me.car ? me.car.vz || 0 : me.vz || 0);
      if (t > nextT) {
        nextT = t + 5500 + Math.random() * 9500; boltT = 0; boltDur = .34 + Math.random() * .16;
        const a = Math.random() * 6.283, dist = 180 + Math.random() * 140, bx = cam.position.x + Math.cos(a) * dist, bz = cam.position.z + Math.sin(a) * dist;
        let cx = bx, cz = bz;
        for (let i = 0; i < 22; i++) {
          const f = i / 21; cx += (Math.random() - .5) * 14; cz += (Math.random() - .5) * 14;
          bPts[i * 3] = cx; bPts[i * 3 + 1] = 155 * (1 - f) + 2; bPts[i * 3 + 2] = cz;
        }
        bGeo.attributes.position.needsUpdate = true;
        skyU.uFD.value.set(Math.cos(a), 0, Math.sin(a));
        if (AC) {
          const pan = panOf(bx, bz), dl = dist / 340;
          if (BUF.x_exp_far1) play(['x_exp_far1', 'x_exp_far2', 'x_exp_huge'], { pan, vol: .82, rate: .52 + Math.random() * .12, lp: 920, delay: dl });
          noiseHit(.34, 190, 2.3, pan, 'lowpass', dl);
        }
      }
      if (boltT < boltDur) {
        boltT += dt;
        const env = 1 - boltT / boltDur, fl = Math.max(0, (Math.sin(boltT * 62) > -.15 ? 1 : .12) * env);
        bolt.visible = fl > .15; bolt.material.opacity = fl;
        sun.intensity = STORML.sun[1] + fl * 9.5; sun.color.setRGB(.55 + fl * .4, .68 + fl * .28, 1);
        SF.i = Math.max(SF.i, fl * 1.9);
      } else { bolt.visible = false; sun.intensity = STORML.sun[1]; sun.color.copy(STORML.sun[0]); }
    }
  };
})();
// flares: every half minute or so one pops high over the city and drifts down under its parachute, lighting everything white
const flareL = new THREE.PointLight(0xfff2d8, 0, 190, 1.6); scene.add(flareL);
let flareS = null;
const flare = { on: false, next: 6000, p: new THREE.Vector3(), t: 0, trail: 0 };
function flares(t, dt) {
  if (!flareS) { flareS = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(14, 12, 9), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); flareS.visible = false; scene.add(flareS); }
  if (TOD === 'day') { flareL.intensity = 0; flareS.visible = false; flare.on = false; return; }
  if (!flare.on && t > flare.next) { flare.on = true; flare.t = 0; flare.p.set((Math.random() - .5) * 160, 85 + Math.random() * 20, (Math.random() - .5) * 200); if (AC) { noiseHit(.12, 2200, .25, panOf(flare.p.x, flare.p.z), 'highpass'); tone(900, .5, .03, 'sine', 300, panOf(flare.p.x, flare.p.z)); } }
  if (!flare.on) return;
  flare.t += dt; flare.p.y -= 2.4 * dt; flare.p.x += .9 * dt; flare.p.z += .3 * dt;
  const life = 26, k = Math.min(1, flare.t / 2.5) ** 2 * (flare.t > life - 5 ? Math.max(0, (life - flare.t) / 5) : 1), fl = .95 + .05 * Math.sin(t / 90);
  flareL.position.copy(flare.p); flareL.intensity = 4200 * k * fl; flareS.position.copy(flare.p); flareS.scale.setScalar(5 + 2 * fl); flareS.visible = k > 0; flareS.material.opacity = k;
  if ((flare.trail -= dt) <= 0) { flare.trail = .12; burst(tmp.copy(flare.p).y += 1.2, 1, 0xd8d4cc, .25, 1.4, 5); }
  if (flare.t > life || flare.p.y < 8) { flare.on = false; flareL.intensity = 0; flareS.visible = false; flare.next = t + 18000 + Math.random() * 20000; }
}

try { const sv = JSON.parse(localStorage.getItem('duel-field') || '{}') || {}, svT = sv.wv === 2 ? sv.tod : 'storm'; applyTOD(svT === 'day' || svT === 'night' ? svT : 'storm'); } catch (e) { applyTOD('storm'); }

/* ---------- viewmodel ---------- */
const vmRoot = new THREE.Group(), vm = new THREE.Group(); vmScene.add(vmRoot); vmRoot.add(vm);
const guns = WEAPONS.map((W, i) => { const o = makeWeapon(i, A, false); o.visible = i === 6; if (W.rot) o.rotation.set(W.rot[0], W.rot[1], W.rot[2]); vm.add(o); return o; });
let gun = guns[6];
const fpBody = makeFpBody(A); fpBody.position.set(0, -1.67, .09); fpBody.rotation.y = -.55; vmRoot.add(fpBody);
const flashTex = tex(128, (x, s) => {
  const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,252,230,1)'); g.addColorStop(.22, 'rgba(255,205,95,.92)'); g.addColorStop(.62, 'rgba(255,125,28,.38)'); g.addColorStop(1, 'rgba(255,90,10,0)');
  x.fillStyle = g; x.fillRect(0, 0, s, s); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,230,155,.92)';
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + (i % 2 ? .18 : -.12), len = s * (i % 2 ? .34 : .49); x.lineWidth = i % 2 ? 4 : 6; x.beginPath(); x.moveTo(s / 2, s / 2); x.lineTo(s / 2 + Math.cos(a) * len, s / 2 + Math.sin(a) * len); x.stroke(); }
});
const flash = makeMuzzle3D(flashTex); gun.userData.muzzle.add(flash);
const flashL = new THREE.PointLight(0xffb060, 0, 40, 2); scene.add(flashL);
const remoteFlashes = [...Array(6)].map(() => { const s = makeMuzzle3D(flashTex); scene.add(s); return { s, until: 0 }; });
let rfi = 0;

/* ---------- effects ---------- */
const softTex = tex(64, (x, s) => { const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); });
const tracerGeo = new THREE.CylinderGeometry(.012, .004, 1, 6, 1, true); tracerGeo.rotateX(Math.PI / 2);
const tracers = [...Array(42)].map(() => {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(6.5, 4.2, 1.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const l = new THREE.Mesh(tracerGeo, m); l.visible = false; l.frustumCulled = false; scene.add(l);
  return { l, a: new THREE.Vector3(), b: new THREE.Vector3(), life: 0, dist: 0 };
});
/* soft camera-facing puffs (dust, flame) drawn as ONE instanced mesh per kind: a sprite each would be a draw call each (160 for a flamethrower) */
// atlas: the recorded fire animation (world.war.fireAtlas, 10 x 8 cells): each puff plays it from its own frame, so a flamethrower stream looks like real fire
function billboards(n, additive, atlas) {
  const g = new THREE.PlaneGeometry(1, 1), alpha = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('aAlpha', alpha);
  g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, () => Math.random()), 1));
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: atlas || softTex }, uTime: { value: 0 }, uCell: { value: new THREE.Vector2(96 / 1024, 128 / 1024) } }, defines: atlas ? { ATLAS: '' } : {},
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `attribute float aAlpha; attribute float aRnd; uniform float uTime; uniform vec2 uCell; varying vec2 vUv; varying vec2 vUv2; varying float vMix; varying vec4 vC;
      vec2 cellUv(float i, vec2 uv) { float col = mod(i, 10.), row = floor(i / 10.); return vec2((col + uv.x) * uCell.x, 1. - (row + 1. - uv.y) * uCell.y); }
      void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0); mv.xy += position.xy * instanceMatrix[0][0]; gl_Position = projectionMatrix * mv;
        #ifdef ATLAS
        float f = uTime * 24. + aRnd * 80., f0 = mod(floor(f), 80.); vec2 u2 = vec2(aRnd > .5 ? uv.x : 1. - uv.x, uv.y * .8 + .05);
        vUv = cellUv(f0, u2); vUv2 = cellUv(mod(f0 + 1., 80.), u2); vMix = fract(f);
        #endif
        #ifdef USE_INSTANCING_COLOR
        vC = vec4(instanceColor, aAlpha);
        #else
        vC = vec4(1.0, 1.0, 1.0, aAlpha);
        #endif
      }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec2 vUv2; varying float vMix; varying vec4 vC;
      void main() {
        #ifdef ATLAS
        vec4 t = mix(texture2D(map, vUv), texture2D(map, vUv2), vMix); gl_FragColor = vec4(vC.rgb * (.25 + t.r * 1.3), t.a * vC.a);
        #else
        vec4 t = texture2D(map, vUv); gl_FragColor = vec4(vC.rgb * t.rgb, t.a * vC.a);
        #endif
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const im = new THREE.InstancedMesh(g, mat, n); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.frustumCulled = false; im.count = 0; im.renderOrder = 2; scene.add(im);
  const A = im.instanceMatrix.array, C = im.instanceColor.array, AL = alpha.array; let k = 0;
  return { mat, im, begin() { k = 0; }, add(p, s, r, gg, b, a) { if (k >= n || a <= .002) return; const o = k * 16; A[o] = A[o + 5] = A[o + 10] = s; A[o + 12] = p.x; A[o + 13] = p.y; A[o + 14] = p.z; A[o + 15] = 1; C[k * 3] = r; C[k * 3 + 1] = gg; C[k * 3 + 2] = b; AL[k] = a; k++; },
    end() { if (!k && !im.count) return; im.count = k; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; alpha.needsUpdate = true; } };
}
const partsBB = billboards(100, false), parts = [...Array(100)].map(() => ({ p: new THREE.Vector3(), c: new THREE.Color(), v: new THREE.Vector3(), life: 0, max: 1, size: 1 }));
const holeTex = tex(64, (x, S) => {   // a bullet hole: dark core, chipped rim, a dusty ring
  x.clearRect(0, 0, S, S); const c = S / 2; let g = x.createRadialGradient(c, c, 0, c, c, S * .48); g.addColorStop(0, 'rgba(60,54,46,.55)'); g.addColorStop(.35, 'rgba(90,82,70,.35)'); g.addColorStop(1, 'rgba(90,82,70,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.fillStyle = 'rgba(14,12,10,.95)'; x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = S * (.09 + Math.random() * .07); x.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } x.fill();
  x.strokeStyle = 'rgba(30,26,22,.7)'; x.lineWidth = 1; for (let i = 0; i < 6; i++) { const a = Math.random() * 6.283; x.beginPath(); x.moveTo(c + Math.cos(a) * S * .12, c + Math.sin(a) * S * .12); x.lineTo(c + Math.cos(a + .2) * S * (.25 + Math.random() * .15), c + Math.sin(a + .2) * S * (.25 + Math.random() * .15)); x.stroke(); }
});
const bloodTex = tex(128, (x, S) => {   // a splatter: a blot and flung drops
  x.clearRect(0, 0, S, S); const c = S / 2; x.fillStyle = 'rgba(92,8,6,.92)';
  for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(c + (Math.random() - .5) * S * .22, c + (Math.random() - .5) * S * .22, S * (.07 + Math.random() * .1), 0, 6.3); x.fill(); }
  for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, r = S * (.15 + Math.random() * .32); x.beginPath(); x.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, S * (.008 + Math.random() * .025), 0, 6.3); x.fill(); }
});
const decalMat = new THREE.MeshStandardMaterial({ map: holeTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 });
const bloodMat = new THREE.MeshStandardMaterial({ map: bloodTex, transparent: true, depthWrite: false, roughness: .45, polygonOffset: true, polygonOffsetFactor: -5 });
/* flat marks (bullet holes, blood) in one instanced mesh per kind: one draw call however many are on the walls; the oldest is reused */
function marks(size, mat, n) {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(size, size), mat, n); im.count = 0; im.frustumCulled = false; im.receiveShadow = true; scene.add(im);
  const o = new THREE.Object3D(); let k = 0;
  return (p, nr, off, sc) => { o.position.copy(p).addScaledVector(nr, off); o.lookAt(p.x + nr.x, p.y + nr.y, p.z + nr.z); o.rotateZ(Math.random() * 6.28); o.scale.setScalar(sc); o.updateMatrix();
    im.setMatrixAt(k, o.matrix); k = (k + 1) % n; im.count = Math.max(im.count, k === 0 ? n : k); im.instanceMatrix.needsUpdate = true; };
}
const bloodMark = marks(1, bloodMat, 40);
function blood(p, n, size) { bloodMark(p, n, .015, size * (.8 + Math.random() * .4)); }
// blood on the wall behind someone who got hit, and a pool where a body falls
function bloodBehind(E, dir) { const w = rayWorld(tmp.copy(E).addScaledVector(dir, .3), dir, 3.5); if (w.hit) blood(tmp.copy(E).addScaledVector(dir, .3 + w.t), w.n, .55 + Math.random() * .4); }
function bloodPool(x, y, z) { blood(tmp.set(x, y + .02, z), Yup, 1.3); }
const holeMark = marks(.16, decalMat, 160);
const shellMat = new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: .9, roughness: .3 });
const shellRedMat = new THREE.MeshStandardMaterial({ color: 0xb21e18, metalness: .2, roughness: .5 });
const shells = [...Array(32)].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .03, 6), shellMat); m.visible = false; scene.add(m); return { m, v: new THREE.Vector3(), life: 0 }; });
let ti = 0, pi = 0, di = 0, si = 0;
function tracer(a, b) {
  const t = tracers[ti++ % tracers.length];
  t.a.copy(a); t.b.copy(b); t.dist = a.distanceTo(b);
  if (t.dist < .4) return;
  t.life = 1; t.l.visible = true;
  const segLen = Math.min(t.dist * .75, 16);
  t.l.position.copy(a).lerp(b, .35);
  t.l.lookAt(b);
  t.l.scale.set(1, 1, segLen);
  t.l.material.opacity = .95;
}
function burst(p, n, color, speed, size, life) {
  for (let i = 0; i < n; i++) {
    const q = parts[pi++ % parts.length]; q.p.copy(p); q.c.set(color);
    q.v.set((Math.random() - .5) * speed, Math.random() * speed * .8, (Math.random() - .5) * speed); q.life = q.max = life * (.7 + Math.random() * .6); q.size = size * (.6 + Math.random() * .8);
  }
}
function burstDir(p, nr, n, color, speed, size, life) {
  const nx = nr ? nr.x : 0, ny = nr ? nr.y : 1, nz = nr ? nr.z : 0;
  for (let i = 0; i < n; i++) {
    const q = parts[pi++ % parts.length]; q.p.copy(p); q.c.set(color);
    const sp = speed * (.5 + Math.random() * .9);
    q.v.set(nx * sp + (Math.random() - .5) * speed * .8, ny * sp + Math.random() * speed * .5, nz * sp + (Math.random() - .5) * speed * .8);
    q.life = q.max = life * (.7 + Math.random() * .6); q.size = size * (.6 + Math.random() * .8);
  }
}
/* single-draw-call GPU velocity-stretched physical ricochet & friction sparks: bounces off ground, stretches along 3D velocity in screen space */
const MAX_SPARKS = 240;
const SPARKS = (() => {
  const g = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `varying vec2 vUv; varying vec3 vCol; varying float vA;
      void main() {
        vUv = uv;
        vec3 P = instanceMatrix[3].xyz, V = instanceMatrix[0].xyz, prm = instanceMatrix[1].xyz;
        vec3 v0 = (viewMatrix * vec4(P, 1.)).xyz;
        vec3 vVel = mat3(viewMatrix) * V;
        float spd2 = length(vVel.xy);
        vec2 dir2 = spd2 > 1e-3 ? vVel.xy / spd2 : vec2(0., 1.);
        vec2 perp2 = vec2(-dir2.y, dir2.x);
        float w = prm.x, len = max(w * 1.8, min(w * 28., length(vVel) * .042 * prm.y));
        v0.xy += dir2 * (position.x * len) + perp2 * (position.y * w);
        vA = prm.z;
        #ifdef USE_INSTANCING_COLOR
        vCol = instanceColor;
        #else
        vCol = vec3(5.5, 3.2, 1.0);
        #endif
        gl_Position = projectionMatrix * vec4(v0, 1.);
      }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vCol; varying float vA;
      void main() {
        vec2 q = vUv * 2. - 1.; float d = q.x * q.x + q.y * q.y; if (d > 1.) discard;
        float core = exp(-d * 4.8), glow = (1. - d) * (1. - d);
        gl_FragColor = vec4(vCol * (glow * 1.7 + core * 2.8) + vec3(3.5, 3.2, 2.6) * core, (glow * .65 + core) * vA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const im = new THREE.InstancedMesh(g, mat, MAX_SPARKS);
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_SPARKS * 3), 3);
  im.frustumCulled = false; im.count = 0; im.renderOrder = 4; scene.add(im);
  const pool = Array.from({ length: MAX_SPARKS }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 1, w: .02, l: 1, r: 5, g: 3, b: 1 }));
  let cur = 0;
  const PAL_S = {
    metal: [5.8, 3.5, 1.15, .022, 1.15, .36],
    helmet: [7.2, 5.2, 2.2, .025, 1.3, .34],
    flint: [4.6, 2.5, .8, .017, .9, .24],
    scrape: [6.0, 2.6, .55, .024, 1.25, .42],
    blast: [6.4, 2.7, .6, .034, 1.45, .85]
  };
  return {
    emit(p, nr, n, speed = 9, kind = 'metal') {
      const qf = Q === QUAL.low ? .45 : Q === QUAL.mid ? .8 : 1;
      const cnt = Math.max(1, Math.round(n * qf)), K = PAL_S[kind] || PAL_S.metal;
      const nx = nr ? nr.x : 0, ny = nr ? nr.y : 1, nz = nr ? nr.z : 0;
      for (let i = 0; i < cnt; i++) {
        const s = pool[cur++ % MAX_SPARKS], sp = speed * (.45 + Math.random() * .95);
        s.on = true; s.t = 0; s.life = K[5] * (.55 + Math.random() * .85);
        s.x = p.x + (Math.random() - .5) * .06; s.y = p.y + (Math.random() - .5) * .06; s.z = p.z + (Math.random() - .5) * .06;
        s.vx = nx * sp * .65 + (Math.random() - .5) * sp * 1.25;
        s.vy = ny * sp * .55 + (Math.random() * .85 + .15) * sp * .75;
        s.vz = nz * sp * .65 + (Math.random() - .5) * sp * 1.25;
        const cj = .85 + Math.random() * .35;
        s.r = K[0] * cj; s.g = K[1] * cj; s.b = K[2] * cj;
        s.w = K[3] * (.75 + Math.random() * .55); s.l = K[4];
      }
    },
    update(dt) {
      const A = im.instanceMatrix.array, C = im.instanceColor.array;
      let k = 0;
      for (let i = 0; i < MAX_SPARKS; i++) {
        const s = pool[i]; if (!s.on) continue;
        s.t += dt; if (s.t >= s.life) { s.on = false; continue; }
        s.vy -= 19.5 * dt;
        const drag = Math.max(0, 1 - dt * 1.15); s.vx *= drag; s.vz *= drag;
        s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
        const gY = H(s.x, s.z) + .02;
        if (s.y < gY) { s.y = gY; s.vy = Math.abs(s.vy) * (.36 + Math.random() * .22); s.vx *= .7; s.vz *= .7; }
        const f = 1 - s.t / s.life, o = k * 16;
        A[o] = s.vx; A[o + 1] = s.vy; A[o + 2] = s.vz; A[o + 3] = 0;
        A[o + 4] = s.w * (.55 + .45 * f); A[o + 5] = s.l; A[o + 6] = f * f; A[o + 7] = 0;
        A[o + 10] = 1; A[o + 12] = s.x; A[o + 13] = s.y; A[o + 14] = s.z; A[o + 15] = 1;
        C[k * 3] = s.r; C[k * 3 + 1] = s.g * (.55 + .45 * f); C[k * 3 + 2] = s.b * f;
        k++;
      }
      if (!k && !im.count) return;
      im.count = k; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    }
  };
})();
function emitSparks(p, nr, n, speed, kind) { SPARKS.emit(p, nr, n, speed, kind); }
/* headshot helmet pop-off: 3D ballistic helmet flies off with metallic ping, tumbles, bounces & clatters across the street */
const looseHelms = Array.from({ length: 8 }, () => {
  const m = makeHelmetMesh(); m.castShadow = true; m.visible = false; scene.add(m);
  return { m, p: new THREE.Vector3(), v: new THREE.Vector3(), w: new THREE.Vector3(), life: 0 };
});
let helmI = 0;
function popHelmet(av, x, y, z, dir) {
  if (av && av.userData && av.userData.setHelmet) av.userData.setHelmet(false);
  const h = looseHelms[helmI++ % looseHelms.length];
  h.p.set(x, y, z); h.m.position.copy(h.p); h.m.rotation.set(Math.random(), Math.random() * 6.28, Math.random());
  const dx = dir ? dir.x : (Math.random() - .5), dz = dir ? dir.z : (Math.random() - .5);
  h.v.set(dx * 4.2 + (Math.random() - .5) * 2.2, 4.8 + Math.random() * 1.8, dz * 4.2 + (Math.random() - .5) * 2.2);
  h.w.set((Math.random() - .5) * 18, (Math.random() - .5) * 14, (Math.random() - .5) * 18);
  h.life = 7.5; h.m.visible = true;
  play('f_metalClick', { p: h.p, ref: 9, vol: .95, rate: 1.75 });
  tone(1460, .14, .08, 'triangle', 880, panOf(x, z));
}
function helmetsUpdate(dt) {
  for (const h of looseHelms) {
    if (h.life <= 0) continue;
    h.life -= dt; if (h.life <= 0) { h.m.visible = false; continue; }
    h.v.y -= 18.5 * dt; h.p.addScaledVector(h.v, dt);
    h.m.rotation.x += h.w.x * dt; h.m.rotation.y += h.w.y * dt; h.m.rotation.z += h.w.z * dt;
    const gY = groundAt(h.p.x, h.p.z, h.p.y + .2) + .11;
    if (h.p.y < gY) {
      h.p.y = gY;
      if (h.v.y < -1.4) {
        play('f_metalClick', { p: h.p, ref: 4, vol: Math.min(.4, -h.v.y * .06), rate: 1.35 + Math.random() * .3 });
        h.v.y = -h.v.y * .36; h.v.x *= .64; h.v.z *= .64; h.w.multiplyScalar(.55);
      } else { h.v.set(0, 0, 0); h.w.multiplyScalar(Math.max(0, 1 - dt * 8)); }
    }
    h.m.position.copy(h.p);
  }
}
function decal(p, n) { holeMark(p, n, .02, .5 + Math.random() * .3); }
const facadeIMs = [];   // instanced marks on walls (bullet holes, blown-out windows, soot): hidden with a tower that comes down
/* the streets have seen fighting: bursts of bullet holes on the walls along them, laid once from seeded rays (one instanced mesh) */
(() => {
  const N = 1100, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .16), decalMat, N); im.count = 0; im.receiveShadow = true;
  const o = new THREE.Object3D(), O2 = new THREE.Vector3(), D2 = new THREE.Vector3(), P2 = new THREE.Vector3(); let k = 0, seed = 7;
  const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let tries = 0; tries < 700 && k < N && W.spawns.length; tries++) {
    const sp = W.spawns[(rn() * W.spawns.length) | 0]; O2.set(sp[0] + (rn() - .5) * 36, .5 + rn() * 2.6, sp[1] + (rn() - .5) * 36);
    const a = rn() * 6.283; D2.set(Math.cos(a), (rn() - .5) * .12, Math.sin(a)).normalize();
    const w = rayWorld(O2, D2, 28); if (!w.hit || !w.n || Math.abs(w.n.y) > .3 || w.m === 'glass' || (w.b && (w.b.car || w.b.t < 3))) continue;
    const cx = O2.x + D2.x * w.t, cy = O2.y + D2.y * w.t, cz = O2.z + D2.z * w.t, n = 4 + (rn() * 16 | 0), spread = .25 + rn() * 1.1, tx = -w.n.z, tz = w.n.x;
    for (let i = 0; i < n && k < N; i++) {
      const sx = (rn() + rn() - 1) * spread, sy = (rn() + rn() - 1) * spread * .6; P2.set(cx + tx * sx, Math.max(.12, cy + sy), cz + tz * sx);
      o.position.copy(P2).addScaledVector(w.n, .015); o.lookAt(P2.x + w.n.x, P2.y + w.n.y, P2.z + w.n.z); o.rotateZ(rn() * 6.28); o.scale.setScalar(.4 + rn() * .45); o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
    }
  }
  im.count = k; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); scene.add(im); facadeIMs.push(im);
})();

/* ---------- audio: recorded sounds, placed by distance and direction, delayed by the speed of sound ---------- */
let AC = null, NB = null, master = null, muff = null, REV = null; const BUF = {};
// a street-canyon echo: a few hard slaps off nearby walls, then a dark rolling tail. Built once from noise, fed by gunshots and blasts.
function buildRev() { try {
  const sr = AC.sampleRate, len = sr * 2.3 | 0, ir = AC.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0;
    for (let i = 0; i < len; i++) { const tt = i / sr, v = (Math.random() * 2 - 1) * Math.exp(-tt * 2.4) * Math.min(1, tt / .03); lp += (v - lp) * (.32 - Math.min(.26, tt * .14)); d[i] = lp * .8; }
    for (const [ms, a] of [[58, .55], [91, .38], [137, .45], [186, .28], [255, .32], [338, .2], [460, .14]]) { const j = (ms + (c ? 11 : 0)) * sr / 1000 | 0; for (let k = 0; k < 220 && j + k < len; k++) d[j + k] += (Math.random() * 2 - 1) * a * Math.exp(-k / 55); } }
  const cv = AC.createConvolver(); cv.buffer = ir; const inp = AC.createGain(), hp = AC.createBiquadFilter(), og = AC.createGain(); hp.type = 'highpass'; hp.frequency.value = 160; og.gain.value = .55;
  inp.connect(hp).connect(cv).connect(og).connect(master); return inp; } catch (e) { return null; } }
const REVK = n => n.startsWith('x_exp') ? .5 : n.startsWith('rifle') ? .32 : n.startsWith('pistol') ? .26 : n.startsWith('x_crash') ? .3 : n.startsWith('imp_') ? .08 : 0;
const SND = ('rifle0 rifle1 rifle2 rifle3 rifle4 rifle_far pistol0 pistol1 pistol2 pistol_far bolt0 bolt1 f_metalClick f_metalLatch f_cloth1 f_cloth2 f_cloth3 f_cloth4 f_clothBelt f_beltHandle1 f_dropLeather ' +
  'x_hitb0 x_hitb1 x_hitb2 x_hitb3 x_hith0 x_hith1 x_hitk x_nade_pin x_nade_spoon x_nade_throw x_exp_debris x_exp_mid x_exp_big3 x_exp_rubble imp_body0 imp_body1 imp_body2 imp_dirt0 imp_dirt1 imp_dirt2 imp_metal0 imp_metal1 imp_metal2 imp_wood0 imp_wood1 imp_wood2 step_grass0 step_grass1 step_grass2 step_grass3 step_grass4 ' +
  'step_concrete0 step_concrete1 step_concrete2 step_concrete3 step_concrete4 step_wood0 step_wood1 step_wood2 step_wood3 step_wood4 step_gravel step_leaves01 step_leaves02 step_mud02 step_stone01 v_hit1 v_hit2 v_hit3 v_hit4 v_die1 x_crash_big x_crash_glass x_crash_small x_exp_near x_exp_big1 x_exp_big2 x_exp_huge x_exp_far1 x_exp_far2 x_exp_far3 x_missile_fire x_jet x_gun_far1 x_gun_far2 x_gun_far3 x_gun_far4 x_war_loop x_fire_loop x_glass1 x_glass2 x_siren x_mg_up x_mg_fire x_mg_stop x_fl_start x_fl_loop x_fl_end x_fl_ign x_carhit0 x_carhit1 x_carhit2 x_carhit3 x_carhit4 x_carhit5 x_crash_s1 x_crash_s2 x_crash_m1 x_crash_m2 x_crash_l1 x_crash_l2 x_obpole0 x_obpole1 x_obmetal0 x_obmetal1 x_obwood x_eng_lo x_eng_hi x_tire').split(' ');
const R5 = (n, k = 5) => [...Array(k)].map((_, i) => n + i);
const SET = { rifle: R5('rifle'), pistol: R5('pistol', 3), cloth: ['f_cloth1', 'f_cloth2', 'f_cloth3', 'f_cloth4'], body: ['x_hitb0', 'x_hitb1', 'x_hitb2', 'x_hitb3'], head: ['x_hith0', 'x_hith1'], hurt: ['v_hit1', 'v_hit2', 'v_hit3', 'v_hit4'] };
const STEPS = { metal: ['step_concrete2', 'step_concrete4', 'step_wood1'], grass: R5('step_grass'), dirt: ['step_gravel', 'step_mud02', 'step_concrete0', 'step_concrete1'], sand: ['step_mud02', 'step_leaves02', 'step_grass1'], rock: ['step_stone01', 'step_concrete2', 'step_concrete3'],
  stone: R5('step_concrete'), wood: R5('step_wood'), hay: ['step_leaves01', 'step_leaves02'], water: ['step_mud02'], leaf: ['step_leaves01'] };
const IMP = { metal: ['imp_metal', 1], dirt: ['imp_dirt', 1], grass: ['imp_dirt', .9], sand: ['imp_dirt', .8], rock: ['imp_dirt', 1.35], stone: ['imp_dirt', 1.3], wood: ['imp_wood', 1], hay: ['imp_wood', .75], leaf: ['imp_wood', 1.3], water: null };
let masterVol = .85;
function setMasterVol(v) { masterVol = clamp(v, 0, 1); if (AC && master) master.gain.setTargetAtTime(masterVol, AC.currentTime, .03); }
function initAudio() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = masterVol; muff = AC.createBiquadFilter(); muff.type = 'lowpass'; muff.frequency.value = 20000; master.connect(muff).connect(AC.destination); REV = buildRev();
      NB = AC.createBuffer(1, AC.sampleRate * 2 | 0, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const w = AC.createBufferSource(); w.buffer = NB; w.loop = true; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = .6;
      const g = AC.createGain(); g.gain.value = .035; const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = .09; lg.gain.value = .02; lfo.connect(lg).connect(g.gain);
      w.connect(f).connect(g).connect(master); w.start(); lfo.start();
      const rw = AC.createBufferSource(); rw.buffer = NB; rw.loop = true; const rf = AC.createBiquadFilter(); rf.type = 'bandpass'; rf.frequency.value = 1850; rf.Q.value = .55;
      rainG = AC.createGain(); rainG.gain.value = TOD === 'storm' ? .058 : 0; rw.connect(rf).connect(rainG).connect(master); rw.start();
      for (const n of SND) fetch(new URL('./s/' + n + '.mp3', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).then(b => b && AC.decodeAudioData(b)).then(b => { if (b) BUF[n] = b; }).catch(() => {});
    }
    AC.resume();
  } catch (e) { AC = null; }
}
function out(pan) { if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(master); return p; } return master; }
// play one of `names`; o.p = world position (distance, direction, air muffling), o.ref = distance where it is at half volume, o.sos = delay by the speed of sound
const _audO = new THREE.Vector3(), _audD = new THREE.Vector3();
function play(names, o = {}) {
  if (!AC) return; const n = Array.isArray(names) ? names[Math.random() * names.length | 0] : names, b = BUF[n]; if (!b) return;
  let vol = o.vol ?? 1, pan = o.pan || 0, delay = o.delay || 0, lp = o.lp || 0, occRev = 1;
  if (o.p) {
    const py = o.p.y ?? 1.1, d = Math.hypot(o.p.x - cam.position.x, py - cam.position.y, o.p.z - cam.position.z), ref = o.ref || 6;
    vol *= ref / (ref + d); pan = panOf(o.p.x, o.p.z) * Math.min(1, d / 3); if (o.sos) delay += d / 343; if (d > 25) lp = clamp(20000 - d * 55, 700, 20000);
    if (!o.noOcc && d > 4.5 && d < 125) {
      _audO.copy(cam.position); _audD.set(o.p.x - _audO.x, py - _audO.y, o.p.z - _audO.z).divideScalar(d);
      const occ = rayWorld(_audO, _audD, d);
      if (occ.hit && occ.t < d - .95 && occ.m !== 'glass') {
        vol *= .58; const cut = 900 + 1350 * clamp(1 - d / 85, 0, 1);
        lp = lp ? Math.min(lp, cut) : cut; occRev = 1.45;
      }
    }
  }
  if (vol < .004) return;
  const src = AC.createBufferSource(); src.buffer = b; src.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - .5) * (o.jit ?? .1));
  let node = src; if (lp) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node.connect(f); node = f; }
  const g = AC.createGain(); g.gain.value = vol; node.connect(g).connect(out(pan));
  const rv = (o.rev ?? REVK(n)) * occRev; if (rv > 0 && REV) { const sg = AC.createGain(); sg.gain.value = vol * rv; node.connect(sg).connect(REV); }
  src.start(AC.currentTime + delay, o.off || 0); return { src, g };
}
/* loops recorded with 60 ms circular margins (so an mp3 decoder's start padding cannot put a click in the loop): name -> loop length in seconds */
const LOOPR = { x_mg_fire: 2.4123, x_fl_loop: 8, x_eng_lo: 2.6, x_eng_hi: 8, x_tire: 6, x_siren: 13.4 };
function voice(name, loop = true) {
  if (!AC || !BUF[name]) return null; const src = AC.createBufferSource(); src.buffer = BUF[name]; src.loop = loop; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 20000;
  const g = AC.createGain(); g.gain.value = 0; const pn = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain(); src.connect(lp).connect(g).connect(pn).connect(master); const L = loop && LOOPR[name]; if (L) { src.loopStart = .06; src.loopEnd = .06 + L; } src.start(0, loop ? (L ? .06 + Math.random() * L : Math.random() * b0(name)) : 0);
  return { src, g, pn, lp, set(v, pan, cut, tau = .12) { const t0 = AC.currentTime; g.gain.setTargetAtTime(v, t0, tau); if (pn.pan) pn.pan.setTargetAtTime(pan || 0, t0, .12); if (cut) lp.frequency.setTargetAtTime(cut, t0, .12); }, stop(f = .5) { g.gain.setTargetAtTime(0, AC.currentTime, f / 3); setTimeout(() => { try { src.stop(); } catch (e) {} }, f * 1000 + 200); } };
}
const b0 = n => (BUF[n] ? BUF[n].duration : 1);
function noiseHit(vol, cut, dur, pan = 0, type = 'lowpass', delay = 0) {
  if (!AC || vol <= .001) return; const t = AC.currentTime + delay, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = type; f.frequency.value = cut; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  s.connect(f).connect(g).connect(out(pan)); s.start(t, Math.random()); s.stop(t + dur + .05);
}
function tone(fr, dur, vol, type = 'sine', to = 0, pan = 0, delay = 0) {
  if (!AC) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(fr, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(out(pan)); o.start(t); o.stop(t + dur + .05);
}
// a gunshot heard from somewhere: close crack fades into the rolling far version with distance
function shotAt(w, p, vol = 1) {
  if (w === 4) { mgShot(p, vol); return; }
  const d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z), far = clamp((d - 70) / 160, 0, 1), pan = panOf(p.x, p.z);
  if (w === 6) { // M416 5.56mm crisp tactical crack
    play(SET.rifle, { p, ref: 34, sos: true, vol: vol * .72 * (1 - far * .85), rate: 1.38, jit: .05 });
    play(SET.pistol, { p, ref: 28, sos: true, vol: vol * .55 * (1 - far * .85), rate: .86, jit: .05 });
    if (d > 45) play('rifle_far', { p, ref: 210, sos: true, vol: vol * (.2 + far * .75), rate: 1.18, jit: .04 });
    return;
  }
  if (w === 7) { // S1897 12-gauge heavy shotgun boom
    play(SET.rifle, { p, ref: 38, sos: true, vol: vol * 1.05 * (1 - far * .85), rate: .76, jit: .05 });
    noiseHit(.35 * vol * clamp(1 - d / 120, .05, 1), 620, .14, pan, 'lowpass', d / 343);
    if (d > 45) play('rifle_far', { p, ref: 210, sos: true, vol: vol * (.3 + far * .85), rate: .82, jit: .04 });
    return;
  }
  play(SET[w ? 'pistol' : 'rifle'], { p, ref: w ? 22 : 40, sos: true, vol: vol * (1 - far * .85) });
  if (d > 50) play(w ? 'pistol_far' : 'rifle_far', { p, ref: 220, sos: true, vol: vol * (.25 + far * .9), jit: .04 });
}
// minigun: one recorded M134 (CC0, Freesound) -- the motor winding up, a steady firing loop, and the barrels running down after the last round.
// Each round only marks the gun as firing; mgAudio() runs the loop. Without the recordings (still loading) it falls back to a synthetic crack.
function mgShot(p, vol = 1) {
  if (!AC) return; if (BUF.x_mg_fire) { if (!p) me.mgT = now(); return; }
  const d = p ? Math.hypot(p.x - cam.position.x, p.z - cam.position.z) : 0, v = vol * clamp(1 - d / 220, .05, 1), pan = p ? panOf(p.x, p.z) : 0, dl = p ? d / 343 : 0;
  noiseHit(.42 * v, 2600 - Math.min(1800, d * 12), .05, pan, 'bandpass', dl); noiseHit(.3 * v, 380, .07, pan, 'lowpass', dl); tone(118 + Math.random() * 14, .05, .14 * v, 'square', 70, pan, dl);
  play(SET.pistol, { p, ref: 22, sos: !!p, vol: .22 * vol, rate: 1.7, jit: .08 });
}
let mgV = null, mgRV = null, mgOn = false, mgROn = null, mgUp = null, mgK0 = 0, mgFired = false;
function mgAudio() {
  if (!AC || !BUF.x_mg_fire) return; const t = now();
  // mine
  const mine = me.alive && me.mgT > 0 && t - me.mgT < 130;
  if (mine && !mgV) mgV = voice('x_mg_fire');
  if (mgV) mgV.set(mine ? .62 : 0, 0, 20000, mine ? .012 : .025);
  if (!mine && mgOn) play('x_mg_stop', { vol: .62, jit: .03 });
  if (mine) mgFired = true; mgOn = mine;
  // the loudest other minigun that is firing
  let best = null, bv = 0;
  for (const r of remotes.values()) if (r.w === 4 && r.mgT && t - r.mgT < 320) { const d = Math.hypot(r.x - cam.position.x, r.z - cam.position.z), v = .62 * 30 / (30 + d); if (v > bv) { bv = v; best = r; } }
  if (best && !mgRV) mgRV = voice('x_mg_fire');
  if (best) { const d = Math.hypot(best.x - cam.position.x, best.z - cam.position.z); mgRV.set(bv, panOf(best.x, best.z), d > 25 ? clamp(20000 - d * 55, 700, 20000) : 20000, .02); }
  else if (mgRV) mgRV.set(0, 0, 0, .025);
  if (mgROn && (!best || best !== mgROn)) { const r = mgROn; play('x_mg_stop', { p: { x: r.x, y: (r.y || 0) + 1.3, z: r.z }, ref: 30, vol: .62, jit: .03 }); }
  mgROn = best;
}
// the spin motor: the recorded wind-up when the barrels start turning, a quiet synthetic whine while they turn without firing
let mgMotor = null;
function mgMotorUpdate() {
  if (!AC) return; const k = me.w === 4 && me.alive ? (me.spinK || 0) : 0, rec = !!BUF.x_mg_up;
  if (rec && k > mgK0 && mgK0 < .05 && !mgUp) { mgUp = play('x_mg_up', { vol: .55, rate: 1.2, off: .3, jit: .02 }); mgFired = false; }
  if (mgUp && k < mgK0 && k < .9) { const u = mgUp; mgUp = null; try { u.g.gain.setTargetAtTime(0, AC.currentTime, .04); } catch (e) {} }
  if (k <= .02) mgUp = null;
  if (rec && mgK0 >= .99 && k < mgK0 && !mgOn && !mgFired) play('x_mg_stop', { vol: .4, off: .08, jit: .03 });   // spun up, never fired: just the run-down
  if (k < .99) mgFired = mgFired && k > .02;
  mgK0 = k;
  if (!mgMotor && k > .02) { const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 1400; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g).connect(master); o.start(); o2.start(); mgMotor = { o, o2, g }; }
  if (mgMotor) { const t0 = AC.currentTime; mgMotor.o.frequency.setTargetAtTime(70 + k * 230, t0, .05); mgMotor.o2.frequency.setTargetAtTime(35 + k * 115, t0, .05); mgMotor.g.gain.setTargetAtTime(k * (rec ? (mgOn ? 0 : .022) : .05), t0, .06);
    if (k <= .02 && me.w !== 4) { mgMotor.g.gain.setTargetAtTime(0, t0, .1); const m = mgMotor; mgMotor = null; setTimeout(() => { try { m.o.stop(); m.o2.stop(); } catch (e) {} }, 600); } }
  mgAudio();
}
// flamethrower: a recorded flamethrower (CC0, Freesound) -- valve hiss and ignition, the roar as a loop, the hiss as the valve shuts.
// Falls back to a filtered-noise roar while the recordings load.
let flRoar = null, flRec = null, flOn = false;
function flameRoar(on, vol = 1, pan = 0, cut = 20000) {
  if (!AC) return; const t0 = AC.currentTime;
  if (on) flameRoar.lv = vol; const ev = on ? vol : (flameRoar.lv || .5);
  if (BUF.x_fl_loop) {
    if (!flRec) flRec = voice('x_fl_loop');
    if (on && !flOn) { play('x_fl_start', { vol: .85 * ev, pan, jit: .05 }); play('x_fl_ign', { vol: .4 * ev, pan, jit: .08 }); }
    if (!on && flOn) play('x_fl_end', { vol: .8 * ev, pan, jit: .05 });
    flOn = on; flRec.set(on ? .9 * vol : 0, pan, cut, on ? .03 : .07);
    if (flRoar) flRoar.g.gain.setTargetAtTime(0, t0, .1);
    return;
  }
  if (!flRoar) { const n = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 6 + (Math.random() * 2 - 1) * .25; }
    const src = AC.createBufferSource(); src.buffer = n; src.loop = true; const bp = AC.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 900; const g = AC.createGain(); g.gain.value = 0;
    const pn = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain(); src.connect(bp).connect(g).connect(pn).connect(master); src.start(); flRoar = { bp, g, pn }; }
  if (on && !flOn) { noiseHit(.5 * ev, 260, .35, pan); tone(70, .3, .12 * ev, 'sine', 40, pan); }
  if (!on && flOn) noiseHit(.22 * ev, 500, .2, pan);
  flOn = on; flRoar.g.gain.setTargetAtTime(on ? .55 * vol : 0, t0, on ? .04 : .12); flRoar.bp.frequency.setTargetAtTime(on ? 900 + Math.random() * 500 : 600, t0, .05); if (flRoar.pn.pan) flRoar.pn.pan.setTargetAtTime(pan, t0, .1);
}
function boltAt(p, own) { const o = own ? { vol: .55 } : { p, ref: 4, sos: true, vol: .8 }; play('bolt0', { ...o, delay: .33 }); play('bolt1', { ...o, delay: .78 }); }
function pumpAt(p, own) { const o = own ? { vol: .6 } : { p, ref: 4, sos: true, vol: .8 }; play('bolt0', { ...o, delay: .18, rate: 1.25 }); play('f_metalLatch', { ...o, delay: .36, rate: 1.15 }); }
function reloadAt(w, p, own) {
  const R = WEAPONS[w].reload, o = own ? { vol: .5 } : { p, ref: 4, sos: true, vol: .8 };
  play(SET.cloth, { ...o, vol: o.vol * .6 });
  if (w === 6) { play('f_metalClick', { ...o, delay: R * .14 }); play('f_cloth3', { ...o, delay: R * .32, vol: o.vol * .5 }); play('f_metalLatch', { ...o, delay: R * .58 }); play('bolt1', { ...o, delay: R * .84, rate: 1.3 }); }
  else if (w === 7) { for (let i = 0; i < 4; i++) play('f_metalClick', { ...o, delay: R * (.16 + i * .15), rate: 1.15, vol: o.vol * .75 }); play('bolt0', { ...o, delay: R * .8, rate: 1.25 }); play('f_metalLatch', { ...o, delay: R * .9, rate: 1.15 }); }
  else if (w) { play('f_metalClick', { ...o, delay: R * .2 }); play('f_metalLatch', { ...o, delay: R * .6 }); play('f_metalClick', { ...o, delay: R * .86, rate: 1.3 }); }
  else { play('bolt0', { ...o, delay: R * .12 }); for (let i = 0; i < 3; i++) play('f_metalClick', { ...o, delay: R * (.32 + i * .14), rate: 1.5, vol: o.vol * .7 }); play('bolt1', { ...o, delay: R * .84 }); }
}
function step(kind, p, vol, rate = 1) {
  if (kind === 'water') { if (p) { const d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); noiseHit(vol * 1.2 * 6 / (6 + d), 900, .28, panOf(p.x, p.z)); } else noiseHit(vol * 1.2, 900, .28); }
  play(STEPS[kind] || STEPS.grass, p ? { p, ref: 5, vol, rate } : { vol, rate });
}
function impact(kind, p) { const k = IMP[kind]; if (k) play(R5(k[0], 3), { p, ref: 5, vol: .9, rate: k[1] }); else noiseHit(.12, 1500, .2, p ? panOf(p.x, p.z) : 0); }
function crack(pan) { noiseHit(.5, 2600, .05, pan, 'highpass'); tone(2400 + Math.random() * 900, .16, .07, 'sine', 700, pan); }
let birdT = 0;
function birds(t) { if (!AC || t < birdT) return; birdT = t + 4000 + Math.random() * 9000; const pan = Math.random() * 2 - 1; for (let i = 0; i < 2 + Math.random() * 3; i++) setTimeout(() => tone(2600 + Math.random() * 900, .09, .025, 'sine', 3800 + Math.random() * 800, pan), i * 130); }

/* ---------- state ---------- */
const me = { car: null, moved: {}, cd: {}, tm: -1, gr: [], nid: 0, ml: 0, swing: 0, throwK: 0, lastW: 0, x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, yaw: 0, pitch: 0, hp: 100, alive: true, ground: false, k: 0, d: 0, kb: null, sh: 0, sd: null, ht: {}, rd: 0, ammo: 30, ammos: WEAPONS.map(W => W.special ? 0 : W.mag), w: 6, reload: 0, cool: 0, cyc: 0, respawnAt: 0, bob: 0, kick: 0, step: 0, land: 0, shake: 0,
  st: 0, stT: 0, eye: 1.62, swim: false, wade: false, sprint: false, prot: 0, breath: 4, holding: false, tired: 0, dc: 0, dieT: 0, hitT: -1e9, fallY: 0,
  lean: 0, leanK: 0, fireMode: 'auto', scopeZoom: 8, boost: 0, drinks: 2, drinkT: 0 };
let playing = false, locked = false, freeLook = false, roundOver = false, ads = false, adsK = 0, firing = false, sens = .0022, myName = '', myColor = 1, code = 'duel', practiceK = 0, meAv = null;
const keys = {}, remotes = new Map();
let roomNS = null, Rm = null, myPeer = null, joining = false;
const EYE = [1.62, 1.12, .34], HEAD = [1.8, 1.3, .55], FLOAT = WATER - 1.32;

// spawn as far as possible from the other player, and out of their sight when there is a choice
function pickSpawn() {
  let best = null, bd = -1e9;
  const foes = [...remotes.values()].filter(r => r.al && !mate(r));
  if (typeof activeBots === 'function') for (const b of activeBots()) if (b.al && !mate(b)) foes.push(b);
  for (const s of W.spawns) {
    let d = foes.length ? 1e9 : Math.random() * 100, hidden = 0;
    for (const r of foes) {
      const dist = Math.hypot(r.x - s[0], r.z - s[1]); d = Math.min(d, dist);
      O.set(r.x, r.y + 1.6, r.z); const gy = H(s[0], s[1]) + 1.5; Dv.set(s[0] - O.x, gy - O.y, s[1] - O.z); const L = Dv.length(); Dv.normalize();
      if (rayWorld(O, Dv, L).t < L - .5) hidden++;
    }
    const sc = d + (foes.length && hidden === foes.length ? 70 : 0); if (sc > bd) { bd = sc; best = s; }
  }
  return best || [0, 0];
}
let deployMode = 'first', firstDropDone = false;
/* 3D steerable tactical ram-air parachute canopy overhead during aerial deployment */
const chuteRig = (() => {
  const g = new THREE.Group();
  const cMat = new THREE.MeshStandardMaterial({ color: 0x2d3329, roughness: .75, side: THREE.DoubleSide });
  const sMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: .7, side: THREE.DoubleSide });
  for (let i = -3; i <= 3; i++) {
    const cell = new THREE.Mesh(new THREE.BoxGeometry(.56, .18, 1.55), Math.abs(i) === 2 ? sMat : cMat);
    const a = i * .13; cell.position.set(i * .55, 3.6 - i * i * .06, 0); cell.rotation.z = -a; cell.castShadow = true; g.add(cell);
  }
  const lMat = new THREE.LineBasicMaterial({ color: 0x9aa0a6, transparent: true, opacity: .65 });
  for (const sx of [-1.6, -.7, .7, 1.6]) for (const sz of [-.65, .65]) {
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(sx, 3.45 - sx * sx * .07, sz), new THREE.Vector3(sx * .18, 1.35, 0)]), lMat));
  }
  g.visible = false; scene.add(g); return g;
})();
function respawn() {
  me.burnT = 0; if (me.car) exitCar(true);
  $('kcam').classList.add('hide'); me.killer = null;
  const s = pickSpawn(); me.x = s[0]; me.z = s[1]; me.y = groundAt(me.x, me.z, 99); me.vx = me.vz = me.vy = 0; me.hp = 100; me.alive = true; me.ammos = WEAPONS.map(W => W.special ? 0 : W.mag); me.armor = 0; me.boost = 0; me.drinks = 2; me.drinkT = 0; me.lean = 0; me.leanK = 0;
  me.slideT = 0; me.slideCool = 0; me.inspT = 0; me.heat = 0;
  if (WEAPONS[me.w].special || (WEAPONS[me.w].throwable && me.ammos[me.w] <= 0)) { gun.visible = false; me.w = 6; gun = guns[6]; gun.visible = true; gun.userData.muzzle.add(flash); }
  me.ammo = me.ammos[me.w]; me.swing = 0; me.throwK = 0; me.reload = 0; me.cool = 0; me.kb = null;
  me.st = 0; me.eye = EYE[0]; me.prot = 2.5; me.vault = null; me.rage = 0; me.breath = 4; me.tired = 0; me.fallY = me.y; if (meAv) { meAv.visible = false; meAv.userData.patch.mesh.visible = false; }
  me.yaw = Math.atan2(me.x - W.village[0], me.z - W.village[1]); me.pitch = 0; msg(''); $('vig').style.opacity = 0;
  const useAir = deployMode === 'air' || (deployMode === 'first' && !firstDropDone) || !!me.nextAir;
  firstDropDone = true; me.nextAir = false;
  if (useAir) {
    me.y = 54; me.fallY = 0; me.ground = false; me.chute = true; me.chuteBank = 0; me.vy = -12; me.prot = 5.5; me.pitch = -.28;
    feed('🪂 상공 낙하산 강하! · W 급강하 · S 활공(옥상 선점) · F 조기 분리', 'k');
    play(SET.cloth, { vol: .65 });
  } else { me.chute = false; chuteRig.visible = false; }
}

/* ---------- physics ---------- */
const _ga = [], _co = [], _cc = [], _cco = [], _cbo = [], _ccc = [], _cvt = [];
function groundAt(x, z, y) { let g = H(x, z); for (const b of W.near(x - .2, z - .2, x + .2, z + .2, false, _ga)) if (b.t > g && y >= b.t - .4 && x > b.x0 - .15 && x < b.x1 + .15 && z > b.z0 - .15 && z < b.z1 + .15) g = b.t; return g; }
function collide() {
  const R0 = me.st === 2 ? .35 : .4, feet = me.y, head = me.y + HEAD[me.st];
  for (const c of (W.cNear ? W.cNear(me.x, me.z, R0 + 1.2, _cco) : W.circles)) { const dx = me.x - c.x, dz = me.z - c.z, d = Math.hypot(dx, dz), m = R0 + c.r; if (d < m && d > 1e-4) { me.x = c.x + dx / d * m; me.z = c.z + dz / d * m; } }
  for (const b of W.near(me.x - .6, me.z - .6, me.x + .6, me.z + .6, false, _co)) {
    if (feet >= b.t - .35 || head <= b.b) continue; const cx = clamp(me.x, b.x0, b.x1), cz = clamp(me.z, b.z0, b.z1), dx = me.x - cx, dz = me.z - cz, d = Math.hypot(dx, dz);
    if (d >= R0) continue; if (d > 1e-4) { me.x = cx + dx / d * R0; me.z = cz + dz / d * R0; continue; }
    const p = [me.x - b.x0, b.x1 - me.x, me.z - b.z0, b.z1 - me.z], i = p.indexOf(Math.min(...p));
    if (i == 0) me.x = b.x0 - R0; else if (i == 1) me.x = b.x1 + R0; else if (i == 2) me.z = b.z0 - R0; else me.z = b.z1 + R0;
  }
  const Bd = W.bound || { x0: -HALF + 20, x1: HALF - 20, z0: -HALF + 20, z1: HALF - 20 }; me.x = clamp(me.x, Bd.x0, Bd.x1); me.z = clamp(me.z, Bd.z0, Bd.z1);
}
/* ---------- parkour: Space in front of something waist-to-chest high vaults over it (railings, barriers, car bonnets); a thin
   wall or window sill is crossed square to it, so a window works from anywhere in front of it and at an angle; something up to
   ~2.6 m with room on top is climbed onto, and a ledge can be grabbed in the air (Space again mid-jump, or jump at it holding W).
   Going over a wall or out of a window with a long drop behind leaves you on the far side to fall ---------- */
const _vt = [], _vt2 = [];
const roomAt = (x, z, y0, y1) => !W.near(x - .3, z - .3, x + .3, z + .3, false, _vt2).some(b => x + .3 > b.x0 && x - .3 < b.x1 && z + .3 > b.z0 && z - .3 < b.z1 && b.t > y0 + .05 && b.b < y1) && !(W.cNear ? W.cNear(x, z, 1.5, _cvt) : W.circles).some(c => Math.hypot(c.x - x, c.z - z) < c.r + .3);
function tryVault(air) {
  const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), feet = me.y, reach = air ? 2.15 : 2.6; let ob = null, d0 = 0;
  // probe ahead, and a little to each side so standing by the edge of a window still finds its sill
  for (const d of [.4, .65, .9, 1.15]) { for (const sd of [0, -.38, .38]) { const px = me.x + fx * d - fz * sd, pz = me.z + fz * d + fx * sd;
      for (const b of W.near(px - .05, pz - .05, px + .05, pz + .05, false, _vt)) if (px > b.x0 && px < b.x1 && pz > b.z0 && pz < b.z1 && b.b < feet + .4 && b.t > feet + (air ? .2 : .35) && b.t < feet + reach && (!ob || b.t > ob.t)) ob = b;
      if (ob) break; }
    if (ob) { d0 = d; break; } }
  if (!ob) return false;
  const top = ob.t, climb = top - feet, wx = ob.x1 - ob.x0, wz = ob.z1 - ob.z0;
  let tx, tz, ty, over = false, fall = false, sx = me.x, sz = me.z, depth = .3;
  if (Math.min(wx, wz) < .65 && Math.max(wx, wz) > .5) {
    // a thin wall, rail or window sill: cross it square, at the point in front of you, kept inside the opening
    const ax = wx < wz, nx = ax ? Math.sign(fx) || 1 : 0, nz = ax ? 0 : Math.sign(fz) || 1;
    if (Math.abs(ax ? fx : fz) < .45) return false;   // walking along it, not at it
    const half = (ax ? wx : wz) / 2, cx = (ob.x0 + ob.x1) / 2, cz = (ob.z0 + ob.z1) / 2, m = .33;
    const lx = ax ? cx : clamp(me.x, ob.x0 + m, Math.max(ob.x0 + m, ob.x1 - m)), lz = ax ? clamp(me.z, ob.z0 + m, Math.max(ob.z0 + m, ob.z1 - m)) : cz;
    if (!roomAt(lx, lz, top, top + (climb > 1.4 ? 1.2 : 1.0))) return false;   // a window: is the opening tall enough to get through?
    tx = lx + nx * (half + .55); tz = lz + nz * (half + .55); ty = groundAt(tx, tz, top + .3);
    if (!roomAt(tx, tz, Math.max(ty, top - 1.6), top + 1.2)) return false;
    sx = lx - nx * (half + .45); sz = lz - nz * (half + .45); over = true;
    if (top - ty > 1.3) { ty = top + .05; fall = true; }   // a long drop behind (a window upstairs, a wall above a lower street): go over and fall
  } else {
    // how deep is it? walk along the top until the surface drops away
    depth = 0; for (let d = d0; d < d0 + 3.2; d += .12) { const px = me.x + fx * d, pz = me.z + fz * d; if (groundAt(px, pz, top + .05) < top - .2) { depth = d - d0; break; } }
    if (climb <= 1.4 && depth > 0 && depth < 1.9) {   // over it, landing on the far side
      tx = me.x + fx * (d0 + depth + .55); tz = me.z + fz * (d0 + depth + .55); ty = groundAt(tx, tz, top + .3); over = true;
      if (!roomAt(tx, tz, ty, ty + 1.5) || !roomAt(me.x + fx * (d0 + depth / 2), me.z + fz * (d0 + depth / 2), top, top + 1.05)) over = false;
      else if (top - ty > 1.3) { ty = top + .05; fall = true; }
    }
    if (!over) {   // onto it
      tx = me.x + fx * (d0 + .5); tz = me.z + fz * (d0 + .5); ty = groundAt(tx, tz, top + .1);
      if (Math.abs(ty - top) > .15 || !roomAt(tx, tz, top, top + 1.65)) return false;
    }
  }
  const dur = over ? (climb > 1.4 ? .55 + climb * .12 : .42 + Math.min(.25, depth * .12)) : .5 + Math.max(0, climb) * .13;
  me.vault = { t: 0, dip: 0, dur, x0: me.x, y0: me.y, z0: me.z, x1: tx, y1: ty, z1: tz, peak: top + (over ? .25 : .1), over, fall, sx, sz };
  me.vx = me.vz = me.vy = 0; me.ground = false; me.grabT = 0; ads = false; play(SET.cloth, { vol: .45 }); play('f_cloth3', { vol: .35, delay: .12 }); if (climb > 1) play(R5('imp_body', 3), { vol: .25, rate: 1.4 });
  return true;
}
function vaultStep(dt) {
  const v = me.vault; v.t += dt; const k = Math.min(1, v.t / v.dur), e = k * k * (3 - 2 * k);
  // up first, then across: hands on the top, body swings over. Crossing a sill, the first part also slides you square to it
  const up = Math.min(1, k / .45), ue = 1 - (1 - up) * (1 - up);
  if (v.over && (v.sx !== v.x0 || v.sz !== v.z0)) { const a = Math.min(1, k / .3), b = Math.max(0, (k - .3) / .7), be = b * b * (3 - 2 * b);
    if (k < .3) { me.x = v.x0 + (v.sx - v.x0) * a; me.z = v.z0 + (v.sz - v.z0) * a; } else { me.x = v.sx + (v.x1 - v.sx) * be; me.z = v.sz + (v.z1 - v.sz) * be; } }
  else { me.x = v.x0 + (v.x1 - v.x0) * e; me.z = v.z0 + (v.z1 - v.z0) * e; }
  me.y = v.over ? (k < .55 ? v.y0 + (v.peak - v.y0) * ue : v.peak + (v.y1 - v.peak) * ((k - .55) / .45) ** 2) : v.y0 + (v.y1 - v.y0) * ue;
  me.vault.dip = Math.sin(k * Math.PI);   // the camera tips forward a little through the move
  me.fallY = me.y; me.ground = false;
  if (k >= 1) { me.y = v.y1; me.vault = null; me.vy = 0; me.fallY = me.y;
    if (v.fall) { me.ground = false; me.vx = (v.x1 - (v.sx ?? v.x0)) * 1.2; me.vz = (v.z1 - (v.sz ?? v.z0)) * 1.2; } else { me.ground = true; step(surfaceAt(me.x, me.y, me.z), null, .3, .9); } }
}
function setStance(k) {
  if (!me.alive || me.swim || roundOver) return; if (k === me.st) k = 0;
  if (k === 0 && me.st !== 0) { const hb = me.y + 1.8; if (W.boxes.some(b => b.b > me.y + .3 && b.b < hb && me.x > b.x0 - .3 && me.x < b.x1 + .3 && me.z > b.z0 - .3 && me.z < b.z1 + .3)) return; }
  me.stT = k === 2 || me.st === 2 ? .6 : .2; me.st = k; if (k === 2) ads = ads && me.w === 0;
  play(SET.cloth, { vol: k === 2 ? .45 : .3 }); if (k === 2) setTimeout(() => step(surfaceAt(me.x, me.y, me.z), null, .3, .8), 380);
}

/* ---------- avatars ---------- */
function setTag(sp, name, hp, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 72; const x = c.getContext('2d');
  x.font = '700 28px "Noto Sans KR",sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = 'rgba(0,0,0,.65)'; x.strokeText(name, 128, 32); x.fillStyle = '#fff'; x.fillText(name, 128, 32);
  x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(48, 44, 160, 12); x.fillStyle = color; x.fillRect(50, 46, 156 * clamp(hp, 0, 100) / 100, 8);
  const m = sp.material; if (m.map) m.map.dispose(); m.map = new THREE.CanvasTexture(c); m.map.colorSpace = THREE.SRGBColorSpace; m.needsUpdate = true;
}
function avatar(color) {
  const av = makeSoldier(color, A); scene.add(av);
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false })); tag.scale.set(2, .56, 1); tag.position.y = 2.2; av.add(tag);
  av.userData.tag = tag; av.userData.patch = world.grassPatch(); return av;
}
function dropAvatar(av) { if (!av) return; scene.remove(av); av.userData.patch.dispose(); }
// put a body where it is and pose it. o: x y z yaw pitch, vx vz (world m/s), st, air, sprint, rel, hitT, al, dk, dieT, glint, swim
const _st = { vx: 0, vz: 0, st: 0, air: false, sprint: false, pitch: 0, rel: -1, hit: 9, dead: null, glint: 0, swim: false };
/* sitting in a car: hips at the seat cushion, the driver's hands on the wheel (car space: right of centre, height, ahead of the hips) */
const SEAT_HIP = .66, WHEEL = [.4, .95, .5], DRIVER = [.4, -.05];
const driverPos = c => [c.x + Math.cos(c.yaw) * DRIVER[0] - Math.sin(c.yaw) * DRIVER[1], c.z - Math.sin(c.yaw) * DRIVER[0] - Math.cos(c.yaw) * DRIVER[1]];
function drive(av, o, dt, t) {
  const u = av.userData, c = Math.cos(o.yaw), s = Math.sin(o.yaw);
  av.position.set(o.x, o.seat && o.al ? SEAT_HIP - (u.hipY || .95) : o.y, o.z); av.rotation.set(0, o.yaw, 0);
  const dist = Math.hypot(o.x - cam.position.x, o.z - cam.position.z);
  u.tag.visible = o.al && (o.mate || dist < 18 || ((o.st || 0) === 0 && dist < 70)); u.tag.position.y = [2.2, 1.65, .9][o.st || 0];
  _st.vx = c * o.vx - s * o.vz; _st.vz = s * o.vx + c * o.vz; _st.st = o.st || 0; _st.air = !!o.air; _st.sprint = !!o.sprint; _st.pitch = o.pitch || 0; _st.rel = o.rel ?? -1;
  _st.hit = (t - (o.hitT || -1e9)) / 1000; _st.dead = o.al ? null : { k: o.dk || 'd_f', t: (t - (o.dieT || 0)) / 1000 }; _st.glint = o.glint || 0; _st.swim = !!o.swim; _st.vault = o.vault || 0; _st.seat = o.al ? o.seat || 0 : 0; _st.lean = o.lean || 0; _st.wheel = o.seat === 1 ? [0, WHEEL[1] - (SEAT_HIP - (u.hipY || .95)), -WHEEL[2]] : null;
  u.acc = (u.acc || 0) + dt; if (u.ph === undefined) u.ph = (Math.random() * 12) | 0;
  const behind = (o.x - cam.position.x) * -Math.sin(cam.rotation.y) + (o.z - cam.position.z) * -Math.cos(cam.rotation.y) < -3;
  const every = av === meAv || dist < 22 ? 1 : behind ? 6 : dist < 48 ? 2 : 4;
  if ((frameN + u.ph) % every === 0) { u.update(Math.min(u.acc, .2), _st); u.acc = 0; }
  if ((frameN + u.ph) % 12 === 0 || u.onGrass === undefined) u.onGrass = Math.abs(o.y) < .4 && surfaceAt(o.x, o.y, o.z) === 'grass';
  const showPatch = Q !== QUAL.low && av.visible && !behind && dist > 12 && dist < 68 && !!u.onGrass;
  if (showPatch) u.patch.at.set(o.x, o.y, o.z);
  u.patch.mesh.visible = showPatch;
}

/* ---------- shooting ---------- */
const O = new THREE.Vector3(), Dv = new THREE.Vector3(), E = new THREE.Vector3(), gp = new THREE.Vector3(), tmp = new THREE.Vector3();
function raySphere(o, d, cx, cy, cz, r) { const ox = o.x - cx, oy = o.y - cy, oz = o.z - cz, b = ox * d.x + oy * d.y + oz * d.z, c = ox * ox + oy * oy + oz * oz - r * r, D = b * b - c; if (D < 0) return -1; const t = -b - Math.sqrt(D); return t > 0 ? t : -1; }
const mate = r => me.tm >= 0 && r.tm === me.tm;
function targets() {
  const l = [];
  for (const r of remotes.values()) if (r.al && r.av && !mate(r)) l.push(r);
  if (typeof activeBots === 'function') for (const b of activeBots()) if (b.al && b.av && !mate(b)) l.push(b);
  if (!remotes.size && !(typeof botsEnabled === 'function' && botsEnabled())) for (const d of dummies) if (d.al) l.push(d);
  return l;
}
// hits are tested against spheres that follow the body's bones: head, chest, belly, hips, legs and arms
function targetHit(o, d, max) { let best = null; for (const t of targets()) for (const h of t.av.userData.hb) { const s = raySphere(o, d, h[0], h[1], h[2], h[3]); if (s > 0 && s < max && (!best || s < best.t)) best = { t: s, who: t, head: !!h[4] }; } return best; }
function setWeapon(i) {
  if (me.cook && me.alive) return;   // the pin is out: throw it first
  if (i === me.w || !me.alive || i < 0 || i >= WEAPONS.length || me.car) return;
  if (WEAPONS[i].throwable && me.ammos[i] <= 0) { feed(WEAPONS[i].name + '이(가) 없어요 · 부활 시 보충', 'x'); return; }
  if (WEAPONS[i].special && me.ammos[i] <= 0) return;
  me.lastW = me.w;
  me.ammos[me.w] = me.ammo; me.w = i; me.ammo = me.ammos[i]; me.reload = 0; me.cool = .32; me.cyc = 0; ads = false; firing = false;
  gun.visible = false; gun = guns[i]; gun.visible = true; gun.userData.muzzle.add(flash); me.swap = 1; play('f_beltHandle1', { vol: .45 }); play('f_metalClick', { vol: .25, delay: .18 });
}
function fire() {
  const W = WEAPONS[me.w];
  me.cool = W.cool; me.ammo--; me.sh++; me.prot = 0;
  const moving = Math.hypot(me.vx, me.vz) > 1, still = [1, .7, .45][me.st];
  const baseSp = ((adsK > .7 ? W.adsS : W.hip) + (moving ? W.move * (adsK > .7 ? .4 : 1) : 0)) * still + (me.ground || me.swim ? 0 : .04);
  cam.getWorldPosition(O);
  if (me.driveBy) gp.set(me.x, 1.3, me.z); else vmToWorld(gun.userData.muzzle.getWorldPosition(gp));

  if (W.pellets) {
    // S1897 12-gauge buckshot: 8 pellets in a cone, aggregated per target so damage numbers & kill feedback stay crisp
    const cone = (adsK > .7 ? W.adsSpread : W.spread) + baseSp * .5;
    const hitMap = new Map();
    let lastE = null;
    for (let p = 0; p < W.pellets; p++) {
      cam.getWorldDirection(Dv);
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * cone;
      Dv.x += Math.cos(a) * r + (Math.random() - .5) * .006;
      Dv.y += Math.sin(a) * r + (Math.random() - .5) * .006;
      Dv.z += (Math.random() - .5) * cone;
      Dv.normalize();
      const w = rayWorld(O, Dv, 140), th = targetHit(O, Dv, w.t);
      E.copy(O).addScaledVector(Dv, th ? th.t : w.t);
      if (!lastE) lastE = E.clone();
      if (p < 5) tracer(gp, E);
      if (th) {
        const prev = hitMap.get(th.who) || { who: th.who, dmg: 0, head: false, E: E.clone(), dir: Dv.clone() };
        const falloff = clamp(1.18 - th.t / 34, .32, 1);
        prev.dmg += Math.round((th.head ? W.head : W.dmg) * falloff * (me.rage > now() ? 1.5 : 1));
        prev.head = prev.head || th.head;
        hitMap.set(th.who, prev);
      } else if (w.hit && w.b && w.b.car && !w.b.car.dead) carHit(w.b.car, Math.round(W.dmg * .75), E);
      else if (w.hit && glassAt(E)) {}
      else if (w.hit) {
        burstDir(E, w.n, 3, w.m === 'wood' ? 0x7a5a3a : 0x9c8a70, 2.4, .28, .55);
        if (p < 4) emitSparks(E, w.n, w.m === 'metal' ? 8 : 3, w.m === 'metal' ? 9.5 : 6.5, w.m === 'metal' ? 'metal' : 'flint');
        decal(E, w.n); if (p === 0) impact(w.m, E);
      }
    }
    for (const h of hitMap.values()) dealHit({ who: h.who, head: h.head, customDmg: h.dmg }, W, h.E, h.dir);
    if (lastE) me.sd = [O.x, O.y, O.z, lastE.x, lastE.y, lastE.z].map(v => Math.round(v * 10) / 10);
  } else {
    cam.getWorldDirection(Dv);
    Dv.x += (Math.random() - .5) * 2 * baseSp; Dv.y += (Math.random() - .5) * 2 * baseSp; Dv.z += (Math.random() - .5) * 2 * baseSp; Dv.normalize();
    const w = rayWorld(O, Dv, 420), th = targetHit(O, Dv, w.t);
    E.copy(O).addScaledVector(Dv, th ? th.t : w.t);
    if (me.driveBy) gp.set(me.x, 1.3, me.z).addScaledVector(Dv, 1);
    tracer(gp, E);
    me.sd = [O.x, O.y, O.z, E.x, E.y, E.z].map(v => Math.round(v * 10) / 10);
    if (th) dealHit(th, W, E, Dv);
    else if (w.hit && w.b && w.b.car && !w.b.car.dead) carHit(w.b.car, Math.round(W.dmg * .8), E);
    else if (w.hit && glassAt(E)) {}
    else if (w.hit) {
      burstDir(E, w.n, 6, w.m === 'wood' ? 0x7a5a3a : 0x9c8a70, 2.8, .35, .7);
      if (w.m !== 'grass' && w.m !== 'water' && w.m !== 'wood') emitSparks(E, w.n, w.m === 'metal' ? 14 : 6, w.m === 'metal' ? 10.5 : 7.5, w.m === 'metal' ? 'metal' : 'flint');
      decal(E, w.n); impact(w.m, E);
    }
  }
  me.fovK = W.pump ? 1.45 : W.id === 'ar' ? .62 : 1;
  burst(gp, W.pump ? 5 : 3, 0xb9b2a6, .55, .28, 1.1);
  const still2 = me.st === 2 ? .5 : me.st === 1 ? .78 : 1;
  { // recoil follows a fixed pattern per gun (shot n of the burst), so holding a spray on target is something you can learn
    const tn = now(); if (tn - (me.rcT || 0) > W.cool * 2200 + 160) me.rcN = 0; me.rcT = tn; const n = me.rcN = (me.rcN || 0) + 1, [pf, yf] = recoilPattern(W.id, n), k = W.kick * (adsK > .7 ? .58 : 1) * still2;
    me.rcP = (me.rcP || 0) + k * pf * (.93 + Math.random() * .14); me.rcY = (me.rcY || 0) - k * yf * .5 * (.9 + Math.random() * .2); }
  me.kick = 1; me.shake = me.w === 0 || W.pump ? 1 : W.id === 'ar' ? .42 : .5;
  { const fs = W.pump ? 1.38 : W.id === 'ar' ? .88 : me.w === 0 ? 1.24 : .95; flash.visible = true; flash.scale.set(fs, fs, fs * (.85 + Math.random() * .42)); flash.rotation.z = Math.random() * 6.283; }
  if (flashL.intensity < 60) { flashL.position.copy(gp); flashL.distance = 18; flashL.intensity = 60; }
  setTimeout(() => { flash.visible = false; if (flashL.distance === 18) flashL.intensity = 0; }, 45);
  const eject = (redShell = false) => {
    const sh = shells[si++ % shells.length]; sh.m.material = redShell ? shellRedMat : shellMat;
    sh.m.scale.set(redShell ? 1.45 : 1, redShell ? 1.25 : 1, redShell ? 1.45 : 1);
    vmToWorld(gun.userData.port.getWorldPosition(sh.m.position)); sh.m.visible = true; sh.life = 2.2;
    sh.v.set(Math.cos(me.yaw) * 2.5, 2.2 + Math.random(), -Math.sin(me.yaw) * 2.5).addScaledVector(tmp.set(-Math.sin(me.yaw), 0, -Math.cos(me.yaw)), .5);
    burst(sh.m.position, 1, 0xc2bcb2, .4, .12, .45);
  };
  if (W.spin) mgShot(null);
  else if (W.id === 'ar') { play(SET.rifle, { vol: .68, rate: 1.38, jit: .05 }); play(SET.pistol, { vol: .52, rate: .86, jit: .05 }); tone(84, .11, .16, 'sine', 40); }
  else if (W.pump) { play(SET.rifle, { vol: 1.05, rate: .76, jit: .04 }); noiseHit(.34, 620, .14, 0, 'lowpass'); tone(56, .22, .26, 'sine', 28); }
  else { play(SET[me.w ? 'pistol' : 'rifle'], { vol: me.w ? .8 : 1, jit: .06 }); tone(me.w ? 92 : 64, .16, me.w ? .12 : .2, 'sine', 34); }
  me.cyc = 1; me.heat = Math.min(18, (me.heat || 0) + (W.spin ? .55 : W.pump ? 2.2 : 1.2)); me.inspT = 0;
  if (me.w === 0) { if (me.ammo > 0) { boltAt(null, true); setTimeout(() => eject(false), 420); } }
  else if (W.pump) { if (me.ammo > 0) { pumpAt(null, true); setTimeout(() => eject(true), 240); } else eject(true); }
  else eject(false);
  if (me.ammo <= 0) { if (W.special) specialEmpty(); else setTimeout(startReload, me.w ? 180 : 350); }
}
// damage to a player, AI bot, or practice target from a bullet or the knife
function dealHit(th, W, E, dir = Dv) {
  const t = th.who;
  if (t.pr) { emitSparks(E, tmp2.copy(dir).negate(), 10, 8.5, 'helmet'); play(['imp_metal0', 'imp_metal1'], { vol: .45 }); feed('상대가 부활 보호 중이에요', 'x'); return; }
  const dmg = th.customDmg !== undefined ? th.customDmg : Math.round((th.head ? W.head : W.dmg) * (me.rage > now() ? 1.5 : 1));
  const curHp = (t.hp || 100) + (t.armor || 0), fatal = curHp - dmg <= 0;
  hitFx(fatal ? 'kill' : th.head ? 'head' : 'body', dmg); if (fatal && th.head) hitFx('head', dmg);
  if (th.head) { emitSparks(E, tmp2.copy(dir).negate(), 14, 11, 'helmet'); burst(E, 7, 0xb81610, 4.2, .22, .42); }
  else if ((t.armor || 0) > 0) emitSparks(E, tmp2.copy(dir).negate(), 7, 7.5, 'metal');
  burst(E, 9, 0x8a1c14, 2.8, .28, .5); bloodBehind(E, dir);
  if (t.isBot) { if (typeof hitBot === 'function') hitBot(t, dmg, 'me', W.name, th.head, dir); }
  else if (t.peer) me.ht[t.peer] = (me.ht[t.peer] || 0) + dmg;
  else { t.hp -= dmg; t.hitT = now(); if (t.hp <= 0) { if (th.head) popHelmet(t.av, t.x, t.y + 1.65, t.z, dir); bloodPool(t.x, t.y, t.z); t.al = false; t.dieT = now(); t.dk = th.head ? 'd_fh' : 'd_f'; t.back = now() + 4000; practiceK++; feed('연습 표적 처치', 'k'); killFx('연습 표적'); } }
}
function specialEmpty() {
  const W = WEAPONS[me.w]; me.ammos[me.w] = 0; feed(W.name + ' 다 썼어요', 'x');
  setTimeout(() => { if (WEAPONS[me.w].special && me.ammo <= 0) setWeapon(me.lastW != null && !WEAPONS[me.lastW].special ? me.lastW : 0); }, 250);
}
/* ---------- flamethrower: a short cone of fire; burns whoever is in it, sets cars alight ---------- */
const FL_N = 160, flBB = billboards(FL_N, true, world.war && world.war.fireAtlas), flP = [...Array(FL_N)].map(() => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, max: 1, stop: 9, go: 0 }));
let flI = 0, flameV = null, flHitT = 0;
function emitFlame(p, dir, n) {
  const stop = rayWorld(p, dir, 10).t;
  for (let k = 0; k < n; k++) { const f = flP[flI++ % FL_N]; f.p.copy(p).addScaledVector(dir, .35 + Math.random() * .4); f.v.copy(dir).multiplyScalar(13 + Math.random() * 5).add(tmp.set((Math.random() - .5) * 2.2, (Math.random() - .5) * 1.6 + .4, (Math.random() - .5) * 2.2)); f.life = 0; f.max = .42 + Math.random() * .25; f.stop = stop; f.go = 0; f.on = true; }
}
function flameUpdate(dt) {
  flBB.mat.uniforms.uTime.value = now() / 1000; flBB.begin(); for (const f of flP) { if (!f.on) continue; f.life += dt; const k = f.life / f.max; if (k >= 1) { f.on = false; continue; }
    const st = f.v.length() * dt; if (f.go + st > f.stop) { f.v.multiplyScalar(.15); f.v.y += 2; } f.go += st; f.p.addScaledVector(f.v, dt); f.v.multiplyScalar(1 - 2.2 * dt); f.v.y += 3 * dt;
    const op = (1 - k) * .75 * (k < .12 ? k / .12 : 1), sc = .12 + k * 2.2; if (k < .3) flBB.add(f.p, sc, 1.6, .95, .35, op); else if (k < .65) flBB.add(f.p, sc, 1.3, .45, .1, op); else flBB.add(f.p, sc, .5, .14, .04, op); } flBB.end();
  // other players' flamethrowers: their presence says they are firing
  for (const r of remotes.values()) if (r.al && r.q && r.q.fl && r.w === 5) { const P = tmp.set(r.x, r.y + 1.35, r.z), cp = Math.cos(r.pitch); const D = new THREE.Vector3(-Math.sin(r.yaw) * cp, Math.sin(r.pitch), -Math.cos(r.yaw) * cp); emitFlame(P.clone().addScaledVector(D, .8), D, 1); r.flT = now(); }
  // the roar of fire: mine, or the nearest burning thrower
  let vol = 0, pan = 0; if (me.fl && now() - me.fl < 150) vol = .9;
  for (const r of remotes.values()) if (r.flT && now() - r.flT < 200) { const d = Math.hypot(r.x - me.x, r.z - me.z), v = clamp(1 - d / 40, 0, 1) * .9; if (v > vol) { vol = v; pan = panOf(r.x, r.z); } }
  if (vol > 0 && !flameV) flameV = voice('x_fire_loop'); if (flameV) flameV.set(vol * (BUF.x_fl_loop ? .3 : .6), pan, 6000 + vol * 12000); if ((vol > 0) !== flOn || now() - (flameRoar.t || 0) > 120) { flameRoar.t = now(); flameRoar(vol > 0, Math.max(vol, .2), pan, 3500 + vol * 18000); } if (now() - (mgMotorUpdate.t || 0) > 50) { mgMotorUpdate.t = now(); mgMotorUpdate(); }
}
function fireFlame() {
  const W = WEAPONS[me.w]; me.cool = W.cool; me.ammo--; me.fl = now(); me.prot = 0;
  cam.getWorldPosition(O); cam.getWorldDirection(Dv); if (me.driveBy) gp.set(me.x, 1.3, me.z).addScaledVector(Dv, 1.2); else vmToWorld(gun.userData.muzzle.getWorldPosition(gp)); emitFlame(gp, Dv, 2);
  if (flashL.intensity < 40) { flashL.position.copy(gp).addScaledVector(Dv, 2); flashL.distance = 18; flashL.intensity = 35; }
  // who is in the cone (about 14 degrees either side, 9 m), with nothing solid between
  const hits = [], fx = now() - flHitT > 220; if (fx) flHitT = now();
  const cand = remotes.size ? [...remotes.values()].filter(r => r.al && !mate(r) && !r.pr) : (typeof botsEnabled === 'function' && botsEnabled() ? activeBots().filter(b => b.al && !mate(b) && !b.pr) : dummies.filter(d => d.al));
  for (const t of cand) { tmp.set(t.x - O.x, t.y + 1.1 - O.y, t.z - O.z); const L = tmp.length(); if (L > W.range || L < .1) continue; tmp.divideScalar(L); if (tmp.dot(Dv) < .97) continue;
    if (rayWorld(O, tmp.clone(), L).t < L - .4) continue; hits.push(t);
    if (t.isBot) { t.burnT = now() + 3000; t.burnBy = 'me'; hitBot(t, W.dmg, 'me', W.name, false); }
    else if (t.peer) me.ht[t.peer] = (me.ht[t.peer] || 0) + W.dmg;
    else { t.burnT = now() + 3000; t.hp -= W.dmg; t.hitT = now(); if (t.hp <= 0) { bloodPool(t.x, t.y, t.z); t.al = false; t.dieT = now(); t.dk = 'd_f'; t.back = now() + 4000; practiceK++; feed('연습 표적 처치', 'k'); killFx('연습 표적'); } } }
  if (hits.length && fx) hitFx('body', W.dmg * 4);
  for (const c of W2cars()) { const d = Math.hypot(c.x - O.x, c.z - O.z); if (d < W.range && tmp.set(c.x - O.x, 0, c.z - O.z).normalize().dot(tmp2.set(Dv.x, 0, Dv.z).normalize()) > .93) carHit(c, 3, tmp.set(c.x, 1, c.z)); }
}
const tmp2 = new THREE.Vector3(), W2cars = () => W.cars.filter(c => !c.dead && c.obj);
/* ---------- pings: G marks a spot, or the enemy you are looking at, for your team only, with the distance ---------- */
const pings = [], pingSeen = new Set(); let pingN = 0, pingT = 0;
function addPing(key, x, y, z, k, who) {
  if (pingSeen.has(key)) return; pingSeen.add(key); if (pingSeen.size > 200) pingSeen.delete(pingSeen.values().next().value);
  const el = document.createElement('div'); el.className = 'pg' + (k ? ' en' : ''); el.append(document.createElement('b'), document.createElement('i'), document.createElement('small')); el.lastChild.textContent = who || '';
  $('pings').append(el); pings.push({ x, y, z, k, t0: now(), el }); if (pings.length > 8) { pings[0].el.remove(); pings.shift(); }
  tone(k ? 1250 : 990, .08, .07, 'square'); tone(k ? 1660 : 1320, .12, .05, 'square', 0, 0, .08);
}
function doPing() {
  if (!me.alive || now() - pingT < 350) return; pingT = now();
  cam.getWorldPosition(O); cam.getWorldDirection(Dv);
  let best = null, bd = .0035;   // an enemy within ~5 degrees of the crosshair, in sight
  for (const t of targets()) { const tv = new THREE.Vector3(t.x - O.x, (t.y || 0) + 1.2 - O.y, t.z - O.z), L = tv.length(); if (L > 400) continue; tv.divideScalar(L); const a = 1 - tv.dot(Dv); if (a < bd && rayWorld(O, tv, L).t > L - .6) { bd = a; best = t; } }
  let P, k = 0; if (best) { P = new THREE.Vector3(best.x, (best.y || 0) + 2.1, best.z); k = 1; } else { const w = rayWorld(O, Dv.clone(), 400); P = O.clone().addScaledVector(Dv, Math.max(1, Math.min(w.t, 400) - .3)); }
  pingN++; const r2 = v => Math.round(v * 100) / 100; me.pg = [pingN, r2(P.x), r2(P.y), r2(P.z), k, wallNow()]; addPing('me:' + pingN, P.x, P.y, P.z, k, '');
  if (typeof notifyBotsPing === 'function') notifyBotsPing(P.x, P.y, P.z, k);
}
function pingsUpdate() {
  const w = innerWidth, h = innerHeight;
  for (let i = pings.length - 1; i >= 0; i--) {
    const p = pings[i], age = (now() - p.t0) / 1000; if (age > 7) { p.el.remove(); pings.splice(i, 1); continue; }
    tmp.set(p.x, p.y, p.z).project(cam); let x = (tmp.x * .5 + .5) * w, y = (-tmp.y * .5 + .5) * h; if (tmp.z > 1) { x = w - x; y = h - 30; }   // behind you: pinned to the bottom edge
    x = clamp(x, 30, w - 30); y = clamp(y, 50, h - 20); p.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; p.el.style.opacity = age > 6 ? 7 - age : 1;
    p.el.firstChild.textContent = (p.k ? '적 · ' : '') + Math.round(Math.hypot(p.x - me.x, p.y - me.y, p.z - me.z)) + 'm';
  }
}
/* ---------- knife ---------- */
function melee() {
  const W = WEAPONS[2]; me.cool = W.cool; me.swing = 1; me.ml++; me.prot = 0; me.sh = me.sh;
  noiseHit(.22, 1400, .16, 0, 'bandpass'); play(SET.cloth, { vol: .3 });
  setTimeout(() => {
    if (!me.alive || me.w !== 2) return;
    cam.getWorldPosition(O); cam.getWorldDirection(Dv);
    const w = rayWorld(O, Dv, W.range), th = targetHit(O, Dv, Math.min(W.range, w.t)); E.copy(O).addScaledVector(Dv, th ? th.t : w.t);
    if (th) { dealHit(th, W, E); me.shake = .6; }
    else if (w.hit && w.t < W.range) { if (w.b && w.b.car && !w.b.car.dead) carHit(w.b.car, 15, E); else { burst(E, 5, 0x9c8a70, 1.5, .2, .4); impact(w.m, E); } me.shake = .4; }
  }, 110);
}
/* ---------- blasts: a flipbook fireball that boils up and dies into smoke, a ground shock ring and a rolling dust skirt, sparks,
   concrete chunks, a white flash and a ringing in the ears up close, a smoke column that hangs over the street afterwards.
   One kit for grenades (size 1) and missiles (size ~3) ---------- */
const smokeTex = tex(128, (x, S) => { x.clearRect(0, 0, S, S);
  for (let i = 0; i < 34; i++) { const r = S * (.12 + Math.random() * .2), cx = S / 2 + (Math.random() - .5) * S * .32, cy = S / 2 + (Math.random() - .5) * S * .32, g = x.createRadialGradient(cx, cy, 0, cx, cy, r), l = 170 + Math.random() * 85 | 0;
    g.addColorStop(0, `rgba(${l},${l},${l},.3)`); g.addColorStop(.55, `rgba(${l},${l},${l},.13)`); g.addColorStop(1, `rgba(${l},${l},${l},0)`); x.fillStyle = g; x.fillRect(0, 0, S, S); } });
const BFX = { fire: billboards(170, true, world.war && world.war.fireAtlas), smoke: billboards(340, false), spark: billboards(140, true), P: [], emit: [] };
BFX.smoke.mat.uniforms.map.value = smokeTex; BFX.fire.mat.uniforms.uTime.value = 0;
BFX.fire.im.renderOrder = BFX.spark.im.renderOrder = 3;   // drawn after the smoke, so the fire glows through it
const ringFx = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.82, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe2b8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return { m, t: 9, s: 1 }; });
let ringI = 0;
// 3D volumetric Fresnel condensation shockwave domes expanding outward from explosions
const shockDomeGeo = new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * .53);
const shockDomes = [0, 1, 2, 3].map(() => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uOp: { value: 0 }, uCol: { value: new THREE.Color(1.45, 1.28, 1.04) } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `varying float vF, vY;
      void main() {
        vY = clamp(position.y, 0., 1.);
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vec3 n = normalize(normalMatrix * normal);
        vF = 1. - abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform float uOp; uniform vec3 uCol; varying float vF, vY;
      void main() {
        float rim = pow(clamp(vF, 0., 1.), 2.55) * smoothstep(0., .12, vY);
        gl_FragColor = vec4(uCol, rim * uOp);
      }`
  });
  const m = new THREE.Mesh(shockDomeGeo, mat); m.visible = false; m.renderOrder = 5; scene.add(m);
  return { m, t: 9, dur: .36, maxR: 8 };
});
let shockDomeI = 0;
const flashEl = (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:25;opacity:0;background:radial-gradient(circle at 50% 45%, #fff 0, #fff7e8 35%, #ffd9a0 75%, #ff9a50 100%);mix-blend-mode:screen;transition:opacity .45s ease-out'; document.body.append(d); return d; })();
function bPart(kind, p, v, life, s0, s1, col, a0) { const L = BFX.P; if (L.length > 620) L.shift(); L.push({ kind, p: p.clone(), v: v.clone(), t: 0, life, s0, s1, col, a0 }); }
const _bv = new THREE.Vector3(), _bp = new THREE.Vector3();
function inView(P) { cam.getWorldDirection(camF); return camF.x * (P.x - cam.position.x) + camF.y * ((P.y || 0) + 1 - cam.position.y) + camF.z * (P.z - cam.position.z) > -2; }
function boomFx(P, size, near) {
  const qf = Q === QUAL.low ? .45 : Q === QUAL.mid ? .75 : 1, g = H(P.x, P.z), Y = Math.max(P.y || 0, g);
  // fireball: flame frames thrown out and up, bright then sagging to red
  for (let i = 0, n = Math.round(22 * size ** .6 * qf + 4); i < n; i++) {
    _bv.set(Math.random() - .5, Math.random() * .9 + .15, Math.random() - .5).normalize(); const sp = (2.5 + Math.random() * 4) * size ** .8;
    _bp.set(P.x, Y + .3 * size, P.z).addScaledVector(_bv, Math.random() * .5 * size);
    bPart('fire', _bp, _bv.multiplyScalar(sp), (.45 + Math.random() * .45) * size ** .35, (1 + Math.random() * .7) * size, (3 + Math.random() * 1.8) * size, 0, 1); }
  for (let i = 0; i < 4; i++) bPart('core', _bp.set(P.x + (Math.random() - .5) * .4 * size, Y + .5 * size, P.z + (Math.random() - .5) * .4 * size), _bv.set(0, 1.5, 0), .22 + Math.random() * .1, 1.6 * size, 3.6 * size, 0, 1);
  // smoke: dark, boiling up out of the fire and hanging; a missile's keeps feeding a column for a while
  for (let i = 0, n = Math.round(34 * size ** .7 * qf + 6); i < n; i++) {
    _bv.set(Math.random() - .5, .4 + Math.random(), Math.random() - .5).normalize(); const sp = (.8 + Math.random() * 1.8) * size ** .7;
    _bp.set(P.x, Y + (.4 + Math.random()) * size * .6, P.z).addScaledVector(_bv, Math.random() * .8 * size);
    const l = .1 + Math.random() * .07; bPart('smoke', _bp, _bv.multiplyScalar(sp), (3.5 + Math.random() * 3.5) * size ** .4, (1.8 + Math.random()) * size, (5 + Math.random() * 3) * size, [l * 1.15, l * 1.02, l * .9], .55); }
  // the dust skirt: a ring of dirt kicked out flat along the ground
  if (Y - g < 1.5) for (let i = 0, n = Math.round(18 * size ** .75 * qf + 4); i < n; i++) {
    const a = i / n * 6.283 + Math.random() * .3; _bv.set(Math.cos(a), .05 + Math.random() * .12, Math.sin(a)); _bp.set(P.x, g + .35, P.z).addScaledVector(_bv, .4 * size);
    bPart('dust', _bp, _bv.multiplyScalar((7 + Math.random() * 6) * size ** .8), (1.8 + Math.random() * 1.6) * size ** .35, .9 * size, (3.2 + Math.random() * 1.6) * size, [.43, .38, .31], .6); }
  // sparks and burning bits + high-velocity GPU physical embers
  for (let i = 0, n = Math.round(24 * size ** .5 * qf + 4); i < n; i++) {
    _bv.set(Math.random() - .5, Math.random() * .8 + .2, Math.random() - .5).normalize(); bPart('spark', _bp.set(P.x, Y + .4, P.z), _bv.multiplyScalar((10 + Math.random() * 20) * size ** .5), .35 + Math.random() * .8, .07 + Math.random() * .08, .03, 0, 1); }
  emitSparks(_bp.set(P.x, Y + .35, P.z), Yup, Math.round(26 * size ** .55), 14 * size ** .45, 'blast');
  // concrete and dirt chunks
  spawnDebris(new THREE.Vector3(P.x, Y + .3, P.z), Math.round((size > 1.5 ? 14 : 7) * qf + 2), new THREE.Vector3(0, 1, 0), size > 1.5 ? 6 : 3.5, size > 1.5 ? 1 : .32);
  // the shock ring along the ground + 3D Fresnel condensation shockwave dome
  const r = ringFx[ringI++ % 3]; r.t = 0; r.s = size; r.m.position.set(P.x, g + .06, P.z); r.m.visible = true;
  const sd = shockDomes[shockDomeI++ % shockDomes.length]; sd.t = 0; sd.dur = .32 + size * .075; sd.maxR = 6.6 + size * 4.4;
  sd.m.position.set(P.x, g + .02, P.z); sd.m.scale.setScalar(.4); sd.m.material.uniforms.uOp.value = .62; sd.m.visible = true;
  if (size > 1.5) BFX.emit.push({ x: P.x, y: Y, z: P.z, t: 0, until: 9 + Math.random() * 4, acc: 0, size });   // the column keeps smoking
  // a white flash and a punch of the lens when it is close and in view
  if (near > 0) { flashEl.style.transition = 'none'; flashEl.style.opacity = String(Math.min(.6, near * .8)); void flashEl.offsetWidth; flashEl.style.transition = 'opacity .5s ease-out'; flashEl.style.opacity = '0'; me.fovK = Math.max(me.fovK || 0, 3 * near); }
}
function boomFxUpdate(dt) {
  const L = BFX.P, F = BFX.fire, S = BFX.smoke, K = BFX.spark, amb = TOD === 'day' ? 1 : .42; F.begin(); S.begin(); K.begin(); F.mat.uniforms.uTime.value = now() / 1000;
  for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; const k = q.t / q.life; if (k >= 1) { L.splice(i, 1); continue; }
    if (q.kind === 'core') { const s = q.s0 + (q.s1 - q.s0) * k; F.add(q.p, s, 5, 3.6, 1.8, (1 - k) ** 1.5); continue; }
    if (q.kind === 'fire') { q.v.multiplyScalar(1 - Math.min(1, dt * 3.2)); q.v.y += 2.2 * dt; q.p.addScaledVector(q.v, dt);
      const s = q.s0 + (q.s1 - q.s0) * (1 - (1 - k) ** 2), h = 1 - k; F.add(q.p, s, 2.6 * h + .7, 1.5 * h * h + .25, .55 * h * h * h + .06, Math.min(1, (1 - k) * 2.2)); }
    else if (q.kind === 'spark') { q.v.y -= 17 * dt; q.v.multiplyScalar(1 - dt * .6); q.p.addScaledVector(q.v, dt); if (q.p.y < H(q.p.x, q.p.z)) { q.p.y = H(q.p.x, q.p.z); q.v.y *= -.3; q.v.x *= .5; q.v.z *= .5; }
      K.add(q.p, q.s0, 4.5, 2.2 * (1 - k) + .6, .6 * (1 - k), 1 - k); }
    else { const drag = q.kind === 'dust' ? 2.6 : 1.4; q.v.multiplyScalar(1 - Math.min(1, dt * drag)); q.v.y += (q.kind === 'dust' ? .25 : .7) * dt; q.v.x += .35 * dt; q.p.addScaledVector(q.v, dt);
      const s = q.s0 + (q.s1 - q.s0) * Math.sqrt(k), a = q.a0 * (k < .06 ? k / .06 : 1) * (1 - k) ** 1.4, lit = Math.max(0, 1 - q.t / (q.kind === 'dust' ? .25 : .5)) * (q.kind === 'dust' ? .5 : 1.4);
      S.add(q.p, s, q.col[0] * amb + lit * 1.1, q.col[1] * amb + lit * .5, q.col[2] * amb + lit * .18, a); } }
  // smoke columns over the missile strikes
  for (let i = BFX.emit.length - 1; i >= 0; i--) { const e = BFX.emit[i]; e.t += dt; if (e.t > e.until) { BFX.emit.splice(i, 1); continue; }
    e.acc += dt * (Q === QUAL.low ? 2.5 : 5) * (1 - e.t / e.until * .6); while (e.acc >= 1) { e.acc--; const l = .09 + Math.random() * .06;
      bPart('smoke', _bp.set(e.x + (Math.random() - .5) * 2.5, e.y + 1, e.z + (Math.random() - .5) * 2.5), _bv.set((Math.random() - .5) * 1.2, 3 + Math.random() * 3, (Math.random() - .5) * 1.2), 6 + Math.random() * 4, 2 * e.size, 7 * e.size, [l * 1.1, l, l * .92], .55); } }
  F.end(); S.end(); K.end();
  for (const r of ringFx) if (r.m.visible) { r.t += dt; const k = r.t / .45; if (k >= 1) { r.m.visible = false; continue; } r.m.scale.setScalar(.5 + 9 * r.s * (1 - (1 - k) ** 3)); r.m.material.opacity = .55 * (1 - k) ** 1.5; }
  for (const sd of shockDomes) if (sd.m.visible) {
    sd.t += dt; const k = sd.t / sd.dur; if (k >= 1) { sd.m.visible = false; continue; }
    const ease = 1 - (1 - k) ** 3; sd.m.scale.set(sd.maxR * ease, sd.maxR * ease * .78, sd.maxR * ease);
    sd.m.material.uniforms.uOp.value = .62 * (1 - k) ** 1.7;
  }
}
/* ---------- grenades, the PUBG way: 3 per life. Hold the button: the pin comes out and the 4.5 s fuse starts (cooking); let go and it
   flies with whatever fuse is left; hold too long and it goes off in your hand. Right button held as you let go: a soft underhand lob.
   While you hold it, a faint arc shows where it will go. They bounce; the blast hurts everyone, teammates too ---------- */
const NADE_FUSE = 4.5, SMOKE_FUSE = 1.9;
const nadeMesh = (() => { const m = nadeMats(); return { geo: nadeThrownGeo(), mat: m.olive, sGeo: smokeThrownGeo(), sMat: smokeMat() }; })(), nades = [];
const smokeClouds = [], smokeBB = billboards(260, false), smokePuffs = [];
smokeBB.mat.uniforms.map.value = smokeTex; smokeBB.im.renderOrder = 4;
function spawnNade(p, v, owner, fuse = NADE_FUSE, isSmoke = false) {
  const m = new THREE.Mesh(isSmoke ? nadeMesh.sGeo : nadeMesh.geo, isSmoke ? nadeMesh.sMat : nadeMesh.mat);
  m.castShadow = true; m.position.copy(p); scene.add(m); nades.push({ m, p: p.clone(), v: v.clone(), t: 0, owner, fuse, isSmoke });
}
function smokeBlocks(ax, ay, az, bx, by, bz) {
  if (!smokeClouds.length) return false;
  const dx = bx - ax, dy = by - ay, dz = bz - az, L2 = dx * dx + dy * dy + dz * dz;
  if (L2 < 1e-3) return false;
  for (const s of smokeClouds) {
    if (s.r < 1.8) continue;
    const t = clamp(((s.x - ax) * dx + (s.y + 1.6 - ay) * dy + (s.z - az) * dz) / L2, 0, 1);
    const px = ax + dx * t - s.x, py = ay + dy * t - (s.y + 1.6), pz = az + dz * t - s.z;
    if (px * px + py * py + pz * pz < s.r * s.r) return true;
  }
  return false;
}
function smokePop(n) {
  const P = n.p.clone(), gY = H(P.x, P.z);
  const d0 = Math.hypot(P.x - cam.position.x, P.z - cam.position.z), pan = panOf(P.x, P.z), vol = clamp(1 - d0 / 65, .05, .8);
  if (AC) { noiseHit(.55 * vol, 1900, 2.2, pan, 'bandpass'); play('f_metalClick', { p: P, ref: 6, vol: .5 }); }
  smokeClouds.push({ x: P.x, y: Math.max(P.y, gY), z: P.z, t: 0, dur: 18, r: .5, acc: 10 });
}
function smokeScreenUpdate(dt) {
  for (let i = smokeClouds.length - 1; i >= 0; i--) {
    const c = smokeClouds[i]; c.t += dt;
    if (c.t > c.dur) { smokeClouds.splice(i, 1); continue; }
    const grow = clamp(c.t / 2.2, 0, 1), fade = c.t > c.dur - 3.5 ? (c.dur - c.t) / 3.5 : 1;
    c.r = 5.4 * grow * Math.min(1, fade + .3);
    c.acc += dt * (c.t < 3 ? 22 : 9) * (Q === QUAL.low ? .55 : 1);
    while (c.acc >= 1) {
      c.acc--;
      if (smokePuffs.length >= 250) smokePuffs.shift();
      const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * 3.8 * grow;
      smokePuffs.push({
        x: c.x + Math.cos(a) * rr * .45, y: c.y + .35 + Math.random() * .9, z: c.z + Math.sin(a) * rr * .45,
        vx: Math.cos(a) * (1.1 + Math.random() * 1.4), vy: .45 + Math.random() * .8, vz: Math.sin(a) * (1.1 + Math.random() * 1.4),
        t: 0, life: 3.4 + Math.random() * 2.2, s0: 1.5, s1: 4.8 + Math.random() * 1.8, sh: .72 + Math.random() * .16
      });
    }
  }
  smokeBB.begin();
  const amb = TOD === 'day' ? .95 : .52;
  for (let i = smokePuffs.length - 1; i >= 0; i--) {
    const p = smokePuffs[i]; p.t += dt; const k = p.t / p.life;
    if (k >= 1) { smokePuffs.splice(i, 1); continue; }
    p.vx *= 1 - Math.min(1, dt * 1.2); p.vz *= 1 - Math.min(1, dt * 1.2); p.vy *= 1 - Math.min(1, dt * .8);
    p.x += (p.vx + .25) * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const sc = p.s0 + (p.s1 - p.s0) * Math.sqrt(k), al = (k < .12 ? k / .12 : 1) * Math.pow(1 - k, .85) * .82;
    const cl = p.sh * amb;
    smokeBB.add(tmp.set(p.x, p.y, p.z), sc, cl, cl * 1.01, cl * 1.03, al);
  }
  smokeBB.end();
}
// one physics substep for a grenade (also used to draw the arc): gravity, bounces off boxes and the ground. Returns the speed of a bounce, or 0
const _nb = [];
function nadeStep(n, h) {
  n.v.y -= 15 * h; const nx = n.p.x + n.v.x * h, ny = n.p.y + n.v.y * h, nz = n.p.z + n.v.z * h; let hit = null, bounce = 0;
  for (const b of W.near(nx - .1, nz - .1, nx + .1, nz + .1, false, _nb)) if (nx > b.x0 && nx < b.x1 && nz > b.z0 && nz < b.z1 && ny > b.b && ny < b.t) { hit = b; break; }
  const sp = Math.hypot(n.v.x, n.v.y, n.v.z);
  if (hit) {
    if (n.p.y >= hit.t - .02) { n.v.y = Math.abs(n.v.y) * .35; n.v.x *= .7; n.v.z *= .7; }
    else if (n.p.x <= hit.x0 || n.p.x >= hit.x1) n.v.x = -n.v.x * .4;
    else if (n.p.z <= hit.z0 || n.p.z >= hit.z1) n.v.z = -n.v.z * .4;
    else n.v.y = -Math.abs(n.v.y) * .3;
    bounce = sp;
  } else n.p.set(nx, ny, nz);
  const g = H(n.p.x, n.p.z) + .05;
  if (n.p.y < g) { n.p.y = g; if (n.v.y < 0) { if (n.v.y < -2.5) bounce = Math.max(bounce, -n.v.y); n.v.y = -n.v.y * .32; n.v.x *= .65; n.v.z *= .65; } }
  return bounce;
}
function nadeLaunch(under) {   // where it leaves the hand, and how fast
  cam.getWorldDirection(Dv); const P = cam.position.clone().addScaledVector(Dv, .6); P.y -= .12;
  const v = Dv.clone().multiplyScalar(under ? 8.5 : 17).add(tmp.set(me.vx, under ? 1.6 : 3.2, me.vz)); return [P, v];
}
function throwNade(fuse = NADE_FUSE, inHand = false, wIdx = me.w) {
  const isSmoke = WEAPONS[wIdx] && WEAPONS[wIdx].isSmoke, slot = isSmoke ? 8 : 3;
  if (me.ammos[slot] <= 0) return; me.ammos[slot]--; if (me.w === slot) me.ammo = me.ammos[slot]; me.cool = WEAPONS[slot].cool; me.throwK = inHand ? 0 : 1; me.prot = 0;
  let P, v; if (inHand) { P = new THREE.Vector3(me.x, me.y + 1.1, me.z); v = new THREE.Vector3(); } else [P, v] = nadeLaunch(ads);
  const r2 = x => Math.round(x * 100) / 100, netFuse = isSmoke ? -Math.max(.05, r2(fuse)) : r2(fuse);
  me.nid++; me.gr.push([me.nid, ...P.toArray().map(r2), ...v.toArray().map(r2), netFuse]); me.gr = me.gr.slice(-4);
  setTimeout(() => spawnNade(P, v, null, fuse, isSmoke), inHand ? 0 : 60);
  if (!inHand) { play('x_nade_spoon', { vol: .55, delay: .05 }); play(['x_nade_throw', 'f_cloth2'], { vol: .5 }); play(SET.cloth, { vol: .3 }); }
  if (me.ammos[slot] <= 0) setTimeout(() => { if (me.w === slot && !me.cook) setWeapon(WEAPONS[me.lastW] && !WEAPONS[me.lastW].throwable ? me.lastW : 6); }, 700);
}
function dropNade(fuse, wIdx = me.w) {   // dying (or climbing into a car) with the pin out: it falls at your feet, still live
  const isSmoke = WEAPONS[wIdx] && WEAPONS[wIdx].isSmoke, slot = isSmoke ? 8 : 3;
  if (me.ammos[slot] <= 0) return; me.ammos[slot]--; if (me.w === slot) me.ammo = me.ammos[slot];
  const P = new THREE.Vector3(me.x, me.y + .9, me.z), v = new THREE.Vector3(me.vx * .5, 0, me.vz * .5), r2 = x => Math.round(x * 100) / 100, netFuse = isSmoke ? -Math.max(.05, r2(fuse)) : r2(fuse);
  me.nid++; me.gr.push([me.nid, ...P.toArray().map(r2), ...v.toArray().map(r2), netFuse]); me.gr = me.gr.slice(-4); spawnNade(P, v, null, fuse, isSmoke);
}
// cooking: the pin is out, the fuse is running
const cookEl = (() => { const d = document.createElement('div'); d.id = 'cook';
  d.style.cssText = 'position:fixed;left:50%;top:50%;width:54px;height:54px;margin:34px 0 0 -27px;border-radius:50%;display:none;place-items:center;font:700 15px/1 system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;z-index:30';
  document.body.append(d); return d; })();
const arcLine = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(120 * 3), 3)), new THREE.LineDashedMaterial({ color: 0xffe2b0, dashSize: .25, gapSize: .18, transparent: true, opacity: .55, depthWrite: false, fog: false }));
const arcEnd = new THREE.Mesh(new THREE.RingGeometry(.28, .36, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: .7, depthWrite: false, fog: false }));
arcLine.frustumCulled = false; arcLine.visible = arcEnd.visible = false; scene.add(arcLine, arcEnd);
const _arc = { p: new THREE.Vector3(), v: new THREE.Vector3() };
function drawArc(left) {
  const [P, v] = nadeLaunch(ads); _arc.p.copy(P); _arc.v.copy(v); const A = arcLine.geometry.attributes.position; let n = 0, still = 0;
  for (let i = 0; i < 120; i++) { A.setXYZ(n++, _arc.p.x, _arc.p.y, _arc.p.z); for (let k = 0; k < 2; k++) nadeStep(_arc, 1 / 60);
    if (i * 2 / 60 > left) break; if (Math.hypot(_arc.v.x, _arc.v.y, _arc.v.z) < .6) { if (++still > 3) break; } }
  arcLine.geometry.setDrawRange(0, n); A.needsUpdate = true; arcLine.computeLineDistances(); arcEnd.position.set(_arc.p.x, _arc.p.y - .03, _arc.p.z); arcLine.visible = arcEnd.visible = true;
}
function startCook(t) {
  const isSmoke = !!WEAPONS[me.w].isSmoke;
  me.cook = { t0: t, tick: 0, w: me.w, max: isSmoke ? SMOKE_FUSE : NADE_FUSE }; play('x_nade_pin', { vol: .7 }); cookEl.style.display = 'grid';
}
function endCook() { me.cook = null; cookEl.style.display = 'none'; arcLine.visible = arcEnd.visible = false; }
function cookUpdate(t) {
  const c = me.cook; if (!c) return; const maxF = c.max || NADE_FUSE, cw = c.w, left = maxF - (t - c.t0) / 1000;
  if (left <= 0) { endCook(); throwNade(0, true, cw); if (!WEAPONS[cw].isSmoke) feed('수류탄을 너무 오래 쥐고 있었어요', 'x'); return; }
  if (!firing || me.w !== cw || !me.alive || me.car) {
    endCook(); if (me.w === cw && me.alive && !me.car) throwNade(left, false, cw); else dropNade(left, cw); return; }
  const k = left / maxF, col = WEAPONS[cw].isSmoke ? '#7ee08a' : left < 1.5 ? '#ff5a3c' : '#ffd28a';
  cookEl.textContent = left.toFixed(1); cookEl.style.background = `conic-gradient(${col}cc ${k * 360}deg, #0006 0)`; cookEl.style.webkitMask = cookEl.style.mask = 'radial-gradient(circle, transparent 0 17px, #000 18px)';
  cookEl.style.color = col; drawArc(left);
}
function stun(k) {
  if (k <= 0) return; me.stun = Math.max(me.stun || 0, k);
  if (AC && muff) { const t0 = AC.currentTime; muff.frequency.cancelScheduledValues(t0); muff.frequency.setValueAtTime(260 + (1 - k) * 1500, t0); muff.frequency.exponentialRampToValueAtTime(20000, t0 + .6 + k * 2.4); tone(3600 + Math.random() * 300, .8 + k * 2.2, .045 * k, 'sine'); }
}
function nadeBoom(n) {
  const P = n.p, d0 = Math.hypot(P.x - cam.position.x, P.y - cam.position.y, P.z - cam.position.z), pan = panOf(P.x, P.z), v = clamp(1.3 - d0 / 80, .12, 1.1);
  exFlash.position.copy(P).y += .5; exFlash.scale.setScalar(9); exFlash.visible = true; exFlash.userData.t = now(); exLight.distance = 40; exLight.position.copy(P).y += 1; exLight.intensity = 500;
  exLight.intensity = 900; boomFx(P, 1, inView(P) ? clamp(1 - d0 / 16, 0, 1) * .7 : 0);
  if (AC) { const sd = d0 / 343; if (BUF.x_exp_near) { play(['x_exp_near', 'x_exp_mid', 'x_exp_big2'], { p: P, ref: 30, vol: 1.7, sos: true, jit: .08 }); if (d0 < 25) play('x_exp_near', { vol: .55 * (1 - d0 / 25), rate: .8, jit: .05 }); }
    else noiseHit(v, 600, 1.1, pan); tone(48, .9, .45 * v, 'sine', 26, pan, sd); play('x_exp_rubble', { p: P, ref: 14, vol: .9, delay: .22 + sd, jit: .1 }); }
  glassBlast(P, 7); shockAt(P, d0, 36); me.shake = Math.max(me.shake, clamp(3.4 - d0 / 5, 0, 3.4)); if (me.alive) stun(clamp(1 - d0 / 11, 0, 1)); decal(tmp.set(P.x, H(P.x, P.z) + .01, P.z), Yup); 
  const R0 = 6.5, dmgAt = (x, y, z) => { const d = Math.hypot(x - P.x, y - P.y, z - P.z); if (d >= R0) return 0; O.copy(P).y += .3; Dv.set(x - O.x, y - O.y, z - O.z); const L = Dv.length(); Dv.normalize(); const f = rayWorld(O, Dv, L).t < L - .3 ? .35 : 1; return Math.round(130 * (1 - d / R0) * f); };
  if (me.alive && !roundOver) { const dm = dmgAt(me.x, me.y + 1, me.z); if (dm > 0) hurt(dm, n.owner, n.owner ? null : '내 수류탄에 휘말렸다'); }
  if (!n.owner || n.owner === 'me') {   // my grenade: marker for the people it caught, bots & practice targets take damage
    for (const r of remotes.values()) if (r.al) { const dm = dmgAt(r.x, r.y + 1, r.z); if (dm > 0) hitFx(r.hp - dm <= 0 ? 'kill' : 'body', dm); }
    if (typeof explodeBotsNear === 'function') explodeBotsNear(P.x, P.y, P.z, R0, 130, 'me', '수류탄', true);
    if (!remotes.size && !(typeof botsEnabled === 'function' && botsEnabled())) for (const dd of dummies) if (dd.al) { const dm = dmgAt(dd.x, dd.y + 1, dd.z); if (dm > 0) { hitFx(dd.hp - dm <= 0 ? 'kill' : 'body', dm); dd.hp -= dm; dd.hitT = now(); if (dd.hp <= 0) { dd.al = false; dd.dieT = now(); dd.dk = 'd_f'; dd.back = now() + 4000; practiceK++; killFx('연습 표적'); } } }
  } else if (n.owner && n.owner.isBot && typeof explodeBotsNear === 'function') {
    explodeBotsNear(P.x, P.y, P.z, R0, 115, n.owner, '수류탄', false);
  }
  for (const c of W.cars) if (!c.dead) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < 6) c.env += Math.round(130 * (1 - d / 6)); }
}
const Yup = new THREE.Vector3(0, 1, 0);
function nadesUpdate(dt) {
  for (let i = nades.length - 1; i >= 0; i--) {
    const n = nades[i]; n.t += dt;
    for (let k = 0; k < 3; k++) { const bs = nadeStep(n, dt / 3); if (bs > 2.5) play(R5('imp_metal', 3), { p: n.p, ref: 3, vol: .3, rate: 1.65 }); }
    n.m.position.copy(n.p); n.m.rotation.x += dt * Math.hypot(n.v.x, n.v.z) * 6;
    if (n.t >= n.fuse) { if (n.isSmoke) smokePop(n); else nadeBoom(n); scene.remove(n.m); nades.splice(i, 1); }
  }
  smokeScreenUpdate(dt);
}
// a point on the viewmodel, moved to where it appears on screen in the world camera's view
function vmToWorld(v) { vmCam.updateMatrixWorld(); const d = v.distanceTo(cam.position); v.project(vmCam).unproject(cam); return v.sub(cam.position).setLength(d).add(cam.position); }
function startReload() {
  const W = WEAPONS[me.w]; if (!me.alive || me.reload > 0 || me.ammo >= W.mag || me.swim || !W.reload) return; me.reload = W.reload; ads = false; reloadAt(me.w, null, true);
}

/* ---------- practice dummies & PUBG tactical AI squad warzone ---------- */
const dummies = [], bots = [];
let botMode = 'battle', botDiff = 'normal';
const BOT_CALLSIGNS = ['고스트', '바이퍼', '팔콘', '타이거', '레이븐', '울프', '스펙터', '스톰', '호크', '이글', '코브라', '블리츠', '쉐도우', '팬텀', '리퍼', '제로'];
function botsEnabled() { return playing && botMode !== 'off' && remotes.size === 0; }
function activeBots() { return botsEnabled() ? bots : []; }
function clearBots() { for (const b of bots) dropAvatar(b.av); bots.length = 0; }
function pickBotSpawn(tm) {
  let best = null, bd = -1e9;
  const foes = [];
  if (me.alive && me.tm >= 0 && me.tm !== tm) foes.push(me);
  for (const b of bots) if (b.al && b.tm !== tm) foes.push(b);
  const zBias = tm === 0 ? -65 : 65;
  for (const s of W.spawns) {
    let minD = 95;
    for (const f of foes) minD = Math.min(minD, Math.hypot(f.x - s[0], f.z - s[1]));
    const sideBonus = (tm === 0 ? (s[1] < 20 ? 22 : 0) : (s[1] > -20 ? 22 : 0)) - Math.abs(s[1] - zBias) * .12;
    const sc = minD + sideBonus + Math.random() * 28;
    if (sc > bd) { bd = sc; best = s; }
  }
  return best || W.spawns[(Math.random() * W.spawns.length) | 0] || [0, 0];
}
function pickBotWaypoint(b) {
  // Choose tactical street/cover waypoint biased toward enemy front, landed supply drop, or player ping
  const t = now();
  if (b.pingGoal && t < b.pingGoal.until) {
    b.wx = b.pingGoal.x + (Math.random() - .5) * 9; b.wz = b.pingGoal.z + (Math.random() - .5) * 9; b.wpUntil = t + 4500; return;
  }
  if (drop.landed && !drop.claimed && drop.P && Math.hypot(drop.P.x - b.x, drop.P.z - b.z) < 62) {
    b.wx = drop.P.x; b.wz = drop.P.z; b.wpUntil = t + 4000; return;
  }
  if (b.hp < 62) {
    let bestH = null, hd = 42;
    for (const h of heals) if (!h.taken) { const d = Math.hypot(h.x - b.x, h.z - b.z); if (d < hd) { hd = d; bestH = h; } }
    if (bestH) { b.wx = bestH.x; b.wz = bestH.z; b.wpUntil = t + 4500; return; }
  }
  // Pick a cover car or tactical spawn node toward the contested center / enemy side
  if (Math.random() < .55 && W.cars.length) {
    const c = W.cars[(Math.random() * W.cars.length) | 0];
    if (c && Math.hypot(c.x - b.x, c.z - b.z) < 95) {
      const ang = Math.random() * 6.283;
      b.wx = c.x + Math.cos(ang) * 2.8; b.wz = c.z + Math.sin(ang) * 2.8; b.wpUntil = t + 4500 + Math.random() * 3500; return;
    }
  }
  const sp = W.spawns[(Math.random() * W.spawns.length) | 0] || [0, 0];
  b.wx = sp[0] + (Math.random() - .5) * 8; b.wz = sp[1] + (Math.random() - .5) * 14;
  b.wpUntil = t + 5000 + Math.random() * 4000;
}
function resetBotState(b, first = false) {
  const s = pickBotSpawn(b.tm);
  b.x = s[0] + (Math.random() - .5) * 2.2; b.z = s[1] + (Math.random() - .5) * 2.2;
  b.y = groundAt(b.x, b.z, 30); b.vx = b.vz = b.vy = 0;
  b.hp = 100; b.armor = 0; b.al = true; b.burnT = 0; b.protUntil = first ? 0 : now() + 2000; b.pr = 0;
  const r = Math.random();
  b.role = r < .58 ? 'assault' : r < .8 ? 'sniper' : 'breacher';
  b.baseW = b.role === 'sniper' ? 0 : b.role === 'breacher' ? 7 : 6;
  b.w = b.baseW; b.ammo = WEAPONS[b.w].mag; b.reload = 0; b.cool = .4 + Math.random() * .5;
  b.nades = 2; b.smokes = 1; b.st = 0; b.lean = 0; b.ads = false; b.sprint = false; b.glint = 0;
  b.target = null; b.seenAt = 0; b.lostAt = 0; b.lastTx = 0; b.lastTz = 0;
  b.yaw = b.tm === 0 ? 0 : Math.PI; b.pitch = 0; b._tagKey = '';
  b.av.userData.setWeapon(b.w); if (b.av.userData.setHelmet) b.av.userData.setHelmet(true); b.av.visible = true;
  pickBotWaypoint(b);
}
function spawnBots() {
  clearBots();
  if (botMode === 'off' || remotes.size > 0) return;
  if (me.tm < 0) { me.tm = 0; if (meAv) meAv.userData.setTeam(TEAMC[0]); }
  const perTeam = botMode === 'intense' ? 8 : 5; // 5v5 (me + 4 allies vs 5 enemies) or 8v8 (me + 7 allies vs 8 enemies)
  let nameIdx = 0;
  for (const tm of [0, 1]) {
    const count = tm === me.tm ? perTeam - 1 : perTeam;
    for (let i = 0; i < count; i++) {
      const col = TEAMC[tm], av = avatar(col), name = BOT_CALLSIGNS[nameIdx++ % BOT_CALLSIGNS.length];
      const b = {
        isBot: true, id: 'bot_' + tm + '_' + i, name, tm, col, av, mate: tm === me.tm,
        x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, yaw: 0, pitch: 0, hp: 100, armor: 0, al: true,
        k: 0, d: 0, w: 6, baseW: 6, ammo: 30, reload: 0, rel: -1, cool: 0, st: 0, lean: 0,
        sprint: false, air: false, ads: false, glint: 0, pr: 0, protUntil: 0, ping: 0,
        hitT: -1e9, dieT: 0, dk: 'd_f', respawnAt: 0, stepAcc: Math.random() * 2,
        wx: 0, wz: 0, wpUntil: 0, strafeDir: Math.random() < .5 ? -1 : 1, strafeT: 0, stuckT: 0,
        aiT: Math.random() * 140, nades: 2, smokes: 1, nadeCool: 0
      };
      resetBotState(b, true);
      bots.push(b);
    }
  }
}
function notifyBotsPing(x, y, z, isEnemy) {
  if (!botsEnabled()) return;
  const allies = bots.filter(b => b.al && b.tm === me.tm).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, 2);
  for (const b of allies) b.pingGoal = { x, z, until: now() + 9000 };
  if (allies.length && now() - (notifyBotsPing.lt || 0) > 3000) {
    notifyBotsPing.lt = now();
    feed(`${allies[0].name} · ${isEnemy ? '적 위치 확인, 교전 지원!' : '지정 위치로 전술 이동!'}`, 'k');
  }
}
function hitBot(b, dmg, attacker, weaponName = '', head = false, hitDir = null) {
  if (!b || !b.al || b.pr) return;
  const t = now();
  if (b.armor > 0) { const a = Math.min(b.armor, dmg); b.armor -= a; dmg -= a; if (dmg <= 0) return; }
  b.hp -= dmg; b.hitT = t;
  // Turn toward attacker & pop defensive smoke if critically hurt
  if (attacker === 'me') { b.alertX = me.x; b.alertZ = me.z; b.alertT = t + 4000; }
  else if (attacker && attacker.isBot) { b.alertX = attacker.x; b.alertZ = attacker.z; b.alertT = t + 4000; }
  if (b.hp > 0 && b.hp < 44 && b.smokes > 0 && t > (b.nadeCool || 0)) {
    b.smokes--; b.nadeCool = t + 8000;
    spawnNade(new THREE.Vector3(b.x, b.y + 1.1, b.z), new THREE.Vector3(-Math.sin(b.yaw) * 4, 2.2, -Math.cos(b.yaw) * 4), b, 1.1, true);
  }
  if (b.hp <= 0) {
    b.hp = 0; b.al = false; b.d++; b.dieT = t; b.respawnAt = t + 4200;
    b.dk = head ? 'd_fh' : DEATHS[(Math.random() * 5) | 0];
    if (head) popHelmet(b.av, b.x, b.y + 1.65, b.z, hitDir);
    bloodPool(b.x, b.y, b.z);
    play('v_die1', { p: tmp.set(b.x, b.y + 1.4, b.z), ref: 7, sos: true, vol: .85 });
    if (attacker === 'me') {
      if (b.tm === me.tm) feed(`아군 오사: ${b.name}`, 'x');
      else {
        me.k++; me.boost = Math.min(100, (me.boost || 0) + 16);
        feed(`${b.name}${head ? ' 헤드샷' : ''} 처치!${weaponName ? ' · ' + weaponName : ''}`, 'k');
        killFx(b.name);
      }
    } else if (attacker && attacker.isBot) {
      if (attacker.tm !== b.tm) attacker.k++;
      const wLbl = weaponName || WEAPONS[attacker.w || 6].name;
      feed(`${attacker.name} [${wLbl}${head ? ' · 헤드샷' : ''}] ${b.name}`, attacker.tm === me.tm ? 'k' : 'x');
    } else {
      feed(`${b.name} 전사${weaponName ? ' · ' + weaponName : ''}`, b.tm === me.tm ? 'x' : 'k');
    }
  }
}
function explodeBotsNear(px, py, pz, rad, maxDmg, attacker, cause, showMarker = false) {
  if (!botsEnabled()) return;
  for (const b of bots) {
    if (!b.al || b.pr) continue;
    const d = Math.hypot(b.x - px, (b.y + 1) - py, b.z - pz);
    if (d >= rad) continue;
    O.set(px, py + .3, pz); Dv.set(b.x - O.x, b.y + 1 - O.y, b.z - O.z); const L = Dv.length(); Dv.normalize();
    const f = rayWorld(O, Dv, L).t < L - .3 ? .35 : 1;
    const dm = Math.round(maxDmg * (1 - d / rad) * f);
    if (dm <= 0) continue;
    if (attacker && attacker.isBot && attacker.tm === b.tm && attacker !== b) continue; // prevent accidental bot team-wipe spam
    if (showMarker && b.tm !== me.tm) hitFx((b.hp + b.armor) - dm <= 0 ? 'kill' : 'body', dm);
    hitBot(b, dm, attacker, cause, false);
  }
}
const _bco = [];
function botCollide(b) {
  const R0 = .4, feet = b.y, head = b.y + (b.st === 1 ? 1.3 : 1.8);
  let hitWall = false;
  for (const c of (W.cNear ? W.cNear(b.x, b.z, R0 + 1.2, _cbo) : W.circles)) { const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz), m = R0 + c.r; if (d < m && d > 1e-4) { b.x = c.x + dx / d * m; b.z = c.z + dz / d * m; hitWall = true; } }
  for (const q of W.near(b.x - .6, b.z - .6, b.x + .6, b.z + .6, false, _bco)) {
    if (feet >= q.t - .35 || head <= q.b) continue;
    const cx = clamp(b.x, q.x0, q.x1), cz = clamp(b.z, q.z0, q.z1), dx = b.x - cx, dz = b.z - cz, d = Math.hypot(dx, dz);
    if (d >= R0) continue;
    hitWall = true;
    if (d > 1e-4) { b.x = cx + dx / d * R0; b.z = cz + dz / d * R0; continue; }
    const p = [b.x - q.x0, q.x1 - b.x, b.z - q.z0, q.z1 - b.z], i = p.indexOf(Math.min(...p));
    if (i === 0) b.x = q.x0 - R0; else if (i === 1) b.x = q.x1 + R0; else if (i === 2) b.z = q.z0 - R0; else b.z = q.z1 + R0;
  }
  const Bd = W.bound || { x0: -HALF + 20, x1: HALF - 20, z0: -HALF + 20, z1: HALF - 20 };
  b.x = clamp(b.x, Bd.x0 + 1, Bd.x1 - 1); b.z = clamp(b.z, Bd.z0 + 1, Bd.z1 - 1);
  return hitWall;
}
function botShoot(b, tg, dist, t) {
  const Wp = WEAPONS[b.w];
  b.cool = Wp.cool * (b.role === 'assault' ? (1.05 + Math.random() * .35) : (1.1 + Math.random() * .3));
  b.ammo--; b.ping = t; b.protUntil = 0; b.pr = 0;
  // Burst pause for M416 so bots fire realistic 3-6 round tactical bursts instead of robotic infinite spray
  if (b.w === 6) { b.burstN = (b.burstN || 0) + 1; if (b.burstN >= 3 + ((Math.random() * 4) | 0)) { b.burstN = 0; b.cool = .36 + Math.random() * .34; } }
  const diffSp = botDiff === 'hard' ? .026 : botDiff === 'easy' ? .072 : .045;
  const tgSpd = Math.hypot(tg.vx || 0, tg.vz || 0), tgSt = tg.st || 0;
  const sp = diffSp * (b.w === 0 ? .45 : b.w === 7 ? 1.15 : 1) * (1 + tgSpd * .07) * (tgSt === 2 ? .65 : tgSt === 1 ? .82 : 1);

  if (Wp.flame) {
    const P = tmp.set(b.x, b.y + 1.35, b.z), cp = Math.cos(b.pitch);
    const D = new THREE.Vector3(-Math.sin(b.yaw) * cp, Math.sin(b.pitch), -Math.cos(b.yaw) * cp);
    emitFlame(P.clone().addScaledVector(D, .8), D, 2); b.flT = t;
    if (dist < Wp.range) {
      if (tg === me) { hurt(Wp.dmg, b); ignite(b); }
      else if (tg.isBot) { tg.burnT = t + 3000; tg.burnBy = b; hitBot(tg, Wp.dmg, b, Wp.name, false); }
    }
    if (b.ammo <= 0) { b.w = b.baseW; b.ammo = WEAPONS[b.w].mag; b.av.userData.setWeapon(b.w); }
    return;
  }

  const gunObj = b.av.userData.gun();
  if (gunObj && gunObj.userData.muzzle) gunObj.userData.muzzle.getWorldPosition(gp); else gp.set(b.x, b.y + 1.4, b.z);
  const aimY = (tg === me && me.car ? 1.05 : (tg.y || 0) + (tgSt === 2 ? .32 : tgSt === 1 ? .95 : 1.32));
  const pellets = Wp.pellets ? 5 : 1;
  for (let p = 0; p < pellets; p++) {
    Dv.set(tg.x - gp.x, aimY - gp.y, tg.z - gp.z).normalize();
    const pSp = sp + (Wp.pellets ? .038 : 0);
    Dv.x += (Math.random() - .5) * 2 * pSp; Dv.y += (Math.random() - .5) * 1.6 * pSp; Dv.z += (Math.random() - .5) * 2 * pSp; Dv.normalize();
    const w = rayWorld(gp, Dv, 320);
    // Check direct hit against target radius
    const hitR = tg === me && me.car ? 1.35 : (tgSt === 2 ? .36 : .44);
    const hitT = raySphere(gp, Dv, tg.x, aimY, tg.z, hitR);
    if (hitT > 0 && hitT < w.t) {
      E.copy(gp).addScaledVector(Dv, hitT);
      if (p < 3) tracer(gp, E);
      const head = !Wp.pellets && Math.random() < (botDiff === 'hard' ? .16 : .08);
      const rawD = Math.round((head ? Wp.head : Wp.dmg) * (Wp.pellets ? .55 : (botDiff === 'easy' ? .72 : botDiff === 'hard' ? .95 : .84)));
      burst(E, 5, 0x8a1c14, 2.4, .24, .45);
      if (head) emitSparks(E, tmp2.copy(Dv).negate(), 10, 9.5, 'helmet');
      if (tg === me) { if (me.alive && !roundOver) hurt(Math.max(4, rawD), b); }
      else if (tg.isBot) hitBot(tg, Math.max(6, rawD), b, Wp.name, head);
    } else {
      E.copy(gp).addScaledVector(Dv, w.t);
      if (p < 3) tracer(gp, E);
      if (w.hit && !glassAt(E) && p === 0) {
        if (w.b && w.b.car && !w.b.car.dead) carHit(w.b.car, Math.round(Wp.dmg * .4), E, true);
        else {
          burstDir(E, w.n, 4, 0x9c8a70, 2.2, .28, .55);
          if (E.distanceToSquared(cam.position) < 65 * 65 && w.m !== 'grass' && w.m !== 'water') emitSparks(E, w.n, w.m === 'metal' ? 9 : 4, 7.5, w.m === 'metal' ? 'metal' : 'flint');
        }
      }
      // Supersonic bullet crack & suppression when an enemy bot's round passes near player's head!
      if (p === 0 && me.alive && b.tm !== me.tm) {
        O.copy(cam.position); const seg = tmp.subVectors(E, gp), L = seg.length(); seg.divideScalar(L || 1);
        const proj = clamp(tmp2.subVectors(O, gp).dot(seg), 0, L);
        const cd = tmp2.copy(gp).addScaledVector(seg, proj).distanceTo(O);
        if (cd < 3.2 && E.distanceTo(O) > 1.0) { crack(panOf(E.x, E.z)); me.shake = Math.max(me.shake, .42); me.supp = Math.min(1, (me.supp || 0) + .35); }
      }
    }
  }
  const fl = remoteFlashes[rfi++ % remoteFlashes.length]; fl.s.position.copy(gp); fl.s.lookAt(gp.x - Dv.x, gp.y - Dv.y, gp.z - Dv.z); fl.s.rotateZ(Math.random() * 6.283); fl.s.scale.setScalar(b.w === 7 ? 1.7 : 1.35); fl.s.visible = true; fl.until = t + 50;
  if (b.w === 4) b.mgT = t;
  shotAt(b.w, gp, b.w === 0 || b.w === 7 ? 1 : .78);
  if (b.w === 0) boltAt(gp, false); else if (b.w === 7) pumpAt(gp, false);
  if (b.ammo <= 0) {
    if (Wp.special) { b.w = b.baseW; b.ammo = WEAPONS[b.w].mag; b.av.userData.setWeapon(b.w); }
    else { b.reload = Wp.reload; reloadAt(b.w, tmp.set(b.x, b.y + 1, b.z), false); }
  }
}
function botsUpdate(t, dt) {
  if (remotes.size > 0) { if (bots.length) clearBots(); return; }
  if (botMode === 'off') { if (bots.length) clearBots(); return; }
  const wantPerTeam = botMode === 'intense' ? 8 : 5, wantTotal = wantPerTeam * 2 - 1;
  if (bots.length !== wantTotal) spawnBots();

  for (let idx = 0; idx < bots.length; idx++) {
    const b = bots[idx];
    b.mate = b.tm === me.tm;
    if (!b.al) {
      b.glint = 0;
      if (!roundOver && t >= b.respawnAt) resetBotState(b, false);
      drive(b.av, b, dt, t);
      continue;
    }
    b.pr = t < b.protUntil ? 1 : 0;
    const tagKey = b.name + ':' + Math.ceil(b.hp) + ':' + b.pr;
    if (b._tagKey !== tagKey) { b._tagKey = tagKey; setTag(b.av.userData.tag, b.pr ? b.name + ' · 보호' : b.name, b.hp, b.col); }

    // Reload timer
    const Wp = WEAPONS[b.w];
    if (b.reload > 0) {
      b.reload -= dt; b.rel = clamp(1 - b.reload / Math.max(.1, Wp.reload), 0, 1);
      if (b.reload <= 0) { b.reload = 0; b.rel = -1; b.ammo = Wp.mag; }
    } else b.rel = -1;
    b.cool -= dt;

    // Staggered AI perception & tactical decision tick (~8 Hz per bot)
    if (t >= b.aiT && !roundOver) {
      b.aiT = t + 115 + (idx % 4) * 18;
      let best = null, bestSc = 1e9;
      const checkFoe = f => {
        const d = Math.hypot(f.x - b.x, f.z - b.z);
        if (d > 135 || d < .4) return;
        const fy = (f === me && me.car ? 1.1 : (f.y || 0) + 1.25);
        O.set(b.x, b.y + 1.52, b.z); Dv.set(f.x - O.x, fy - O.y, f.z - O.z);
        const L = Dv.length(); Dv.divideScalar(L || 1);
        if (smokeBlocks(O.x, O.y, O.z, f.x, fy, f.z)) return;
        const wHit = rayWorld(O, Dv, L);
        if (wHit.t < L - (f === me && me.car ? 2.6 : .55)) return;
        const sc = d * (f === b.target ? .78 : 1);
        if (sc < bestSc) { bestSc = sc; best = f; }
      };
      if (me.alive && me.prot <= 0 && b.tm !== me.tm) checkFoe(me);
      for (const o of bots) if (o.al && !o.pr && o.tm !== b.tm) checkFoe(o);

      if (best) {
        if (b.target !== best) { b.target = best; b.seenAt = t; }
        b.lastTx = best.x; b.lastTz = best.z; b.lostAt = 0;
      } else {
        if (b.target) { b.lostAt = t; b.target = null; }
      }
      if (t > b.wpUntil || Math.hypot(b.wx - b.x, b.wz - b.z) < 2.6) pickBotWaypoint(b);
      if (t > b.strafeT) { b.strafeT = t + 900 + Math.random() * 1100; b.strafeDir = Math.random() < .5 ? -1 : 1; b.lean = b.target && b.role !== 'breacher' && Math.random() < .55 ? b.strafeDir : 0; }
    }

    // Check nearby air-raid danger circle evasion
    let evadeX = 0, evadeZ = 0, evading = false;
    for (const r of rings) if (r.visible) {
      const dx = b.x - r.position.x, dz = b.z - r.position.z, d = Math.hypot(dx, dz);
      if (d < RAID.R + 5) { evading = true; const L = d || 1; evadeX += dx / L; evadeZ += dz / L; }
    }

    let moveX = 0, moveZ = 0;
    b.sprint = false; b.ads = false;
    if (evading) {
      const L = Math.hypot(evadeX, evadeZ) || 1;
      moveX = evadeX / L; moveZ = evadeZ / L; b.sprint = true; b.st = 0; b.lean = 0;
      const tyaw = Math.atan2(-moveX, -moveZ), dy = Math.atan2(Math.sin(tyaw - b.yaw), Math.cos(tyaw - b.yaw));
      b.yaw += dy * Math.min(1, dt * 8);
    } else if (b.target && (b.target === me ? me.alive : b.target.al)) {
      const tg = b.target, dx = tg.x - b.x, dz = tg.z - b.z, dist = Math.hypot(dx, dz) || 1;
      const tyaw = Math.atan2(-dx, -dz), dy = Math.atan2(Math.sin(tyaw - b.yaw), Math.cos(tyaw - b.yaw));
      b.yaw += dy * Math.min(1, dt * (b.role === 'sniper' ? 7 : 10));
      const tpit = clamp(Math.atan2(((tg.y || 0) + 1.2) - (b.y + 1.45), dist), -.8, .8);
      b.pitch += (tpit - b.pitch) * Math.min(1, dt * 9);

      const ideal = b.w === 0 ? 48 : b.w === 7 || b.w === 5 ? 9 : 24;
      b.st = b.w === 0 && dist > 20 ? 1 : (b.hp < 50 && dist > 16 ? 1 : 0);
      b.ads = b.w === 0 || dist > 16;
      const push = dist > ideal + 6 ? 1 : dist < ideal - 5 ? -.75 : 0;
      const str = b.w === 0 ? .2 * b.strafeDir : .75 * b.strafeDir;
      moveX = (dx / dist) * push + (-dz / dist) * str;
      moveZ = (dz / dist) * push + (dx / dist) * str;
      const mL = Math.hypot(moveX, moveZ); if (mL > 1) { moveX /= mL; moveZ /= mL; }
      if (b.role === 'breacher' && dist > 16 && b.reload <= 0) { b.sprint = true; b.ads = false; b.lean = 0; }

      const reactMs = (botDiff === 'hard' ? 240 : botDiff === 'easy' ? 700 : 420) + (b.w === 0 ? 320 : 0);
      if (t - b.seenAt > reactMs && b.cool <= 0 && b.reload <= 0 && b.ammo > 0 && Math.abs(dy) < .32 && (!Wp.flame || dist < Wp.range)) {
        botShoot(b, tg, dist, t);
      }
    } else {
      b.lean = 0; b.st = 0;
      // Throw frag grenade at enemy that just ducked behind cover 12..25m away!
      if (b.lostAt && t - b.lostAt < 1400 && b.nades > 0 && t > (b.nadeCool || 0)) {
        const gd = Math.hypot(b.lastTx - b.x, b.lastTz - b.z);
        if (gd > 11 && gd < 25 && Math.random() < .35) {
          b.nades--; b.nadeCool = t + 9000; b.lostAt = 0;
          const dirV = new THREE.Vector3(b.lastTx - b.x, 0, b.lastTz - b.z).normalize();
          spawnNade(new THREE.Vector3(b.x, b.y + 1.35, b.z).addScaledVector(dirV, .6), dirV.multiplyScalar(Math.min(17, gd * .82)).setY(4.2), b, 2.8, false);
        } else b.lostAt = 0;
      }
      let gx = b.wx, gz = b.wz;
      if (t < (b.alertT || 0)) { gx = b.alertX; gz = b.alertZ; }
      const dx = gx - b.x, dz = gz - b.z, d = Math.hypot(dx, dz);
      if (d > 1.2) {
        moveX = dx / d; moveZ = dz / d;
        b.sprint = d > 16 && b.reload <= 0 && t >= (b.alertT || 0);
        const tyaw = Math.atan2(-moveX, -moveZ), dy = Math.atan2(Math.sin(tyaw - b.yaw), Math.cos(tyaw - b.yaw));
        b.yaw += dy * Math.min(1, dt * 7);
      }
      b.pitch += (0 - b.pitch) * Math.min(1, dt * 5);
    }

    const spdT = (b.st === 1 ? 2.2 : b.sprint ? 6.9 : b.ads ? 2.4 : 4.6);
    b.vx += (moveX * spdT - b.vx) * Math.min(1, dt * 9);
    b.vz += (moveZ * spdT - b.vz) * Math.min(1, dt * 9);
    const ox = b.x, oz = b.z;
    b.x += b.vx * dt; b.z += b.vz * dt;
    const hitW = botCollide(b);
    b.vy -= 19 * dt; b.y += b.vy * dt;
    const g = groundAt(b.x, b.z, b.y);
    if (b.y <= g) { b.y = g; b.vy = 0; b.air = false; } else b.air = b.y - g > .35;
    // Unstick / hop over low curbs or reroute if blocked
    if (hitW && Math.hypot(b.x - ox, b.z - oz) < spdT * dt * .25) {
      b.stuckT += dt;
      if (b.stuckT > .35 && !b.air) b.vy = 6.4;
      if (b.stuckT > .9) { b.stuckT = 0; pickBotWaypoint(b); }
    } else b.stuckT = Math.max(0, b.stuckT - dt);

    // Pick up health pack or supply crate if standing on it!
    if (b.hp < 85) {
      const W2 = wallNow();
      for (const h of heals) if (!h.taken && Math.hypot(b.x - h.x, b.z - h.z) < 1.3) {
        h.taken = W2; b.hp = Math.min(100, b.hp + HEAL); break;
      }
    }
    if (drop.landed && !drop.claimed && drop.P && Math.hypot(b.x - drop.P.x, b.z - drop.P.z) < 1.8) {
      drop.claimed = true; const pz = drop.prize;
      if (pz.w >= 0) { b.w = pz.w; b.ammo = WEAPONS[pz.w].mag; b.reload = 0; b.av.userData.setWeapon(b.w); }
      else b.armor = 30;
      feed(`${b.name} (${TEAMN[b.tm]}) 보급품 [${pz.name}] 획득!`, b.tm === me.tm ? 'k' : 'x');
    }

    // Sniper scope glint when aiming Kar98k toward player
    b.glint = 0;
    if (b.ads && b.w === 0 && b.tm !== me.tm) {
      const cp = Math.cos(b.pitch); tmp.set(cam.position.x - b.x, cam.position.y - b.y - 1.4, cam.position.z - b.z);
      const dd = tmp.length(); tmp.divideScalar(dd || 1);
      const dot = -Math.sin(b.yaw) * cp * tmp.x + Math.sin(b.pitch) * tmp.y - Math.cos(b.yaw) * cp * tmp.z;
      b.glint = clamp((dot - .965) / .03, 0, 1) * clamp((dd - 10) / 25, 0, 1) * (.75 + .25 * Math.sin(t / 90));
    }

    drive(b.av, b, dt, t);
    const actualSpd = Math.hypot(b.vx, b.vz), camDist = Math.hypot(b.x - me.x, b.z - me.z);
    if (actualSpd > .5 && camDist < 42 && !b.air) {
      b.stepAcc += actualSpd * dt;
      const stride = b.st === 1 ? 1.25 : actualSpd > 5.8 ? 2.5 : 2.0;
      if (b.stepAcc > stride) {
        b.stepAcc = 0; const pos = tmp.set(b.x, b.y + .1, b.z);
        step(surfaceAt(b.x, b.y, b.z), pos, actualSpd > 5.8 ? .75 : b.st === 1 ? .22 : .5);
      }
    }
  }
}
function placeDummies() {
  for (const d of dummies) dropAvatar(d.av); dummies.length = 0;
  for (let i = 0; i < 5; i++) {
    let x, z, n = 0; do { const a = i || n ? Math.random() * 6.28 : -me.yaw - Math.PI / 2, r = i || n ? 18 + Math.random() * 40 : 9; x = me.x + Math.cos(a) * r; z = me.z + Math.sin(a) * r; n++; } while (n < 40 && (H(x, z) < WATER + 1 || (W.bound && (x < W.bound.x0 || x > W.bound.x1 || z < W.bound.z0 || z > W.bound.z1)) || W.boxes.some(b => x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1)));
    const av = avatar(0x8e949c); dummies.push({ av, bx: x, bz: z, x, y: H(x, z), z, vx: 0, vz: 0, hp: 100, al: true, ph: Math.random() * 6, back: 0, yaw: 0, _hp: -1, st: i === 3 ? 1 : 0, hitT: -1e9, dieT: 0, dk: 'd_f', stepAcc: 0 });
  }
}

/* ---------- vehicles: F (or E) to get in/out, W/S throttle & reverse, A/D steer, Space handbrake drift, Shift boost, L lights, V cockpit cam, Ctrl+1..4 seats ---------- */
const CARP = { acc: 15.5, boostAcc: 25, brake: 24, max: 29, boostMax: 38.5, rev: 10.5, steer: .64, wb: 2.7 };
let carFpv = false;
const skidTex = tex(64, (x, S) => {
  x.clearRect(0, 0, S, S);
  for (const ox of [S * .28, S * .72]) {
    const g = x.createLinearGradient(ox - S * .16, 0, ox + S * .16, 0);
    g.addColorStop(0, 'rgba(10,10,12,0)'); g.addColorStop(.3, 'rgba(12,12,14,.72)'); g.addColorStop(.7, 'rgba(12,12,14,.72)'); g.addColorStop(1, 'rgba(10,10,12,0)');
    x.fillStyle = g; x.fillRect(ox - S * .16, 0, S * .32, S);
  }
}, true);
const skidMat = new THREE.MeshBasicMaterial({ map: skidTex, transparent: true, opacity: .58, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
const skidIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(.26, .95).rotateX(-Math.PI / 2), skidMat, 320);
skidIM.count = 0; skidIM.frustumCulled = false; scene.add(skidIM);
let skidK = 0; const _skO = new THREE.Object3D();
function addSkid(x, z, yaw) {
  _skO.position.set(x, H(x, z) + .022, z); _skO.rotation.set(0, yaw, 0); _skO.updateMatrix();
  skidIM.setMatrixAt(skidK % 320, _skO.matrix); skidK++; skidIM.count = Math.min(320, skidK); skidIM.instanceMatrix.needsUpdate = true;
}

const carFwd = c => tmp.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
function placeCar(c) {
  if (c.obj) { c.obj.position.set(c.x, 0, c.z); c.obj.rotation.set(0, c.yaw, 0); }
  const ca = Math.abs(Math.cos(c.yaw)), sa = Math.abs(Math.sin(c.yaw)), hx = (sa * c.L + ca * c.Wd) / 2, hz = (ca * c.L + sa * c.Wd) / 2, b = c.box;
  b.x0 = c.x - hx; b.x1 = c.x + hx; b.z0 = c.z - hz; b.z1 = c.z + hz;
}
function setDriven(c, on) {
  if (!c) return;
  if (on && c.lights === undefined) c.lights = TOD !== 'day';
  if (on && c.lights === false && TOD !== 'day') c.lights = true;
  if (!on && c.obj && c.obj.userData.rig) {
    const rg = c.obj.userData.rig;
    if (rg.boostFlames) rg.boostFlames.visible = false;
  }
}
function nearCar() { let best = null, bd = 3.5; for (const c of W.cars) { if (!c.obj || c.driver || c.dead) continue; const d = Math.hypot(c.x - me.x, c.z - me.z) - (c.L / 2 - 1); if (d < bd && Math.abs(me.y) < 1.2) { bd = d; best = c; } } return best; }
/* ---------- riding along: F next to a car someone else is driving takes a free seat; Ctrl+1..4 switches seats; shoot out the window ---------- */
const SEATS = [[-1.0, .05], [1.0, -1.0], [-1.0, -1.0]];   // [right, forward] from the car centre
const seatPos = (c, k, lat = 1) => { const s = SEATS[k] || SEATS[0], ry = c.yaw; return [c.x + Math.cos(ry) * s[0] * lat - Math.sin(ry) * s[1], c.z - Math.sin(ry) * s[0] * lat - Math.cos(ry) * s[1]]; };
function nearRide(any) { let best = null, bd = 3.8; for (const c of W.cars) { if (!c.obj || (!any && !c.driver) || c.driver === 'me' || c.dead) continue; const d = Math.hypot(c.x - me.x, c.z - me.z) - (c.L / 2 - 1); if (d < bd && Math.abs(me.y) < 1.2) { bd = d; best = c; } } return best; }
function enterRide(c, wantSeat) {
  const taken = new Set([...remotes.values()].filter(r => r.al && r.q && num(r.q.ps, -1) === c.i).map(r => num(r.q.se)));
  const k = (wantSeat !== undefined && !taken.has(wantSeat)) ? wantSeat : [0, 1, 2].find(i => !taken.has(i));
  if (k === undefined) { feed('빈 좌석이 없어요', 'x'); return; }
  me.ride = { c, seat: k }; ads = false; me.st = 1; me.vx = me.vz = 0; play('f_metalLatch', { vol: .6 });
  feed(`${['조수석', '뒷좌석(우)', '뒷좌석(좌)'][k]} 탑승 · 창밖 사격 가능 · Ctrl+1 운전석 · F 하차`, 'k');
}
function exitRide() {
  const r = me.ride; if (!r) return; me.ride = null; const c = r.c, sx = Math.cos(c.yaw) * (SEATS[r.seat][0] > 0 ? 1.65 : -1.65), sz = -Math.sin(c.yaw) * (SEATS[r.seat][0] > 0 ? 1.65 : -1.65);
  me.x += sx; me.z += sz; me.st = 0; me.y = groundAt(me.x, me.z, 2); me.fallY = me.y; me.vy = 0; play('f_metalLatch', { vol: .5 });
}
function rideStep(dt) {
  const c = me.ride.c; if (c.dead || !me.alive) { exitRide(); return; }
  const [x, z] = seatPos(c, me.ride.seat); me.vx = (x - me.x) / Math.max(dt, .001); me.vz = (z - me.z) / Math.max(dt, .001); me.x = x; me.z = z; me.st = 1; keys.Space = false; me.sprint = false;
}
function enterCar(c) {
  me.car = c; c.driver = 'me'; c.vx = c.vx || 0; c.vz = c.vz || 0; c.v = c.v || 0; c.steer = c.steer || 0;
  if (c.boost === undefined) c.boost = 100;
  c.lights = TOD !== 'day';
  setDriven(c, true); ads = false; firing = false; me.st = 0; me.lean = 0; me.vx = me.vz = 0;
  me.yaw = c.yaw; me.pitch = carFpv ? -.04 : -.15; play('f_metalLatch', { vol: .6 });
  feed('차량 탑승 · Shift 부스터 · Space 드리프트 · V 시점 · L 라이트 · F 하차', 'k');
}
function switchCarSeat(slot) {
  // PUBG Ctrl+1..4 seat switching! Car keeps coasting when switching out of driver seat!
  if (!me.alive || roundOver) return;
  const c = me.car || (me.ride && me.ride.c); if (!c || c.dead) return;
  if (slot === 0) {
    if (me.car === c) return;
    if (c.driver && c.driver !== 'me') { feed('운전석에 이미 누군가 있어요', 'x'); return; }
    me.ride = null; me.car = c; c.driver = 'me'; setDriven(c, true); ads = false; firing = false;
    play('f_cloth2', { vol: .45 }); feed('운전석으로 이동', 'k');
  } else {
    const want = slot - 1;
    const taken = new Set([...remotes.values()].filter(r => r.al && r.q && num(r.q.ps, -1) === c.i).map(r => num(r.q.se)));
    if (taken.has(want)) { feed('그 좌석에는 이미 사람이 있어요', 'x'); return; }
    if (me.car === c) {
      // Leave car coasting with current momentum!
      me.car = null; c.driver = null; c.boosting = false; c.braking = false; setDriven(c, false);
      me.moved[c.i] = [Math.round(c.x * 100) / 100, Math.round(c.z * 100) / 100, Math.round(c.yaw * 1000) / 1000];
    }
    me.ride = { c, seat: want }; ads = false; me.st = 1;
    const [sx, sz] = seatPos(c, want); me.x = sx; me.z = sz;
    play('f_cloth2', { vol: .45 }); feed(`${['조수석', '뒷좌석(우)', '뒷좌석(좌)'][want]}으로 이동 · 창밖 사격!`, 'k');
  }
}
function exitCar(dead) {
  const c = me.car; if (!c) return; const exitSpd = Math.abs(c.v || 0);
  me.car = null; c.driver = null; c.boosting = false; c.braking = false; setDriven(c, false);
  me.moved[c.i] = [Math.round(c.x * 100) / 100, Math.round(c.z * 100) / 100, Math.round(c.yaw * 1000) / 1000];
  if (dead) { c.v = 0; c.vx = c.vz = 0; return; }
  const rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
  for (const [a, b] of [[-1.78, 0], [1.78, 0], [0, -3.2], [0, 3.2], [-2.6, 1.5], [2.6, 1.5]]) {
    const x = c.x + rx * a + fx * b, z = c.z + rz * a + fz * b;
    if (!W.boxes.some(q => q.t > .5 && q.b < 1.6 && x > q.x0 - .45 && x < q.x1 + .45 && z > q.z0 - .45 && z < q.z1 + .45)) { me.x = x; me.z = z; break; }
  }
  me.y = groundAt(me.x, me.z, 2); me.fallY = me.y; me.vy = 0; me.st = 0; me.eye = EYE[0];
  me.vx = (c.vx || 0) * .45; me.vz = (c.vz || 0) * .45;
  play('f_metalLatch', { vol: .5 });
  if (exitSpd > 17) {
    const dmg = Math.min(65, Math.round((exitSpd - 16) * 3.4));
    if (dmg > 0) { feed(`고속 하차 충격 -${dmg}`, 'x'); play(SET.cloth, { vol: .6 }); hurtSelf(dmg); }
  }
}
/* ---------- props a car can smash through (barriers, sandbags, wire, guardrails) ---------- */
const BRK = { light: { min: 5, topple: 1, slow: .8, dmg: 6 }, tl: { min: 5, topple: 1, slow: .8, dmg: 6 }, vend: { min: 5, push: 4, up: 1.5, spin: 2.5, slow: .75, dmg: 8 }, bar: { min: 6, push: 3, up: 1.2, spin: 1.6, slow: .7, dmg: 10 }, sand: { min: 4, push: 4, up: 2, spin: 3, slow: .8, dmg: 5 }, wire: { min: 3, push: 3, up: 1.5, spin: 4, slow: .92, dmg: 0 }, rail: { min: 4, push: 7, up: 3, spin: 5, slow: .86, dmg: 3 } };
const myBreaks = [], flying = [], tmpQ = new THREE.Quaternion();
const rmBox = b => { W.boxV = (W.boxV || 0) + 1; b._ray = W.rayBoxes.includes(b); for (const L of [W.boxes, W.rayBoxes]) { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); } };
const addBox = b => { W.boxV = (W.boxV || 0) + 1; if (!W.boxes.includes(b)) W.boxes.push(b); if (b._ray && !W.rayBoxes.includes(b)) W.rayBoxes.push(b); };
function breakProp(rec, dir, speed, net) {
  if (!rec || rec.broken) return; rec.broken = now(); rec.wall = net || wallNow(); if (!net) { myBreaks.push([rec.id, rec.wall]); if (myBreaks.length > 40) myBreaks.shift(); }
  for (const b of rec.boxes) rmBox(b);
  for (const c of rec.circles) for (const L of [W.circles, W.rayCyl]) { const i = L.indexOf(c); if (i >= 0) L.splice(i, 1); }
  if (W.propShow) W.propShow(rec, true);
  const K = BRK[rec.kind] || BRK.rail, sp = Math.min(Math.abs(speed || 8), 22), o = rec.obj, d = dir ? dir.clone().setY(0).normalize() : new THREE.Vector3(Math.random() - .5, 0, Math.random() - .5).normalize();
  if (K.topple) flying.push({ rec, topple: new THREE.Vector3(d.z, 0, -d.x), a: 0, w: .6 + sp * .05, t: now() }); else flying.push({ rec, v: d.multiplyScalar(K.push * sp / 10 + 1).setY(K.up * (.6 + Math.random() * .6) + sp * .08), w: new THREE.Vector3((Math.random() - .5) * K.spin, (Math.random() - .5) * K.spin, (Math.random() - .5) * K.spin), y0: o.userData.home[0].y, t: now() });
  const P = new THREE.Vector3(rec.x, .6, rec.z), dc = Math.hypot(rec.x - cam.position.x, rec.z - cam.position.z);
  burst(P, rec.kind === 'bar' ? 10 : 7, rec.kind === 'sand' ? 0x8a7a5c : 0x8f8a82, 3, .6, 1.2); if (dc < 60) { spawnDebris(P, rec.kind === 'bar' ? 10 : 6, d, 2); if (rec.kind !== 'sand' && rec.kind !== 'bar') emitSparks(P, Yup, 15, 9.5, 'metal'); }
  if (AC) {
    const k = rec.kind, rc = !!BUF.x_obpole0, hit = !rc ? (k === 'sand' ? R5('imp_dirt', 3) : R5('imp_metal', 3)) : k === 'light' || k === 'tl' || k === 'rail' ? ['x_obpole0', 'x_obpole1'] : k === 'vend' || k === 'wire' ? ['x_obmetal0', 'x_obmetal1'] : k === 'sand' ? R5('imp_dirt', 3) : k === 'bar' ? ['x_crash_m1', 'x_crash_m2'] : ['x_obmetal0', 'x_obmetal1'];
    play(hit, { p: P, ref: 8, vol: k === 'wire' ? .6 : 1, rate: k === 'bar' ? .8 : 1, jit: .12 });
    play(k === 'bar' ? 'x_crash_big' : k === 'vend' ? (rc ? 'x_crash_l2' : 'x_crash_glass') : k === 'sand' && rc ? 'x_obwood' : 'x_crash_small', { p: P, ref: 10, vol: k === 'wire' ? .35 : k === 'vend' ? .6 : .7, jit: .1 }); }
}
function propsUpdate(dt) {
  for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i], o = f.rec.obj;
    if (f.topple) {   // tall things fall over around their foot
      if (f.a < 1.45) { f.w += 4.5 * Math.sin(f.a + .15) * dt; f.a = Math.min(1.45, f.a + f.w * dt); const h = o.userData.home, q = tmpQ.setFromAxisAngle(f.topple, f.a), pv = f.rec.pivot; o.quaternion.copy(q).multiply(h[1]); o.position.copy(h[0]).sub(pv).applyQuaternion(q).add(pv);
        if (f.a >= 1.45) { play(R5('imp_metal', 3), { p: o.position, ref: 10, vol: 1, rate: .55 }); burst(tmp.set(f.rec.x + f.topple.z * -4, .3, f.rec.z + f.topple.x * 4), 8, 0x8f8a82, 2, .5, 1); } }
      else flying.splice(i, 1); continue; }
    f.v.y -= 16 * dt; o.position.addScaledVector(f.v, dt); o.rotation.x += f.w.x * dt; o.rotation.y += f.w.y * dt; o.rotation.z += f.w.z * dt;
    const floor = groundAt(o.position.x, o.position.z, 1) - .05 + f.y0 * 0;
    if (o.position.y < floor) { o.position.y = floor; if (f.v.y < -2) { f.v.y *= -.25; f.v.x *= .5; f.v.z *= .5; f.w.multiplyScalar(.4); } else { if (f.rec.kind !== 'rail') o.rotation.x = Math.round(o.rotation.x / (Math.PI / 2)) * Math.PI / 2 * .9; flying.splice(i, 1); } }
    if (now() - f.t > 6000) flying.splice(i, 1); }
  // after a while the wreckage is cleared and the prop stands again, unless something is in the way
  if (!W.breaks) return; const T = now();
  for (const r of W.breaks) if (r.broken && T - r.broken > 90000 && !flying.some(f => f.rec === r)) {
    if (Math.hypot(me.x - r.x, me.z - r.z) < 4 || W.cars.some(c => Math.hypot(c.x - r.x, c.z - r.z) < 5) || [...remotes.values()].some(q => Math.hypot(q.x - r.x, q.z - r.z) < 4)) continue;
    if (W.propShow) W.propShow(r, false); for (const b of r.boxes) addBox(b); for (const c of r.circles) { if (c.r < .3 && c.y1 === undefined) { if (!W.circles.includes(c)) W.circles.push(c); } else if (!W.rayCyl.includes(c)) W.rayCyl.push(c); } r.broken = 0;
  }
}
// keep the car off buildings, poles, other cars; three circles along its length
function carCollide(c) {
  let px = 0, pz = 0, hit = 0; const f = carFwd(c), fx = f.x, fz = f.z, R0 = c.Wd / 2 + .05;
  for (const o of [-c.L / 2 + R0, 0, c.L / 2 - R0]) {
    let x = c.x + fx * o, z = c.z + fz * o;
    for (const b of W.near(x - R0 - .1, z - R0 - .1, x + R0 + .1, z + R0 + .1, false, _cc).slice()) {
      if (b === c.box || b.t < .3 || b.b > 1.2) continue; const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
      if (d >= R0) continue;
      if (b.brk && Math.abs(c.v) > Math.min(...b.brk.map(r => (BRK[r.kind] || BRK.rail).min))) { const sp = c.v; for (const r of b.brk) { const K = BRK[r.kind] || BRK.rail; breakProp(r, new THREE.Vector3(fx * Math.sign(sp), 0, fz * Math.sign(sp)), sp); c.v *= K.slow; if (K.dmg) me.cd[c.i] = Math.round((me.cd[c.i] || 0) + K.dmg); } me.shake = Math.max(me.shake, .5); continue; } let nx, nz, pen;
      if (d > 1e-4) { nx = dx / d; nz = dz / d; pen = R0 - d; } else { const p = [x - b.x0, b.x1 - x, z - b.z0, b.z1 - z], i = p.indexOf(Math.min(...p)); nx = [-1, 1, 0, 0][i]; nz = [0, 0, -1, 1][i]; pen = p[i] + R0; }
      x += nx * pen; z += nz * pen; px += nx * pen; pz += nz * pen; hit = Math.max(hit, Math.abs(c.v * (fx * nx + fz * nz)));
    }
    for (const q of (W.cNear ? W.cNear(x, z, R0 + 1.5, _ccc) : W.circles)) { const dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz), m = R0 + q.r; if (d < m && q.brk && Math.abs(c.v) > BRK[q.brk.kind].min) { const K = BRK[q.brk.kind]; breakProp(q.brk, new THREE.Vector3(fx * Math.sign(c.v), 0, fz * Math.sign(c.v)), c.v); c.v *= K.slow; me.cd[c.i] = Math.round((me.cd[c.i] || 0) + K.dmg); me.shake = Math.max(me.shake, .6); continue; } if (d < m && d > 1e-4) { const pen = m - d; x += dx / d * pen; z += dz / d * pen; px += dx / d * pen; pz += dz / d * pen; hit = Math.max(hit, Math.abs(c.v * (fx * dx + fz * dz) / d)); } }
  }
  if (W.breaks && Math.abs(c.v) > 3) for (const r of W.breaks) if (r.soft && !r.broken && Math.hypot(c.x - r.x, c.z - r.z) < c.L / 2 + .8) { breakProp(r, new THREE.Vector3(fx * Math.sign(c.v), 0, fz * Math.sign(c.v)), c.v); c.v *= BRK.wire.slow; }   // wire: nothing solid, it just tears
  c.x += px / 3; c.z += pz / 3;
  const Bd = W.bound; if (Bd) { c.x = clamp(c.x, Bd.x0 + 1, Bd.x1 - 1); c.z = clamp(c.z, Bd.z0 + 1, Bd.z1 - 1); }
  if (hit > 7) me.cd[c.i] = Math.round((me.cd[c.i] || 0) + (hit - 7) * 9);
  if (px || pz) {
    c.scrapeT = now();
    if (Math.abs(c.v) > 4.2 && now() - (c.spT || 0) > 45) {
      c.spT = now();
      const pL = Math.hypot(px, pz) || 1;
      emitSparks(tmp.set(c.x - (px / pL) * (c.Wd * .48), .52, c.z - (pz / pL) * (c.Wd * .48)), tmp2.set(px / pL * .4 - (c.vx || 0) * .08, .55, pz / pL * .4 - (c.vz || 0) * .08).normalize(), hit > 5 ? 16 : 7, 7 + Math.min(8, Math.abs(c.v) * .4), 'scrape');
    }
  }
  if (hit > 6) { if (!c.crashT || now() - c.crashT > 180) crashSound((hit - 2) / 12, 0); c.crashT = now(); c.v *= -.22; c.vx = (c.vx || 0) * -.22; c.vz = (c.vz || 0) * -.22; c.jolt = Math.min(1, hit / 10); if (me.car === c) me.shake = Math.min(1.8, hit / 5.5); }   // head-on: bounce
  else if (hit > 2.5) { if (!c.crashT || now() - c.crashT > 300) crashSound((hit - 2) / 14, 0, .7); c.crashT = now(); c.v *= .8; c.vx = (c.vx || 0) * .8; c.vz = (c.vz || 0) * .8; c.jolt = Math.min(.6, hit / 12); if (me.car === c) me.shake = Math.min(.9, hit / 7.5); }   // glancing: scrape along
  else if (px || pz) { c.v *= .97; c.vx = (c.vx || 0) * .97; c.vz = (c.vz || 0) * .97; }
}
let lastMouseT = 0;
function carRoadkill(c, fw, t, byMe) {
  if (Math.abs(c.v) <= 4.8) return;
  for (const tg of targets()) {
    if ((tg.rkT || 0) > t || tg.pr || (tg.q && num(tg.q.ps, -1) === c.i) || (me.ride && me.ride.c === c && tg === me)) continue;
    const dx = tg.x - c.x, dz = tg.z - c.z, along = dx * fw.x + dz * fw.z, side = Math.abs(dx * fw.z - dz * fw.x);
    if (Math.abs(along) < c.L / 2 + .45 && side < c.Wd / 2 + .48 && Math.abs((tg.y || 0)) < 1.6) {
      tg.rkT = t + 1000; const dmg = Math.min(110, Math.round(Math.abs(c.v) * 7.2));
      if (byMe) hitFx((tg.hp || 100) - dmg <= 0 ? 'kill' : 'body', dmg);
      burst(tmp.set(tg.x, 1, tg.z), 12, 0x8a1c14, 3.5, .32, .55);
      c.jolt = Math.max(c.jolt || 0, .35);
      if (tg.isBot) { if (typeof hitBot === 'function') hitBot(tg, dmg, byMe ? 'me' : null, '차량 로드킬', false); }
      else if (tg.peer) { if (byMe) { me.ht[tg.peer] = (me.ht[tg.peer] || 0) + dmg; feed(tg.name + ' 로드킬 타격!', 'k'); } }
      else { tg.hp -= dmg; tg.hitT = now(); if (tg.hp <= 0) { tg.al = false; tg.dieT = now(); tg.dk = 'd_f'; tg.back = now() + 4000; practiceK++; if (byMe) { feed('연습 표적 로드킬!', 'k'); killFx('연습 표적'); } } }
    }
  }
}
function carStep(dt, t) {
  const c = me.car, f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0);
  const shift = keys.ShiftLeft || keys.ShiftRight, hbrake = !!keys.Space;
  if (c.boost === undefined) c.boost = 100;
  const boosting = shift && f > 0 && !hbrake && c.boost > (c.boosting ? 1 : 12);
  c.boosting = boosting;
  if (boosting) c.boost = Math.max(0, c.boost - 27 * dt);
  else c.boost = Math.min(100, c.boost + 14 * dt);

  const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw);
  if (c.vx === undefined) { c.vx = fx * (c.v || 0); c.vz = fz * (c.v || 0); }
  const pop = c.popped || [false, false, false, false], popN = (pop[0] ? 1 : 0) + (pop[1] ? 1 : 0) + (pop[2] ? 1 : 0) + (pop[3] ? 1 : 0);
  const rearPop = (pop[2] ? 1 : 0) + (pop[3] ? 1 : 0), pullSteer = ((pop[0] ? .12 : 0) - (pop[1] ? .12 : 0)) + ((pop[2] ? .05 : 0) - (pop[3] ? .05 : 0));
  let vf = c.vx * fx + c.vz * fz, vl = c.vx * rx + c.vz * rz;
  const spdPenalty = 1 - popN * .14;
  const vPrev = vf, maxSpd = (boosting ? CARP.boostMax : CARP.max) * spdPenalty, acc = (boosting ? CARP.boostAcc : CARP.acc) * (1 - popN * .11);

  if (f > 0) vf += (vf < -.2 ? CARP.brake : acc * (1 - Math.max(0, vf) / maxSpd * .55)) * dt;
  else if (f < 0) vf -= (vf > .2 ? CARP.brake : CARP.acc * .75) * dt;
  else vf -= Math.sign(vf) * Math.min(Math.abs(vf), (3.0 + popN * 1.4) * dt);
  if (hbrake) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (Math.abs(s) > 0 && Math.abs(vf) > 7 ? 11 : 23) * dt);
  vf = clamp(vf, -CARP.rev, maxSpd);
  c.braking = hbrake || (f < 0 && vf > .4) || (f > 0 && vf < -.4);

  // Steering & PUBG-style handbrake drift / lateral slip + blown-tire rim instability
  const steerLim = CARP.steer * (1 - Math.min(Math.abs(vf) / 52, .52));
  c.steer += ((s * steerLim + pullSteer * clamp(Math.abs(vf) / 8, 0, 1)) - c.steer) * Math.min(1, dt * 7.5);
  const driftK = (hbrake && Math.abs(vf) > 5 ? 1.38 : 1) + rearPop * .18;
  const yawDelta = vf * Math.tan(c.steer) / CARP.wb * driftK * dt;
  c.yaw += yawDelta;
  // Re-project velocity with lateral grip (blown rear tires lose grip and fish-tail on bare steel rims!)
  const nfx = -Math.sin(c.yaw), nfz = -Math.cos(c.yaw), nrx = Math.cos(c.yaw), nrz = -Math.sin(c.yaw);
  const slipAdd = -yawDelta * vf * (hbrake ? .82 : .28 + rearPop * .24);
  vl += slipAdd;
  const baseGrip = hbrake ? 2.4 : (Math.abs(vl) > 4.5 ? 6.2 : 11.5);
  const latGrip = Math.max(1.35, baseGrip * (1 - rearPop * .32 - (popN - rearPop) * .12));
  vl *= Math.exp(-latGrip * dt);
  c.v = vf; c.slip = vl;
  c.accelG = (vf - vPrev) / Math.max(dt, .004);
  c.latG = (vf * Math.tan(c.steer) / CARP.wb) + vl * 1.5;
  c.vx = nfx * vf + nrx * vl; c.vz = nfz * vf + nrz * vl;
  c.x += c.vx * dt; c.z += c.vz * dt;
  carCollide(c); placeCar(c);

  // Tire skidmarks & smoke on drift / burnout / hard brake
  const drifting = (Math.abs(vl) > 2.5 && Math.abs(vf) > 4) || (hbrake && Math.abs(vf) > 5.5) || (boosting && vf > 1 && vf < 10);
  if (drifting && t > (c.skidT || 0)) {
    c.skidT = t + 36;
    for (const side of [-.74, .74]) {
      const wx = c.x + nrx * side - nfx * 1.38, wz = c.z + nrz * side - nfz * 1.38;
      addSkid(wx, wz, c.yaw);
      if (Math.random() < .65) burst(tmp.set(wx, .16, wz), 1, 0xcfd2d6, .9, .55 + Math.min(.6, Math.abs(vl) * .08), .65);
    }
  }
  if (boosting && t > (c.popT || 0)) {
    c.popT = t + 60;
    const bx = c.x - nfx * (c.L / 2 + .15), bz = c.z - nfz * (c.L / 2 + .15);
    burst(tmp.set(bx, .28, bz), 1, 0xffaa44, 2.2, .22, .24);
  }
  const fw = carFwd(c);
  carRoadkill(c, fw, t, true);

  me.x = c.x + Math.cos(c.yaw) * .4 - Math.sin(c.yaw) * .1; me.z = c.z - Math.sin(c.yaw) * .4 - Math.cos(c.yaw) * .1; me.y = 0; me.vx = c.vx; me.vz = c.vz; me.st = 1; me.ground = true; me.fallY = 0;

  if (carFpv) {
    // 1st-person PUBG Cockpit Cam: inside driver seat, subtle G-force head shift, free mouse look around windshield
    if (t - lastMouseT > 1600 && Math.abs(c.v) > 2) {
      const d = Math.atan2(Math.sin(c.yaw - me.yaw), Math.cos(c.yaw - me.yaw));
      me.yaw += d * Math.min(1, dt * 3.8); me.pitch += (-.03 - me.pitch) * Math.min(1, dt * 2.5);
    }
    const upY = c.van ? 1.48 : 1.26, fwdOff = c.van ? -.1 : .02, sideOff = c.van ? .42 : .4;
    const joltY = (c.jolt || 0) * Math.sin(t * .045) * .05;
    cam.position.set(c.x + nrx * sideOff + nfx * fwdOff, upY + joltY - (c.pitchS || 0) * .25, c.z + nrz * sideOff + nfz * fwdOff);
    cam.rotation.set(me.pitch + (c.pitchS || 0) * .5 + camFx.sp, me.yaw + camFx.sy, (c.rollS || 0) * .65 + camFx.sr);
  } else {
    // 3rd-person dynamic chase camera with drift swing & boost pull-back
    if (t - lastMouseT > 1300 && Math.abs(c.v) > 1.5) {
      const velYaw = Math.atan2(-c.vx, -c.vz), targetYaw = c.v < -.5 ? c.yaw + Math.PI : (Math.hypot(c.vx, c.vz) > 3 ? velYaw : c.yaw);
      const d = Math.atan2(Math.sin(targetYaw - me.yaw), Math.cos(targetYaw - me.yaw));
      me.yaw += d * Math.min(1, dt * 2.8); me.pitch += (-.16 - me.pitch) * Math.min(1, dt * 2.2);
    }
    const el = clamp(.22 - me.pitch, -.04, 1.2), dist = 6.9 + Math.abs(c.v) * .075 + (boosting ? .7 : 0);
    O.set(c.x, 1.58, c.z); Dv.set(Math.sin(me.yaw) * Math.cos(el), Math.sin(el), Math.cos(me.yaw) * Math.cos(el));
    const hitT = rayWorld(O, Dv, dist).t;
    cam.position.copy(O).addScaledVector(Dv, Math.max(1.5, Math.min(dist, hitT) - .3));
    cam.lookAt(c.x + nfx * Math.min(2.2, Math.max(0, c.v * .06)), 1.28, c.z + nfz * Math.min(2.2, Math.max(0, c.v * .06)));
  }

  $('veh').classList.remove('hide');
  $('vspd').textContent = Math.round(Math.hypot(c.vx, c.vz) * 3.6);
  const hk = 1 - carDmg(c) / CAR_HP, vb = $('vhp'); vb.style.width = Math.max(0, hk * 100) + '%'; vb.style.background = hk > .5 ? 'var(--ok)' : hk > .25 ? 'var(--amb)' : 'var(--hot)';
  const bb = $('vboost'); if (bb) bb.style.width = Math.round(c.boost) + '%';
  const vg = $('vgear'); if (vg) vg.textContent = c.v < -.4 ? 'R' : Math.abs(c.v) < .4 ? 'N' : (c.eng ? c.eng.gear : 1) + (boosting ? '⚡' : '');
  const vlEl = $('vlight'); if (vlEl) vlEl.classList.toggle('on', !!c.lights);
}
// engine note for every car that is being driven (mine and the opponent's)
// engine: a four-cylinder note from rpm (gears shift with speed), throttle opens the filter and the intake roar;
// tyres squeal under hard cornering and braking, metal scrapes along walls. Only cars within earshot get a voice.
const GEARS = [0, 4.5, 9, 14, 19.5, 26];
let softClip = null;
/* recorded engine (GiocoSound idle, Dmitry_mansurev64 sedan; CC0): an idle loop and a running loop, crossfaded and re-pitched from the rpm */
function makeEngine(mine) {
  if (BUF.x_eng_hi && BUF.x_eng_lo) {
    const lo = voice('x_eng_lo'), hi = voice('x_eng_hi'), e = { rec: true, lo, hi, rpm: 900, gear: 1, shiftT: 0, thr: 0 };
    if (mine && BUF.x_tire) {   // tyres: a recorded squeal (JeffPearson, CC0) under cornering and braking
      const nop = { setTargetAtTime() {} }; Object.assign(e, { tire: voice('x_tire'), n2: { stop() {} }, sq: { frequency: nop }, sg: { gain: nop, disconnect() {} }, cg: { gain: nop }, sc: null }); }
    else if (mine) { const n2 = AC.createBufferSource(); n2.buffer = NB; n2.loop = true; const sq = AC.createBiquadFilter(); sq.type = 'bandpass'; sq.frequency.value = 1500; sq.Q.value = 7; const sg = AC.createGain(); sg.gain.value = 0;
      n2.connect(sq).connect(sg).connect(master); n2.start(0, Math.random()); Object.assign(e, { n2, sq, sg, cg: { gain: { setTargetAtTime() {} } }, sc: null }); }
    return e;
  }
  if (!softClip) { softClip = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; softClip[i] = Math.tanh(x * 2.2); } }
  const osc = (type, g) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; a.gain.value = g; o.connect(a); o.start(); return [o, a]; };
  const [o1, a1] = osc('sawtooth', .5), [o2, a2] = osc('square', .22), [o3, a3] = osc('sine', .7), mix = AC.createGain(), sh = AC.createWaveShaper(), lp = AC.createBiquadFilter(), g = AC.createGain();
  sh.curve = softClip; lp.type = 'lowpass'; lp.Q.value = 3; g.gain.value = 0; [a1, a2, a3].forEach(a => a.connect(mix)); mix.connect(sh).connect(lp).connect(g);
  const nz = AC.createBufferSource(); nz.buffer = NB; nz.loop = true; const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4; const ng = AC.createGain(); ng.gain.value = 0; nz.connect(bp).connect(ng); nz.start(0, Math.random());
  const pn = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain(); g.connect(pn); ng.connect(pn); pn.connect(master);
  const e = { o: [o1, o2, o3], nz, lp, g, bp, ng, pn, rpm: 900, gear: 1, shiftT: 0, thr: 0 };
  if (mine) {   // tyre squeal and wall scrape
    const n2 = AC.createBufferSource(); n2.buffer = NB; n2.loop = true; const sq = AC.createBiquadFilter(); sq.type = 'bandpass'; sq.frequency.value = 1500; sq.Q.value = 7; const sg = AC.createGain(); sg.gain.value = 0;
    const sc = AC.createBiquadFilter(); sc.type = 'bandpass'; sc.frequency.value = 700; sc.Q.value = 1.2; const cg = AC.createGain(); cg.gain.value = 0;
    n2.connect(sq).connect(sg).connect(master); n2.connect(sc).connect(cg).connect(master); n2.start(0, Math.random()); Object.assign(e, { n2, sq, sg, cg, sc });
  }
  return e;
}
function stopEngine(e) { const t0 = AC.currentTime; if (e.rec) { e.lo.stop(.15); e.hi.stop(.15); if (e.tire) e.tire.stop(.15); if (e.n2) { e.n2.stop(t0 + .05); e.sg.disconnect(); } return; } for (const o of e.o) o.stop(t0 + .05); e.nz.stop(t0 + .05); if (e.n2) e.n2.stop(t0 + .05); e.pn.disconnect(); if (e.sg) { e.sg.disconnect(); e.cg.disconnect(); } }
function engines(t) {
  if (!AC || t - (engines.lt || 0) < 50) return; engines.lt = t; const now0 = AC.currentTime;
  for (const c of W.cars) {
    const mine = c.driver === 'me', d = mine ? 0 : Math.hypot(c.x - cam.position.x, c.z - cam.position.z), on = !!c.driver && !c.dead && d < 90;
    if (on && !c.eng) c.eng = makeEngine(mine);
    if (!c.eng) continue;
    const e = c.eng, sp = Math.abs(c.v || 0);
    if (!on || (mine !== !!e.n2)) { if (e.rec) { e.lo.set(0, 0, 0, .08); e.hi.set(0, 0, 0, .08); } else { e.g.gain.setTargetAtTime(0, now0, .08); e.ng.gain.setTargetAtTime(0, now0, .08); } if (!e.off) e.off = t + 400; if (t > e.off) { stopEngine(e); c.eng = null; } continue; } e.off = 0;
    // throttle: mine from the keys, the opponent's from how its speed changes
    const thrT = mine ? (keys.KeyW || keys.KeyS ? 1 : 0) : clamp(((sp - (e.lastSp || 0)) / Math.max(.016, (t - (e.lastT || t)) / 1000)) / 6, 0, 1) || (sp > .5 ? .3 : 0); e.lastSp = sp; e.lastT = t;
    e.thr += (thrT - e.thr) * .15;
    let gi = 1; while (gi < GEARS.length - 1 && sp > GEARS[gi]) gi++;
    if (gi !== e.gear) { if (gi > e.gear) e.shiftT = t; e.gear = gi; }
    const lo = GEARS[gi - 1], hi = GEARS[gi], k = clamp((sp - lo) / (hi - lo), 0, 1), rpmT = sp < .3 ? 850 + e.thr * 1400 : 1300 + k * 4300 + e.thr * 300;
    e.rpm += (rpmT - e.rpm) * (t - e.shiftT < 160 ? .35 : .12);
    const f = e.rpm / 60 * 2, att = mine ? 1 : clamp(1 - d / 90, 0, 1) ** 1.5 * .9, dip = t - e.shiftT < 140 ? .35 : 1;
    if (e.rec) {   // idle loop below ~1100 rpm, the running loop above; both follow the rpm in pitch, throttle opens them up
      const x = clamp((e.rpm - 1050) / 700, 0, 1), vol = (.3 + e.thr * .22 + e.rpm / 7000 * .2) * att * dip, pan = mine ? 0 : panOf(c.x, c.z), cut = Math.min(20000, 1400 + e.thr * 6000 + e.rpm / 7000 * 10000);
      e.lo.src.playbackRate.setTargetAtTime(clamp(e.rpm / 840, .8, 1.7), now0, .05); e.hi.src.playbackRate.setTargetAtTime(clamp(Math.pow(e.rpm / 1980, .8), .62, 2.2), now0, .05);
      e.lo.set(vol * (1 - x) * 1.05, pan, cut, .06); e.hi.set(vol * x, pan, cut, .06);
    } else {
    e.o[0].frequency.setTargetAtTime(f, now0, .03); e.o[1].frequency.setTargetAtTime(f * 1.006, now0, .03); e.o[2].frequency.setTargetAtTime(f * .5, now0, .03);
    e.lp.frequency.setTargetAtTime(260 + e.thr * 1500 + e.rpm / 7000 * 1400, now0, .05);
    e.g.gain.setTargetAtTime((.045 + e.thr * .05 + e.rpm / 7000 * .05) * att * dip, now0, .05);
    e.bp.frequency.setTargetAtTime(f * 3.5, now0, .05); e.ng.gain.setTargetAtTime(e.thr * .035 * att * dip, now0, .05);
    if (e.pn.pan) e.pn.pan.setTargetAtTime(mine ? 0 : panOf(c.x, c.z), now0, .1);
    }
    if (e.n2) {
      const lat = Math.abs(c.steer) * sp + Math.abs(c.slip || 0) * 1.4, brake = (keys.Space && sp > 3) || (keys.KeyS && c.v > 5) || (keys.KeyW && c.v < -3);
      const sq = clamp((lat - 3.6) / 5.5, 0, 1) + (brake ? clamp(sp / 13, 0, .95) : 0);
      e.sg.gain.setTargetAtTime(Math.min(.18, sq * .15), now0, .06); e.sq.frequency.setTargetAtTime(1300 + Math.random() * 500 + sp * 10, now0, .05);
      if (e.tire) { e.tire.set(Math.min(.68, sq * .6), 0, 20000, .07); e.tire.src.playbackRate.setTargetAtTime(.92 + Math.min(.24, sp / 85), now0, .1); }
      e.cg.gain.setTargetAtTime(0, now0, .05);
    }
  }
}
// a crash: deep body thud, crumpling sheet metal, a metal hit, breaking glass on the big ones
function crashSound(k, pan, vol = 1) {   // recorded crashes only
  if (!AC) return; k = clamp(k, .08, 1.2);
  const has = !!BUF.x_crash_l1;
  play(k > .7 ? (has ? ['x_crash_l1', 'x_crash_l2', 'x_crash_glass', 'x_crash_big'] : ['x_crash_glass', 'x_crash_big']) : k > .3 ? (has ? ['x_crash_m1', 'x_crash_m2', 'x_crash_big'] : 'x_crash_big') : (has ? ['x_crash_s1', 'x_crash_s2', 'x_crash_small'] : 'x_crash_small'), { vol: Math.min(1.3, (.35 + k) * vol), pan, rate: k > .3 ? .92 + Math.random() * .16 : 1, jit: .06 });
}
/* ---------- car damage: shots and crashes add up (mine + the opponent's), at CAR_HP the car blows up ---------- */
const CAR_HP = 650;
const rawDmg = c => { let s = (me.cd[c.i] || 0) + c.env; for (const r of remotes.values()) s += num(r.cd && r.cd[c.i]); return s; };
const carDmg = c => rawDmg(c) - c.base;
const exLight = flashL;   // muzzle flashes and blasts share one light: fewer lights for every surface to shade
const exFlash = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(8, 4.5, 2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); exFlash.visible = false; scene.add(exFlash);
function popTire(c, q, p, quietHud = false) {
  if (!c.obj || !c.obj.userData.rig) return;
  const rg = c.obj.userData.rig, w = rg.wheels[q];
  if (!w) return;
  if (!c.popped) c.popped = [false, false, false, false];
  if (c.popped[q]) return;
  c.popped[q] = true;
  if (w.tm) w.tm.visible = false;
  w.steer.position.y = w.y - w.rad * .32;
  c.jolt = Math.max(c.jolt || 0, .55);
  emitSparks(p, Yup, 15, 9.5, 'metal');
  burst(p, 9, 0x222428, 3.8, .22, .65);
  burst(p, 5, 0xc8ccd2, 2.5, .42, .8);
  if (AC) {
    noiseHit(.42 * clamp(1 - p.distanceTo(cam.position) / 70, .05, 1), 1950, .26, panOf(p.x, p.z), 'bandpass');
    play('x_crash_small', { p, ref: 8, vol: .85, rate: 1.45 });
  }
  if (c === me.car) feed('타이어 펑크! · 차체 쏠림 및 휠 마찰 발생', 'x');
  else if (!quietHud) feed('차량 타이어 펑크 타격!', 'k');
}
function carHit(c, dmg, p, quietHud = false) {
  if (c.obj && c.obj.userData.rig && !c.dead && p) {
    const rg = c.obj.userData.rig, fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw);
    const dx = p.x - c.x, dz = p.z - c.z, lx = dx * rx + dz * rz, lz = -dx * fx - dz * fz, ly = p.y;
    if (!c.tireHp) c.tireHp = [42, 42, 42, 42];
    if (!c.popped) c.popped = [false, false, false, false];
    let hitPart = false;
    for (let q = 0; q < rg.wheels.length; q++) {
      const w = rg.wheels[q];
      if (!c.popped[q] && Math.hypot(lx - w.x, ly - w.y, lz - w.z) < w.rad * 1.7) {
        c.tireHp[q] -= dmg; hitPart = true;
        if (c.tireHp[q] <= 0) popTire(c, q, p, quietHud);
        else { burst(p, 4, 0x26282c, 2.5, .16, .4); play(R5('imp_body', 3), { p, ref: 6, vol: .7, rate: 1.4 }); }
        break;
      }
    }
    if (!hitPart && ly > .93 && ly < 1.64 && rg.glassMesh && (c.glassSt || 0) < 2) {
      c.glassSt = (c.glassSt || 0) + (dmg >= 44 ? 2 : 1); hitPart = true;
      burst(p, c.glassSt >= 2 ? 12 : 6, 0xcfe0ea, 3.6, .12, .75);
      play(['x_glass1', 'x_glass2'], { p, ref: 9, vol: c.glassSt >= 2 ? 1.05 : .75, rate: c.glassSt >= 2 ? 1 : 1.3 });
      if (c.glassSt === 1 && rg.carGlassCracked) rg.glassMesh.material = rg.carGlassCracked;
      else if (c.glassSt >= 2) rg.glassMesh.visible = false;
    }
    me.cd[c.i] = Math.round((me.cd[c.i] || 0) + (hitPart ? Math.round(dmg * .55) : dmg));
    if (!hitPart) {
      emitSparks(p, Yup, 16, 10.5, 'metal');
      burst(p, 5, 0xffd08a, 3.2, .12, .28);
      play(BUF.x_carhit0 ? ['x_carhit0', 'x_carhit1', 'x_carhit2', 'x_carhit3', 'x_carhit4', 'x_carhit5'] : R5('imp_metal', 3), { p, ref: 7, vol: .95, jit: .12 });
    }
    if (!quietHud) hitFx('car', dmg);
    return;
  }
  me.cd[c.i] = Math.round((me.cd[c.i] || 0) + dmg);
  emitSparks(p, Yup, 16, 10.5, 'metal');
  burst(p, 5, 0xffd08a, 3.2, .12, .28);
  play(BUF.x_carhit0 ? ['x_carhit0', 'x_carhit1', 'x_carhit2', 'x_carhit3', 'x_carhit4', 'x_carhit5'] : R5('imp_metal', 3), { p, ref: 7, vol: .95, jit: .12 });
  if (!quietHud) hitFx('car', dmg);
}
function topAttacker(c) { let best = null, bv = 0; for (const r of remotes.values()) { const v = num(r.cd && r.cd[c.i]); if (v > bv) { bv = v; best = r; } } return bv > (me.cd[c.i] || 0) ? best : null; }
function explodeCar(c, t) {
  c.dead = true; c.deadT = t; c.hop = 0; c.v = 0; c.vx = c.vz = 0; c.boosting = false; const P = new THREE.Vector3(c.x, 1, c.z);
  if (me.car === c) exitCar(true);
  if (c.driver && c.driver !== 'me') c.driver = null;
  // flash, 3D shockwave dome + fireball, debris, light, sound, shake
  const d = Math.hypot(c.x - cam.position.x, c.z - cam.position.z), pan = panOf(c.x, c.z), v = clamp(1.4 - d / 90, .15, 1.2);
  exFlash.position.set(c.x, 1.6, c.z); exFlash.scale.setScalar(16); exFlash.visible = true; exFlash.userData.t = t; exLight.distance = 42; exLight.position.set(c.x, 2, c.z); exLight.intensity = 1100;
  boomFx(P, 1.65, inView(P) ? clamp(1 - d / 24, 0, 1) * .75 : 0);
  if (AC) { if (BUF.x_exp_big1) { play(['x_exp_big1', 'x_exp_big2'], { p: { x: c.x, y: 1, z: c.z }, ref: 40, vol: 1.6, sos: true, jit: .06 }); play(['x_glass1', 'x_glass2'], { p: { x: c.x, y: 1, z: c.z }, ref: 10, vol: .7, delay: .05 }); } else noiseHit(v, 420, 1.6, pan); tone(48, 1.2, .45 * v, 'sine', 24, pan, d / 343); }
  glassBlast(tmp.set(c.x, 1.5, c.z).clone(), 10); shockAt(tmp.set(c.x, 1.5, c.z), d, 45); me.shake = Math.max(me.shake, clamp(3.2 - d / 7, 0, 3.2)); if (me.alive) stun(clamp(1 - d / 14, 0, 1));
  // wreck: charred, burning, still cover (keep additive beam/flame helper meshes untouched & hidden)
  if (c.obj) {
    const ch = world.war.charred, rg = c.obj.userData.rig;
    if (rg) { if (rg.beams) rg.beams.visible = false; if (rg.boostFlames) rg.boostFlames.visible = false; }
    for (const [m] of c.obj.userData.mats || []) m.material = ch;
    c.fx = [world.war.fx('fire', [[0, .75, 0, 1.15]]), world.war.fx('smoke', [[0, 1.3, 0, 1.3]]), world.war.fx('ember', [[0, .8, 0, 1]])]; for (const m of c.fx) c.obj.add(m);
    c.fireRef = [c.x, .7, c.z, 1.15]; world.war.fires.push(c.fireRef);
  }
  if (c.smk) { c.smk.removeFromParent(); c.smk = null; }
  if (c.hfire) { c.hfire.removeFromParent(); c.hfire = null; }
  c.box.t = 1.25;
  // blast damage: me, bots, practice targets, and cars around
  if (me.alive && !roundOver) { const dm = Math.hypot(me.x - c.x, me.z - c.z); if (dm < 8) { const dmg = Math.round(170 * (1 - dm / 8)); const by = topAttacker(c); hurt(dmg, by, '차량 폭발에 휘말렸다'); } }
  if (typeof explodeBotsNear === 'function') explodeBotsNear(c.x, 1, c.z, 8, 170, topAttacker(c) || 'me', '차량 폭발');
  if (!remotes.size) for (const dd of dummies) if (dd.al) { const dm = Math.hypot(dd.x - c.x, dd.z - c.z); if (dm < 8) { dd.hp -= Math.round(170 * (1 - dm / 8)); dd.hitT = now(); if (dd.hp <= 0) { dd.al = false; dd.dieT = now(); dd.dk = 'd_f'; dd.back = now() + 4000; practiceK++; killFx('연습 표적'); } } }
  for (const o of W.cars) if (o !== c && !o.dead) { const dm = Math.hypot(o.x - c.x, o.z - c.z); if (dm < 7) o.env += Math.round(150 * (1 - dm / 7)); }
}
function resetCar(c) {
  c.dead = false; c.base = rawDmg(c); c.x = c.home[0]; c.z = c.home[1]; c.yaw = c.home[2]; c.v = 0; c.vx = 0; c.vz = 0; c.slip = 0; c.steer = 0; c.boost = 100; c.boosting = false; c.braking = false; c.pitchS = 0; c.rollS = 0; c.jolt = 0; c.box.t = c.H;
  c.popped = [false, false, false, false]; c.tireHp = [42, 42, 42, 42]; c.glassSt = 0;
  delete me.moved[c.i];
  if (c.smk) { c.smk.removeFromParent(); c.smk = null; }
  if (c.hfire) { c.hfire.removeFromParent(); c.hfire = null; }
  if (c.obj) {
    for (const [m, mt] of c.obj.userData.mats || []) m.material = mt;
    for (const m of c.fx || []) m.removeFromParent();
    c.obj.position.y = 0;
    const rg = c.obj.userData.rig;
    if (rg) {
      rg.chassis.position.y = 0; rg.chassis.rotation.set(0, 0, 0);
      if (rg.glassMesh) { rg.glassMesh.visible = true; if (rg.carGlass) rg.glassMesh.material = rg.carGlass; }
      for (const w of rg.wheels || []) { if (w.tm) w.tm.visible = true; w.steer.position.y = w.y; }
      if (rg.headMat) rg.headMat.emissiveIntensity = 0; if (rg.tailMat) rg.tailMat.emissiveIntensity = 0; if (rg.beams) rg.beams.visible = false; if (rg.boostFlames) rg.boostFlames.visible = false;
    }
  }
  c.fx = null; const fi = world.war.fires.indexOf(c.fireRef); if (fi >= 0) world.war.fires.splice(fi, 1); placeCar(c);
}
function carsUpdate(t, dt) {
  if (exFlash.visible) { const k = (t - exFlash.userData.t) / 450; exFlash.material.opacity = Math.max(0, 1 - k); exFlash.scale.setScalar(14 + k * 10); if (k > 1) exFlash.visible = false; }
  exLight.intensity *= Math.exp(-dt * 5);
  for (const c of W.cars) {
    if (!c.obj) continue;
    if (!c.dead) {
      // Coasting physics for driverless cars that still have rolling velocity (e.g. PUBG Ctrl+2 seat swap!)
      if (!c.driver && (Math.abs(c.v || 0) > .08 || Math.hypot(c.vx || 0, c.vz || 0) > .08)) {
        const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw);
        let vf = (c.vx || 0) * fx + (c.vz || 0) * fz, vl = (c.vx || 0) * rx + (c.vz || 0) * rz;
        vf -= Math.sign(vf) * Math.min(Math.abs(vf), 3.6 * dt); vl *= Math.exp(-9 * dt);
        c.steer *= Math.exp(-3.5 * dt);
        c.yaw += vf * Math.tan(c.steer || 0) / CARP.wb * dt;
        const nfx = -Math.sin(c.yaw), nfz = -Math.cos(c.yaw), nrx = Math.cos(c.yaw), nrz = -Math.sin(c.yaw);
        c.v = vf; c.vx = nfx * vf + nrx * vl; c.vz = nfz * vf + nrz * vl;
        c.x += c.vx * dt; c.z += c.vz * dt; carCollide(c); placeCar(c);
        carRoadkill(c, carFwd(c), t, me.ride && me.ride.c === c);
        if (Math.abs(vf) < .1 && Math.abs(vl) < .1) { c.v = c.vx = c.vz = 0; me.moved[c.i] = [Math.round(c.x * 100) / 100, Math.round(c.z * 100) / 100, Math.round(c.yaw * 1000) / 1000]; }
      }
      // 4-wheel spin/steer, sprung chassis pitch/roll, headlights (with additive ground pool), taillights, and boost exhaust flames
      const rg = c.obj.userData.rig;
      if (rg) {
        const spd = c.v || 0, st = c.steer || 0, pop = c.popped || [false, false, false, false];
        let popN = 0, popPitch = 0, popRoll = 0;
        const fxC = -Math.sin(c.yaw), fzC = -Math.cos(c.yaw), rxC = Math.cos(c.yaw), rzC = -Math.sin(c.yaw);
        for (let q = 0; q < rg.wheels.length; q++) {
          const w = rg.wheels[q];
          if (w.front) w.steer.rotation.y = st * .88;
          if (Math.abs(spd) > .02) w.spin.rotation.x -= (spd * dt) / (pop[q] ? w.rad * .68 : w.rad);
          if (pop[q]) {
            popN++; popPitch += w.front ? .024 : -.024; popRoll += w.x < 0 ? .038 : -.038;
            if (Math.abs(spd) > 1.8 && t > (w.spT || 0)) {
              w.spT = t + 44;
              const wx = c.x + rxC * w.x - fxC * w.z, wz = c.z + rzC * w.x - fzC * w.z;
              emitSparks(tmp.set(wx, .07, wz), tmp2.set(-fxC * Math.sign(spd) * .6, .38, -fzC * Math.sign(spd) * .6).normalize(), 4, 4.5 + Math.min(8, Math.abs(spd) * .42), 'scrape');
            }
          }
        }
        if (rg.steerWheel) rg.steerWheel.rotation.z = -st * 3.4;
        // Suspension pitch (squat on accel, dive on brake, blown-tire sag), roll (lean out in corners), and jolt bounce
        c.jolt = Math.max(0, (c.jolt || 0) - dt * 3.4);
        const pT = clamp(-(c.accelG || 0) * .0034 + (c.braking && spd > 1 ? .032 : 0) + popPitch, -.09, .09);
        const rT = clamp(-(c.latG || (spd * st * .8)) * .0048 + popRoll, -.12, .12);
        c.pitchS = (c.pitchS || 0) + (pT - (c.pitchS || 0)) * Math.min(1, dt * 10);
        c.rollS = (c.rollS || 0) + (rT - (c.rollS || 0)) * Math.min(1, dt * 9);
        rg.chassis.rotation.x = c.pitchS;
        rg.chassis.rotation.z = c.rollS;
        rg.chassis.position.y = -popN * .024 + Math.sin(t * (popN ? .085 : .038) + c.i) * (Math.min(1, Math.abs(spd) / 22) * (.008 + popN * .007) + (c.jolt || 0) * .045);

        const active = !!c.driver || (me.ride && me.ride.c === c);
        const hOn = active && (c.driver === 'me' ? !!c.lights : TOD !== 'day');
        if (rg.headMat) rg.headMat.emissiveIntensity = hOn ? 3.8 : 0;
        if (rg.beams) rg.beams.visible = hOn && TOD !== 'day';
        if (rg.tailMat) rg.tailMat.emissiveIntensity = !active ? 0 : (c.braking || spd < -.3) ? 4.8 : 1.25;
        if (rg.boostFlames) {
          rg.boostFlames.visible = !!c.boosting;
          if (c.boosting) { const fl = .75 + Math.random() * .55; for (const ch of rg.boostFlames.children) ch.scale.set(.85 + Math.random() * .3, .85 + Math.random() * .3, fl); }
        }
        if (c.driver !== 'me') { c.accelG = (c.accelG || 0) * .9; c.latG = (c.latG || 0) * .9; }
      }
      const dm = carDmg(c);
      if (dm >= CAR_HP) explodeCar(c, t);
      else {
        if (dm >= CAR_HP * .48 && !c.smk) { c.smk = world.war.fx('smoke', [[0, .9, -c.L / 2 + .6, .48]]); c.obj.add(c.smk); }
        else if (dm < CAR_HP * .48 && c.smk) { c.smk.removeFromParent(); c.smk = null; }
        if (dm >= CAR_HP * .72 && !c.hfire) { c.hfire = world.war.fx('fire', [[0, .82, -c.L / 2 + .65, .52]]); c.obj.add(c.hfire); }
        else if (dm < CAR_HP * .72 && c.hfire) { c.hfire.removeFromParent(); c.hfire = null; }
      }
    } else {
      const e = (t - c.deadT) / 1000;
      if (e < 1.1) { c.obj.position.y = Math.max(0, Math.sin(e / 1.1 * Math.PI) * 1.1); c.obj.rotation.z = Math.sin(e / 1.1 * Math.PI) * .25; c.obj.rotation.x = Math.sin(e / 1.1 * Math.PI) * -.12; }
      else if (c.obj.position.y !== -.06) { c.obj.position.y = -.06; c.obj.rotation.set(.03, c.yaw, -.05); }
      if (e > 22) c.obj.position.y = -(e - 22) * .35;   // the wreck sinks out of sight
      if (e > 27) resetCar(c);
    }
  }
}
function showKillcam(r, cause) {
  const el = $('kcam'); me.killer = r ? { r } : null;
  if (r) { $('kcn2').textContent = r.name; $('kcw').textContent = WEAPONS[r.w || 0].name + ' · ' + Math.round(Math.hypot(r.x - me.x, r.z - me.z)) + 'm'; $('kct').textContent = mate(r) ? 'TEAM KILL' : 'KILLED BY'; }
  else { $('kcn2').textContent = cause || '사고'; $('kcw').textContent = ''; $('kct').textContent = 'YOU DIED'; }
  el.classList.remove('hide');
}
let boardT = 0;
function drawBoard() {
  const rows = [{ n: myName + ' (나)', k: me.k, d: me.d, tm: me.tm, me: true },
    ...[...remotes.values()].map(r => ({ n: r.name, k: r.k || 0, d: r.d || 0, tm: r.tm, al: r.al })),
    ...activeBots().map(b => ({ n: b.name + ' [AI]', k: b.k || 0, d: b.d || 0, tm: b.tm, al: b.al }))];
  const sc = me.tm >= 0 ? teamScores() : [me.k, 0];
  for (const tm of [0, 1]) {
    const list = rows.filter(r => (me.tm < 0 ? (tm === 0) : r.tm === tm)).sort((a, b) => b.k - a.k || a.d - b.d), el = $('bd' + tm);
    el.querySelector('.ts').textContent = sc[tm]; const tb = el.querySelector('tbody'); tb.textContent = '';
    for (const r of list) { const tr = document.createElement('tr'); if (r.me) tr.className = 'me'; for (const v of [r.n, r.k, r.d, (r.d ? (r.k / r.d).toFixed(1) : r.k.toFixed(1))]) { const td = document.createElement('td'); td.textContent = v; tr.append(td); } tb.append(tr); }
    if (!list.length) { const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 4; td.className = 'empty'; td.textContent = '아직 없음'; tr.append(td); tb.append(tr); }
  }
  const totalP = remotes.size + 1 + activeBots().length;
  $('bdcode').textContent = `방 코드 「${code}」 · ${totalP}명 참전${botsEnabled() ? ' (AI 시가전)' : ''}`;
}
// hit marker, damage number, kill confirmation
function hitFx(kind, dmg) {
  const h = $('hitm'); h.className = ''; void h.offsetWidth; h.className = 'on ' + kind;
  const n = document.createElement('span'); n.className = kind; n.textContent = kind === 'head' ? '헤드샷 ' + dmg : kind === 'kill' ? '처치' : String(dmg);
  n.style.marginTop = (Math.random() * 14 - 7) + 'px'; $('dmgs').append(n); setTimeout(() => n.remove(), 900);
  // what the shooter hears: recorded bullet-into-body hits (a helmet ping on a headshot, a heavier blow on the kill), not beeps
  if (kind === 'head') play(SET.head, { vol: .85, jit: .06, rev: .08 }); else if (kind === 'kill') play('x_hitk', { vol: .95, jit: .05, rev: .1 }); else if (kind !== 'car') play(SET.body, { vol: .8, jit: .08, rev: .06 });
}
/* ---------- killstreaks: quick multi-kills and long runs get a big call-out; long runs show in everyone's feed ---------- */
let streak = 0, multiN = 0, multiT = -1e9;
const MULTI = { 2: '더블 킬', 3: '트리플 킬', 4: '쿼드라 킬', 5: '펜타 킬' };
const STREAK = { 3: ['3연속 킬', '흐름 탔다'], 5: ['킬링 스프리', '5연속 킬'], 7: ['광란', '7연속 킬'], 10: ['무쌍', '10연속 킬 · 전장의 지배자'], 15: ['전설', '15연속 킬 · 아무도 못 막는다'], 20: ['신', '20연속 킬'] };
function announce(title, sub, kind = '') {
  const a = $('ann'); $('annb').textContent = title; $('anns').textContent = sub || ''; a.className = kind; void a.offsetWidth; a.className = kind + ' on';
  [523, 659, 784, 1046].forEach((f, i) => tone(f, .22, .07, 'triangle', 0, 0, i * .07)); tone(130, .5, .14, 'sine', 65);
}
function addKill() {
  streak++; me.ks = streak; const t = now(); multiN = t - multiT < 4500 ? multiN + 1 : 1; multiT = t;
  if (multiN >= 2) announce(MULTI[Math.min(multiN, 5)], streak >= 3 ? streak + '연속 킬' : '', multiN >= 4 ? 'red' : '');
  else if (STREAK[streak]) announce(STREAK[streak][0], STREAK[streak][1], streak >= 10 ? 'red' : 'gold');
}
/* ---------- car horn (H while driving), heard by everyone nearby ---------- */
function horn(x, z, mine) {
  if (!AC) return; const d = Math.hypot(x - cam.position.x, z - cam.position.z), v = mine ? .14 : .2 * clamp(1 - d / 140, 0, 1); if (v < .004) return;
  const t0 = AC.currentTime + (mine ? 0 : d / 343), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400 - Math.min(1700, d * 12);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .02); g.gain.setValueAtTime(v, t0 + .44); g.gain.linearRampToValueAtTime(0, t0 + .52);
  f.connect(g).connect(out(mine ? 0 : panOf(x, z))); for (const fr of [370, 466, 741]) { const o = AC.createOscillator(); o.type = fr > 700 ? 'sine' : 'square'; o.frequency.value = fr; const og = AC.createGain(); og.gain.value = fr > 700 ? .25 : 1; o.connect(og).connect(f); o.start(t0); o.stop(t0 + .55); }
}
function killFx(name) {
  addKill();
  const k = $('kc'); $('kcn').textContent = name; k.className = ''; void k.offsetWidth; k.className = 'on';
}

/* ---------- breakable glass: windows and shopfronts shatter when shot or caught in a blast ---------- */
const glassGrid = new Map(), GC = 10;
for (const [i, g] of W.glass.entries()) { const k = Math.floor(g.c.x / GC) + ',' + Math.floor(g.c.z / GC); if (!glassGrid.has(k)) glassGrid.set(k, []); glassGrid.get(k).push(i); }
const brokenTex = tex(128, (x, S) => {   // the hole left behind: dark room, jagged teeth of glass round the frame
  x.fillStyle = '#07080a'; x.fillRect(0, 0, S, S); const g = x.createRadialGradient(S / 2, S * .6, 0, S / 2, S * .6, S * .7); g.addColorStop(0, 'rgba(40,30,22,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.fillStyle = 'rgba(150,170,180,.55)';
  for (const side of [0, 1, 2, 3]) for (let i = 0; i < 6; i++) { const t = i / 6 + Math.random() * .1, d = S * (.08 + Math.random() * .25), w = S * (.05 + Math.random() * .1); x.beginPath();
    if (side === 0) { x.moveTo(t * S, 0); x.lineTo(t * S + w, 0); x.lineTo(t * S + w * .4, d); } else if (side === 1) { x.moveTo(t * S, S); x.lineTo(t * S + w, S); x.lineTo(t * S + w * .5, S - d); }
    else if (side === 2) { x.moveTo(0, t * S); x.lineTo(0, t * S + w); x.lineTo(d, t * S + w * .5); } else { x.moveTo(S, t * S); x.lineTo(S, t * S + w); x.lineTo(S - d, t * S + w * .5); } x.fill(); }
});
const holeIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: brokenTex, roughness: .9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }), 700);
holeIM.count = 0; holeIM.frustumCulled = false; scene.add(holeIM);
const _mb = new THREE.Matrix4(), _g1 = new THREE.Vector3(), _g2 = new THREE.Vector3(), _g3 = new THREE.Vector3(), _g4 = new THREE.Vector3(), _g5 = new THREE.Vector3();
// a quad over pane g, its front facing out along g.n (a pane's u and v can come out mirrored, and a mirrored quad shows its culled back)
function paneM(g, off) { _g1.copy(g.u).multiplyScalar(g.w); _g2.copy(g.v).multiplyScalar(g.h); _g3.copy(g.n); if (_g5.crossVectors(_g1, _g2).dot(_g3) < 0) _g1.negate(); return _mb.makeBasis(_g1, _g2, _g3).setPosition(_g4.copy(g.c).addScaledVector(g.n, off)); }
/* a city under fire: about one upper window in five is already blown out -- an empty frame with teeth of glass, a scorched curtain hanging out,
   a burnt-out room -- and in some of them the room is still burning. Soot licks up the wall above many. Seeded, so everyone sees the same ones */
/* street lamps at night: a warm pool of light on the pavement under each one that still works, and a faint beam through the smoke.
   Two instanced meshes, additive; shown only at night */
const lampFx = (() => {
  const L = (W.spec && W.spec.light || []).filter((l, i) => ((i * 7919) % 10) < 7);   // about one in three is shot out
  if (!L.length) return { night() {} };
  const poolTex = tex(128, (x, S) => { const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(255,214,160,1)'); g.addColorStop(.35, 'rgba(255,190,120,.45)'); g.addColorStop(.7, 'rgba(255,170,100,.12)'); g.addColorStop(1, 'rgba(255,160,90,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); });
  const pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex, color: new THREE.Color(.62, .5, .38), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6, fog: false }), L.length);
  const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying float vH, vF; void main() { vH = position.y + .5; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * mat3(instanceMatrix) * normal); vF = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float vH, vF; void main() { float a = .085 * vF * vF * (.25 + .75 * vH * vH) * smoothstep(0., .18, vH) * (1. - smoothstep(.9, 1., vH)); gl_FragColor = vec4(vec3(1., .78, .52) * a, 1.); }' });
  const beam = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 18, 1, true), beamM, L.length), o = new THREE.Object3D();
  L.forEach(([x, z, side], i) => { const hx = x - side * 1.85, g = H(hx, z), h = 8.1 - g;
    o.position.set(hx, g + .03, z); o.rotation.set(0, 0, 0); o.scale.set(11, 1, 11); o.updateMatrix(); pool.setMatrixAt(i, o.matrix);
    o.position.set(hx, g + h / 2, z); o.scale.set(3.3, h, 3.3); o.updateMatrix(); beam.setMatrixAt(i, o.matrix); });
  for (const m of [pool, beam]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.renderOrder = 1; m.frustumCulled = false; scene.add(m); }
  return { night(on) { pool.visible = beam.visible = on; } };
})();
lampNight = on => { lampFx.night(on); nightSky.night(on); }; lampFx.night(TOD !== 'day');
/* ---------- the night sky of a city at war: searchlights sweeping from the outskirts, anti-aircraft fire climbing in streams of tracer with
   flak bursting at the top, and now and then a parachute flare drifting down over the streets, lighting everything a hard, swinging white.
   The flares come from the shared clock, so everyone has the same light; the rest is sky dressing. Night only ---------- */
const nightSky = (() => {
  const SL = 5, beamGeo = new THREE.ConeGeometry(1, 1, 20, 1, true).rotateX(Math.PI).translate(0, .5, 0);   // apex at the lamp, opening upward
  const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying float vH, vF; void main() { vH = position.y; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * mat3(instanceMatrix) * normal); vF = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float vH, vF; void main() { float e = max(1. - vH, 0.); float a = .36 * vF * vF * e * sqrt(e) * smoothstep(0., .015, vH); gl_FragColor = vec4(vec3(.78, .86, 1.) * a, 1.); }' });
  const beams = new THREE.InstancedMesh(beamGeo, beamM, SL); beams.frustumCulled = false; beams.renderOrder = 1; scene.add(beams);
  const lights = [...Array(SL)].map((_, i) => { const a = i / SL * 6.283 + .6, r = 210 + (i * 53) % 90; return { x: Math.cos(a) * r, z: Math.sin(a) * r, ph: i * 1.7, sp: .07 + (i % 3) * .025, tp: .05 + (i % 2) * .03 }; });
  const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  const bb = billboards(260, true);   // tracer heads and tails, flak flashes, the flares
  const tr = [];   // tracer rounds: { p, v, t, life }
  let nextBurst = 3, flareL = new THREE.PointLight(0xfff0dc, 0, 0, 2); flareL.castShadow = false; scene.add(flareL);
  let on = TOD !== 'day', fl = null;
  function burst() {   // a gun somewhere out past the edge of town opens up at the sky
    const a = Math.random() * 6.283, r = 170 + Math.random() * 150, gx = Math.cos(a) * r, gz = Math.sin(a) * r, el = .75 + Math.random() * .55, az = Math.random() * 6.283, n = 14 + Math.random() * 22 | 0;
    const d0 = Math.hypot(gx - cam.position.x, gz - cam.position.z);
    for (let i = 0; i < n; i++) setTimeout(() => { if (!on) return; const sp = 230 + Math.random() * 40, jit = .035;
      dir.set(Math.cos(az) * Math.cos(el) + (Math.random() - .5) * jit, Math.sin(el) + (Math.random() - .5) * jit, Math.sin(az) * Math.cos(el) + (Math.random() - .5) * jit).normalize();
      tr.push({ p: new THREE.Vector3(gx, 2, gz), v: dir.clone().multiplyScalar(sp), t: 0, life: 1.4 + Math.random() * .9, flak: Math.random() < .3 }); if (tr.length > 120) tr.shift(); }, i * 95);
    if (AC && d0 < 420) { const q = { x: gx, y: 2, z: gz }; for (let i = 0; i < Math.min(6, n / 4 | 0); i++) play(['x_gun_far1', 'x_gun_far2', 'x_gun_far3'], { p: q, ref: 200, vol: .32, rate: .8 + Math.random() * .1, delay: i * .38 + d0 / 343 }); }
  }
  function flak(p) {   // a shell bursting at the top: a hard flash, a black puff that hangs
    bPart('core', p, _bv.set(0, 0, 0), .16, 3, 7, 0, 1); for (let i = 0; i < 3; i++) bPart('smoke', _bp.copy(p).add(_bv.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(4)), _bv.set(1, 0, 0), 7 + Math.random() * 4, 4, 9, [.06, .055, .05], .6);
    const d0 = p.distanceTo(cam.position); if (AC && d0 < 600 && Math.random() < .5) play(['x_exp_far1', 'x_exp_far2', 'x_exp_far3'], { p, ref: 220, vol: .25, rate: 1.4 + Math.random() * .3, delay: d0 / 343 });
  }
  // flares: one per 45 s window (most windows), from the shared clock; pops at ~130 m and drifts down on its chute for ~28 s
  const FP = 45000;
  function flareAt(w) { const k = Math.floor(w / FP); let sd = (k * 2654435761) >>> 0 || 1; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; rn();
    if (rn() > .78) return null; const t0 = k * FP + 4000 + rn() * 8000, x = (rn() - .5) * 140, z = (rn() - .5) * 140, s = (w - t0) / 1000;
    if (s < 0 || s > 28) return null; return { k, s, x: x + s * 1.4, z: z + s * .5, y: 130 - s * 3.6 - 12 * (1 - Math.exp(-s)) }; }
  function update(dt, t) {
    beams.visible = on; if (!on) { flareL.intensity = 0; return; }
    const ts = t / 1000;
    lights.forEach((L, i) => { const yaw = L.ph + Math.sin(ts * L.sp + L.ph) * 1.3, pitch = 1.05 + Math.sin(ts * L.tp + L.ph * 2) * .32;
      dir.set(Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)); const g = H(L.x, L.z); o.position.set(L.x, Number.isFinite(g) ? g + 1 : 0, L.z); o.quaternion.setFromUnitVectors(up, dir); o.scale.set(24, 560, 24); o.updateMatrix(); beams.setMatrixAt(i, o.matrix); });
    beams.instanceMatrix.needsUpdate = true;
    nextBurst -= dt; if (nextBurst <= 0) { nextBurst = 4 + Math.random() * 9; burst(); }
    bb.begin();
    for (let i = tr.length - 1; i >= 0; i--) { const q = tr[i]; q.t += dt; q.v.y -= 9.8 * dt; q.p.addScaledVector(q.v, dt);
      if (q.t > q.life) { if (q.flak) flak(q.p); tr.splice(i, 1); continue; }
      const fade = Math.min(1, (q.life - q.t) * 3); for (let k = 0; k < 3; k++) bb.add(_bp.copy(q.p).addScaledVector(q.v, -k * .012), 3 - k * .7, 5.5, 2 - k * .4, .5, fade * (1 - k * .28)); }
    // the flare: a white-hot point under a little chute, a smoke thread above it, and its light on the city
    const F = flareAt(wallNow());
    if (F) { if (!fl || fl.k !== F.k) { fl = { k: F.k }; const d0 = Math.hypot(F.x - me.x, F.z - me.z); if (AC && F.s < 1) play('x_exp_far1', { p: { x: F.x, y: F.y, z: F.z }, ref: 200, vol: .3, rate: 1.9, delay: d0 / 343 }); }
      const fk = Math.min(1, F.s * 2) * Math.min(1, (28 - F.s) / 2.5), fli = .82 + .18 * Math.sin(ts * 37) * Math.sin(ts * 23.7);
      flareL.position.set(F.x, F.y, F.z); flareL.intensity = 3600 * fk * fli;
      bb.add(_bp.set(F.x, F.y, F.z), 5.5 * fk, 9, 8.2, 6.4, fk); bb.add(_bp, 16 * fk, 1.4, 1.05, .7, .5 * fk * fli);
      if (Math.random() < dt * 6) bPart('smoke', _bp.set(F.x, F.y + 1, F.z), _bv.set(.3, .6, 0), 9, 1.2, 5, [.3, .29, .28], .35); }
    else { flareL.intensity = 0; fl = null; }
    bb.end();
  }
  return { update, flareAt, night(n) { on = n; if (!n) { beams.visible = false; flareL.intensity = 0; tr.length = 0; } } };
})();
let burnWinM = null;
(() => {
  let sd = 99173; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const room = (fire) => (x, S) => {   // 128 px: the opening and what is left inside
    x.fillStyle = fire ? '#1a0c06' : '#0b0b0c'; x.fillRect(0, 0, S, S);
    const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.5, fire ? 'rgba(90,40,12,.35)' : 'rgba(40,36,32,.5)'); g.addColorStop(1, fire ? 'rgba(160,70,20,.6)' : 'rgba(22,20,18,.8)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.fillStyle = fire ? 'rgba(20,10,6,.9)' : 'rgba(30,28,26,.95)'; for (let i = 0; i < 3; i++) { const cx = S * (.15 + rn() * .7), w = S * (.08 + rn() * .14); x.fillRect(cx - w / 2, S * (.55 + rn() * .2), w, S); }   // burnt furniture against the light
    for (let i = 0; i < 2; i++) { const l = rn() < .5, w = S * (.12 + rn() * .16), len = S * (.45 + rn() * .45), x0 = l ? S * .04 : S * .96 - w; x.fillStyle = fire ? 'rgba(40,26,18,.95)' : 'rgba(70,62,52,.95)';   // a curtain, torn and singed
      x.beginPath(); x.moveTo(x0, 0); x.lineTo(x0 + w, 0); for (let k = 0; k <= 6; k++) x.lineTo(x0 + w - k * w / 6, len - (k % 2) * S * .08 - rn() * S * .1); x.closePath(); x.fill(); }
    x.fillStyle = 'rgba(215,228,236,.9)'; x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1;   // shards still in the frame
    for (const side of [0, 1, 2, 3]) for (let i = 0; i < 5; i++) { if (rn() < .35) continue; const t = i / 5 + rn() * .1, d = S * (.06 + rn() * .2), w = S * (.04 + rn() * .09); x.beginPath();
      if (side === 0) { x.moveTo(t * S, 0); x.lineTo(t * S + w, 0); x.lineTo(t * S + w * .4, d); } else if (side === 1) { x.moveTo(t * S, S); x.lineTo(t * S + w, S); x.lineTo(t * S + w * .5, S - d); }
      else if (side === 2) { x.moveTo(0, t * S); x.lineTo(0, t * S + w); x.lineTo(d, t * S + w * .5); } else { x.moveTo(S, t * S); x.lineTo(S, t * S + w); x.lineTo(S - d, t * S + w * .5); } x.fill(); x.stroke(); }
    x.strokeStyle = '#141210'; x.lineWidth = S * .05; x.strokeRect(0, 0, S, S);   // the charred frame
  };
  const glow = tex(64, (x, S) => { x.fillStyle = '#000'; x.fillRect(0, 0, S, S); const g = x.createRadialGradient(S * .5, S * 1.1, 0, S * .5, S * 1.1, S * .85); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#b45a1c'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, S, S); });
  const sootTex = tex(64, (x, S) => { x.clearRect(0, 0, S, S); for (let i = 0; i < 11; i++) { const cx = S * (.2 + rn() * .6), w = S * (.2 + rn() * .3), top = S * (.02 + rn() * .4), g = x.createLinearGradient(0, S, 0, top);
    g.addColorStop(0, 'rgba(6,5,4,.95)'); g.addColorStop(.5, 'rgba(10,9,8,.6)'); g.addColorStop(1, 'rgba(16,15,14,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(cx - w, S); x.quadraticCurveTo(cx - w * .7, top + (S - top) * .4, cx, top); x.quadraticCurveTo(cx + w * .7, top + (S - top) * .4, cx + w, S); x.fill(); } });
  const pick = W.glass.filter(g => g.kind === 'win' && g.c.y > 3.2 && g.w < 3.5 && rn() < .2), burning = [], dead = [], soots = [];
  for (const g of pick) { g.broken = true; (rn() < .16 ? burning : dead).push(g); if (rn() < .5) soots.push(g); }
  const put = (list, m) => { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, Math.max(1, list.length));
    list.forEach((g, i) => im.setMatrixAt(i, paneM(g, .015)));
    im.count = list.length; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); scene.add(im); facadeIMs.push(im); };
  put(dead, new THREE.MeshStandardMaterial({ map: tex(128, room(false)), roughness: .8, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
  burnWinM = new THREE.MeshStandardMaterial({ map: tex(128, room(true)), emissiveMap: glow, emissive: 0xff9440, emissiveIntensity: 1.2, roughness: .8, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 });
  put(burning, burnWinM);
  const sm = new THREE.MeshStandardMaterial({ map: sootTex, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
  const soot = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), sm, Math.max(1, soots.length));
  soots.forEach((g, i) => { const h = g.h * (1.6 + rn() * 1.2); _mb.makeBasis(_g1.copy(g.u).multiplyScalar(g.w * (1.3 + rn() * .5)), _g2.set(0, h, 0), _g3.copy(g.n))
    .setPosition(_g4.copy(g.c).add(_g2.set(0, g.h * .5 + h * .5 - .25, 0)).addScaledVector(g.n, .03)); soot.setMatrixAt(i, _mb); });
  soot.count = soots.length; soot.instanceMatrix.needsUpdate = true; soot.computeBoundingSphere(); scene.add(soot); facadeIMs.push(soot);
})();
function breakPane(g, quiet) {
  if (g.broken || holeIM.count >= 700) return; g.broken = true;
  holeIM.setMatrixAt(holeIM.count++, paneM(g, .015)); holeIM.instanceMatrix.needsUpdate = true;
  const P = _g4.copy(g.c).addScaledVector(g.n, .1); burst(P, g.kind === 'shop' ? 10 : 6, 0xcfe0ea, 3, .12, .9);
  if (!quiet && AC) play(['x_glass1', 'x_glass2'], { p: P, ref: 8, vol: g.kind === 'shop' ? 1.1 : .85, jit: .12 });
}
function glassAt(p) {   // a bullet hit at p: is it on a pane?
  const kx = Math.floor(p.x / GC), kz = Math.floor(p.z / GC);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of glassGrid.get((kx + a) + ',' + (kz + b)) || []) {
    const g = W.glass[i]; if (g.broken) continue; _g1.subVectors(p, g.c);
    if (Math.abs(_g1.dot(g.n)) < .3 && Math.abs(_g1.dot(g.u)) < g.w / 2 + .05 && Math.abs(_g1.dot(g.v)) < g.h / 2 + .05) { breakPane(g); return true; }
  }
  return false;
}
function glassBlast(P, R) {   // every pane within reach of a blast
  let n = 0; const kx = Math.floor(P.x / GC), kz = Math.floor(P.z / GC), rr = Math.ceil(R / GC);
  for (let a = -rr; a <= rr; a++) for (let b = -rr; b <= rr; b++) for (const i of glassGrid.get((kx + a) + ',' + (kz + b)) || []) { const g = W.glass[i]; if (!g.broken && g.c.distanceTo(P) < R) breakPane(g, n++ > 3); }
  if (n > 3 && AC) { play('x_glass2', { p: P, ref: 14, vol: 1, delay: .08 }); play('x_glass1', { p: P, ref: 14, vol: .8, delay: .25, rate: .9 }); }
}
/* ---------- falling debris: chunks of wall that tumble down and stay where they land ---------- */
const debIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), world.MT ? world.MT.conc : new THREE.MeshStandardMaterial({ color: 0x8a847a }), 260); debIM.count = 0; debIM.castShadow = debIM.receiveShadow = true; debIM.frustumCulled = false; scene.add(debIM);
const debris = []; let debN = 0; const _dq = new THREE.Quaternion(), _de = new THREE.Euler(), _ds = new THREE.Vector3();
function spawnDebris(p, n, out, up, sc = 1) {
  for (let i = 0; i < n; i++) { const k = debN++ % 260; if (debIM.count < 260) debIM.count++;
    const s = (.2 + Math.random() * .7) * sc; debris[k] = { p: p.clone().add(tmp.set((Math.random() - .5) * 2, (Math.random() - .5) * 2, (Math.random() - .5) * 2)), v: out.clone().multiplyScalar(2 + Math.random() * 6).add(tmp.set((Math.random() - .5) * 5, up * (1 + Math.random() * 2), (Math.random() - .5) * 5)), r: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: new THREE.Vector3((Math.random() - .5) * 9, (Math.random() - .5) * 9, (Math.random() - .5) * 9), s: new THREE.Vector3(s, s * (.4 + Math.random() * .5), s * (.6 + Math.random() * .5)), rest: false }; }
}
function debrisUpdate(dt) {
  let dirty = false;
  for (let k = 0; k < debris.length; k++) { const d = debris[k]; if (!d || d.rest) continue; dirty = true;
    d.v.y -= 16 * dt; d.p.addScaledVector(d.v, dt); d.r.addScaledVector(d.w, dt); const g = groundAt(d.p.x, d.p.z, d.p.y + .3) + d.s.y * .45;
    if (d.p.y < g) { d.p.y = g; if (d.v.y < -3) { d.v.y *= -.25; d.v.x *= .5; d.v.z *= .5; d.w.multiplyScalar(.5); } else d.rest = true; }
    _dq.setFromEuler(_de.set(d.r.x, d.r.y, d.r.z)); _mb.compose(d.p, _dq, d.s); debIM.setMatrixAt(k, _mb); }
  if (dirty) debIM.instanceMatrix.needsUpdate = true;
}
/* ---------- a missile that lands by a building blows a hole in it: scorched breach, fire, smoke, falling wall ---------- */
const breachTex = tex(256, (x, S) => {
  x.clearRect(0, 0, S, S); const c = S / 2;
  let g = x.createRadialGradient(c, c, S * .1, c, c, S * .5); g.addColorStop(0, 'rgba(10,8,7,.95)'); g.addColorStop(.55, 'rgba(22,18,15,.8)'); g.addColorStop(1, 'rgba(25,20,16,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.fillStyle = '#050404'; x.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = S * (.18 + Math.random() * .14); x.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r * 1.1); } x.fill();
  x.strokeStyle = 'rgba(255,110,30,.85)'; x.lineWidth = 2.5; x.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283, r = S * (.2 + Math.random() * .1); x.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r * 1.1); } x.stroke();
  x.strokeStyle = 'rgba(70,56,44,.9)'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283; x.beginPath(); x.moveTo(c + Math.cos(a) * S * .28, c + Math.sin(a) * S * .28); x.lineTo(c + Math.cos(a + .15) * S * .46, c + Math.sin(a + .15) * S * .46); x.stroke(); }
});
const breachMat = new THREE.MeshStandardMaterial({ map: breachTex, transparent: true, depthWrite: false, roughness: 1, emissive: 0xff5a10, emissiveMap: breachTex, emissiveIntensity: .25, polygonOffset: true, polygonOffsetFactor: -6 });
const breaches = [];
/* one clock for everyone: raids, supply drops, pickups and pings run on the wall clock, so it is read from the web server's Date header
   (the moment its second ticks over pins it to ~0.1 s), not from each player's own PC clock, which can be minutes off */
let clockOff = 0, clockErr = 1e9;   // this PC's clock vs the web server's, so raids and drops land at the same moment for everyone
function wallNow() { return Date.now() + clockOff; }
async function clockSync() {   // the Date header counts whole seconds: catch the moment it ticks over, between two quick requests
  try {
    const url = location.href.split('#')[0]; let prev = null;
    for (let i = 0; i < 40; i++) {
      const t0 = Date.now(), r = await fetch(url, { method: 'HEAD', cache: 'no-store' }), t1 = Date.now(), d = Date.parse(r.headers.get('date') || '');
      if (!Number.isFinite(d)) return;
      if (prev && d > prev.d) { const w = t1 - prev.t0; if (w < Math.min(clockErr, 1000)) { const est = d - (prev.t0 + t1) / 2; clockErr = w; clockOff = Math.abs(est) > w / 2 ? est : 0; } if (w < 300) return; }   // a clock already right to within the measurement is left alone
      else if (clockErr >= 1e9) { const est = d + 500 - (t0 + t1) / 2; if (Math.abs(est) > 1500) clockOff = est; }   // rough, until a tick is seen: only for a clock that is clearly off
      prev = { d, t0 }; await new Promise(res => setTimeout(res, 60));
    }
  } catch (e) {}
}
clockSync(); setTimeout(clockSync, 9000);   // again once loading has settled, keeping the tighter of the two
function breachNear(P) {
  let best = null, bd = 7;
  for (const b of W.boxes) { if (b.t < 6 || b.x1 - b.x0 < 6 || b.z1 - b.z0 < 6) continue; const cx = clamp(P.x, b.x0, b.x1), cz = clamp(P.z, b.z0, b.z1), d = Math.hypot(P.x - cx, P.z - cz); if (d < bd && (P.x < b.x0 || P.x > b.x1 || P.z < b.z0 || P.z > b.z1)) { bd = d; best = { b, cx, cz }; } }
  if (!best) return;
  const { b, cx, cz } = best, n = new THREE.Vector3(cx === b.x0 ? -1 : cx === b.x1 ? 1 : 0, 0, cz === b.z0 ? -1 : cz === b.z1 ? 1 : 0); if (n.x && n.z) n.z = 0;
  const y = 2.6 + Math.random() * Math.min(5, b.t - 6), at = new THREE.Vector3(cx, y, cz), size = 5.5 + Math.random() * 2.5;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 1.1), breachMat); m.position.copy(at).addScaledVector(n, .06); m.lookAt(tmp.copy(m.position).add(n)); m.rotation.z += Math.random() * .6 - .3; m.receiveShadow = true; scene.add(m);
  const fire = world.war.fx('fire', [[at.x + n.x * .5, at.y - .6, at.z + n.z * .5, 1.1]]), smoke = world.war.fx('smoke', [[at.x + n.x * 1.2, at.y + .8, at.z + n.z * 1.2, 1.4]]); scene.add(fire, smoke);
  const fref = [at.x + n.x * .6, at.y - .4, at.z + n.z * .6, 1]; world.war.fires.push(fref);
  spawnDebris(at, 22, n, 1); spawnDebris(tmp.set(cx, Math.min(b.t - 1, y + 4), cz).clone(), 10, n, .3);
  burst(at, 16, 0x8a8070, 7, 2.2, 2.6);
  breaches.push([m, fire, smoke, fref]); if (breaches.length > 10) { const o = breaches.shift(); for (const x of o.slice(0, 3)) { scene.remove(x); if (x.geometry) x.geometry.dispose(); } const fi = world.war.fires.indexOf(o[3]); if (fi >= 0) world.war.fires.splice(fi, 1); }
}

/* ---------- air raid: every 2 minutes a jet makes a missile run across the city; it hits everyone, either team ----------
   Everyone in the room sees the same run: it is planned from the wall clock and the room code. */
const RAID = { every: 120000, offset: 60000, warn: 10000, speed: 85, lead: 420, n: 6, R: 8, hunt: [] };   // hunt: when the jet sends a missile after each player
let raid = { c: null, plan: null, done: null }, jet = null, jetSnd = null, siren = null;
const hashStr = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
function raidPlan(c) {
  let sd = (hashStr(code) ^ Math.imul(c, 2654435761)) >>> 0; const rnd = () => (sd = (sd + 0x6D2B79F5) >>> 0, ((Math.imul(sd ^ (sd >>> 15), 1 | sd) >>> 0) % 100000) / 100000);
  const a = rnd() * Math.PI * 2, dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), Bd = W.bound;
  const C = new THREE.Vector3(Bd.x0 * .55 + (Bd.x1 - Bd.x0) * .55 * rnd(), 0, Bd.z0 * .6 + (Bd.z1 - Bd.z0) * .6 * rnd()), side = new THREE.Vector3(-dir.z, 0, dir.x);
  const targets = []; for (let k = 0; k < RAID.n; k++) { const s0 = (k - (RAID.n - 1) / 2) * 16, P = C.clone().addScaledVector(dir, s0).addScaledVector(side, (rnd() - .5) * 14); P.x = clamp(P.x, Bd.x0, Bd.x1); P.z = clamp(P.z, Bd.z0, Bd.z1); P.y = 0;
    const lot = (W.spec.open || []).find(r => P.x > r[0] && P.x < r[2] && P.z > r[1] && P.z < r[3]); if (lot) P.y = lot[4];   // a walk-in building: it lands on the roof and smashes through
    else for (const b of W.boxes) if (b.t > 2.5 && P.x > b.x0 && P.x < b.x1 && P.z > b.z0 && P.z < b.z1) { /* walk-in buildings count as buildings too */ const e = [P.x - b.x0, b.x1 - P.x, P.z - b.z0, b.z1 - P.z], j = e.indexOf(Math.min(...e)); if (j === 0) P.x = b.x0 - 1.5; else if (j === 1) P.x = b.x1 + 1.5; else if (j === 2) P.z = b.z0 - 1.5; else P.z = b.z1 + 1.5; }   // into the street, not inside a building
    const along = P.clone().sub(C).dot(dir), launch = (RAID.lead + along - 110) / RAID.speed; targets.push({ P, launch, hit: launch + 1.5 }); }
  // most raids end with a tower: one more missile into the foot of the nearest tall building, and a few seconds later it comes down
  let collapse = null; const TW = W.towers || [];
  if (TW.length && rnd() < .7) {
    let best = null, bd = 1e9; for (const t of TW) { const d = Math.hypot(clamp(C.x, t.x0, t.x1) - C.x, clamp(C.z, t.z0, t.z1) - C.z); if (d < bd) { bd = d; best = t; } }
    if (bd > 70) best = TW[Math.floor(rnd() * TW.length) % TW.length];
    const cx = (best.x0 + best.x1) / 2, cz = (best.z0 + best.z1) / 2, P = new THREE.Vector3(clamp(C.x, best.x0, best.x1), 0, clamp(C.z, best.z0, best.z1));
    const e = [P.x - best.x0, best.x1 - P.x, P.z - best.z0, best.z1 - P.z], j = e.indexOf(Math.min(...e)); if (j === 0) P.x = best.x0 - 1.5; else if (j === 1) P.x = best.x1 + 1.5; else if (j === 2) P.z = best.z0 - 1.5; else P.z = best.z1 + 1.5;
    const launch = Math.max(...targets.map(t => t.launch)) + .7; targets.push({ P, launch, hit: launch + 1.5 });
    const dl = Math.hypot(P.x - cx, P.z - cz) || 1; collapse = { id: best.id, t0: launch + 1.5 + 3.2, P: P.clone(), dx: (P.x - cx) / dl, dz: (P.z - cz) / dl };
  }
  return { dir, C, start: C.clone().addScaledVector(dir, -RAID.lead).setY(70), targets, collapse };
}
function makeJet() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x5a5f66, metalness: .6, roughness: .45 }), dk = new THREE.MeshStandardMaterial({ color: 0x24272b, metalness: .5, roughness: .5 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.75, .9, 15, 12), m); body.rotation.x = Math.PI / 2; g.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(.75, 3.5, 12), m); nose.rotation.x = -Math.PI / 2; nose.position.z = -9.2; g.add(nose);
  const can = new THREE.Mesh(new THREE.SphereGeometry(.6, 12, 8), new THREE.MeshStandardMaterial({ color: 0x1a2a38, metalness: .9, roughness: .1 })); can.scale.set(1, .8, 2.4); can.position.set(0, .7, -5); g.add(can);
  const wing = new THREE.Shape(); wing.moveTo(0, -3); wing.lineTo(6.5, 1.8); wing.lineTo(6.5, 3); wing.lineTo(0, 3.4); const wg = new THREE.ExtrudeGeometry(wing, { depth: .18, bevelEnabled: false });
  for (const sx of [1, -1]) { const w = new THREE.Mesh(wg, m); w.rotation.x = Math.PI / 2; w.scale.x = sx; w.position.y = -.1; g.add(w); const t = new THREE.Mesh(wg, m); t.rotation.x = Math.PI / 2; t.scale.set(sx * .45, .45, 1); t.position.set(0, 0, 6); g.add(t); }
  const fin = new THREE.Mesh(new THREE.BoxGeometry(.18, 3, 2.6), m); fin.position.set(0, 1.8, 6.2); fin.rotation.x = -.35; g.add(fin);
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(.7, .6, .8, 12, 1, true), dk); noz.rotation.x = Math.PI / 2; noz.position.z = 7.8; g.add(noz);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(6, 3.2, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.setScalar(3.2); glow.position.z = 8.4; g.add(glow);
  for (const [x, c] of [[6.4, 0x30ff60], [-6.4, 0xff3030]]) { const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(c).multiplyScalar(4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); l.scale.setScalar(.9); l.position.set(x, 0, 2.4); l.userData.blink = 1; g.add(l); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; scene.add(g); return g;
}
const rings = [...Array(RAID.n + 12)].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(RAID.R - .6, RAID.R, 48), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.y = .2; m.visible = false; scene.add(m); return m; });
const missiles = [], mslGeo = new THREE.CylinderGeometry(.14, .14, 2, 8), mslMat = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: .6, roughness: .4 });
/* ---------- blackouts: a missile strike knocks the power out around it; the lights stutter, die, then flicker back ---------- */
const BO_N = 6, BO_R = 60, boU = { value: [...Array(BO_N)].map(() => new THREE.Vector4(0, 0, 1, 1)) }, blackouts = [];
function patchBlackout(m) {
  if (!m || m.userData.bo) return; m.userData.bo = 1; const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r); sh.uniforms.uBO = boU;
    sh.vertexShader = 'varying vec2 vBW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 bw = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nbw = instanceMatrix * bw;\n#endif\nbw = modelMatrix * bw; vBW = bw.xz; }');
    sh.fragmentShader = 'varying vec2 vBW;\nuniform vec4 uBO[' + BO_N + '];\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfor (int i = 0; i < ' + BO_N + '; i++) { float bd = length(vBW - uBO[i].xy); totalEmissiveRadiance *= mix(uBO[i].w, 1., smoothstep(uBO[i].z * .72, uBO[i].z, bd)); }');
  };
  const pk = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => pk() + '|bo'; m.needsUpdate = true;
}
if (world.MT) for (const k of ['lamp', 'glassLit', 'shop', 'signH', 'signV', 'vend']) patchBlackout(world.MT[k]);
/* three.js rebuilds a material's shader key every time the same material is drawn first on a plain mesh and then on an instanced one
   (or in the world and then in the gun view): hundreds of times a frame. The instanced copies and the first-person guns get their own twin. */
{
  const skip = new Set(['lamp', 'glassLit', 'shop', 'signH', 'signV', 'vend'].map(k => world.MT && world.MT[k]).filter(Boolean)), kinds = new Map();
  scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const k = o.isInstancedMesh ? 'I' + (o.instanceColor ? 'c' : '') : o.isSkinnedMesh ? 'S' : 'M'; if (!kinds.has(o.material)) kinds.set(o.material, new Set()); kinds.get(o.material).add(k); });
  const twins = new Map(), twin = m => { if (!twins.has(m)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; twins.set(m, c); } return twins.get(m); };
  scene.traverse(o => { if (o.isInstancedMesh && !Array.isArray(o.material) && !skip.has(o.material) && kinds.get(o.material).size > 1) o.material = twin(o.material); });
  const vmTw = new Map(); for (const gn of guns) gn.traverse(o => { if (!o.isMesh || o === flash || Array.isArray(o.material)) return; if (!vmTw.has(o.material)) vmTw.set(o.material, o.material.clone()); o.material = vmTw.get(o.material); });
}
// a = seconds since the strike, b = this outage's own random number
function boLevel(a, b) {
  if (a < .9) return Math.sin(a * 47 + b * 10) > .15 ? .5 : 0;              // power dying: a few hard stutters
  const out = 4 + b * 3; if (a < .9 + out) return 0;                      // dark
  const r = a - .9 - out; if (r < 1.8) return Math.sin(r * 29 + b * 7) + Math.sin(r * 11.3) > .4 - r * .8 ? Math.min(1, .35 + r * .4) : .04;   // stuttering back
  return -1;
}
function blackout(P) { blackouts.push({ x: P.x, z: P.z, t0: now(), b: Math.random() }); while (blackouts.length > BO_N) blackouts.shift(); }
function blackoutUpdate() {
  for (let i = blackouts.length - 1; i >= 0; i--) if (boLevel((now() - blackouts[i].t0) / 1000, blackouts[i].b) < 0) blackouts.splice(i, 1);
  for (let i = 0; i < BO_N; i++) { const z = blackouts[i], u = boU.value[i]; if (z) u.set(z.x, z.z, BO_R, boLevel((now() - z.t0) / 1000, z.b)); else u.set(0, 0, 1, 1); }
}
// a missile tears the walk-in buildings apart: walls, floors and stairs near the hit are gone (roof hits punch down a floor too)
function smashBuilding(P) {
  if (!W.breakPieces) return; const Y = P.y || 0;
  const hit = [...W.breakPieces(new THREE.Vector3(P.x, Y + 1, P.z), 6.5), ...(Y > 1 ? W.breakPieces(new THREE.Vector3(P.x, Y - 3.2, P.z), 4.2) : [])];
  if (!hit.length) return;
  hit.sort((a, b) => Math.hypot((a.a[0] + a.b[0]) / 2 - P.x, (a.a[2] + a.b[2]) / 2 - P.z) - Math.hypot((b.a[0] + b.b[0]) / 2 - P.x, (b.a[2] + b.b[2]) / 2 - P.z));
  hit.slice(0, 26).forEach((p, i) => { const c = new THREE.Vector3((p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2);
    spawnDebris(c, 3, tmp2.set(c.x - P.x, 1, c.z - P.z).normalize(), 3); if (i % 3 === 0) burst(c, 5, 0x8f8a82, 3, 1.4, 1.8); });
  if (AC) { play('x_crash_big', { p: P, ref: 40, vol: 1.3, rate: .55, delay: .15 }); play(R5('imp_dirt', 3), { p: P, ref: 30, vol: 1, rate: .5, delay: .3 }); }
  smashT = now();
}
let smashT = 0;
function raidBoom(P) {
  blackout(P);
  const d0 = Math.hypot(P.x - cam.position.x, P.y - cam.position.y, P.z - cam.position.z), pan = panOf(P.x, P.z), v = clamp(1.4 - d0 / 160, .15, 1.3);
  const Y = P.y || 0; exFlash.position.set(P.x, Y + 3, P.z); exFlash.scale.setScalar(26); exFlash.visible = true; exFlash.userData.t = now(); exLight.distance = 40; exLight.position.set(P.x, Y + 4, P.z); exLight.intensity = 2200;
  boomFx(new THREE.Vector3(P.x, Y, P.z), 3.2, inView(P) ? clamp(1 - d0 / 60, 0, 1) : 0);
  smashBuilding(P);
  if (AC) { const dl = d0 / 340; if (BUF.x_exp_huge) { const Q2 = { x: P.x, y: 2, z: P.z }; play('x_exp_huge', { p: Q2, ref: 70, vol: 1.9, sos: true, jit: .1 }); play(['x_exp_big1', 'x_exp_big2', 'x_exp_big3'], { p: Q2, ref: 40, vol: 1.1, sos: true, jit: .1 }); play('x_exp_debris', { p: Q2, ref: 45, vol: 1.3, delay: .5 + dl, jit: .06 }); } else noiseHit(v, 260, 2.6, pan, 'lowpass', dl); tone(38, 2, .55 * v, 'sine', 22, pan, dl); }
  shockAt(P, d0, 90); me.shake = Math.max(me.shake, clamp(5 - d0 / 11, 0, 5)); if (me.alive) stun(clamp(1 - d0 / 24, 0, 1)); glassBlast(tmp.set(P.x, Y + 4, P.z).clone(), 18); if (Y < 1) { breachNear(P); decal(tmp.set(P.x, .02, P.z), Yup); world.war.scorch && world.war.scorch(P.x, .016, P.z, 4.5); }
  const dmgAt = (x, y, z) => { const d = Math.hypot(x - P.x, y - 1 - P.y, z - P.z); if (d >= RAID.R) return 0; O.set(P.x, (P.y || 0) + 1.2, P.z); Dv.set(x - O.x, y - O.y, z - O.z); const L = Dv.length(); Dv.normalize(); const f = rayWorld(O, Dv, L).t < L - .3 ? .3 : 1; return Math.round(130 * (1 - d / RAID.R) * f); };
  if (playing && me.alive && !roundOver) { const dm = dmgAt(me.x, me.y + 1, me.z); if (dm > 0) hurt(dm, null, '공습에 휘말렸다'); }
  if (playing && botsEnabled()) explodeBotsNear(P.x, P.y || 0, P.z, RAID.R, 130, null, '공습 폭격', false);
  if (playing && !remotes.size && !botsEnabled()) for (const dd of dummies) if (dd.al) { const dm = dmgAt(dd.x, dd.y + 1, dd.z); if (dm > 0) { dd.hp -= dm; dd.hitT = now(); if (dd.hp <= 0) { dd.al = false; dd.dieT = now(); dd.dk = 'd_f'; dd.back = now() + 4000; } } }
  for (const c of W.cars) if (!c.dead) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < RAID.R) c.env += Math.round(260 * (1 - d / RAID.R)); }
}
function addHunt(key, x, z, L) {
  return;   // hunter missiles are switched off
  if (!raid.plan || raid.hunts.some(h => h.key === key) || raid.hunts.length > 40 || !isFinite(x) || !isFinite(z) || !(L >= 0 && L < 12)) return;
  raid.hunts.push({ key, P: new THREE.Vector3(x, 0, z), launch: L, hit: L + 1.6 });
}
/* ---------- a tower comes down: it shudders, drops into its own dust and becomes a mound of rubble; a dust storm rolls out through the
   streets, and inside it you can barely see and everything sounds far away. Everyone sees the same tower at the same moment ---------- */
const _z4 = new THREE.Matrix4().makeScale(0, 0, 0);
function decorHide(t, on) {
  const inF = (x, y, z) => y > .15 && x > t.x0 - 1.9 && x < t.x1 + 1.9 && z > t.z0 - 1.9 && z < t.z1 + 1.9;
  if (on) { t.decor = []; for (const im of [...facadeIMs, holeIM]) { let d = false; for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, _mb); const E = _mb.elements; if (inF(E[12], E[13], E[14])) { t.decor.push([im, i, _mb.clone()]); im.setMatrixAt(i, _z4); d = true; } } if (d) im.instanceMatrix.needsUpdate = true; }
    t.glassOff = W.glass.filter(g => !g.broken && inF(g.c.x, g.c.y, g.c.z)); for (const g of t.glassOff) g.broken = true; }
  else { for (const [im, i, m] of t.decor || []) { im.setMatrixAt(i, m); im.instanceMatrix.needsUpdate = true; } t.decor = []; for (const g of t.glassOff || []) g.broken = false; t.glassOff = []; }
}
function towerBack(cl) { const t = W.towers[cl.id]; if (!t) return; W.towerDown(cl.id, false); W.towerRubble(cl.id, 0); decorHide(t, false); if (t.proxy) t.proxy.visible = false; cl.on = false; }
let dustK = 0, dustWas = false, dustRing = 0;
const dustEl = (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:24;opacity:0'; document.body.append(d); return d; })();
function collapseUpdate(cl, rel, dt, t) {
  const s = rel - cl.t0, T = W.towers && W.towers[cl.id]; if (!T || s < 0 || cl.silent || s > 24) return;
  const cx = (T.x0 + T.x1) / 2, cz = (T.z0 + T.z1) / 2, P = tmp2.set(cx, 0, cz);
  if (!cl.on) { cl.on = true; W.towerDown(cl.id, true); decorHide(T, true);
    if (raid.quiet || s > 7) { W.towerRubble(cl.id, 1); cl.done = cl.silent = true; return; }   // it already happened (or you were not here yet): just the rubble
    cl.px = W.towerProxy(cl.id); cl.px.visible = true; cl.px.position.set(cx, 0, cz); cl.px.rotation.set(0, 0, 0); W.towerRubble(cl.id, .02); cl.snd = 0; cl.hurtT = 0;
    const d0 = Math.hypot(cx - me.x, cz - me.z); if (d0 < 160) feed('건물이 무너진다!', 'x'); }
  const d0 = Math.hypot(cx - cam.position.x, cz - cam.position.z), pan = panOf(cx, cz), sd = d0 / 343, Q2 = { x: cx, y: 4, z: cz };
  const qf = Q === QUAL.low ? .45 : Q === QUAL.mid ? .75 : 1, w2 = (T.x1 - T.x0) / 2, d2 = (T.z1 - T.z0) / 2, f = clamp((s - .8) / 4.8, 0, 1), px = cl.px;
  if (!cl.done) {
  // sound: a groan, then the long roar of it coming down, then the last of it settling
  if (AC) { const cue = k => { if (cl.snd >= k) return false; cl.snd = k; return true; };
    if (s >= 0 && cue(1)) { play('x_crash_big', { p: Q2, ref: 70, vol: 1.6, rate: .42, sos: true }); play(R5('imp_metal', 3), { p: Q2, ref: 40, vol: 1.1, rate: .38, delay: .3 + sd }); }
    if (s >= .8 && cue(2)) { play('x_exp_debris', { p: Q2, ref: 90, vol: 2.2, rate: .62, delay: sd }); play('x_exp_huge', { p: Q2, ref: 90, vol: 1.3, rate: .55, sos: true }); noiseHit(clamp(1.2 - d0 / 200, .15, 1), 170, 7, pan, 'lowpass', sd); tone(27, 7, clamp(.7 - d0 / 300, .1, .6), 'sine', 21, pan, sd); }
    if (s >= 2.6 && cue(3)) play('x_exp_debris', { p: Q2, ref: 80, vol: 1.8, rate: .74, delay: sd });
    if (s >= 5.4 && cue(4)) { play('x_crash_big', { p: Q2, ref: 60, vol: 1.7, rate: .5, sos: true }); play('x_exp_rubble', { p: Q2, ref: 40, vol: 1.4, rate: .6, delay: .2 + sd }); } }
  // the fall: a shudder, then down into the dust, leaning toward the street it was hit from
  if (px) { const sh = s < .9 ? .07 * Math.sin(t * .07) : 0, lean = .11 * f * f;
    px.position.set(cx + sh, -T.h * 1.03 * f ** 1.7, cz + sh * .6); px.rotation.set(cl.dz * lean, 0, -cl.dx * lean); px.visible = s < 6.6; }
  W.towerRubble(cl.id, clamp((s - .9) / 5, .02, 1));
  // dust: out of the windows as it shudders, then a wall of it rolling out from the foot in every direction, and a plume above
  if (s < 9) { cl.acc = (cl.acc || 0) + dt * (s < .9 ? 18 : s < 6 ? 34 : 14) * qf;
    while (cl.acc >= 1) { cl.acc--; const l = .4 + Math.random() * .08, col = [l * 1.12, l, l * .84];
      if (s < .9) { const side = Math.random() * 4 | 0, u = Math.random() * 2 - 1, y = (.2 + Math.random() * .8) * T.h;
        _bp.set(side < 2 ? cx + (side ? w2 : -w2) : cx + u * w2, y, side < 2 ? cz + u * d2 : cz + (side === 2 ? d2 : -d2)); bPart('smoke', _bp, _bv.set(_bp.x - cx, 0, _bp.z - cz).normalize().multiplyScalar(2 + Math.random() * 3), 5 + Math.random() * 3, 2, 7, col, .5); }
      else { const a = Math.random() * 6.283, r = Math.max(w2, d2) * (.7 + Math.random() * .4);
        _bp.set(cx + Math.cos(a) * r, 1.5 + Math.random() * 3, cz + Math.sin(a) * r); bPart('dust', _bp, _bv.set(Math.cos(a), .04 + Math.random() * .1, Math.sin(a)).multiplyScalar(12 + Math.random() * 14), 9 + Math.random() * 5, 5, 16 + Math.random() * 8, col, .72);
        if (Math.random() < .45) bPart('smoke', _bp.set(cx + (Math.random() - .5) * w2 * 2, T.h * (1 - f) * .9 + 4, cz + (Math.random() - .5) * d2 * 2), _bv.set((Math.random() - .5) * 3, 5 + Math.random() * 7, (Math.random() - .5) * 3), 10 + Math.random() * 5, 8, 22, col, .6);
        if (s < 6.5 && Math.random() < .55) bPart('smoke', _bp.set(cx + (Math.random() - .5) * w2 * 2.2, 2 + Math.random() * Math.min(18, T.h * .3), cz + (Math.random() - .5) * d2 * 2.2), _bv.set((Math.random() - .5) * 4, 2 + Math.random() * 3, (Math.random() - .5) * 4), 9 + Math.random() * 4, 12, 26, col, .85); } } }   // the cloud it sinks into
  if (s > .8 && s < 6 && Math.random() < dt * 5) { const side = Math.random() * 4 | 0, u = Math.random() * 2 - 1, y = Math.max(6, T.h * (1 - f) * (.3 + Math.random() * .6));   // chunks off the facade
    spawnDebris(_bp.set(side < 2 ? cx + (side ? w2 + .5 : -w2 - .5) : cx + u * w2, y, side < 2 ? cz + u * d2 : cz + (side === 2 ? d2 + .5 : -d2 - .5)), 2, _bv.set(side < 2 ? (side ? 1 : -1) : 0, 0, side < 2 ? 0 : (side === 2 ? 1 : -1)), .5, .9); }
  }
  // the storm reaches you: a wall moving out at ~15 m/s; thick for ten seconds, then thinning
  const front = 8 + 15 * Math.max(0, s - .9), inside = Math.hypot(cx - me.x, cz - me.z) < Math.min(front, 115) ? 1 : 0;
  const want = inside * (s < 11 ? 1 : Math.max(0, 1 - (s - 11) / 9)) * clamp(1.25 - Math.hypot(cx - me.x, cz - me.z) / 140, .35, 1);
  if (want > dustK) { if (dustK < .2 && want > .5 && AC) { tone(2900, 3.2, .028, 'sine'); stun(.35); } dustK = Math.min(want, dustK + dt * 1.6); } else dustK = Math.max(want, dustK - dt * .22);
  if (inside && Math.random() < dt * 6 * qf) { const a = Math.random() * 6.283, r = 4 + Math.random() * 10; bPart('dust', _bp.set(me.x + Math.cos(a) * r, me.y + Math.random() * 3, me.z + Math.sin(a) * r), _bv.set((Math.random() - .5) * 4, .3, (Math.random() - .5) * 4), 4 + Math.random() * 3, 4, 9, [.42, .38, .31], .5); }
  // under it: crushed. Near it: the ground shakes
  if (s > .8 && s < 6.2) { if (me.alive && playing && Math.abs(me.x - cx) < w2 + 5 && Math.abs(me.z - cz) < d2 + 5 && t > (cl.hurtT || 0)) { cl.hurtT = t + 250; hurt(16, null, '무너지는 건물에 깔렸다'); }
    me.shake = Math.max(me.shake, clamp(3.6 - d0 / 32, 0, 3.6)); }
  if (!cl.done && s >= 7) { if (px) px.visible = false; W.towerRubble(cl.id, 1); cl.done = true; }
}
// what the dust does to you: the street fogs over brown, the light goes flat, sound goes dull
function dustUpdate(dt) {
  if (dustK < .002 && !dustWas) return;
  const L = curL(), k = dustK, dc = TOD === 'day' ? [.5, .44, .36] : [.12, .1, .085];
  scene.fog.color.setRGB(L.fog[0] + (dc[0] - L.fog[0]) * k, L.fog[1] + (dc[1] - L.fog[1]) * k, L.fog[2] + (dc[2] - L.fog[2]) * k); scene.fog.density = L.fog[3] + (.085 - L.fog[3]) * k ** 1.2;
  dustEl.style.background = TOD === 'day' ? 'radial-gradient(ellipse at 50% 55%, rgba(150,132,108,.55), rgba(105,92,74,.92))' : 'radial-gradient(ellipse at 50% 55%, rgba(48,41,33,.55), rgba(24,20,16,.94))';
  dustEl.style.opacity = String(Math.min(.9, k * .95));
  if (AC && muff && (k > .01 || dustWas)) muff.frequency.setTargetAtTime(k > .01 ? 20000 * Math.pow(420 / 20000, Math.min(1, k * 1.1)) : 20000, AC.currentTime, .2);
  dustWas = k >= .002; if (!dustWas) { scene.fog.color.setRGB(L.fog[0], L.fog[1], L.fog[2]); scene.fog.density = L.fog[3]; dustEl.style.opacity = '0'; }
}
// a missile's mark on the street without the blast: what a late joiner, or someone in their first minute, finds already done
function quietHit(P) { const Y = P.y || 0;
  if (W.breakPieces) { W.breakPieces(new THREE.Vector3(P.x, Y + 1, P.z), 6.5); if (Y > 1) W.breakPieces(new THREE.Vector3(P.x, Y - 3.2, P.z), 4.2); }
  if (Y < 1 && world.war && world.war.scorch) world.war.scorch(P.x, .016, P.z, 4.5); }
function raidUpdate(t, dt) {
  const wall = wallNow(), c = Math.floor((wall - RAID.offset + RAID.warn + 2000) / RAID.every), T = c * RAID.every + RAID.offset, rel = (wall - T) / 1000;
  if (raid.c !== c && raid.plan && raid.plan.collapse && raid.plan.collapse.on) towerBack(raid.plan.collapse);
  if (raid.c !== c && raid.c !== null && W.restorePieces && W.restorePieces()) feed('건물 잔해가 치워졌어요', 'k');
  if (raid.c !== c) { raid = { c, plan: raidPlan(c), done: new Set(), fired: new Set(), hunts: [], hm: { c, h: [] }, lx: me.x, lz: me.z, vx: 0, vz: 0, quiet: !playing || now() - (me.joinT || 0) < 60000 };
    if (raid.plan.collapse && !raid.quiet && W.towerProxy) { const id = raid.plan.collapse.id; setTimeout(() => W.towerProxy(id), 400); }   // build the falling copy now, while the siren runs, not when it falls
    // joining after this run's missiles already landed: their damage to the buildings and the craters are put in quietly, so everyone sees the same street
    raid.plan.targets.forEach((tg, i) => { if (tg.hit < rel - .3) { raid.fired.add(i); raid.done.add(i); quietHit(tg.P); } }); }
  // where am I heading? hunter missiles aim where you will be, not where you are
  if (dt > 0) { const k = Math.min(1, dt * 4); raid.vx += ((me.x - raid.lx) / dt - raid.vx) * k; raid.vz += ((me.z - raid.lz) / dt - raid.vz) * k; } raid.lx = me.x; raid.lz = me.z;
  const pl = raid.plan, el = $('raid');
  // warning: siren, countdown, red rings where the missiles will land
  const warn = !raid.quiet && rel < 0 && rel > -RAID.warn / 1000, active = !raid.quiet && rel >= 0 && rel < 14;
  if (raid.quiet) pl.targets.forEach((tg, i) => { if (!raid.done.has(i) && rel > tg.hit) { raid.done.add(i); raid.fired.add(i); quietHit(tg.P); } });   // your first minute: the raid passes you by
  el.classList.toggle('hide', !(playing && (warn || (active && rel < 7))));
  if (warn) $('raidt').textContent = Math.ceil(-rel); else if (active) $('raidt').textContent = '!';
  const ringOn = [...pl.targets.filter(tg => warn || (active && rel < tg.hit + .2)), ...raid.hunts.filter(h => active && rel > h.launch - .3 && rel < h.hit + .2)];
  ringOn.length = 0;   // no markers: the HUD only warns, nobody knows where they will land
  rings.forEach((r, i) => { const tg = ringOn[i]; r.visible = !!tg; if (tg) { r.position.set(tg.P.x, .2, tg.P.z); r.material.opacity = (tg.key ? .5 : .35) + .3 * Math.sin(t / (tg.key ? 60 : 120)); } });
  // the air-raid siren: a real rotating wail (it starts before the warning shows), a second one further off across the city,
  // and when it is over both wind down, the pitch sagging as the rotors stop
  const sirenOn = AC && !raid.quiet && rel > -11.5 && rel < 4.5;
  if (sirenOn && !siren) { const a = voice('x_siren', true), b = voice('x_siren', true); if (a) { a.set(.58, 0, 0, 1.4); if (b) { b.src.playbackRate.value = .953; b.set(.26, .45, 2200, 2.2); } siren = { a, b }; } }
  if (siren && !sirenOn) { const t0 = AC.currentTime; for (const v of [siren.a, siren.b]) if (v) { v.src.playbackRate.setTargetAtTime(v.src.playbackRate.value * .42, t0, 1.3); v.stop(4.2); } siren = null; }
  // the jet
  if (!jet) jet = makeJet();
  if (active && rel < 11) {
    const p = pl.start.clone().addScaledVector(pl.dir, RAID.speed * rel); jet.visible = true; jet.position.copy(p); jet.lookAt(tmp.copy(p).sub(pl.dir)); jet.rotation.z += Math.sin(rel * .8) * .15;
    jet.traverse(o => { if (o.userData.blink) o.visible = Math.sin(t / 140) > 0; });
    if (AC) {
      if (!jetSnd) jetSnd = voice('x_jet', false) || { set() {}, stop() {} };
      const d = p.distanceTo(cam.position), app = tmp.copy(cam.position).sub(p).normalize().dot(pl.dir);
      jetSnd.set(clamp(1 - d / 900, 0, 1) ** 1.3 * 1.1, panOf(p.x, p.z), 2500 + 15000 * clamp(1 - d / 600, 0, 1));
    }
    // hunters: at set moments the jet fires one missile at each player, leading their movement; everyone sees it through presence
    if (playing && me.alive && !roundOver) RAID.hunt.forEach((ht, j) => { if (rel >= ht && !raid.hm.h.some(e => e[0] === j)) {
      const ax = me.x + raid.vx * 1.7 + (Math.random() - .5) * 5, az = me.z + raid.vz * 1.7 + (Math.random() - .5) * 5, Bd = W.bound, r2 = v => Math.round(v * 100) / 100;
      const e = [j, r2(clamp(ax, Bd.x0, Bd.x1)), r2(clamp(az, Bd.z0, Bd.z1)), Math.round(rel * 100) / 100]; raid.hm.h.push(e); addHunt('me:' + j, e[1], e[2], e[3]); } });
    for (const h of raid.hunts) if (rel >= h.launch && !raid.fired.has(h.key)) { raid.fired.add(h.key); const m = new THREE.Mesh(mslGeo, mslMat); m.castShadow = true;
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(7, 3.6, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.setScalar(2.8); gl.position.y = -1.2; m.add(gl); scene.add(m);
      const a = pl.start.clone().addScaledVector(pl.dir, RAID.speed * h.launch).add(tmp.set(0, -1.5, 0)); missiles.push({ m, a, b: h.P.clone(), t0: h.launch, t1: h.hit, i: h.key, trail: 0 });
      if (AC) { play('x_missile_fire', { p: a, ref: 60, vol: 1.2, jit: .1 }); const tp = panOf(h.P.x, h.P.z), tv = clamp(1 - h.P.distanceTo(cam.position) / 120, .05, 1); tone(2300, 1.5, .09 * tv, 'sine', 480, tp, .05); } }
    // missiles: launched ahead of each target, a second and a half to impact
    for (let i = 0; i < pl.targets.length; i++) { const tg = pl.targets[i]; if (rel >= tg.launch && !raid.fired.has(i)) { raid.fired.add(i); const m = new THREE.Mesh(mslGeo, mslMat); m.castShadow = true;
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(7, 3.6, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.setScalar(2.8); gl.position.y = -1.2; m.add(gl); scene.add(m);
      missiles.push({ m, a: p.clone().add(tmp.set(0, -1.5, 0)), b: tg.P.clone(), t0: tg.launch, t1: tg.hit, i, trail: 0 }); if (AC) { play('x_missile_fire', { p, ref: 60, vol: 1.2, jit: .1 }); const tp = panOf(tg.P.x, tg.P.z), tv = clamp(1 - tg.P.distanceTo(cam.position) / 160, .05, 1); tone(2100, 1.4, .07 * tv, 'sine', 520, tp, .1); tone(2150, 1.4, .04 * tv, 'triangle', 540, tp, .1); } } }
  } else { jet.visible = false; if (jetSnd) { jetSnd.stop(2.5); jetSnd = null; } }
  for (let i = missiles.length - 1; i >= 0; i--) {
    const ms = missiles[i], k = clamp((rel - ms.t0) / (ms.t1 - ms.t0), 0, 1);
    if (ms.t1 - rel > 5 || raid.done.has(ms.i)) { scene.remove(ms.m); missiles.splice(i, 1); continue; }
    const pos = tmp.copy(ms.a).lerp(ms.b, k * k * .3 + k * .7); pos.y += Math.sin(k * Math.PI) * 4; ms.m.position.copy(pos); ms.m.lookAt(ms.b); ms.m.rotateX(Math.PI / 2);
    ms.trail = (ms.trail || 0) + dt * (Q === QUAL.low ? 18 : 34);
    while (ms.trail >= 1) {
      ms.trail--;
      bPart('core', _bp.copy(pos), _bv.set(0, 0, 0), .12, .9, 1.8, 0, 1);
      bPart('smoke', _bp.copy(pos).add(_bv.set((Math.random() - .5) * .4, (Math.random() - .5) * .4, (Math.random() - .5) * .4)), _bv.set((Math.random() - .5) * .6, .4, (Math.random() - .5) * .6), 2.2 + Math.random() * 1.4, 1.1, 3.8, [.34, .32, .3], .48);
    }
    if (k >= 1) { raid.done.add(ms.i); scene.remove(ms.m); missiles.splice(i, 1); raidBoom(ms.b); }
  }
  if (!raid.quiet) for (let i = 0; i < pl.targets.length; i++) if (!raid.done.has(i) && rel > pl.targets[i].hit + .3 && rel < 14) { raid.done.add(i); raidBoom(pl.targets[i].P); }
  if (pl.collapse) collapseUpdate(pl.collapse, rel, dt, t);   // a frame lost the missile: the blast still lands
  for (const h of raid.hunts) if (!raid.done.has(h.key) && rel > h.hit + .3 && rel < h.hit + 3) { raid.done.add(h.key); raidBoom(h.P); }
}

/* ---------- supply drop: after every air raid a crate parachutes into the streets; the first to reach it gets a boost ---------- */
const DROP = { every: 180000, offset: 100000 }, PRIZE = [{ k: 'minigun', name: '미니건', w: 4, col: [7, 3, .6] }, { k: 'flame', name: '화염방사기', w: 5, col: [7, 1, .4] }, { k: 'armor', name: '방어구 +30', w: -1, col: [1.2, 2.8, 7] }];
const drop = { c: null, P: null, obj: null, claimed: false, landed: false, smk: null, told: false, prize: PRIZE[0] };
function makeCrate() {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x4d5a2e, roughness: .85 }), gold = new THREE.MeshStandardMaterial({ color: 0xd9a21c, roughness: .55, metalness: .3 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, .9, 1.2), wood); box.position.y = .45; box.castShadow = true; g.add(box); g.userData.boxParts = [box];
  for (const y of [.2, .7]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.24, .1, 1.24), gold); b.position.y = y; g.add(b); g.userData.boxParts.push(b); }
  const chute = new THREE.Group(), canopy = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: .9, side: THREE.DoubleSide }));
  canopy.position.y = 6.2; canopy.scale.y = .55; canopy.castShadow = true; chute.add(canopy);
  const lm = new THREE.LineBasicMaterial({ color: 0x2a2a2a }); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; chute.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a) * 2.6, 6.4, Math.sin(a) * 2.6), new THREE.Vector3(0, .95, 0)]), lm)); }
  g.add(chute); g.userData.chute = chute;
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(7, 1, .5), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); fl.scale.setScalar(2.4); fl.position.set(.85, 1.3, .7); g.add(fl); g.userData.flare = fl;
  g.visible = false; scene.add(g); useCrateModel(g); return g;
}
function dropUpdate(t) {
  const wall = wallNow(), c = Math.floor((wall - DROP.offset) / DROP.every), rel = (wall - (c * DROP.every + DROP.offset)) / 1000 + 16;   // rel 16..28: falling, then it waits on the ground
  if (!drop.obj) drop.obj = makeCrate();
  if (drop.c !== c) {
    // open sky over the avenue or a cross street: nothing overhead, nothing in the way
    let h = hashStr(code + '|drop|' + c), px = 0, pz = 0; if (drop.smk) { drop.smk.removeFromParent(); drop.smk = null; }
    const Bd = W.bound, rn = () => (h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0, (h % 100000) / 100000);
    for (let k = 0; k < 40; k++) {
      const onX = rn() < .6; px = onX ? (rn() - .5) * 14 : Bd.x0 + 10 + rn() * (Bd.x1 - Bd.x0 - 20); pz = onX ? Bd.z0 + 15 + rn() * (Bd.z1 - Bd.z0 - 30) : [-62, 40][rn() < .5 ? 0 : 1] + (rn() - .5) * 6;
      if (!W.boxes.some(b => b.t > .3 && px > b.x0 - 1.2 && px < b.x1 + 1.2 && pz > b.z0 - 1.2 && pz < b.z1 + 1.2) && !W.cars.some(q => Math.hypot(q.x - px, q.z - pz) < 4)) break;
    }
    Object.assign(drop, { c, P: new THREE.Vector3(px, H(px, pz), pz), claimed: false, landed: false, told: false, prize: PRIZE[hashStr(code + '|prize|' + c) % PRIZE.length] });
    drop.obj.userData.flare.material.color.setRGB(...drop.prize.col);
  }
  const o = drop.obj, live = playing && rel > 16 && rel < 190 && !drop.claimed;
  o.visible = live; if (!live) { if (drop.smk) { drop.smk.removeFromParent(); drop.smk = null; } return; }
  if (!drop.told) { drop.told = true; feed('보급품이 떨어지고 있어요 · 미니건·화염방사기·방어구 중 하나 · 미니맵 노란 상자', 'k'); tone(880, .12, .08, 'triangle'); tone(1175, .18, .08, 'triangle', 0, 0, .12); }
  const fall = clamp((rel - 16) / 12, 0, 1), sw = 1 - fall;
  o.position.set(drop.P.x + Math.sin(rel * .7) * sw * 3, drop.P.y + sw * 110, drop.P.z + Math.cos(rel * .5) * sw * 2); o.rotation.y = rel * .25 * sw; o.rotation.z = Math.sin(rel * 1.3) * .08 * sw;
  o.userData.chute.visible = fall < 1; o.userData.flare.material.opacity = .55 + .45 * Math.sin(t / 80);
  if (fall >= 1 && !drop.landed) { drop.landed = true; play(R5('imp_wood', 3), { p: drop.P, ref: 12, vol: 1, rate: .7 }); burst(drop.P.clone().setY(drop.P.y + .3), 8, 0x8f8a82, 2.5, .6, 1);
    if (world.war.fx) { drop.smk = world.war.fx('smoke', [[drop.P.x + .8, drop.P.y + .5, drop.P.z + .8, .55]]); scene.add(drop.smk); } }
  if (drop.landed && me.alive && !me.car && Math.hypot(me.x - drop.P.x, me.z - drop.P.z) < 1.7 && Math.abs(me.y - drop.P.y) < 2) {
    drop.claimed = true; me.ad = drop.c; const pz = drop.prize;
    if (pz.w >= 0) { me.ammos[pz.w] = WEAPONS[pz.w].mag; if (me.w === pz.w) me.ammo = me.ammos[pz.w]; else setWeapon(pz.w); announce(pz.name, '탄약이 떨어지면 사라져요 · 6번으로 다시 들기', 'red'); }
    else { me.armor = 50; me.boost = Math.min(100, (me.boost || 0) + 40); announce('3레벨 방탄복 + 부스트', '피해를 50만큼 막고 체력을 지속 회복해요', 'gold'); }
    play('f_metalLatch', { vol: .8 }); play('f_clothBelt', { vol: .6 });
  }
}

/* ---------- health packs: scattered along the sidewalks and alleys, +50 HP, back 30 s after someone takes one ---------- */
const HEAL = 50, HEAL_BACK = 30000, heals = [], myHeals = [];
(() => {
  const crossTex = tex(64, (x, s) => { x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, s, s); x.fillStyle = '#d8231b'; x.fillRect(s * .38, s * .14, s * .24, s * .72); x.fillRect(s * .14, s * .38, s * .72, s * .24); });
  const geo = new THREE.BoxGeometry(.62, .42, .62), mat = new THREE.MeshStandardMaterial({ map: crossTex, roughness: .5, emissive: 0xffffff, emissiveMap: crossTex, emissiveIntensity: .25 });
  const seen = [];
  for (const [i, sp] of W.spawns.entries()) {
    const x = sp[0] + (i % 2 ? 3.5 : -3.5) * 0, z = sp[1] + (i % 2 ? 9 : -9); if (heals.length >= 14 || i % 2 && W.spawns.length > 20) continue;
    if (W.boxes.some(b => b.t > .3 && b.b < 2 && x > b.x0 - .8 && x < b.x1 + .8 && z > b.z0 - .8 && z < b.z1 + .8) || seen.some(q => Math.hypot(q[0] - x, q[1] - z) < 14)) continue;
    seen.push([x, z]); const y = groundAt(x, z, 3), m = new THREE.Mesh(geo, mat); m.castShadow = true; m.position.set(x, y + .55, z); scene.add(m);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(.5, 2.2, .9), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .5 })); glow.scale.setScalar(1.6); glow.position.copy(m.position); scene.add(glow);
    heals.push({ id: heals.length, x, y, z, m, glow, taken: 0 });
  }
})();
/* the pickups' models (Quaternius, CC0, via Poly Pizza): one mesh each, scaled to size and centred; until they load, the boxes stand in */
function pickupModel(url, size, bottom) {
  return new Promise(res => new GLTFLoader().load(url, gl => {
    let mesh = null; gl.scene.updateMatrixWorld(true); gl.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; }); if (!mesh) return res(null);
    const g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); g.computeBoundingBox(); const b = g.boundingBox, sz = new THREE.Vector3(); b.getSize(sz);
    const k = size / Math.max(sz.x, sz.y, sz.z), c = new THREE.Vector3(); b.getCenter(c); g.translate(-c.x, bottom ? -b.min.y : -c.y, -c.z); g.scale(k, k, k); g.computeVertexNormals();
    const m = mesh.material; if (m.map) m.map.anisotropy = 4; res({ g, m });
  }, undefined, () => res(null)));
}
pickupModel('a/heal.json', .78, false).then(r => { if (!r) return; r.m.emissive = new THREE.Color(.6, 1, .7); r.m.emissiveMap = r.m.map; r.m.emissiveIntensity = .18; for (const h of heals) { h.m.geometry = r.g; h.m.material = r.m; } });
let crateModel = null; pickupModel('a/crate.json', 1.45, true).then(r => { crateModel = r; if (r && drop.obj) useCrateModel(drop.obj); });
function useCrateModel(g) { const u = g.userData; if (!crateModel || u.model) return; if (u.flare) { u.flare.position.set(.62, 1.2, .5); u.flare.scale.setScalar(1.7); } for (const o of u.boxParts) o.visible = false; const m = new THREE.Mesh(crateModel.g, crateModel.m); m.castShadow = m.receiveShadow = true; g.add(m); u.model = m; }
function healsUpdate(t) {
  const W2 = wallNow();
  for (const h of heals) {
    if (h.taken && W2 - h.taken > HEAL_BACK) h.taken = 0;
    const on = !h.taken; h.m.visible = h.glow.visible = on; if (!on) continue;
    h.m.rotation.y = t / 700 + h.id; h.m.position.y = h.y + .55 + Math.sin(t / 380 + h.id) * .08; h.glow.material.opacity = .35 + .15 * Math.sin(t / 300 + h.id);
    if (playing && me.alive && !me.car && me.hp < 100 && Math.hypot(me.x - h.x, me.z - h.z) < 1.1 && Math.abs(me.y - h.y) < 1.8) {
      h.taken = W2; myHeals.push([h.id, W2]); if (myHeals.length > 30) myHeals.shift();
      const add = Math.min(HEAL, 100 - me.hp); me.hp = Math.min(100, me.hp + HEAL); feed('체력 +' + Math.round(add), 'k');
      play('f_cloth2', { vol: .8 }); tone(660, .1, .07, 'sine'); tone(990, .16, .07, 'sine', 0, 0, .08); tone(1320, .2, .05, 'sine', 0, 0, .16);
      const v = $('vig'); if (v) { v.style.transition = 'none'; v.style.boxShadow = 'inset 0 0 140px rgba(60,255,140,.45)'; v.style.opacity = 1; setTimeout(() => { v.style.transition = 'opacity .6s'; v.style.opacity = 0; setTimeout(() => { v.style.boxShadow = ''; }, 650); }, 120); }
    }
  }
}

// war ambience: distant artillery and the crackle of nearby fires
let boomT = 0, gunT = 0, fireT = 0, ambV = null, fireV = null;
const boomFlash = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(6, 3.2, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); boomFlash.visible = false; scene.add(boomFlash);
// artillery beyond the city: orange flashes on the horizon, their rumble arriving seconds later
const SF = { i: 0, q: [], add: 0, lt: 0, last: -1 }; let artT = 4000;
function skyFlash(x, z, k, at) { const dx = x - cam.position.x, dz = z - cam.position.z, L = Math.hypot(dx, dz) || 1; if (!Number.isFinite(dx / L + dz / L + k)) return; SF.q.push([at, dx / L, dz / L, k]); }
function skyFx(t, dt) {
  for (let i = SF.q.length - 1; i >= 0; i--) { const e = SF.q[i]; if (t >= e[0]) { SF.i = Math.max(SF.i, e[3]); skyU.uFD.value.set(e[1], 0, e[2]); SF.q.splice(i, 1); } }
  SF.i *= Math.exp(-dt * 8); if (SF.i < .01) SF.i = 0; skyU.uFI.value = SF.i * (.8 + Math.random() * .2);
  if (Math.abs(hemi.intensity - SF.last) > 1e-6) SF.add = 0; hemi.intensity -= SF.add; SF.add = SF.i * .16 * skyU.uNight.value; hemi.intensity += SF.add; SF.last = hemi.intensity;
}
// anti-aircraft guns on the skyline hosing tracer streams into the sky: one draw call, positions updated in place
const AA = (() => {
  const N = 72, pos = new Float32Array(N * 6).fill(-2000), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  const mesh = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(4.5, 1.8, .55), transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 2; scene.add(mesh);
  const rs = Array.from({ length: N }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, l: 0 }));
  const guns = [[-210, -330], [270, -230], [-310, 200], [200, 410], [40, -530], [-90, 470]].map(([x, z]) => ({ x, z, on: 0, next: 1500 + Math.random() * 9000, fireT: 0, az: 0, el: 1, sw: 0, rate: 90 }));
  return { update(t, dt) {
    const lim = Q === QUAL.low ? 24 : Q === QUAL.mid ? 48 : N;
    for (const G of guns) {
      if (t > G.next) { if (G.on) { G.on = 0; G.next = t + 3500 + Math.random() * 10000; } else { G.on = 1; G.next = t + 1200 + Math.random() * 3800; G.az = Math.random() * 6.283; G.el = .75 + Math.random() * .5; G.sw = (Math.random() - .5) * .6; G.rate = 70 + Math.random() * 70; } }
      if (G.on && t > G.fireT) { G.fireT = t + G.rate; G.az += G.sw * G.rate / 1000; let j = -1; for (let i = 0; i < lim; i++) if (!rs[i].on) { j = i; break; }
        if (j >= 0) { const r = rs[j], el = G.el + (Math.random() - .5) * .06, az = G.az + (Math.random() - .5) * .06, v = 190 + Math.random() * 30; r.on = true; r.x = G.x; r.y = 4; r.z = G.z; r.vx = Math.cos(el) * Math.cos(az) * v; r.vy = Math.sin(el) * v; r.vz = Math.cos(el) * Math.sin(az) * v; r.l = 2.2 + Math.random() * .9; } }
    }
    for (let i = 0; i < N; i++) { const r = rs[i], o = i * 6;
      if (r.on && i < lim) { r.l -= dt; if (r.l > 0) { r.vy -= 9.8 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; pos[o] = r.x; pos[o + 1] = r.y; pos[o + 2] = r.z; pos[o + 3] = r.x - r.vx * .035; pos[o + 4] = r.y - r.vy * .035; pos[o + 5] = r.z - r.vz * .035; continue; } }
      r.on = false; if (pos[o + 1] !== -2000) { pos[o] = pos[o + 3] = 0; pos[o + 1] = pos[o + 4] = -2000; pos[o + 2] = pos[o + 5] = 0; } }
    g.attributes.position.needsUpdate = true;
  } };
})();
function warSounds(t) {
  const war = world.war; if (!war) return;
  { const wdt = Math.min(.1, Math.max(0, (t - (SF.lt || t)) / 1000)); SF.lt = t; skyFx(t, wdt); AA.update(t, wdt);
    if (t > artT) { artT = t + 2200 + Math.random() * 6500; const a = Math.random() * 6.283, fx = cam.position.x + Math.cos(a) * 700, fz = cam.position.z + Math.sin(a) * 700, n = 1 + (Math.random() * 3 | 0);
      for (let i = 0; i < n; i++) skyFlash(fx + (Math.random() - .5) * 140, fz + (Math.random() - .5) * 140, .3 + Math.random() * .5, t + i * (110 + Math.random() * 380));
      if (AC && BUF.x_exp_far1) play(['x_exp_far1', 'x_exp_far2', 'x_exp_far3'], { pan: panOf(fx, fz), vol: .13 + Math.random() * .14, lp: 380 + Math.random() * 420, rate: .72 + Math.random() * .16, delay: 1.8 + Math.random() * 2.2, jit: .1 }); } }
  if (boomFlash.visible) { const k = (t - boomFlash.userData.t) / 700; boomFlash.material.opacity = Math.max(0, .35 * (1 - k)); if (k > 1) boomFlash.visible = false; }
  if (t > boomT) {
    boomT = t + 6000 + Math.random() * 12000; const f = war.far[(Math.random() * war.far.length) | 0];
    if (f) { boomFlash.position.set(f[0], 6 + Math.random() * 10, f[2]); boomFlash.scale.setScalar(40 + Math.random() * 25); boomFlash.visible = true; boomFlash.material.opacity = .35; boomFlash.userData.t = t; skyFlash(f[0], f[2], .9 + Math.random() * .3, t);
      const d = Math.hypot(f[0] - cam.position.x, f[2] - cam.position.z), pan = panOf(f[0], f[2]), dl = d / 340;
      if (AC) { if (BUF.x_exp_far1) play(['x_exp_far1', 'x_exp_far2', 'x_exp_far3'], { pan, vol: .55 + Math.random() * .35, delay: Math.min(dl, 1.5), jit: .15 }); else noiseHit(.55, 140, 2.6, pan, 'lowpass', dl); } }
  }
  if (!AC) return;
  // a battle that never stops somewhere in the city: an ambience bed and bursts of far-off gunfire
  if (!ambV && BUF.x_war_loop) { ambV = voice('x_war_loop'); if (ambV) ambV.set(.16, 0, 6000); }
  if (t > gunT && BUF.x_gun_far1) { gunT = t + 1800 + Math.random() * 6000; const pan = Math.random() * 1.8 - .9; play(['x_gun_far1', 'x_gun_far2', 'x_gun_far3', 'x_gun_far4'], { pan, vol: .12 + Math.random() * .22, lp: 1500 + Math.random() * 5000, rate: .9 + Math.random() * .2, jit: .05 });
    if (Math.random() < .35) play(['x_gun_far1', 'x_gun_far2', 'x_gun_far3'], { pan: pan * .8, vol: .08 + Math.random() * .12, lp: 1200 + Math.random() * 2500, delay: .4 + Math.random() * 1.2 }); }
  // fire: the nearest burning thing roars and crackles when you walk up to it
  if (t > fireT) { fireT = t + 150; let best = null, bd = 24; for (const f of war.fires) { const d = Math.hypot(f[0] - cam.position.x, f[1] - cam.position.y, f[2] - cam.position.z); if (d < bd) { bd = d; best = f; } }
    if (best && !fireV) fireV = voice('x_fire_loop'); if (fireV) fireV.set(best ? clamp(1 - bd / 24, 0, 1) ** 1.6 * (.9 + best[3] * .3) : 0, best ? panOf(best[0], best[2]) * Math.min(1, bd / 3) : 0, best ? 2500 + 15000 * clamp(1 - bd / 20, 0, 1) : 2500); }
}

/* ---------- networking ---------- */
function sendState() {
  if (!Rm) return; const r2 = v => Math.round(v * 100) / 100, WP = WEAPONS[me.w];
  // the room keeps at most 4 KiB of presence per player and silently refuses more (then nobody sees you): keep it small
  const P = { v: 1, tt: Math.round(now()) % 1e7, n: myName, c: myColor, p: [r2(me.x), r2(me.y), r2(me.z)], r: [r2(me.yaw), r2(me.pitch)], hp: Math.round(me.hp), al: me.alive ? 1 : 0, d: me.d, kb: me.kb || '', k: me.k, sh: me.sh, sd: me.sd, ht: Object.entries(me.ht).slice(-16), rd: me.rd, w: me.w,
    dv: me.car ? me.car.i : -1, cs: me.car ? [r2(me.car.x), r2(me.car.z), Math.round(me.car.yaw * 1000) / 1000, r2(me.car.v)] : 0, cm: Object.entries(me.moved).slice(-8), cd: Object.entries(me.cd), tm: me.tm, ml: me.ml, gr: me.gr, st: me.st, sp: me.sprint ? 1 : 0, bn: me.burnT > now() ? 1 : 0, j: me.ground || me.swim ? 0 : 1, sw: me.swim ? 1 : 0, a: ads && adsK > .8 ? 1 : 0, rl: me.reload > 0 ? r2(1 - me.reload / WP.reload) : -1, dc: me.dc, pr: me.prot > 0 ? 1 : 0, fl: me.fl && now() - me.fl < 200 ? 1 : 0, vt: me.vault ? Math.round(Math.min(1, me.vault.t / me.vault.dur) * 100) : 0, pg: me.pg && wallNow() - me.pg[5] < 6000 ? [...me.pg.slice(0, 5), Math.round((wallNow() - me.pg[5]) / 1000)] : 0, ps: me.ride ? me.ride.c.i : -1, se: me.ride ? me.ride.seat : 0, hl: myHeals.filter(e => wallNow() - e[1] < HEAL_BACK).slice(-8).map(e => [e[0], Math.round((wallNow() - e[1]) / 1000)]), ks: me.ks || 0, hn: me.hn || 0, ad: me.ad || 0, bk: myBreaks.filter(b => wallNow() - b[1] < 85000).slice(-12).map(e => [e[0], Math.round((wallNow() - e[1]) / 1000)]) };
  let js = JSON.stringify(P);
  for (const [k, n] of [['bk', 4], ['hl', 3], ['ht', 8], ['cm', 3], ['gr', 2], ['cd', 6], ['ht', 3], ['bk', 0], ['hl', 0]]) { if (js.length < 3500) break; if (Array.isArray(P[k])) { P[k] = P[k].slice(-n); js = JSON.stringify(P); } }
  Rm.presence(P).catch(e => { if (!sendState.warned) { sendState.warned = true; console.warn('presence refused', js.length, e && e.message); } });
}
const gone = [0, 0];
function teamScores() {
  const s = [gone[0], gone[1]];
  if (me.tm >= 0) s[me.tm] += me.k;
  for (const r of remotes.values()) if (r.tm >= 0) s[r.tm] += r.k || 0;
  for (const b of activeBots()) if (b.tm >= 0) s[b.tm] += b.k || 0;
  return s;
}
// Keep the teams even: when one side has two or more players more, the bigger side's lowest scorers move over.
// Every client works out the same list (ordered by kills, then id), so exactly the right players switch.
function balanceTeams() {
  if (me.tm < 0 || roundOver || now() - (balanceTeams.t || 0) < 1000 || now() - (me.tmT || 0) < 6000) return; balanceTeams.t = now();
  const all = [{ id: myPeer || myUid, tm: me.tm, k: me.k || 0, me: true }]; for (const r of remotes.values()) if (r.tm >= 0) all.push({ id: r.peer, tm: r.tm, k: r.k || 0 });
  const n = [0, 0]; for (const q of all) n[q.tm]++; const big = n[0] - n[1] >= 2 ? 0 : n[1] - n[0] >= 2 ? 1 : -1;
  if (big < 0 || me.tm !== big) return;
  const movers = all.filter(q => q.tm === big).sort((a, b) => a.k - b.k || (a.id < b.id ? -1 : 1)).slice(0, Math.floor((n[big] - n[1 - big]) / 2));
  if (!movers.some(q => q.me) || (me.k || 0) > 3) return;
  me.tm = 1 - big; me.tmT = now(); if (meAv) meAv.userData.setTeam(TEAMC[me.tm]);
  feed('팀 균형 · ' + TEAMN[me.tm] + '팀으로 옮겼어요', 'k'); tone(740, .12, .08, 'triangle'); tone(988, .12, .06, 'triangle', 0, 0, .1); sendState();
}
function pickTeam() {
  const n = [0, 0]; for (const r of remotes.values()) if (r.tm >= 0) n[r.tm]++;
  me.tm = n[0] <= n[1] ? 0 : 1; me.tmT = now(); if (meAv) meAv.userData.setTeam(TEAMC[me.tm]);
  feed(TEAMN[me.tm] + '팀에 배치됐어요', 'k'); tone(740, .12, .08, 'triangle');
}
// Snapshot interpolation: each update goes into a short buffer stamped with the sender's clock (mapped onto ours),
// and remotes are drawn a little in the past, between two real updates, so their motion stays even however packets arrive.
const RS = { x: 0, y: 0, z: 0, yaw: 0 };
function remotePush(r, q) {
  const tn = now(); let ts = tn; const tt = num(q.tt, -1);
  if (tt >= 0) { const off = tn - tt; if (r.off === undefined || Math.abs(off - r.off) > 4000) { r.off = off; if (r.buf) r.buf.length = 0; } else if (off < r.off) r.off = off; else r.off += (off - r.off) * .01; ts = tt + r.off; r.jit = (r.jit || 0) + ((tn - ts) - (r.jit || 0)) * .1; }
  const b = r.buf || (r.buf = []), lb = b[b.length - 1];
  if (lb) { if (ts <= lb.t) return; const gap = ts - lb.t; if (gap < 1500) r.iv = r.iv ? r.iv + (gap - r.iv) * .1 : gap; if (gap >= 1500 || Math.hypot(r.tx - lb.x, r.tz - lb.z) > 10) b.length = 0; }
  b.push({ t: ts, x: r.tx, y: r.ty, z: r.tz, yaw: r.tyaw }); if (b.length > 30) b.shift();
}
function remoteSample(r, tn) {
  const b = r.buf; if (!b || !b.length) return false;
  const iv = clamp(r.iv || 50, 16, 400), rt = tn - clamp(iv * 1.25 + (r.jit || 0) * 1.5 + 12, 60, 240);
  while (b.length > 2 && b[1].t < rt - 250) b.shift();
  const n = b.length, a = b[n - 1];
  if (rt >= a.t || n === 1) { RS.x = a.x; RS.y = a.y; RS.z = a.z; RS.yaw = a.yaw; const p = b[n - 2];
    if (p && rt > a.t) { const span = Math.max(a.t - p.t, 16), ex = Math.min(rt - a.t, 120) / span; if (Math.hypot(a.x - p.x, a.z - p.z) / span < .02) { RS.x += (a.x - p.x) * ex; RS.y += (a.y - p.y) * ex; RS.z += (a.z - p.z) * ex; } }
    return true; }
  if (rt <= b[0].t) { const f = b[0]; RS.x = f.x; RS.y = f.y; RS.z = f.z; RS.yaw = f.yaw; return true; }
  let i = n - 1; while (i > 1 && b[i - 1].t > rt) i--;
  const p = b[i - 1], q = b[i], f = (rt - p.t) / Math.max(q.t - p.t, 1);
  RS.x = p.x + (q.x - p.x) * f; RS.y = p.y + (q.y - p.y) * f; RS.z = p.z + (q.z - p.z) * f;
  let dy = q.yaw - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); RS.yaw = p.yaw + dy * f; return true;
}
function processRoom() {
  if (!Rm) return; if (me.tm < 0 && Rm.joinedAt && now() - Rm.joinedAt > 1200) pickTeam(); else if (me.tm >= 0 && Rm.joinedAt && now() - Rm.joinedAt > 4000) balanceTeams(); const ps = Rm.peers(), seen = new Set(); const mine = ps.find(p => p.sameTab); if (mine) myPeer = mine.peer;
  for (const p of ps) {
    if (p.sameTab || p.kind !== 'viewer') continue; const q = p.presence; if (!q || q.v !== 1) continue; seen.add(p.peer);
    let r = remotes.get(p.peer);
    if (!r) { r = { peer: p.peer, av: null, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, yaw: 0, tyaw: 0, pitch: 0, hp: 100, al: true, name: '', col: '', ping: 0, k: 0, d: 0, q: null, vx: 0, vz: 0, stepAcc: 0, st: 0, rel: -1, hitT: -1e9, dieT: 0, dk: 'd_f', glint: 0, pr: 0 }; remotes.set(p.peer, r); }
    if (r.q === q) continue; const first = !r.q; r.q = q;
    const P = Array.isArray(q.p) ? q.p.map(v => num(v)) : [0, 0, 0]; r.tx = clamp(P[0], -HALF, HALF); r.ty = clamp(P[1], -50, 200); r.tz = clamp(P[2], -HALF, HALF);
    const Rr = Array.isArray(q.r) ? q.r : []; r.tyaw = num(Rr[0]); r.pitch = clamp(num(Rr[1]), -1.6, 1.6); remotePush(r, q);
    r.tm = clamp(num(q.tm, -1) | 0, -1, 1); const name = String(q.n || '상대').slice(0, 12), col = teamCol(r.tm), hp = clamp(num(q.hp, 100), 0, 100), al = !!q.al, pr = num(q.pr) ? 1 : 0;
    if (first) { r.av = avatar(col); r.x = r.tx; r.y = r.ty; r.z = r.tz; r.yaw = r.tyaw; r.col = col; r.hp = hp; feed(name + ' 입장!' + (r.tm >= 0 ? ' · ' + TEAMN[r.tm] + '팀' : ''), 'k'); tone(660, .15, .1, 'triangle'); }
    if (al && r.al && hp < r.hp) r.hitT = now();
    if (name !== r.name || hp !== r.hp || col !== r.col || pr !== r.pr) { r.name = name; r.hp = hp; r.pr = pr; if (col !== r.col) { r.col = col; r.av.userData.setTeam(col); } setTag(r.av.userData.tag, pr ? name + ' · 보호' : name, hp, col); }
    if (!r.al && al && r.av && r.av.userData.setHelmet) r.av.userData.setHelmet(true);
    if (r.al && !al) { bloodPool(r.x, r.y, r.z); r.dieT = now(); r.dk = DEATHS[clamp(num(q.dc) | 0, 0, DEATHS.length - 1)]; if (r.dk === 'd_fh') popHelmet(r.av, r.x, r.y + 1.65, r.z, null); play('v_die1', { p: tmp.set(r.x, r.y + 1.5, r.z), ref: 6, sos: true, vol: .9 }); }
    if (Array.isArray(q.bk) && W.breaks) for (const e of q.bk) { if (!Array.isArray(e)) continue; const rec = W.breaks[num(e[0]) | 0], wl = num(e[1]) > 1e11 ? num(e[1]) : wallNow() - num(e[1]) * 1000; if (rec && !rec.broken && wallNow() - wl < 85000) breakProp(rec, null, 8, wl); }
    const ks = num(q.ks); if (r.lastKs === undefined) r.lastKs = ks; else if (ks !== r.lastKs) { if (ks > r.lastKs && STREAK[ks] && ks >= 5) feed(name + ' · ' + STREAK[ks][0] + ' (' + ks + '연속 킬)', mate(r) ? 'k' : 'x'); r.lastKs = ks; }
    if (Array.isArray(q.hl)) for (const e of q.hl) { if (!Array.isArray(e)) continue; const h = heals[num(e[0]) | 0], wl = num(e[1]) > 1e11 ? num(e[1]) : wallNow() - num(e[1]) * 1000; if (h && wl > h.taken && wallNow() - wl < HEAL_BACK) h.taken = wl; }
    if (Array.isArray(q.pg) && mate(r) && (num(q.pg[5]) > 1e11 ? wallNow() - num(q.pg[5]) : num(q.pg[5]) * 1000) < 6000) addPing(p.peer + ':' + num(q.pg[0]), num(q.pg[1]), num(q.pg[2]), num(q.pg[3]), num(q.pg[4]), name);
    const hn = num(q.hn); if (r.lastHn === undefined) r.lastHn = hn; else if (hn > r.lastHn) { r.lastHn = hn; horn(r.x, r.z); }
    if (num(q.ad) && num(q.ad) === drop.c && !drop.claimed && drop.landed) { drop.claimed = true; feed(name + '님이 보급품(' + drop.prize.name + ')을 챙겼어요', 'x'); }
    r.vault = num(q.vt) / 100; r.burn = num(q.bn) === 1;
    r.al = al; r.k = num(q.k); r.w = clamp(num(q.w) | 0, 0, WEAPONS.length - 1); r.av.userData.setWeapon(r.w);
    const ml = num(q.ml); if (r.lastMl === undefined) r.lastMl = ml; else if (ml > r.lastMl) { r.lastMl = ml; noiseHit(.2 * clamp(1 - Math.hypot(r.x - me.x, r.z - me.z) / 25, 0, 1), 1400, .16, panOf(r.x, r.z), 'bandpass'); }
    if (Array.isArray(q.gr)) { const ids = q.gr.map(e => Array.isArray(e) ? num(e[0]) : 0), mx = Math.max(0, ...ids);
      if (r.lastNade === undefined) r.lastNade = mx;
      else for (const e of q.gr) { if (!Array.isArray(e) || (e.length !== 7 && e.length !== 8)) continue; const id = num(e[0]); if (id <= r.lastNade) continue; const v = e.slice(1).map(x => num(x, NaN)); if (!v.every(Number.isFinite)) continue;
        const rf = v.length > 6 ? v[6] : 2.6, smk = rf < 0;
        spawnNade(new THREE.Vector3(clamp(v[0], -HALF, HALF), clamp(v[1], -5, 150), clamp(v[2], -HALF, HALF)), new THREE.Vector3(clamp(v[3], -40, 40), clamp(v[4], -40, 40), clamp(v[5], -40, 40)), r, clamp(Math.abs(rf), 0, NADE_FUSE), smk); }
      r.lastNade = Math.max(r.lastNade, mx); }
    r.st = clamp(num(q.st) | 0, 0, 2); r.sprint = !!num(q.sp); r.air = !!num(q.j); r.swim = !!num(q.sw); r.ads = !!num(q.a);
    const rl = num(q.rl, -1); if (rl >= 0 && r.rel < 0 && al) reloadAt(r.w, tmp.set(r.x, r.y + 1, r.z), false); r.rel = rl >= 0 ? clamp(rl, 0, 1) : -1;
    const ht = Array.isArray(q.ht) ? q.ht : []; let cum = 0; for (const e of ht) if (Array.isArray(e) && e[0] === myPeer) cum = num(e[1]);
    if (myPeer) { if (r.lastHit === undefined) r.lastHit = cum; else if (cum > r.lastHit) { const dd = Math.min(cum - r.lastHit, 150); r.lastHit = cum; if (me.alive && playing && !roundOver) { hurt(dd, r); if (r.w === 5) ignite(r); } } }
    const sh = num(q.sh); if (r.lastSh === undefined) r.lastSh = sh; else if (sh > r.lastSh) { r.lastSh = sh; remoteShot(r, q.sd); }
    const d = num(q.d); if (r.lastD === undefined) r.lastD = d; else if (d > r.lastD) { r.lastD = d; if (q.kb && q.kb === myPeer) { if (mate(r)) feed('팀킬: ' + r.name, 'x'); else { me.k++; feed(r.name + ' 처치!', 'k'); killFx(r.name); } } else feed(r.name + ' 쓰러짐', 'x'); } else if (d < r.lastD) r.lastD = d;
    r.d = d; const rd = num(q.rd); if (rd > me.rd) newRound(rd);
    // the opponent's car: who drives which, where it is; and where they left the cars they drove
    const dv = num(q.dv, -1) | 0, oc = W.cars[r.dv];
    if (r.dv !== dv && oc && oc.driver === r.peer) { oc.driver = null; setDriven(oc, false); oc.v = 0; }
    r.cd = {}; if (Array.isArray(q.cd)) for (const e of q.cd) if (Array.isArray(e)) { const i = num(e[0], -1) | 0; if (W.cars[i]) r.cd[i] = clamp(num(e[1]), 0, 1e5); }
    r.dv = dv; const rc = W.cars[dv];
    if (rc && rc.obj && rc !== me.car && !rc.dead) { const cs = Array.isArray(q.cs) ? q.cs : []; if (rc.driver !== r.peer) { rc.driver = r.peer; setDriven(rc, true); rc.x = num(cs[0], rc.x); rc.z = num(cs[1], rc.z); rc.yaw = num(cs[2], rc.yaw); }
      rc.tx = num(cs[0], rc.x); rc.tz = num(cs[1], rc.z); rc.tyaw = num(cs[2], rc.yaw); const nv = num(cs[3]); if (Math.abs(rc.v || 0) - Math.abs(nv) > 5) { const dd = Math.hypot(rc.x - cam.position.x, rc.z - cam.position.z); if (dd < 90) crashSound((Math.abs(rc.v) - Math.abs(nv)) / 12, panOf(rc.x, rc.z), clamp(1 - dd / 90, 0, 1)); } rc.v = nv; }
    if (Array.isArray(q.cm)) for (const e of q.cm) { const c = W.cars[num(Array.isArray(e) ? e[0] : -1, -1) | 0], v = Array.isArray(e) && Array.isArray(e[1]) ? e[1] : null;
      if (c && c.obj && v && !c.driver && !c.dead && Math.hypot(num(v[0]) - c.x, num(v[1]) - c.z) + Math.abs(num(v[2]) - c.yaw) > .05) { c.x = clamp(num(v[0]), -HALF, HALF); c.z = clamp(num(v[1]), -HALF, HALF); c.yaw = num(v[2]); placeCar(c); } }
  }
  for (const [id, r] of remotes) if (!seen.has(id)) { if (r.tm >= 0) gone[r.tm] += r.k || 0; const oc = W.cars[r.dv]; if (oc && oc.driver === id) { oc.driver = null; setDriven(oc, false); oc.v = 0; } dropAvatar(r.av); remotes.delete(id); feed(r.name + ' 나감', 'x'); }
}
function panOf(x, z) { const dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz) || 1, yw = cam.rotation.y; return clamp((dx * Math.cos(yw) - dz * Math.sin(yw)) / d, -1, 1) * .8; }
function remoteShot(r, sd) {
  r.ping = now(); if (!Array.isArray(sd) || sd.length !== 6) return; const v = sd.map(x => num(x, NaN)); if (!v.every(Number.isFinite)) return;
  r.av.userData.gun().userData.muzzle.getWorldPosition(gp); E.set(v[3], v[4], v[5]); if (E.distanceTo(gp) > 440) return;
  Dv.subVectors(E, gp).normalize();
  tracer(gp, E); if (!glassAt(E)) { burst(E, 4, 0x9c8a70, 2, .3, .6); if (E.distanceToSquared(cam.position) < 65 * 65) emitSparks(E, Yup, 5, 7.5, 'flint'); }
  const f = remoteFlashes[rfi++ % remoteFlashes.length]; f.s.position.copy(gp); f.s.lookAt(gp.x - Dv.x, gp.y - Dv.y, gp.z - Dv.z); f.s.rotateZ(Math.random() * 6.283); f.s.scale.setScalar(r.w === 7 ? 1.7 : 1.35); f.s.visible = true; f.until = now() + 50;
  if (r.w === 4) r.mgT = now(); shotAt(r.w, gp, r.w ? .8 : 1); if (r.w === 0) boltAt(gp, false);
  // the bullet's path past my head: a supersonic crack when it misses close
  if (me.alive) {
    O.copy(cam.position); Dv.subVectors(E, gp); const L = Dv.length(); Dv.divideScalar(L || 1); const t = clamp(tmp.subVectors(O, gp).dot(Dv), 0, L), cd = tmp.copy(gp).addScaledVector(Dv, t).distanceTo(O);
    if (cd < 3.5 && E.distanceTo(O) > 1.2) { const pan = panOf(E.x, E.z); setTimeout(() => crack(pan), 0); me.shake = Math.max(me.shake, .5); me.supp = Math.min(1, (me.supp || 0) + .45); }
  }
  if (E.distanceTo(cam.position) < 60) { const hit = rayWorld(tmp.copy(E).addScaledVector(Dv.subVectors(E, gp).normalize(), -.3), Dv, .8); if (hit.hit) impact(hit.m, E); }
}
function deathClip(from) {
  if (me.st === 2) return 6; if (me.st === 1) return 5; if (!from) return 4;
  const dx = from.x - me.x, dz = from.z - me.z, a = Math.atan2(dx * Math.cos(me.yaw) - dz * Math.sin(me.yaw), -(dx * Math.sin(me.yaw) + dz * Math.cos(me.yaw)));
  return Math.abs(a) < Math.PI / 3 ? 0 : Math.abs(a) > Math.PI * 2 / 3 ? (Math.random() < .5 ? 1 : 3) : a > 0 ? 2 : 4;
}
// [up, right] per shot of a burst, times the gun's kick: the minigun climbs hard for half a second, then snakes right and left;
// the pistol walks up with a right-leaning zigzag; the rifle jumps up and a little right
function recoilPattern(id, n) {
  if (id === 'ar') return [n < 5 ? 1.15 : n < 14 ? .95 : .82, .55 * Math.sin(n * .42 - .4) * Math.min(1, n / 4) + .12];
  if (id === 'shotgun') return [1.2, (Math.random() - .5) * .35];
  if (id === 'minigun') return [n < 8 ? 1.35 : n < 20 ? .8 : .6, .9 * Math.sin(n * .33 - .6) * Math.min(1, n / 5) + .15];
  if (id === 'pistol') return [n > 3 ? 1.15 : 1, [.2, .35, -.15, .45, .25, -.25, .4, .3][(n - 1) % 8]];
  if (id === 'rifle') return [1, .25];
  return [1, (Math.random() - .5) * .8];
}
/* ---------- on fire: a flamethrower hit sets you burning for 3 s (8 HP/s, the kill goes to whoever lit you); water puts it out.
   Everyone burning (you, other players, practice targets) carries real flames and embers on the body ---------- */
function ignite(r) { if (!me.alive) return; if (!(me.burnT > now())) { play('x_fl_ign', { vol: .5 }); msg('불이 붙었다! 물에 들어가면 꺼져요'); } me.burnT = now() + 3200; me.burnBy = r; }
let burnV = null;
function burnFx(av, on) {
  if (!av || !world.war || !world.war.fx) return; let f = av.userData.burnFx;
  if (!f && !on) return;
  if (!f) { f = new THREE.Group(); f.add(world.war.fx('fire', [[0, .25, 0, .5], [.08, .8, .05, .55], [-.06, 1.3, 0, .42]]), world.war.fx('ember', [[0, 1, 0, .6]])); av.add(f); av.userData.burnFx = f; }
  f.visible = on;
}
function burnUpdate(t, dt) {
  const mine = me.alive && me.burnT > t;
  if (mine && (me.swim || me.wade)) { me.burnT = 0; play(R5('imp_dirt', 3), { vol: .4, rate: 1.4 }); msg('불이 꺼졌다'); }
  else if (mine && t > (me.burnTick || 0)) { me.burnTick = t + 250; const by = me.burnBy && remotes.has(me.burnBy.peer) ? me.burnBy : null; hurt(2, by, '불에 타 죽었다', true); }
  const el = $('burnfx'); if (el) el.style.opacity = me.burnT > t ? (.55 + .3 * Math.sin(t / 70) * Math.sin(t / 43)).toFixed(2) : 0;
  burnFx(meAv, me.burnT > t);
  let loud = me.burnT > t ? .5 : 0;
  for (const r of remotes.values()) { const on = !!r.burn && r.al; burnFx(r.av, on); if (on) loud = Math.max(loud, .5 * 18 / (18 + Math.hypot(r.x - cam.position.x, r.z - cam.position.z))); }
  for (const b of activeBots()) {
    const on = b.al && b.burnT > t; burnFx(b.av, on);
    if (on) {
      if (t > (b.burnTick || 0)) { b.burnTick = t + 250; hitBot(b, 2, b.burnBy || null, '화염', false); }
      loud = Math.max(loud, .5 * 18 / (18 + Math.hypot(b.x - cam.position.x, b.z - cam.position.z)));
    }
  }
  for (const d of dummies) { const on = d.al && d.burnT > t; burnFx(d.av, on); if (on) { if (t > (d.burnTick || 0)) { d.burnTick = t + 250; dummyBurn(d); } loud = Math.max(loud, .5 * 18 / (18 + Math.hypot(d.x - cam.position.x, d.z - cam.position.z))); } }
  if (AC && BUF.x_fire_loop) { if (!burnV && loud > 0) burnV = voice('x_fire_loop'); if (burnV) burnV.set(loud, 0, 16000, .15); }
}
function dummyBurn(t) { t.hp -= 2; t.hitT = now(); if (t.hp <= 0) { bloodPool(t.x, t.y, t.z); t.al = false; t.dieT = now(); t.dk = 'd_f'; t.back = now() + 4000; practiceK++; feed('연습 표적 처치', 'k'); killFx('연습 표적'); } }
function hurt(dd, r, cause, quiet) {
  if (me.prot > 0) return;
  if (me.armor > 0) { const a = Math.min(me.armor, dd); me.armor -= a; dd -= a; if (a > 0) play(R5('imp_metal', 3), { vol: .5, rate: 1.3 }); if (dd <= 0) { me.shake = .5; return; } }
  me.hp = Math.max(0, me.hp - dd); me.hitT = now(); me.hurtFx = Math.min(1, (me.hurtFx || 0) + dd / 60); $('vig').style.opacity = 1; setTimeout(() => $('vig').style.opacity = me.alive ? Math.max(0, (60 - me.hp) / 80) : 1, 220);
  if (!quiet) { play(SET.body, { vol: .9 }); me.shake = 1.2; me.supp = Math.min(1, (me.supp || 0) + .5); }
  if (r) {
    const dx = r.x - me.x, dz = r.z - me.z, c = Math.cos(me.yaw), s = Math.sin(me.yaw), x2 = dx * c - dz * s, y2 = dx * s + dz * c;
    const el = $('ddir'); el.style.transform = `rotate(${Math.atan2(x2, -y2)}rad)`; el.style.opacity = 1; clearTimeout(hurt.t); hurt.t = setTimeout(() => el.style.opacity = 0, 900);
  }
  if (me.hp <= 0) {
    me.alive = false; streak = 0; me.ks = 0; bloodPool(me.x, me.y, me.z); me.d++; me.kb = r ? r.peer : ''; showKillcam(r, cause); me.respawnAt = now() + 4000; ads = false; me.reload = 0; me.dc = deathClip(r); me.dieT = now();
    msg(r ? r.name + '에게 당했다' : cause || '높은 곳에서 떨어졌다'); feed(r ? r.name + '에게 당함' : cause ? '폭발' : '추락', 'x'); play('v_die1', { vol: .8 });
    if (meAv) { meAv.visible = true; meAv.userData.setWeapon(me.w); }
  } else if (dd >= 8) play(SET.hurt, { vol: .55, delay: .05 });
}
function newRound(rd) {
  me.rd = rd; me.k = 0; me.d = 0; gone[0] = gone[1] = 0; roundOver = false; $('banner').classList.add('hide');
  for (const r of remotes.values()) r.lastD = undefined;
  for (const b of bots) { b.k = 0; b.d = 0; resetBotState(b, true); }
  respawn(); if (playing && !locked && !freeLook) $('pause').classList.remove('hide');
}
async function doJoin() {
  if (!roomNS || Rm || joining) return; joining = true;
  try { Rm = await roomNS.join(code); Rm.joinedAt = now(); Rm.onConnection(() => {}, () => { Rm = null; }); sendState(); }
  catch (e) { Rm = null; if (!doJoin.warned) { doJoin.warned = true; feed('방 연결이 잠깐 안 돼요 · 다시 시도 중', 'x'); } if (playing) setTimeout(() => { if (playing && !Rm) doJoin(); }, 4000); }
  joining = false; if (Rm) doJoin.warned = false;
}
async function leaveRoom() { const r = Rm; Rm = null; me.tm = -1; gone[0] = gone[1] = 0; for (const x of remotes.values()) dropAvatar(x.av); remotes.clear(); if (r) try { await r.leave(); } catch (e) {} }

/* ---------- HUD ---------- */
function msg(t) { $('msg').textContent = t; }
function feed(t, cls = '') { const d = document.createElement('div'); d.textContent = t; d.className = cls; const f = $('feed'); f.prepend(d); while (f.children.length > 5) f.lastChild.remove(); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 500); }, 4500); }
function status() {
  const s = $('status'); if (!playing) return;
  if (botsEnabled()) {
    let a = 0, e = 0; for (const b of bots) { if (b.tm === me.tm) a++; else e++; }
    s.textContent = `${TEAMN[me.tm]}팀 분대 시가전 · 아군 ${a + 1}명 vs 적 ${e}명 · 방 코드 「${code}」 (친구 접속 시 실시간 전환)`;
    s.classList.remove('hide');
  } else if (!roomNS) { s.textContent = '혼자 연습 중 · 메뉴에서 AI 시가전을 켤 수 있어요'; s.classList.remove('hide'); }
  else if (!Rm) { s.textContent = '방에 연결 중…'; s.classList.remove('hide'); }
  else if (!remotes.size) { s.textContent = `상대 기다리는 중 · 방 코드 「${code}」 · 표적 연습 중`; s.classList.remove('hide'); }
  else { let a = 0, e = 0; for (const r of remotes.values()) { if (mate(r)) a++; else e++; } s.textContent = me.tm >= 0 ? `${TEAMN[me.tm]}팀 · 아군 ${a + 1}명 · 적 ${e}명` : '팀 배치 중…'; s.classList.remove('hide'); }
}
const mmx = $('mm').getContext('2d'), cmpx = $('comp').getContext('2d');
const COMP_DIRS = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
function drawCompass() {
  const Wd = 440, Ht = 28, cx = Wd / 2, x = cmpx, t = now();
  x.clearRect(0, 0, Wd, Ht);
  // Player yaw: 0 looks toward -Z (North), negative yaw turns clockwise (East is -PI/2 -> bearing 90)
  const lookYaw = (me.car && !carFpv) ? me.yaw : cam.rotation.y;
  const deg = ((-lookYaw * 180 / Math.PI) % 360 + 360) % 360;
  const pxPerDeg = 3.2;
  x.font = '700 11px "Barlow Condensed", sans-serif';
  x.textAlign = 'center';
  const startD = Math.floor((deg - 65) / 15) * 15, endD = Math.ceil((deg + 65) / 15) * 15;
  for (let d = startD; d <= endD; d += 15) {
    const px = cx + (d - deg) * pxPerDeg;
    if (px < 12 || px > Wd - 12) continue;
    const norm = ((d % 360) + 360) % 360, lbl = COMP_DIRS[norm];
    const edgeFade = clamp(1 - Math.abs(px - cx) / (Wd * .48), 0, 1);
    x.globalAlpha = edgeFade;
    x.fillStyle = norm === 0 ? '#ff5a45' : lbl ? '#ffb020' : 'rgba(243,241,236,.55)';
    x.fillRect(px - .5, 0, 1, lbl ? 7 : 4);
    x.fillText(lbl || String(norm), px, 19);
  }
  // Tactical markers on compass: pings, supply drop, and recent enemy gunfire
  const mark = (wx, wz, col, sym) => {
    const brg = ((Math.atan2(wx - me.x, -(wz - me.z)) * 180 / Math.PI) % 360 + 360) % 360;
    let diff = ((brg - deg + 540) % 360) - 180;
    const px = clamp(cx + diff * pxPerDeg, 14, Wd - 14);
    x.globalAlpha = Math.abs(diff) > 68 ? .45 : .95;
    x.fillStyle = col;
    if (sym === 'dot') { x.beginPath(); x.arc(px, 24, 3, 0, 6.29); x.fill(); }
    else { x.font = '700 11px "Barlow Condensed",sans-serif'; x.fillText(sym, px, 26); }
  };
  if (drop.obj && drop.obj.visible && drop.P) mark(drop.P.x, drop.P.z, '#ffd24a', '★');
  for (const p of pings) mark(p.x, p.z, p.k ? '#ff4d3d' : '#ffc531', '◆');
  for (const r of remotes.values()) if (!r.mate && r.al && t - r.ping < 1800) mark(r.x, r.z, '#ff4d3d', 'dot');
  for (const b of activeBots()) if (!b.mate && b.al && t - b.ping < 1800) mark(b.x, b.z, '#ff4d3d', 'dot');
  x.globalAlpha = 1;
  // Center Lubber Triangle
  x.fillStyle = '#ffb020';
  x.beginPath(); x.moveTo(cx, 5); x.lineTo(cx - 3.5, 0); x.lineTo(cx + 3.5, 0); x.fill();
  const card = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];
  hT('compdeg', `${Math.round(deg)}° ${card}`);
}
function drawMap() {
  const Wd = 186, c = Wd / 2, sc = Wd / 184, x = mmx, t = now();
  x.clearRect(0, 0, Wd, Wd); x.save(); x.beginPath(); if (x.roundRect) x.roundRect(0, 0, Wd, Wd, 11); else x.rect(0, 0, Wd, Wd); x.clip();
  x.fillStyle = '#1e2228'; x.fillRect(0, 0, Wd, Wd);
  const mapYaw = (me.car && !carFpv) ? me.yaw : cam.rotation.y;
  x.translate(c, c); x.rotate(mapYaw); x.scale(sc, sc);
  x.drawImage(world.map, -300 - me.x, -300 - me.z, 600, 600);
  // Active tactical smoke clouds
  for (const sm of smokeClouds) {
    x.fillStyle = 'rgba(215,220,226,.38)'; x.beginPath(); x.arc(sm.x - me.x, sm.z - me.z, sm.r, 0, 6.29); x.fill();
  }
  // Drivable vehicles on minimap
  for (const vc of W.cars) if (vc.obj && !vc.dead) {
    x.save(); x.translate(vc.x - me.x, vc.z - me.z); x.rotate(-vc.yaw);
    x.fillStyle = vc === me.car || (me.ride && me.ride.c === vc) ? '#ffb020' : vc.driver ? '#ff6b5a' : 'rgba(220,228,238,.72)';
    x.fillRect(-1.4, -2.5, 2.8, 5);
    x.restore();
  }
  // Remotes & Tactical AI Bots (allies always shown; enemies radar-blip when firing!)
  const drawUnit = u => {
    if (u.mate && u.al) {
      x.fillStyle = u.col || '#3d8bff'; x.beginPath(); x.arc(u.x - me.x, u.z - me.z, 3.3, 0, 6.29); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.65)'; x.lineWidth = 1; x.stroke();
      return;
    }
    const a = 1 - (t - (u.ping || 0)) / 2400;
    if (a > 0 && u.al) {
      x.globalAlpha = a; x.fillStyle = '#ff4d3d'; x.beginPath(); x.arc(u.x - me.x, u.z - me.z, 4.2, 0, 6.29); x.fill();
      x.globalAlpha = a * .4; x.beginPath(); x.arc(u.x - me.x, u.z - me.z, 4.2 + (1 - a) * 13, 0, 6.29); x.strokeStyle = '#ff4d3d'; x.lineWidth = 1.4; x.stroke();
      x.globalAlpha = 1;
    }
  };
  for (const r of remotes.values()) drawUnit(r);
  for (const b of activeBots()) drawUnit(b);
  x.globalAlpha = 1;
  if (!remotes.size && !botsEnabled()) for (const d of dummies) if (d.al) { x.fillStyle = '#cbd2dc'; x.fillRect(d.x - me.x - 2, d.z - me.z - 2, 4, 4); }
  for (const r of rings) if (r.visible) { x.strokeStyle = 'rgba(255,48,32,' + (.5 + .4 * Math.sin(t / 120)) + ')'; x.lineWidth = 2.5 / sc; x.beginPath(); x.arc(r.position.x - me.x, r.position.z - me.z, RAID.R, 0, 6.29); x.stroke(); x.fillStyle = 'rgba(255,48,32,.18)'; x.fill(); }
  for (const p of pings) { const a = 4 / sc; x.save(); x.translate(p.x - me.x, p.z - me.z); x.rotate(Math.PI / 4); x.fillStyle = p.k ? '#ff4d3d' : '#ffc531'; x.fillRect(-a / 2, -a / 2, a, a); x.restore(); }
  for (const h of heals) if (!h.taken) { const a = 2.1 / sc; x.fillStyle = '#3ddc84'; x.fillRect(h.x - me.x - a * 1.5, h.z - me.z - a / 2, a * 3, a); x.fillRect(h.x - me.x - a / 2, h.z - me.z - a * 1.5, a, a * 3); }
  if (drop.obj && drop.obj.visible) { const s2 = 7 / sc * (1 + .25 * Math.sin(t / 150)); x.fillStyle = '#ffc531'; x.strokeStyle = '#000'; x.lineWidth = 1 / sc; x.fillRect(drop.P.x - me.x - s2 / 2, drop.P.z - me.z - s2 / 2, s2, s2); x.strokeRect(drop.P.x - me.x - s2 / 2, drop.P.z - me.z - s2 / 2, s2, s2); }
  x.restore();
  // PUBG Camera View Cone + Player Arrow (cached radial gradient)
  const halfFov = (cam.fov * Math.PI / 180) * .45;
  if (!drawMap.grad) { drawMap.grad = x.createRadialGradient(c, c, 4, c, c, 54); drawMap.grad.addColorStop(0, 'rgba(255,245,220,.24)'); drawMap.grad.addColorStop(1, 'rgba(255,245,220,0)'); }
  x.fillStyle = drawMap.grad; x.beginPath(); x.moveTo(c, c); x.arc(c, c, 54, -Math.PI / 2 - halfFov, -Math.PI / 2 + halfFov); x.closePath(); x.fill();
  x.fillStyle = me.tm >= 0 ? TEAMC[me.tm] : '#f3f1ec'; x.beginPath(); x.moveTo(c, c - 8); x.lineTo(c + 5.5, c + 6); x.lineTo(c, c + 3); x.lineTo(c - 5.5, c + 6); x.fill();
  // Tactical grid sector (A1..F6)
  const gx = clamp(Math.floor((me.x + 180) / 60), 0, 5), gz = clamp(Math.floor((me.z + 180) / 60), 0, 5);
  hT('mmcoords', 'ABCDEF'[gx] + (gz + 1));
}
const crossEls = ['t', 'b', 'l', 'r'].map(k => document.querySelector('#cross .' + k));
const bstEls = [0, 1, 2, 3].map(i => $('bst' + i));
const seatEls = [0, 1, 2, 3].map(i => $('vs' + i));
const tireEls = [0, 1, 2, 3].map(i => $('vt' + i));
let pipsKey = '', wbarKey = '';
const hudC = new Map();
function hT(id, v) { v = String(v); if (hudC.get(id) !== v) { hudC.set(id, v); const el = $(id); if (el) el.textContent = v; } }
function hS(el, k, v) { if (!el) return; const c = el._hc || (el._hc = {}); if (typeof v === 'number') v = Math.round(v * 1000) / 1000; if (c[k] === v) return; c[k] = v; if (k === 'data-mine') el.dataset.mine = v; else if (k[0] === '-') el.style.setProperty(k, v); else el.style[k] = v; }
function hud() {
  if ((frameN & 1) === 0) drawCompass();
  $('cross').classList.toggle('rage', me.rage > now());
  hT('hpv', Math.ceil(me.hp));
  const arm = Math.ceil(me.armor || 0);
  hT('armlbl', arm > 0 ? `방탄복 ${arm}` : '');
  $('armorwrap').classList.toggle('hide', arm <= 0);
  if (arm > 0) hS($('armorb'), 'width', Math.min(100, arm * 2) + '%');
  const bst = me.boost || 0;
  for (let i = 0; i < 4; i++) hS(bstEls[i], 'width', clamp((bst - i * 25) * 4, 0, 100) + '%');
  hT('drklbl', `⚡ 드링크 ${me.drinks || 0} (7번)`);
  const b = $('hpb'); hS(b, 'width', me.hp + '%'); hS(b, 'background', me.hp > 50 ? 'var(--ink)' : me.hp > 25 ? 'var(--amb)' : 'var(--hot)');

  const WP = WEAPONS[me.w];
  const fm = $('fmode');
  if (WP.selFire) { fm.classList.remove('hide'); hT('fmode', me.fireMode === 'auto' ? 'AUTO · B' : 'SINGLE · B'); }
  else if (WP.auto) { fm.classList.remove('hide'); hT('fmode', 'AUTO'); }
  else fm.classList.add('hide');

  hT('amv', WP.melee ? '∞' : me.reload > 0 ? '—' : me.ammo);
  hT('amh', WP.melee ? '' : '/ ' + WP.mag);
  hT('wname', me.reload > 0 ? WP.name + ' · 재장전 중' : WP.name);
  const pk = me.w + ':' + me.ammo + ':' + (me.reload > 0);
  if (pk !== pipsKey) {
    pipsKey = pk; const pe = $('pips');
    pe.className = WP.id === 'ar' ? 'ar' : me.w === 1 ? 'p' : WP.throwable ? 'n' : '';
    pe.innerHTML = Array.from({ length: WP.mag > 30 ? 0 : WP.mag }, (_, i) => `<i class="${i < me.ammo && !(me.reload > 0) ? '' : 'e'}"></i>`).join('');
  }
  // PUBG Tactical Weapon Slot Bar
  const specIdx = WEAPONS.findIndex((W, idx) => W.special && me.ammos[idx] > 0);
  const wk = `${me.w}:${me.ammos[3]}:${me.ammos[8]}:${specIdx}:${me.drinks}`;
  if (wk !== wbarKey) {
    wbarKey = wk;
    const slots = [
      ['1', 'M416', me.w === 6, true, 6],
      ['2', 'Kar98k', me.w === 0, true, 0],
      ['3', 'S1897', me.w === 7, true, 7],
      ['4', me.w === 2 ? '단검' : '권총/칼', me.w === 1 || me.w === 2, true, me.w === 1 ? 2 : 1],
      ['5', me.w === 8 ? `연막 ${me.ammos[8]}` : `폭탄 ${me.ammos[3]}·연막 ${me.ammos[8]}`, me.w === 3 || me.w === 8, (me.ammos[3] + me.ammos[8]) > 0, 3],
    ];
    if (specIdx >= 0) slots.push(['6', WEAPONS[specIdx].name, me.w === specIdx, true, specIdx]);
    $('wbar').innerHTML = slots.map(([k, lbl, on, ok]) => `<div class="ws${on ? ' on' : ''}${ok ? '' : ' dim'}"><b>${k}</b><span>${lbl}</span></div>`).join('');
  }
  // Cast timer pill (Parachute Altimeter / Energy Drink / Reload)
  const castEl = $('cast');
  if (me.alive && me.chute) { castEl.classList.remove('hide'); hT('cast', `🪂 상공 강하 · 고도 ${Math.max(0, Math.round(me.y - groundAt(me.x, me.z, me.y)))}m · W 급강하 · S 활공 · F 분리`); }
  else if (me.alive && me.drinkT > 0) { castEl.classList.remove('hide'); hT('cast', `⚡ 에너지 드링크 복용 중… ${me.drinkT.toFixed(1)}s`); }
  else if (me.alive && me.reload > 0) { castEl.classList.remove('hide'); hT('cast', `재장전 중… ${me.reload.toFixed(1)}s`); }
  else castEl.classList.add('hide');

  // Vehicle 4-seat occupancy & 4-tire integrity diagram
  const vc = me.car || (me.ride && me.ride.c);
  if (vc) {
    const mySeat = me.car ? 0 : (me.ride.seat + 1);
    const occ = new Set();
    if (vc.driver && vc.driver !== 'me') occ.add(0);
    for (const r of remotes.values()) if (r.al && r.q && num(r.q.ps, -1) === vc.i) occ.add(num(r.q.se) + 1);
    for (let s = 0; s < 4; s++) seatEls[s].className = s === mySeat ? 'me' : occ.has(s) ? 'occ' : '';
    const pop = vc.popped || [false, false, false, false];
    for (let q = 0; q < 4; q++) if (tireEls[q]) tireEls[q].className = pop[q] ? 'pop' : '';
  }

  const leanTxt = me.slideT > 0 ? ' · 전술 슬라이딩' : me.lean < 0 ? ' · 좌 기울임(Q)' : me.lean > 0 ? ' · 우 기울임(E)' : '';
  const stn = me.car ? (carFpv ? '운전 중 (1인칭)' : '운전 중 (3인칭)') : me.ride ? '차량 동승 사격' : me.chute ? '🪂 낙하산 강하 중' : ['서 있음', '앉음', '엎드림'][me.st] + leanTxt + (me.swim ? ' · 수영 중' : me.prot > 0 ? ' · 부활 보호' : '');
  hT('stn', stn);
  hT('amk', WP.scope && adsK > .8
    ? (me.tired > 0 ? '숨이 차요… · 휠 4x/8x 배율' : me.holding ? `숨 참는 중 ${me.breath.toFixed(1)}초 · 휠 배율` : 'Shift 숨 참기 · 마우스 휠 4x/8x 줌')
    : WP.melee ? '좌클릭 베기 · Q/E 기울이기'
    : WP.throwable ? (me.cook ? '떼면 투척 · 우클릭 누른 채 떼면 언더핸드 투척' : `좌클릭 홀드 핀 뽑기 · 5번 ${WP.isSmoke ? '수류탄' : '연막탄'} 교체`)
    : `R 재장전${WP.selFire ? ' · B 단발/연사' : ''} · Q/E 빼꼼 · 5 폭탄(${me.ammos[3]})/연막(${me.ammos[8]})`);

  if (WP.scope && adsK > .8) {
    hT('sczoom', `${me.scopeZoom}.0× MIL-DOT`);
    hS($('scbi'), 'width', Math.round((me.breath / 4) * 100) + '%');
    hS($('scbi'), 'background', me.tired > 0 ? 'var(--hot)' : me.holding ? 'var(--amb)' : 'var(--ok)');
  }
  const sc = $('score');
  if (me.tm >= 0) { const ts = teamScores(); hT('sMeN', '레드' + (me.tm === 0 ? ' · 나' : '')); hT('sOpN', (me.tm === 1 ? '나 · ' : '') + '블루'); hT('sMeK', ts[0]); hT('sOpK', ts[1]);
    hS(sc, '--mc', TEAMC[0]); hS(sc, '--oc', TEAMC[1]); hS(sc, 'data-mine', String(me.tm)); hT('goal', 'FIRST TO ' + WIN); }
  else { hT('sMeN', myName); hT('sMeK', practiceK); hT('sOpK', '–'); hT('sOpN', '연습 표적'); hS(sc, '--mc', '#f3f1ec'); hS(sc, '--oc', '#cbd2dc'); hS(sc, 'data-mine', String('')); hT('goal', 'PRACTICE'); }
  const sp = (7 + Math.hypot(me.vx, me.vz) * 1.6 + (me.ground ? 0 : 10)) * [1, .75, .55][me.st];
  hS(crossEls[0], 'transform', `translateY(${-sp - 9}px)`); hS(crossEls[1], 'transform', `translateY(${sp}px)`); hS(crossEls[2], 'transform', `translateX(${-sp - 9}px)`); hS(crossEls[3], 'transform', `translateX(${sp}px)`);
  hS($('cross'), 'opacity', !me.alive ? 0 : me.car ? .85 : (WP.scope || WP.holo) ? 1 - adsK : 1);
  hS($('scope'), 'opacity', WP.scope && adsK > .8 ? 1 : 0);
  hS($('adsdot'), 'opacity', me.alive && !me.car && !WP.scope && !WP.holo && !WP.melee && !WP.throwable ? clamp((adsK - .3) / .5, 0, 1) * .85 : 0);
  // through the scope the far haze and lit windows fill the view: tone it down a little (lens tint)
  { const sk = WP.scope ? clamp((adsK - .8) / .2, 0, 1) : 0, L = curL(); R.toneMappingExposure = L.exp * (1 - .28 * sk); bloom.strength = L.bloom * (1 - .65 * sk); }
}

/* ---------- loop ---------- */
let last = now(), sendT = 0, orbit = 0, statT = 0;
const sway = { x: 0, y: 0 }, lerp = (a, b, t) => a + (b - a) * t;
const S0 = () => ({ x: 0, v: 0 }), camFx = { sp: 0, sy: 0, sr: 0, pl: 0, roll: S0(), land: S0(), good: new THREE.Vector3(0, 2, 0) }, VS = { lx: S0(), ly: S0(), roll: S0(), kz: S0(), kp: S0(), land: S0() }, fpArgs = { bolt: 0, rel: -1 };
// a damped spring toward a target (stiffness k, damping c): slightly bouncy, like a held weapon
function spring(s, target, dt, k = 110, c = 15) { const n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { s.v += ((target - s.x) * k - s.v * c) * h; s.x += s.v * h; } }
function frame() {
  requestAnimationFrame(frame); const t = now(), dt = Math.min((t - last) / 1000, .05); last = t;
  if (me.cook) cookUpdate(t);
  if (burnWinM) burnWinM.emissiveIntensity = 1.15 + .35 * Math.sin(t * .0071) + .2 * Math.sin(t * .0193 + 1.3);   // the burning rooms flicker
  if (playing) {
    processRoom();
    const WP = WEAPONS[me.w];
    if (!me.alive && me.car) exitCar(true); if (!me.alive && me.ride) me.ride = null;
    if (me.alive && me.car) { carStep(dt, t);
      // drive-by: shoot from the driver's window with whatever is in hand (hip fire); the car never blocks its own driver's shots
      me.cool -= dt; if (me.reload > 0) { me.reload -= dt; if (me.reload <= 0) { me.reload = 0; me.ammo = WP.mag; } }
      if (firing && !roundOver && me.cool <= 0 && me.reload <= 0 && me.ammo > 0 && !WP.melee && !WP.throwable) {
        const rb = me.car.box, rt = rb.t; rb.t = -9; me.driveBy = true;
        try { if (WP.flame) fireFlame(); else fire(); } finally { rb.t = rt; me.driveBy = false; } if (!WP.auto || (WP.selFire && me.fireMode === 'semi')) firing = false;
      } else if (firing && (WP.melee || WP.throwable)) firing = false;
    }
    else if (me.alive && me.chute) {
      // PUBG Steerable Aerial Parachute Drop: W steep dive, S slow glide onto rooftops, A/D bank strafe, F early cut
      const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
      const sy = Math.sin(me.yaw), cy = Math.cos(me.yaw);
      const fwdSpd = f > 0 ? 15.5 : f < 0 ? 8.8 : 12.2, sinkT = f > 0 ? -21.5 : f < 0 ? -6.2 : -12.4;
      me.vx += ((-sy * fwdSpd + cy * s * 7.5) - me.vx) * Math.min(1, dt * 4.5);
      me.vz += ((-cy * fwdSpd - sy * s * 7.5) - me.vz) * Math.min(1, dt * 4.5);
      me.vy += (sinkT - me.vy) * Math.min(1, dt * 4);
      me.x += me.vx * dt; me.z += me.vz * dt; collide();
      me.y += me.vy * dt; me.fallY = me.y; me.prot = Math.max(me.prot - dt, 1.2);
      const g = groundAt(me.x, me.z, me.y + .4);
      me.chuteBank = lerp(me.chuteBank || 0, -s * .24, Math.min(1, dt * 6));
      chuteRig.visible = true; chuteRig.position.set(me.x, me.y, me.z);
      chuteRig.rotation.set(f * .16, me.yaw, me.chuteBank);
      cam.position.set(me.x, me.y + 1.55, me.z);
      if (me.y <= g) {
        me.y = g; me.vy = 0; me.ground = true; me.chute = false; chuteRig.visible = false; me.fallY = g; me.land = .75;
        play('f_dropLeather', { vol: .48 }); play(SET.cloth, { vol: .55 }); step(surfaceAt(me.x, g, me.z), null, .45, .85);
        if (g > 3.5) feed('옥상 고지대 낙하산 착지 성공!', 'k');
      }
    }
    else if (me.alive && me.vault) { chuteRig.visible = false; vaultStep(dt); cam.position.set(me.x, me.y + me.eye + camFx.land.x - (me.vault ? me.vault.dip * .28 : 0), me.z); }
    else if (me.alive) {
      chuteRig.visible = false;
      me.slideCool = Math.max(0, (me.slideCool || 0) - dt);
      // PUBG Energy Boost bar: passive HP regen + up to +8% movement speed
      if (me.drinkT > 0) {
        me.drinkT -= dt;
        if (me.drinkT <= 0) { me.drinkT = 0; me.boost = Math.min(100, (me.boost || 0) + 60); feed('에너지 드링크 복용 완료 · 지속 회복 & 이동속도 증가', 'k'); tone(880, .14, .07, 'sine'); }
      }
      if (me.boost > 0) {
        me.boost = Math.max(0, me.boost - dt * 1.45);
        if (me.hp < 100) me.hp = Math.min(100, me.hp + (me.boost > 60 ? 4.2 : 2.2) * dt);
      }
      const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), len = Math.hypot(f, s) || 1, shift = keys.ShiftLeft || keys.ShiftRight;
      if (me.slideT > 0) {
        me.slideT = Math.max(0, me.slideT - dt); me.sprint = false; me.lean = 0; me.st = 1;
        const sk = me.slideT / .76, decay = .44 + .56 * sk;
        me.vx = me.slideVx * decay; me.vz = me.slideVz * decay;
        me.x += me.vx * dt; me.z += me.vz * dt; collide();
        if (Math.random() < dt * 26) burst(tmp.set(me.x, me.y + .08, me.z), 1, TOD === 'storm' ? 0x9ab0c4 : 0x8e867a, 1.8, .32, .5);
      } else {
        const wasSprint = me.sprint; me.sprint = shift && f > 0 && me.st === 0 && !ads && !me.swim && me.ground && me.drinkT <= 0;
        if (me.sprint) me.lean = 0;
        else if (!me.swim && !me.ride && me.st !== 2) me.lean = (keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0);
        else me.lean = 0;
        if (me.sprint !== wasSprint && me.sprint) play(SET.cloth, { vol: .25 });
        const boostSpd = me.boost > 50 ? 1.075 : me.boost > 10 ? 1.035 : 1;
        let sp = (me.swim ? 2.0 : me.st === 2 ? .55 : me.st === 1 ? (ads ? 1.3 : 2.1) : me.sprint ? 7.4 : ads ? 1.95 : 4.9) * (me.w === 2 ? 1.1 : 1) * boostSpd * (me.lean ? .78 : 1);
        if (me.wade) sp *= .6; if (me.stT > 0) sp *= .35; if (!f && !s) sp = 0;
        const sy = Math.sin(me.yaw), cy = Math.cos(me.yaw), tx = (-sy * f + cy * s) / len * sp, tz = (-cy * f - sy * s) / len * sp, a = Math.min(1, dt * (me.ground || me.swim ? 10 : 2.5));
        if (me.ride) rideStep(dt); else { me.vx += (tx - me.vx) * a; me.vz += (tz - me.vz) * a; me.x += me.vx * dt; me.z += me.vz * dt; collide(); }
      }
      let lad = false; for (const l of W.ladders) if (me.x > l.x0 && me.x < l.x1 && me.z > l.z0 && me.z < l.z1 && me.y > l.b && me.y < l.t) lad = true;
      if (lad && keys.KeyW) { me.vy = 4.2; me.fallY = me.y; if (me.st) me.st = 0; } else me.vy -= 19 * dt;
      if (keys.Space && me.slideT > 0 && me.ground) { me.slideT = 0; me.st = 0; me.vy = 7.2; me.ground = false; me.jumpT = t; play(SET.cloth, { vol: .35 }); keys.Space = false; }
      if (keys.Space && me.ground && !me.swim && !me.ride && tryVault()) keys.Space = false;
      if (keys.Space && me.ground && !me.swim) { if (me.st) setStance(0); else { me.vy = 6.9; me.ground = false; me.jumpT = t; play(SET.cloth, { vol: .25 }); } keys.Space = false; }
      if (keys.Space && !me.ground && !me.swim && !me.ride) { me.grabT = t + 350; keys.Space = false; }
      if (!me.ground && !me.swim && !me.ride && !lad && (frameN & 1) && (me.grabT > t || (keys.KeyW && t - (me.jumpT || 0) < 900 && me.vy < 2.5)) && tryVault(true)) me.jumpT = 0;
      if (keys.Space && me.swim) me.vy = 3.2;
      const vyBefore = me.vy; me.y += me.vy * dt; let g = groundAt(me.x, me.z, me.y);
      const deep = g < FLOAT; if (deep) g = FLOAT;   // deep water: float with the head above the surface
      if (me.y <= g) {
        if (!me.ground && !deep) {
          const drop = me.fallY - g;
          if (vyBefore < -6) { me.land = Math.min(1, -vyBefore / 14); step(surfaceAt(me.x, g, me.z), null, .35, .85); play('f_dropLeather', { vol: .25 }); }
          const vimp = -vyBefore; if (drop > 5.5 && vimp > 14.5) { const dmg = Math.round((vimp - 14.5) * 7); if (dmg > 0) { feed('낙하 피해 -' + dmg, 'x'); hurtSelf(dmg); } }
        }
        if (deep && !me.swim && vyBefore < -4) { noiseHit(.4, 700, .6); burst(tmp.set(me.x, WATER + .1, me.z), 10, 0xcfe0e8, 3, .5, .8); }
        me.y = g; me.vy = 0; me.ground = true; me.fallY = me.y;
      } else if (me.ground && me.vy <= 0 && me.y - g < .45) { me.y = g; me.vy = 0; me.fallY = me.y; } else { me.ground = false; if (me.vy > 0 || lad) me.fallY = Math.max(me.fallY, me.y); }
      me.swim = deep && me.y <= FLOAT + .05; me.wade = !me.swim && H(me.x, me.z) < WATER - .2 && me.y < WATER + .2;
      if (me.swim) { me.st = 0; ads = false; }
      me.stT = Math.max(0, me.stT - dt); me.prot = Math.max(0, me.prot - dt);
      me.spinK = clamp((me.spinK || 0) + (firing && WP.spin && !me.sprint ? dt / WP.spin : -dt / .7), 0, 1);
      me.cool -= dt; if (me.reload > 0) { me.reload -= dt; if (me.reload <= 0) { me.reload = 0; me.ammo = WP.mag; } }
      if (firing && !roundOver && me.cool <= 0 && me.reload <= 0 && !me.swim && me.stT <= 0 && me.drinkT <= 0) {
        if (WP.melee) { melee(); firing = false; } else if (WP.throwable) { if (me.ammo > 0 && !me.cook) startCook(t); else if (me.ammo <= 0) firing = false; } else if (me.ammo > 0 && !me.sprint && (!WP.spin || me.spinK >= 1)) { const rb = me.ride && me.ride.c.box, rt = rb && rb.t; if (rb) rb.t = -9;   // your own car never stops your bullets
          try { if (WP.flame) fireFlame(); else fire(); } finally { if (rb) rb.t = rt; } if (!WP.auto || (WP.selFire && me.fireMode === 'semi')) firing = false; }
      }
      const hs = Math.hypot(me.vx, me.vz); me.bob += hs * dt * (me.st === 2 ? .8 : 1.6);
      if ((me.ground || me.swim) && hs > .4) {
        me.step += hs * dt; const stride = me.swim ? 1.6 : me.st === 2 ? .9 : me.st === 1 ? 1.25 : me.sprint ? 2.5 : ads ? 1.4 : 2.0;
        if (me.step > stride) { me.step = 0; const k = me.swim || me.wade ? 'water' : surfaceAt(me.x, me.y, me.z);
          if (me.st === 2) play(SET.cloth, { vol: .22 }); else step(k, null, me.sprint ? .32 : me.st === 1 ? .1 : ads ? .12 : .2); }
      }
      me.land = Math.max(0, me.land - dt * 4);
      const targetEye = me.swim ? 1.55 : me.slideT > 0 ? .72 : EYE[me.st];
      me.eye += (targetEye - me.eye) * Math.min(1, dt * (me.slideT > 0 ? 14 : me.st === 2 || me.eye < .6 ? 5 : 9));
      // breath: hold Shift while looking through the scope to steady it, for a few seconds
      const scoped = WP.scope && adsK > .8;
      me.holding = scoped && shift && me.breath > 0 && me.tired <= 0;
      if (me.holding) { me.breath -= dt; if (me.breath <= 0) { me.tired = 2.5; play('f_cloth2', { vol: .3 }); } } else me.breath = Math.min(4, me.breath + dt * .8);
      me.tired = Math.max(0, me.tired - dt);
      const amp = scoped ? [.0055, .0032, .0012][me.st] * (hs > .5 ? 2.2 : 1) * (me.holding ? .12 : me.tired > 0 ? 2.4 : 1) : 0, ts = t / 1000;
      sway.x += ((Math.sin(ts * .9) + Math.sin(ts * 2.3 + 1) * .35) * amp - sway.x) * Math.min(1, dt * 6); sway.y += ((Math.sin(ts * 1.3 + 2) * .8 + Math.sin(ts * 3.1) * .25) * amp - sway.y) * Math.min(1, dt * 6);
      const sideB = me.ground && !me.ride ? Math.sin(me.bob) * .022 * Math.min(hs / 6, 1) * (1 - adsK * .8) : 0;
      // PUBG Q/E Peek & Lean: smooth lateral camera offset clamped against nearby walls so you never clip through cover
      me.leanK = lerp(me.leanK || 0, me.lean || 0, Math.min(1, dt * 11));
      let leanOff = me.leanK * .36;
      if (Math.abs(leanOff) > .01) {
        const sg = Math.sign(leanOff), rx = Math.cos(me.yaw) * sg, rz = -Math.sin(me.yaw) * sg;
        O.set(me.x, me.y + me.eye * .92, me.z); Dv.set(rx, 0, rz);
        const clear = Math.max(0, rayWorld(O, Dv, .56).t - .2);
        if (Math.abs(leanOff) > clear) leanOff = sg * clear;
      }
      const totSide = sideB + leanOff;
      cam.position.set(me.x + Math.cos(me.yaw) * totSide, me.y + me.eye - Math.abs(leanOff) * .09 + (me.ride ? .25 : 0) + (me.ground && !me.ride ? Math.sin(me.bob * 2) * .035 * Math.min(hs / 6, 1) * (1 - adsK * .6) : 0) + camFx.land.x - (me.vault ? (me.vault.dip || 0) * .28 : 0), me.z - Math.sin(me.yaw) * totSide);
    } else {
      // death: watch your own body fall from behind
      const e = (t - me.dieT) / 1000, kr = me.killer && me.killer.r;
      if (kr && e < 3.6 && (kr.av || kr.x !== undefined)) {   // killcam: from where I fell, push in toward whoever got me
        const kx = kr.x, ky = (kr.y || 0) + 1.4, kz = kr.z; Dv.set(kx - me.x, ky - me.y - 1.5, kz - me.z); const L = Dv.length(); Dv.normalize();
        tmp.set(me.x, me.y + 1.5, me.z).addScaledVector(Dv, Math.min(L * .45, 14) * clamp((e - .4) / 2.2, 0, 1)); cam.position.lerp(tmp, Math.min(1, dt * 4)); me.kcLook = (me.kcLook || new THREE.Vector3()).set(kx, ky, kz);
      } else {
        me.kcLook = null; if (e > 3.6) $('kcam').classList.add('hide');
        const ca = me.yaw + .5 + e * .12, R0 = 3.2 + Math.min(e, 2) * .6;
        tmp.set(me.x + Math.sin(ca) * R0, me.y + 1.6 + Math.min(e, 2) * .5, me.z + Math.cos(ca) * R0); tmp.y = Math.max(tmp.y, H(tmp.x, tmp.z) + .5);
        cam.position.lerp(tmp, Math.min(1, dt * 3));
      }
      chuteRig.visible = false;
      if (keys.Space && !roundOver && !me.nextAir) { keys.Space = false; me.nextAir = true; feed('🪂 다음 부활: 상공 낙하산 강하 예약됨!', 'k'); tone(880, .1, .07, 'triangle'); }
      const left = Math.ceil((me.respawnAt - t) / 1000); if (!roundOver) msg(left > 0 ? `${$('msg').textContent.split(' · ')[0]} · ${left}초 후 부활${me.nextAir ? ' (🪂낙하산)' : ' (Space: 낙하산)'}` : ''); if (t >= me.respawnAt && !roundOver) respawn();
    }
    { const cp = cam.position; if (Number.isFinite(cp.x + cp.y + cp.z)) camFx.good.copy(cp); else cp.copy(camFx.good); if (!Number.isFinite(camFx.land.x + camFx.land.v)) camFx.land.x = camFx.land.v = 0; if (!Number.isFinite(me.pitch + me.yaw)) { me.pitch = 0; me.yaw = 0; } }
    if (me.rcP || me.rcY) { const kr = 1 - Math.exp(-dt * 32), ap = me.rcP * kr, ay = me.rcY * kr; me.pitch = clamp(me.pitch + ap, -1.45, 1.45); me.yaw += ay; me.rcP -= ap; me.rcY -= ay; if (Math.abs(me.rcP) + Math.abs(me.rcY) < 1e-5) me.rcP = me.rcY = 0; }
    me.shake = Math.max(0, me.shake - dt * 6);
    { // shake as smooth layered waves (no per-frame random jitter), a slight lean into strafes, a sprung dip on landing
      const ts2 = t / 1000, sk = Math.min(me.shake, 3.5);
      camFx.sp = (Math.sin(ts2 * 37.1) * .55 + Math.sin(ts2 * 23.3 + 1.7) * .3 + Math.sin(ts2 * 61.7 + .4) * .15) * .0036 * sk;
      camFx.sy = (Math.sin(ts2 * 31.7 + 2.1) * .55 + Math.sin(ts2 * 19.9 + .3) * .3 + Math.sin(ts2 * 53.3 + 4) * .15) * .0036 * sk;
      camFx.sr = (Math.sin(ts2 * 27.3 + 3.3) * .6 + Math.sin(ts2 * 43.9) * .4) * .007 * sk;
      const lv = me.alive && !me.car ? Math.cos(me.yaw) * me.vx - Math.sin(me.yaw) * me.vz : 0;
      const leanRoll = me.alive && !me.car ? (me.chute ? (me.chuteBank || 0) * .7 : me.slideT > 0 ? .11 * Math.min(1, me.slideT * 4) : -(me.leanK || 0) * .165) : 0;
      spring(camFx.roll, leanRoll - clamp(lv / 6, -1, 1) * .011 * (1 - adsK * .75) * (me.ground ? 1 : .5), dt, 90, 16);
      if (me.land > camFx.pl + .05) camFx.land.v -= (me.land - camFx.pl) * 4.2; camFx.pl = me.land; spring(camFx.land, 0, dt, 130, 13);
      shockT += dt; grade.uniforms.uShA.value = shockT < .55 ? shockA * (1 - shockT / .55) : 0; grade.uniforms.uShock.value.z = shockT * 1.1; grade.uniforms.uAsp.value = cam.aspect;
      // Softly thicken suppression/haze if standing inside a smoke grenade cloud
      let inSmk = 0; for (const sc of smokeClouds) { const d = Math.hypot(cam.position.x - sc.x, cam.position.z - sc.z); if (d < sc.r) inSmk = Math.max(inSmk, clamp(1 - d / sc.r, 0, .65)); }
      me.supp = Math.max(0, (me.supp || 0) - dt * .7); grade.uniforms.uSupp.value = me.alive ? Math.max(me.supp, inSmk) : 0;
    }
    if (me.alive && me.car) {} else if (me.alive) cam.rotation.set(me.pitch + sway.y + camFx.sp, me.yaw + sway.x + camFx.sy, camFx.roll.x + camFx.sr);
    else if (me.kcLook) cam.lookAt(me.kcLook); else cam.lookAt(me.x, me.y + .5, me.z);
    if (WP.melee || WP.throwable || me.drinkT > 0) ads = false;
    adsK += ((ads && me.alive && me.reload <= 0 && !me.swim && !me.sprint ? 1 : 0) - adsK) * Math.min(1, dt * (WP.scope ? 9 : 14));
    me.fovK = Math.max(0, (me.fovK || 0) - dt * 7);
    const scopeFov = me.scopeZoom === 4 ? 28 : 14;
    const targetFov = me.car ? (75 + clamp(Math.hypot(me.car.vx || 0, me.car.vz || 0) - 8, 0, 30) * .38 + (me.car.boosting ? 5.5 : 0))
      : (lerp(75, WP.scope ? scopeFov : WP.fov, WP.scope ? Math.max(0, (adsK - .8) / .2) : adsK) + me.fovK * (me.w === 0 || WP.pump ? 2.6 : 1.1) * (1 - adsK * .85) + (me.sprK || 0) * 5 * (1 - adsK));
    const fov = lerp(cam.fov, targetFov, Math.min(1, dt * 16));
    if (Math.abs(cam.fov - fov) > .03) { cam.fov = fov; cam.updateProjectionMatrix(); }
    me.kick = Math.max(0, me.kick - dt * (me.w ? 12 : 6)); me.swap = Math.max(0, (me.swap || 0) - dt * 4);
    me.cyc = Math.max(0, me.cyc - dt / (me.w === 0 ? .95 : WP.pump ? .58 : .13));
    // bolt cycle (rifle), pump cycle (shotgun), bolt carrier / slide blowback (M416 / pistol)
    const cy = 1 - me.cyc, rp = me.reload > 0 ? 1 - me.reload / WP.reload : -1, sm = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    let bolt = 0, onBolt = 0;
    if (me.w === 0) {
      if (rp >= 0) { bolt = sm(.06, .14, rp) * (1 - sm(.82, .9, rp)); onBolt = sm(0, .06, rp) * (1 - sm(.16, .24, rp)) + sm(.76, .82, rp) * (1 - sm(.92, 1, rp)); }
      else if (me.cyc > 0 && (me.ammo > 0)) { bolt = Math.sin(clamp((cy - .3) / .45, 0, 1) * Math.PI); onBolt = sm(.05, .28, cy) * (1 - sm(.78, .97, cy)); }
    }
    if (WP.spin) gun.userData.mover.rotation.z += (me.spinK || 0) * dt * 45;
    else if (WP.pump) {
      const pmp = rp >= 0 ? Math.sin(clamp((rp - .8) / .18, 0, 1) * Math.PI) : (me.cyc > 0 && me.ammo > 0 ? Math.sin(clamp((cy - .22) / .55, 0, 1) * Math.PI) : 0);
      gun.userData.mover.position.z = pmp * .085;
    } else if (WP.id === 'ar') {
      gun.userData.mover.position.z = rp >= 0 ? sm(.8, .86, rp) * (1 - sm(.88, .95, rp)) * .055 : Math.sin(me.cyc * Math.PI) * .045;
    } else if (!WP.special) gun.userData.mover.position.z = me.w ? Math.sin(me.cyc * Math.PI) * .035 : bolt * .075;
    const rl = rp >= 0 ? Math.sin(rp * Math.PI) : 0, hsp = Math.hypot(me.vx, me.vz), aim = 1 - adsK * .85;
    me.sprK = lerp(me.sprK || 0, me.sprint ? 1 : 0, Math.min(1, dt * 8)); me.swK = lerp(me.swK || 0, me.swim ? 1 : 0, Math.min(1, dt * 5));
    const sprint = me.sprK * (1 - adsK), low = me.swK, crawl = me.st === 2 && hsp > .2 ? Math.min(1, hsp / .5) : 0;
    // weapon motion: lags behind the look (spring), leans into strafes, bobs with the stride, breathes when still, kicks and settles
    const lx = Math.cos(me.yaw) * me.vx - Math.sin(me.yaw) * me.vz, dyaw = Math.atan2(Math.sin(me.yaw - (VS.yaw ?? me.yaw)), Math.cos(me.yaw - (VS.yaw ?? me.yaw))), dpit = me.pitch - (VS.pit ?? me.pitch);
    VS.yaw = me.yaw; VS.pit = me.pitch;
    // mouse input arrives unevenly from frame to frame: average the turn rate before the gun reacts to it
    const ka = 1 - Math.exp(-dt * 10); VS.wy = lerp(VS.wy || 0, dyaw / Math.max(dt, .004), ka); VS.wp = lerp(VS.wp || 0, dpit / Math.max(dt, .004), ka);
    spring(VS.lx, clamp(VS.wy * .008, -.04, .04) * aim, dt, 90, 16); spring(VS.ly, clamp(-VS.wp * .006, -.03, .03) * aim, dt, 90, 16);
    spring(VS.roll, (clamp(-lx / 6, -1, 1) * .06 + clamp(VS.wy * .015, -.06, .06)) * aim, dt, 60, 14);
    spring(VS.kz, 0, dt, 260, 22); spring(VS.kp, 0, dt, 200, 18); spring(VS.land, 0, dt, 120, 12);
    if (me.sh !== VS.sh) { if (VS.sh !== undefined) { VS.kz.v += me.w ? 1.2 : 2.6; VS.kp.v += me.w ? 4 : 7; } VS.sh = me.sh; }
    if (me.land > .6 && !VS.landed) { VS.land.v -= me.land * 1.4; VS.landed = true; } if (me.land < .1) VS.landed = false;
    const bobK = Math.min(hsp / 5, 1.3) * aim * (me.ground ? 1 : 0), ts = t / 1000, br = (1 - Math.min(hsp / 2, 1)) * aim;
    const bx = Math.sin(me.bob) * .014 * bobK, by = -Math.abs(Math.cos(me.bob)) * .011 * bobK;
    // reload: rifle turns its loading port up toward the left hand, pistol tips up to drop the magazine
    const rz = me.w ? rl * .6 : rl * .45, rx = me.w ? rl * .25 : rl * .2;
    vm.position.set(lerp(WP.vHip[0], WP.vAds[0], adsK) + bx + VS.lx.x + sway.x * .5 - sprint * .05 - rl * (me.w ? .02 : .04),
      lerp(WP.vHip[1], WP.vAds[1], adsK) + by + VS.ly.x + Math.sin(ts * 1.6) * .0022 * br - rl * .04 - me.swap * .25 - (me.vault ? me.vault.dip * .22 : 0) + VS.land.x * .05 - low * .22 - crawl * .05 * Math.abs(Math.sin(me.bob * 2)),
      lerp(WP.vHip[2], WP.vAds[2], adsK) + VS.kz.x * .05 + sprint * .03);
    vm.rotation.set(rx + VS.kp.x * .06 + Math.sin(ts * 1.1) * .004 * br - me.swap * .6 - sprint * .25 - low * .6 + VS.ly.x * 1.2 + VS.land.x * .08,
      rl * .15 + sprint * .75 + VS.lx.x * 1.5, VS.roll.x - rz - bolt * .12 - sprint * .35 - bx * 2);
    me.swing = Math.max(0, me.swing - dt * 2.6); me.throwK = Math.max(0, me.throwK - dt * 2.2);
    if (me.swing > 0) { const k = Math.sin((1 - me.swing) * Math.PI), a = Math.sin(Math.min(1, (1 - me.swing) * 1.6) * Math.PI); vm.position.z -= a * .3; vm.position.x -= k * .12; vm.position.y += k * .04; vm.rotation.x -= a * .45; vm.rotation.y += k * .5; vm.rotation.z += k * .7; }
    if (WEAPONS[me.w].throwable && gun.userData.mover) gun.userData.mover.visible = !me.cook && me.throwK <= 0;
    if (me.cook) { const k = Math.min(1, (t - me.cook.t0) / 260); vm.position.y += .045 * k; vm.position.z += .075 * k; vm.rotation.x += .4 * k; vm.rotation.z -= .12 * k; }
    if (me.throwK > 0) { const k = 1 - me.throwK, up = Math.sin(Math.min(1, k * 2.2) * Math.PI); vm.position.y += up * .14 - (k > .45 ? (k - .45) * .5 : 0); vm.position.z += (k < .35 ? k * .4 : -.3 * Math.sin((k - .35) / .65 * Math.PI)); vm.rotation.x += k < .35 ? k * 1.2 : -Math.sin((k - .35) / .65 * Math.PI) * .8; }
    if (me.slideT > 0) { const sk = Math.min(1, me.slideT * 3.5) * (1 - adsK); vm.position.x -= .035 * sk; vm.position.y -= .018 * sk; vm.rotation.z += .28 * sk; }
    if (me.inspT > 0) {
      if (firing || ads || me.reload > 0 || me.cook || me.sprint || me.slideT > 0) me.inspT = 0;
      else {
        me.inspT = Math.max(0, me.inspT - dt);
        const p = 1 - me.inspT / 2.45, env = Math.sin(Math.min(1, p * 5) * Math.PI * .5) * (p > .82 ? Math.max(0, (1 - p) / .18) : 1);
        const flip = p < .48 ? Math.sin(p / .48 * Math.PI) : -Math.sin((p - .48) / .52 * Math.PI) * .85;
        vm.position.x -= .055 * env; vm.position.y += .048 * env; vm.position.z -= .028 * env;
        vm.rotation.x += .17 * env; vm.rotation.y += .52 * flip * env; vm.rotation.z += .44 * flip * env;
      }
    }
    fpArgs.bolt = onBolt; fpArgs.rel = rp;
    vmRoot.visible = me.alive && !me.car && !me.chute && !(WP.scope && adsK > .8);
    if (!me.car) { const nc = me.alive && !me.ride ? nearCar() : null, nr = me.alive && !nc && !me.ride ? nearRide() : null; $('vhintt').textContent = me.ride ? '내리기' : nr ? '동승하기' : '운전하기 · Ctrl+2 조수석'; $('vhint').classList.toggle('hide', !(nc || nr || me.ride)); $('veh').classList.add('hide'); } else $('vhint').classList.add('hide');
    carsUpdate(t, dt);
    for (const c of W.cars) if (c.driver && c.driver !== 'me' && c.tx !== undefined) { const k = Math.min(1, dt * 12); c.x += (c.tx - c.x) * k; c.z += (c.tz - c.z) * k; let dy = c.tyaw - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); c.yaw += dy * k; placeCar(c); }
    engines(t); warSounds(t); nadesUpdate(dt); burnUpdate(t, dt); const tNow = now();
    for (const r of remotes.values()) {
      const ox = r.x, oz = r.z;
      if (remoteSample(r, tNow)) { if (Math.hypot(RS.x - r.x, RS.z - r.z) > 8) { r.x = RS.x; r.y = RS.y; r.z = RS.z; r.yaw = RS.yaw; }
        const k = Math.min(1, dt * 30); r.x += (RS.x - r.x) * k; r.y += (RS.y - r.y) * k; r.z += (RS.z - r.z) * k; let dy = RS.yaw - r.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); r.yaw += dy * k; }
      else { const k = Math.min(1, dt * 14); r.x += (r.tx - r.x) * k; r.y += (r.ty - r.y) * k; r.z += (r.tz - r.z) * k; let dy = r.tyaw - r.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); r.yaw += dy * k; }
      if (r.q && num(r.q.ps, -1) >= 0 && W.cars[num(r.q.ps)] && !W.cars[num(r.q.ps)].dead) { const [sx, sz] = seatPos(W.cars[num(r.q.ps)], num(r.q.se), .42); r.x = sx; r.z = sz; r.y = .12; r.st = 0; r.seat = 2; r.lean = (SEATS[num(r.q.se)] || SEATS[0])[0] > 0 ? 1 : -1; } else r.seat = 0;
      const kv = Math.min(1, dt * 8); r.vx += ((r.x - ox) / dt - r.vx) * kv; r.vz += ((r.z - oz) / dt - r.vz) * kv; const spd = Math.hypot(r.vx, r.vz);
      // the opponent's scope throws a glint when it points at me
      r.glint = 0;
      if (r.al && r.ads && r.w === 0) { const cp = Math.cos(r.pitch); tmp.set(cam.position.x - r.x, cam.position.y - r.y - 1.4, cam.position.z - r.z); const dd = tmp.length(); tmp.divideScalar(dd || 1);
        const dot = -Math.sin(r.yaw) * cp * tmp.x + Math.sin(r.pitch) * tmp.y - Math.cos(r.yaw) * cp * tmp.z; r.glint = clamp((dot - .975) / .02, 0, 1) * clamp((dd - 15) / 30, 0, 1) * (.75 + .25 * Math.sin(t / 90)); }
      r.mate = mate(r); const rcar = W.cars[r.dv]; if (rcar && rcar.driver === r.peer) { r.yaw = rcar.yaw; r.st = 0; r.seat = 1; [r.x, r.z] = driverPos(rcar); }
      drive(r.av, r, dt, t);
      const dist = Math.hypot(r.x - me.x, r.z - me.z);
      if (r.al && !rcar && spd > .4 && dist < 45 && !r.air) {
        r.stepAcc += spd * dt; const stride = r.swim ? 1.6 : r.st === 2 ? .9 : r.st === 1 ? 1.25 : spd > 6 ? 2.5 : spd < 2.5 ? 1.4 : 2.0;
        if (r.stepAcc > stride) { r.stepAcc = 0; const pos = tmp.set(r.x, r.y + .1, r.z), k2 = r.swim ? 'water' : surfaceAt(r.x, r.y, r.z);
          if (r.st === 2) play(SET.cloth, { p: pos, ref: 3, vol: .3 }); else step(k2, pos, spd > 6 ? .9 : r.st === 1 ? .25 : spd < 2.5 ? .3 : .6); }
      }
    }
    botsUpdate(t, dt);
    const soloPractice = !remotes.size && !botsEnabled();
    for (const d of dummies) {
      d.av.visible = soloPractice; if (!soloPractice) { d.av.userData.patch.mesh.visible = false; continue; }
      if (!d.al && t > d.back) { d.al = true; d.hp = 100; if (d.av.userData.setHelmet) d.av.userData.setHelmet(true); }
      const ox = d.x, oz = d.z;
      if (d.al) { d.x = d.bx + Math.sin(t / 1000 * .5 + d.ph) * 4; d.y = H(d.x, d.z); d.yaw = Math.atan2(d.x - me.x, d.z - me.z); }
      d.vx = (d.x - ox) / dt; d.vz = (d.z - oz) / dt;
      if (d._hp !== d.hp) { d._hp = d.hp; setTag(d.av.userData.tag, '연습 표적', d.hp, '#cbd2dc'); }
      drive(d.av, d, dt, t);
    }
    if (meAv) { const inCar = me.alive && !!me.car, showInCar = inCar && !carFpv;
      if (showInCar !== !!meAv.userData.inCar) { meAv.userData.inCar = showInCar; if (showInCar) { meAv.visible = true; meAv.userData.setWeapon(me.w); } else if (me.alive) { meAv.visible = false; meAv.userData.patch.mesh.visible = false; } }
      if (showInCar) { const [dx, dz] = driverPos(me.car); drive(meAv, { x: dx, y: 0, z: dz, yaw: me.car.yaw, pitch: 0, vx: 0, vz: 0, st: 0, seat: 1, al: true }, dt, t); meAv.userData.tag.visible = false; }
      else if (meAv.visible && !me.alive) drive(meAv, { x: me.x, y: me.y, z: me.z, yaw: me.yaw, pitch: 0, vx: 0, vz: 0, st: me.st, al: false, dk: DEATHS[me.dc], dieT: me.dieT }, dt, t); }
    if (!roundOver && (remotes.size || botsEnabled()) && me.tm >= 0) {
      const sc = teamScores(), wt = sc[0] >= WIN ? 0 : sc[1] >= WIN ? 1 : -1;
      if (wt >= 0) {
        roundOver = true; firing = false; const won = wt === me.tm;
        $('bTitle').textContent = won ? '승리' : '패배'; $('bTag').textContent = (won ? 'MISSION COMPLETE · ' : 'MISSION FAILED · ') + TEAMN[wt] + '팀 승리'; $('banner').className = won ? 'win' : 'lose';
        $('bText').textContent = `레드 ${sc[0]} : ${sc[1]} 블루 · 내 킬 ${me.k} · 데스 ${me.d}`;
        $('banner').classList.remove('hide'); if (document.pointerLockElement) document.exitPointerLock();
      }
    }
    if (t - sendT > 50) { sendT = t; sendState(); }
    if (t - statT > 500) { statT = t; status(); }
    hud(); if ((frameN & 1) === 1) drawMap(); birds(t); if (!$('board').classList.contains('hide') && t > boardT) { boardT = t + 400; drawBoard(); }
  } else {
    orbit += dt; const zc = -105 + (orbit * 3) % 200;   // lobby: a slow drift down the avenue toward the low sun
    cam.position.set(Math.sin(orbit * .1) * 4, 5.5 + Math.sin(orbit * .07) * 1.5, zc); cam.lookAt(0, 6, zc + 60); vmRoot.visible = false;
    if (cam.fov !== 75) { cam.fov = 75; cam.updateProjectionMatrix(); }
  }
  // effects: 3D hot-core bullet streak tracers travel forward & fade
  for (const tr of tracers) if (tr.life > 0) {
    tr.life -= dt * 10.5;
    if (tr.life <= 0) { tr.l.visible = false; continue; }
    const p = 1 - tr.life;
    tr.l.position.copy(tr.a).lerp(tr.b, clamp(.22 + p * .72, 0, .95));
    tr.l.material.opacity = tr.life * .95;
  }
  partsBB.begin(); for (const p of parts) if (p.life > 0) { p.life -= dt; p.v.y -= 3 * dt; p.p.addScaledVector(p.v, dt); const k = p.life / p.max; if (p.life > 0) partsBB.add(p.p, p.size * (1.6 - k), p.c.r, p.c.g, p.c.b, k * .75); } partsBB.end();
  for (const s of shells) if (s.life > 0) { s.life -= dt; s.v.y -= 14 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += dt * 20; s.m.rotation.z += dt * 13; const g = H(s.m.position.x, s.m.position.z) + .02; if (s.m.position.y < g) { if (s.v.y < -1.6 && AC) play('f_metalClick', { p: s.m.position, ref: 3, vol: .16, rate: 2.1 + Math.random() * .7, jit: .1, rev: 0 }); s.m.position.y = g; s.v.y *= -.3; s.v.x *= .5; s.v.z *= .5; } if (s.life <= 0) s.m.visible = false; }
  for (const f of remoteFlashes) if (f.s.visible && t > f.until) f.s.visible = false;
  // camera-bound things
  vmRoot.position.copy(cam.position); vmRoot.quaternion.copy(cam.quaternion);
  if (vmRoot.visible) { const fp = WEAPONS[me.w].fp; fpBody.position.set(fp[0], fp[1], fp[2]); fpBody.rotation.y = fp[3]; vmRoot.updateMatrixWorld(true); vmCam.position.copy(cam.position); vmCam.quaternion.copy(cam.quaternion); fpBody.userData.update(dt, gun, cam.quaternion, fpArgs); }
  sky.position.copy(cam.position);
  raidUpdate(t, dt); blackoutUpdate(); propsUpdate(dt); dropUpdate(t); healsUpdate(t); flameUpdate(dt); boomFxUpdate(dt); SPARKS.update(dt); helmetsUpdate(dt); dustUpdate(dt); nightSky.update(dt, t); STORM.update(t, dt); pingsUpdate(); flares(t, dt); debrisUpdate(dt); avatarLOD(t);
  world.update(t / 1000, dt, cam.position);
  const ts = 120 / Q.sh, sx = Math.round(cam.position.x / ts) * ts, sz = Math.round(cam.position.z / ts) * ts;
  sun.target.position.set(sx, cam.position.y, sz); sun.position.set(sx + sunDir.x * 450, cam.position.y + sunDir.y * 450, sz + sunDir.z * 450);
  vmSun.position.copy(cam.position).addScaledVector(sunDir, 10); vmSun.target.position.copy(cam.position);
  // post look: hurt and stun
  me.hurtFx = Math.max(0, (me.hurtFx || 0) - dt * 1.6); me.stun = Math.max(0, (me.stun || 0) - dt * .4);
  ASH.update(t);
  { let k = 0; if (Q === QUAL.high && TOD === 'day') { cam.getWorldDirection(camF); const fd = camF.dot(sunDir); if (fd > .1) { sunV.copy(cam.position).addScaledVector(sunDir, 500).project(cam); const off = Math.max(Math.abs(sunV.x), Math.abs(sunV.y)); k = clamp((fd - .1) / .4, 0, 1) * clamp((1.6 - off) / 1.1, 0, 1) * (1 - adsK * .6); grade.uniforms.uSun.value.set(sunV.x * .5 + .5, sunV.y * .5 + .5, k); } } if (!k) grade.uniforms.uSun.value.z = 0; }
  me.heat = Math.max(0, (me.heat || 0) - dt * 1.85);
  for (const gn of guns) if (gn.userData.hotMesh) {
    const hm = gn.userData.hotMesh, hk = gn === gun && me.alive ? clamp(((me.heat || 0) - 3.2) / 11.5, 0, 1) : 0;
    hm.visible = hk > .01;
    if (hm.visible) { hm.material.opacity = hk * .82; hm.material.color.setRGB(1.8 + hk * 2.8, .22 + hk * 1.15, .02 + hk * .24); }
  }
  if (me.heat > 3.5 && !firing && me.alive && !me.car && !me.chute && !me.driveBy && !WEAPONS[me.w].melee && t > (me.smT || 0) && gun.userData.muzzle) { me.smT = t + 95; vmToWorld(gun.userData.muzzle.getWorldPosition(gp)); burst(gp, 1, 0xa8a39b, .35, .16 + Math.random() * .1, 1.3); }
  grade.uniforms.uTime.value = t / 1000; grade.uniforms.uStun.value = playing ? me.stun : 0;
  grade.uniforms.uHurt.value = playing && me.alive ? Math.max(me.hurtFx, me.hp < 35 ? (35 - me.hp) / 35 * (.45 + .2 * Math.sin(t / 260)) : 0) : 0;
  // shadows every frame on high, every 2nd/3rd frame lower down; resolution drops a little when frames run long
  frameN++; if (frameN % Q.shN === 0) R.shadowMap.needsUpdate = true;
  const raw = t - (frame.lt || t); frame.lt = t; ftAvg += (Math.min(raw, 100) - ftAvg) * .05;
  // keeping up: under ~48 fps the picture is rendered a little smaller (down to 60%), and back up when there is room;
  // still slow at the smallest size -> one graphics step down for this session (the menu shows it and can put it back)
  if (playing && t > ftT) { ftT = t + 3000; const was = dynPR;
    if (ftAvg > 19 && dynPR > .6) dynPR = Math.max(.6, dynPR - .1); else if (ftAvg < 14.5 && dynPR < 1) dynPR = Math.min(1, dynPR + .05);
    if (was !== dynPR) { R.setPixelRatio(Q.pr * dynPR); composer.setPixelRatio(Q.pr * dynPR); resize(); } }
  if (Q.post) composer.render();
  else { R.autoClear = false; R.clear(); R.render(scene, cam); R.clearDepth(); R.render(vmScene, vmCam); R.autoClear = true; }
}
// soldiers far away (past 45 m) stop casting shadows: their shadow is a few pixels, but each one is a whole skinned body drawn again
let lodT = 0;
function avatarLOD(t) {
  if (t < lodT) return; lodT = t + 250;
  const near = av => { if (!av) return; const n = av === meAv || av.position.distanceToSquared(cam.position) < 45 * 45; if (av.userData.lodNear === n) return; av.userData.lodNear = n;
    if (!av.userData.casters) { av.userData.casters = []; av.traverse(o => { if (o.isMesh && o.castShadow) av.userData.casters.push(o); }); }
    for (const o of av.userData.casters) o.castShadow = n; };
  near(meAv); for (const d of dummies) near(d.av); for (const r of remotes.values()) near(r.av); for (const b of bots) near(b.av);
  // small detail far away: window-frame tiles past ~115 m, car lamps / plates / rims and the cabins inside
  const cx = cam.position.x, cz = cam.position.z;
  for (const [o, x, z, r] of W.detail || []) o.visible = Math.hypot(x - cx, z - cz) - r < 115;
  for (const c of W.cars) {
    if (!c.obj) continue;
    const d = Math.hypot(c.obj.position.x - cx, c.obj.position.z - cz);
    const L = c.obj.userData.lod; if (L && L.length) for (const [m, k] of L) m.visible = d < k;
    const shOn = d < 55;
    if (c.obj.userData.shNear !== shOn) {
      c.obj.userData.shNear = shOn;
      if (!c.obj.userData.casters) { c.obj.userData.casters = []; c.obj.traverse(o => { if (o.isMesh && o.castShadow) c.obj.userData.casters.push(o); }); }
      for (const o of c.obj.userData.casters) o.castShadow = shOn;
    }
  }
}
function hurtSelf(dmg) { if (me.alive) hurt(dmg, null); }

/* ---------- input ---------- */
function lock() { try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cv; if (playing && !roundOver) $('pause').classList.toggle('hide', locked); if (!locked) { firing = false; ads = false; } });
document.addEventListener('pointerlockerror', () => { if (playing && !freeLook) { freeLook = true; $('pause').classList.add('hide'); feed('마우스 잠금이 막혀서 자유 시점으로 바꿨어요', 'x'); } });
let mouseAvg = 0;
document.addEventListener('mousemove', e => { if (!playing || !(locked || freeLook)) return; { const mm = Math.abs(e.movementX) + Math.abs(e.movementY); if (mm > 260 && mm > mouseAvg * 7 + 80) { mouseAvg *= .5; return; } mouseAvg += (mm - mouseAvg) * .3; } if (e.movementX || e.movementY) lastMouseT = now(); const k = sens * cam.fov / 75; me.yaw -= e.movementX * k; me.pitch = clamp(me.pitch - e.movementY * k, -1.45, 1.45); });
cv.addEventListener('mousedown', e => { if (!playing) return; if (!locked && !freeLook) { lock(); return; } if (e.button === 0) firing = true; if (e.button === 2 && !me.car) ads = true; });
addEventListener('mouseup', e => { if (e.button === 0) firing = false; if (e.button === 2) ads = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
const WHEEL_ORDER = [6, 0, 7, 1, 2, 3, 8];
cv.addEventListener('wheel', e => {
  if (!playing || !me.alive || me.car) return;
  e.preventDefault();
  // PUBG variable scope zoom: scroll wheel while ADS with Kar98k switches 4x <-> 8x!
  if (WEAPONS[me.w].scope && adsK > .75) {
    const nz = e.deltaY < 0 ? 8 : 4;
    if (nz !== me.scopeZoom) { me.scopeZoom = nz; play('f_metalClick', { vol: .35, rate: nz === 8 ? 1.5 : 1.1 }); }
    return;
  }
  const dir = e.deltaY > 0 ? 1 : -1;
  const avail = WHEEL_ORDER.filter(w => !(WEAPONS[w].throwable && me.ammos[w] <= 0));
  const spec = WEAPONS.findIndex((W, idx) => W.special && me.ammos[idx] > 0);
  if (spec >= 0) avail.push(spec);
  const curIdx = Math.max(0, avail.indexOf(me.w));
  setWeapon(avail[(curIdx + dir + avail.length) % avail.length]);
}, { passive: false });
function useEnergyDrink() {
  if (!me.alive || me.car || me.swim || me.drinkT > 0) return;
  if ((me.drinks || 0) <= 0) { feed('에너지 드링크가 없어요 · 부활 시 2개 지급', 'x'); return; }
  me.drinks--; me.drinkT = 2.4; ads = false; firing = false;
  play('f_cloth2', { vol: .5 }); play('f_metalClick', { vol: .35, rate: 1.7, delay: .2 });
  feed('에너지 드링크 마시는 중 (2.4초)…', 'k');
}
addEventListener('keydown', e => {
  if (!playing || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Tab') { e.preventDefault(); if (!e.repeat) { drawBoard(); $('board').classList.remove('hide'); } return; }
  keys[e.code] = true;
  // PUBG Ctrl+1..4 vehicle seat switching
  if ((e.ctrlKey || keys.ControlLeft || keys.ControlRight) && (me.car || me.ride) && /^Digit[1-4]$/.test(e.code)) {
    e.preventDefault(); switchCarSeat(+e.code.slice(5) - 1); return;
  }
  // Vehicle controls (F or E exits car/ride; F enters car/ride on foot; V toggles 1st/3rd person cockpit cam; L toggles headlights; H honks)
  if ((e.code === 'KeyF' || (e.code === 'KeyE' && (me.car || me.ride))) && !e.repeat && me.alive && !roundOver) {
    if (me.chute) {
      const g = groundAt(me.x, me.z, me.y);
      if (me.y - g < 16) { me.chute = false; chuteRig.visible = false; me.fallY = me.y; play(SET.cloth, { vol: .55 }); feed('낙하산 조기 분리!', 'k'); }
      else feed('고도가 너무 높아요 (16m 이하에서 F 조기 분리)', 'x');
      return;
    }
    if (me.ride) { exitRide(); return; }
    if (me.car) { exitCar(); return; }
    if (e.code === 'KeyF') {
      const c = nearCar(); if (c) { enterCar(c); return; }
      const rc = nearRide(true); if (rc) { enterRide(rc); return; }
    }
  }
  if (e.code === 'KeyV' && !e.repeat && (me.car || me.ride)) {
    carFpv = !carFpv; feed(carFpv ? '1인칭 운전석 시점' : '3인칭 차량 추적 시점', 'k'); play('f_cloth1', { vol: .3 }); return;
  }
  if (e.code === 'KeyL' && !e.repeat && me.car) {
    me.car.lights = !me.car.lights; play('f_metalClick', { vol: .45, rate: 1.4 }); feed(me.car.lights ? '헤드라이트 켜짐' : '헤드라이트 꺼짐 (스텔스)', 'k'); return;
  }
  if (e.code === 'KeyG' && !e.repeat) doPing();
  if (e.code === 'KeyH' && !e.repeat && me.car) { me.hn = (me.hn || 0) + 1; horn(me.car.x, me.car.z, true); }
  if (me.car) { if (e.code === 'Space') e.preventDefault(); return; }
  if (e.code === 'KeyR' && me.alive) startReload();
  if (e.code === 'KeyB' && !e.repeat && me.alive && WEAPONS[me.w].selFire) {
    me.fireMode = me.fireMode === 'auto' ? 'semi' : 'auto';
    play('f_metalClick', { vol: .5, rate: me.fireMode === 'auto' ? 1.3 : 1.0 });
    feed(WEAPONS[me.w].name + ' · ' + (me.fireMode === 'auto' ? '연사 (AUTO)' : '단발 (SINGLE)'), 'k');
  }
  if (e.code === 'KeyI' && !e.repeat && me.alive && !me.car && !me.chute && me.reload <= 0 && !ads && !firing) {
    me.inspT = 2.45; play(SET.cloth, { vol: .35 }); play('f_metalClick', { vol: .24, delay: .55, rate: 1.2 }); play(SET.cloth, { vol: .3, delay: 1.45 });
  }
  if (e.code === 'KeyC' && !e.repeat) {
    const canSlide = (me.sprint || (keys.KeyW && (keys.ShiftLeft || keys.ShiftRight) && Math.hypot(me.vx, me.vz) > 5.0)) && me.ground && !me.swim && !me.ride && !me.chute && (me.slideCool || 0) <= 0;
    if (canSlide) {
      me.slideT = .76; me.slideCool = 1.15; me.st = 1; me.sprint = false; me.inspT = 0;
      const spd = Math.max(9.8, Math.hypot(me.vx, me.vz) * 1.28);
      me.slideVx = -Math.sin(me.yaw) * spd; me.slideVz = -Math.cos(me.yaw) * spd;
      play('f_cloth3', { vol: .55, rate: .92 }); noiseHit(.18, 1150, .4, 0, 'bandpass');
      burst(tmp.set(me.x, me.y + .1, me.z), 4, TOD === 'storm' ? 0x9cb4c8 : 0x8e867a, 2.4, .35, .55);
    } else if (me.slideT <= 0) setStance(1);
  }
  if (e.code === 'KeyZ' && !e.repeat) setStance(2);
  // PUBG weapon slots: 1 M416, 2 Kar98k, 3 S1897 Shotgun, 4 Pistol / Knife toggle, 5 Frag / Smoke toggle, 6 Supply Special, 7 Energy Drink, X Knife
  if (e.code === 'Digit1') setWeapon(6);
  if (e.code === 'Digit2') setWeapon(0);
  if (e.code === 'Digit3') setWeapon(7);
  if (e.code === 'Digit4') setWeapon(me.w === 1 ? 2 : 1);
  if (e.code === 'KeyX' && !e.repeat) setWeapon(2);
  if (e.code === 'Digit5') {
    if (me.w === 3 && me.ammos[8] > 0) setWeapon(8);
    else if (me.w === 8 && me.ammos[3] > 0) setWeapon(3);
    else if (me.ammos[3] > 0) setWeapon(3);
    else if (me.ammos[8] > 0) setWeapon(8);
    else feed('투척 무기를 모두 썼어요 · 부활 시 보충', 'x');
  }
  if (e.code === 'Digit6') { const k = WEAPONS.findIndex((W, i) => W.special && me.ammos[i] > 0); if (k >= 0) setWeapon(k); else feed('보급 특수무기가 없어요 · 노란 보급상자에서 획득', 'x'); }
  if (e.code === 'Digit7' && !e.repeat) useEnergyDrink();
  if (e.code === 'Backquote' && !e.repeat) setWeapon(me.lastW);
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat && e.code === 'Space') keys.Space = false;
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Tab') $('board').classList.add('hide'); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; firing = false; });

/* ---------- lobby & in-game pause settings ---------- */
let saved = {}; try { saved = JSON.parse(localStorage.getItem('duel-field') || '{}') || {}; } catch (e) {}
$('nick').value = String(saved.n || '플레이어' + (100 + Math.random() * 900 | 0)).slice(0, 12); if (saved.code) $('code').value = String(saved.code).slice(0, 20);
myColor = clamp(num(saved.c, 1) | 0, 0, PAL.length - 1);
if (saved.s) $('sens').value = clamp(num(saved.s, 22), 8, 50);
if (saved.vol !== undefined) $('vol').value = clamp(num(saved.vol, 85), 0, 100);
if (saved.bots && ['battle', 'intense', 'off'].includes(saved.bots)) $('bots').value = saved.bots;
if (saved.bdiff && ['easy', 'normal', 'hard'].includes(saved.bdiff)) $('bdiff').value = saved.bdiff;
botMode = $('bots').value; botDiff = $('bdiff').value;
// rain is the new default: everyone starts in the storm once (wv 2), after that their own pick sticks
if (saved.wv !== 2) saved.tod = 'storm';
$('tod').value = saved.tod === 'day' || saved.tod === 'storm' || saved.tod === 'night' ? saved.tod : 'storm';
if ($('ptod')) $('ptod').value = $('tod').value;
if (saved.deploy && ['first', 'air', 'ground'].includes(saved.deploy)) $('deploy').value = saved.deploy;
deployMode = $('deploy') ? $('deploy').value : 'first';
if ($('pdeploy')) $('pdeploy').value = deployMode;
function savePrefs() {
  try {
    localStorage.setItem('duel-field', JSON.stringify({
      n: $('nick').value.trim().slice(0, 12) || myName || '플레이어',
      code: cleanCode($('code').value),
      c: myColor, s: $('sens').value, vol: $('vol').value,
      tod: $('tod').value, wv: 2, deploy: deployMode,
      bots: $('bots').value, bdiff: $('bdiff').value
    }));
  } catch (e) {}
}
const syncTOD = k => { $('tod').value = k; if ($('ptod')) $('ptod').value = k; applyTOD(k); if (k === 'storm') STORM.strike(now() + 900); savePrefs(); };
$('tod').addEventListener('change', () => syncTOD($('tod').value));
if ($('ptod')) $('ptod').addEventListener('change', () => syncTOD($('ptod').value));
const syncDeploy = k => { deployMode = k; if ($('deploy')) $('deploy').value = k; if ($('pdeploy')) $('pdeploy').value = k; savePrefs(); };
if ($('deploy')) $('deploy').addEventListener('change', () => syncDeploy($('deploy').value));
if ($('pdeploy')) $('pdeploy').addEventListener('change', () => syncDeploy($('pdeploy').value));
$('sw').innerHTML = PAL.map((c, i) => `<button type="button" aria-label="색 ${i + 1}" style="background:${c}" data-i="${i}"></button>`).join('');
function paintSw() { for (const b of $('sw').children) b.setAttribute('aria-pressed', String(+b.dataset.i === myColor)); }
paintSw();
$('sw').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { myColor = +b.dataset.i; paintSw(); savePrefs(); } });
const syncSens = v => { $('sens').value = $('psens').value = v; $('sensv').textContent = $('psensv').textContent = v; sens = v / 10000; savePrefs(); };
$('sens').addEventListener('input', () => syncSens($('sens').value));
$('psens').addEventListener('input', () => syncSens($('psens').value));
syncSens($('sens').value);
const syncVol = v => { $('vol').value = $('pvol').value = v; $('volv').textContent = $('pvolv').textContent = v; setMasterVol(v / 100); savePrefs(); };
$('vol').addEventListener('input', () => syncVol($('vol').value));
$('pvol').addEventListener('input', () => syncVol($('pvol').value));
syncVol($('vol').value);
const syncBots = m => {
  $('bots').value = $('pbots').value = m; botMode = m; savePrefs();
  if (playing && !remotes.size) {
    if (m === 'off') { clearBots(); me.tm = -1; if (meAv) meAv.userData.setTeam(teamCol(-1)); }
    else { if (me.tm < 0) me.tm = 0; if (meAv) meAv.userData.setTeam(teamCol(me.tm)); spawnBots(); }
    status();
  }
};
$('bots').addEventListener('change', () => syncBots($('bots').value));
$('pbots').addEventListener('change', () => syncBots($('pbots').value));
$('pbots').value = $('bots').value;
$('bdiff').addEventListener('change', () => { botDiff = $('bdiff').value; savePrefs(); });
const cleanCode = v => { v = String(v).toLowerCase().replace(/[^a-z0-9_.-]/g, '').replace(/^[^a-z0-9]+/, '').slice(0, 40); return v || 'duel'; };
function start() {
  initAudio(); setMasterVol($('vol').value / 100);
  myName = $('nick').value.trim().slice(0, 12) || '플레이어'; code = cleanCode($('code').value); $('code').value = code;
  botMode = $('bots').value; botDiff = $('bdiff').value; savePrefs();
  $('lobby').classList.add('hide'); $('hud').classList.remove('hide'); playing = true; me.joinT = now();
  if (botMode !== 'off' && !remotes.size) me.tm = 0; else if (!remotes.size) me.tm = -1;
  if (!meAv) meAv = avatar(teamCol(me.tm)); meAv.userData.setTeam(teamCol(me.tm)); meAv.userData.tag.visible = false; meAv.visible = false;
  me.k = me.d = 0; practiceK = 0; firstDropDone = false; me.nextAir = false; respawn(); placeDummies(); if (botMode !== 'off') spawnBots(); lock();
  if (roomNS) { roomNS.presence({ n: myName, room: code }).catch(() => {}); doJoin(); } status();
}
let claudeOnly = false;
const ghURL = () => 'https://sdy0326.github.io/duel/?room=' + encodeURIComponent(cleanCode($('code').value)) + '&name=' + encodeURIComponent($('nick').value.trim().slice(0, 12));
$('join').addEventListener('click', () => {
  if (!claudeOnly) return start();
  const w = window.open(ghURL(), '_blank'); $('ghlink').href = ghURL();
  if (!w) $('ghlink').textContent = '새 창이 막혔어요 · 여기를 눌러서 열어주세요 → sdy0326.github.io/duel';
});
$('here').addEventListener('click', e => { e.preventDefault(); start(); });
for (const id of ['code', 'nick']) $(id).addEventListener('input', () => { $('ghlink').href = ghURL(); });
// arriving from that button: the room and the name come along
setTimeout(() => { try { const q = new URLSearchParams(location.search); if (q.get('room')) $('code').value = cleanCode(q.get('room')); if (q.get('name')) $('nick').value = q.get('name').slice(0, 12); } catch (e) {} }, 0);
for (const id of ['nick', 'code']) $(id).addEventListener('keydown', e => { if (e.key === 'Enter') start(); });
$('resume').addEventListener('click', () => { initAudio(); $('pause').classList.add('hide'); lock(); });
$('leave').addEventListener('click', async () => {
  playing = false; if (me.car) exitCar(true); if (me.ride) me.ride = null; clearBots();
  $('pause').classList.add('hide'); $('hud').classList.add('hide'); $('banner').classList.add('hide'); $('lobby').classList.remove('hide');
  for (const d of dummies) { d.av.visible = false; d.av.userData.patch.mesh.visible = false; } if (meAv) meAv.visible = false; await leaveRoom(); if (roomNS) roomNS.presence({ room: null }).catch(() => {});
});
$('rematch').addEventListener('click', () => { initAudio(); newRound(Math.max(me.rd, ...[...remotes.values()].map(r => num(r.q && r.q.rd))) + 1); lock(); });

function renderOthers() {
  if (!roomNS) return; const ul = $('others'); ul.textContent = '';
  for (const p of roomNS.peers()) {
    if (p.sameTab || p.kind !== 'viewer') continue; const q = p.presence || {}, rm = typeof q.room === 'string' ? cleanCode(q.room) : '';
    const li = document.createElement('li'), s = document.createElement('span'); s.textContent = String(q.n || '누군가').slice(0, 12) + (rm ? ` · 「${rm}」 방에서 플레이 중` : ' · 로비에 있음'); li.append(s);
    if (rm) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '같이 하기'; b.onclick = () => { $('code').value = rm; start(); }; li.append(b); }
    ul.append(li);
  }
}

applyQuality();
frame();
window.__duelReady = true;
$('join').disabled = false; $('join').textContent = '출격하기';
const C = window.claude, myUid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
let NET = null;
function gotNet(ns) {
  const first = !roomNS; roomNS = ns; $('ndot').classList.add('on');
  $('ntext').textContent = '실시간 멀티 연결됨 · 혼자일 땐 분대 AI와 즉시 교전해요';
  if (first) ns.onPeers(renderOthers);
  if (playing) { ns.presence({ n: myName, room: code }).catch(() => {}); if (!Rm) doJoin(); } else ns.presence({ n: $('nick').value.slice(0, 12) }).catch(() => {});
}
say('실시간 연결 준비 중…');
import('./net.js?v=12151428').then(m => {
  if (!m.combine) throw new Error('old net.js');
  NET = m.combine(myUid); let pending = 2;
  const done = () => { if (--pending === 0 && !NET.size) $('ntext').textContent = '오프라인 모드 · 분대 AI 시가전 바로 플레이 가능'; };
  m.makeNet().then(ns => { NET.add(ns, true); gotNet(NET); }).catch(() => { if (C) { claudeOnly = true; $('ghlink').href = ghURL(); $('ghlink').classList.remove('hide'); $('here').classList.remove('hide'); if (!$('join').disabled) $('join').textContent = '친구들 있는 곳으로 출격 ↗'; } }).finally(done);
  if (C && C.use) C.use('room').then(ns => { if (ns) { NET.add(ns, false); gotNet(NET); } }).catch(() => {}).finally(done); else done();
}).catch(() => {
  const fail = () => { $('ntext').textContent = '오프라인 모드 · 분대 AI 시가전 바로 플레이 가능'; };
  if (C && C.use) C.use('room').then(ns => ns ? gotNet(ns) : fail()).catch(fail); else fail();
});
