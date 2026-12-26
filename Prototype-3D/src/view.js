// PART 3: the 3D world. It only draws what the battle rules (SIM) decide. World units are kilometres.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { makeFriend, makeEnemy, makeAwacs, makeMissile, makeChute } from './models.js';

const FOV = 42, ALT = 3.2, ALT_LOW = 0.75, ALT_AWACS = 3.6, REAL = 0.0189, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const HORIZON = new THREE.Color(0xe0b48c), SUN = new THREE.Vector3(-0.72, 0.30, -0.62).normalize();
let R, scene, camera, composer, bloom, W = 1, H = 1, quality = 'high', sea, sky, clouds, sunLight;
let smoke, fire, tracers, time = 0, real = 0;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler();
let wisp = 0; const camState = { d: 100, k: 6, near: 0, L: 0.1 };

/* ---------- small textures, made here ---------- */
function canvasTex(n, fn, srgb) { const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function noise2(seed) { // tileable value noise
  const N = 64, a = new Float32Array(N * N); let s = seed; for (let i = 0; i < N * N; i++) { s = (s * 16807) % 2147483647; a[i] = s / 2147483647; }
  const f = t => t * t * (3 - 2 * t), at = (x, y, p) => a[((y % p + p) % p) * N + ((x % p + p) % p)];
  return (x, y, p) => { x *= p; y *= p; const xi = Math.floor(x), yi = Math.floor(y), u = f(x - xi), v = f(y - yi); return lerp(lerp(at(xi, yi, p), at(xi + 1, yi, p), u), lerp(at(xi, yi + 1, p), at(xi + 1, yi + 1, p), u), v); };
}
const nz = noise2(12345), fbm = (x, y, p, o = 5) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += nz(x, y, p) * a; t += a; a *= 0.5; p *= 2; if (p > 64) break; } return s / t; };
function normalTex() {
  const n = 256, h = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = fbm(x / n, y / n, 8, 4);
  const t = canvasTex(n, (c) => { const im = c.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, dx = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * 5, dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * 5, l = Math.hypot(dx, dy, 1); im.data[i] = (dx / l * 0.5 + 0.5) * 255; im.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; im.data[i + 2] = 255 / l; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/* ---------- the world ---------- */
const SKY_GLSL = `vec3 skyCol(vec3 d, vec3 sun){ float h = clamp(d.y,0.,1.); vec3 c = mix(vec3(.80,.50,.31), vec3(.36,.42,.50), smoothstep(0.,.22,h)); c = mix(c, vec3(.075,.16,.27), smoothstep(.12,.75,h));
  float s = max(dot(d,sun),0.); c += vec3(1.,.55,.25)*pow(s,8.)*.35 + vec3(1.,.75,.45)*pow(s,90.)*.8 + vec3(1.,.9,.7)*smoothstep(.9993,.9997,s)*9.; return c; }`;
function buildSky() {
  sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { sun: { value: SUN } }, vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: SKY_GLSL + 'varying vec3 d; uniform vec3 sun; void main(){ gl_FragColor = vec4(skyCol(normalize(d),sun),1.); }' }));
  sky.renderOrder = -10; scene.add(sky);
}
function buildSea() {
  const nt = normalTex();
  sea = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800, 1, 1).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, nt: { value: nt }, sun: { value: SUN }, fogC: { value: HORIZON }, cam: { value: new THREE.Vector3() }, dens: { value: 0.0045 } },
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }',
    fragmentShader: SKY_GLSL + `varying vec3 w; uniform float t, dens; uniform sampler2D nt; uniform vec3 sun, fogC, cam;
      void main(){ vec3 V = cam - w; float D = length(V); V /= D; vec2 p = w.xz;
        vec3 n1 = texture2D(nt, p*.42 + vec2(t*.010, t*.006)).xyz*2.-1., n2 = texture2D(nt, p*.105 - vec2(t*.004, t*.003)).xyz*2.-1., n3 = texture2D(nt, p*.017 + vec2(t*.0006,0.)).xyz*2.-1.;
        float near = exp(-D*.05), mid = exp(-D*.012); vec2 s = n1.xy*.55*near + n2.xy*.5*mid + n3.xy*.35; vec3 N = normalize(vec3(s.x, 2.6, s.y));
        float F = .03 + .97*pow(1.-max(dot(N,V),0.),5.); vec3 r = reflect(-V,N); r.y = abs(r.y);
        vec3 deep = mix(vec3(.010,.050,.066), vec3(.022,.095,.108), .5+.5*n3.x); vec3 c = mix(deep, skyCol(normalize(r),sun)*.8, F*.75);
        float g = max(dot(r,sun),0.); c += vec3(1.,.66,.36)*(pow(g,220.)*1.6 + pow(g,26.)*.13);
        c = mix(c, fogC*.86, 1.-exp(-pow(D*dens,2.))); gl_FragColor = vec4(c,1.); }`
  }));
  sea.position.y = 0; scene.add(sea);
}
// The same invented islands as the flat map: [x, y, rx, ry, seed, peak in km]
const LAND = [[-74, 4, 34, 62, 1.2, 1.5], [-26, 30, 5, 3.4, 2.2, 0.5], [-20, 34, 2.2, 1.6, 0.4, 0.28], [-30, -27, 4.2, 6, 4.1, 0.55], [18, 25, 6.5, 3.5, 3.3, 0.5], [27, -22, 3.6, 5.6, 5.4, 0.6], [33, -29, 1.7, 1.4, 1.1, 0.2], [94, -10, 28, 58, 2.7, 1.5]];
function buildLand() {
  const sand = new THREE.Color(0xb39d72), green = new THREE.Color(0x3d5330), dry = new THREE.Color(0x6b6a41), rock = new THREE.Color(0x776c60), c = new THREE.Color();
  LAND.forEach(([cx, cy, rx, ry, seed, peak]) => {
    const big = rx > 20, A = big ? 220 : 110, B = big ? 70 : 34, pos = [], col = [], idx = [];
    const rad = a => 1 + 0.17 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + seed * 2.3) + 0.05 * Math.sin(a * 11 + seed * 5);
    for (let i = 0; i <= B; i++) for (let k = 0; k < A; k++) {
      const a = k / A * PI * 2, u = Math.pow(i / B, 0.8), rr = u * rad(a), x = Math.cos(a) * rx * rr, z = Math.sin(a) * ry * rr;
      const s = big ? 0.011 : 0.055, n = fbm(x * s + seed + 9, z * s + seed + 9, 8, 5), ridge = 1 - Math.abs(fbm(x * s * 1.7 + 3 + seed, z * s * 1.7 + 7, 8, 4) * 2 - 1);
      const inl = clamp((1 - u) * (big ? 9 : 2.6), 0, 1), h = u > 0.995 ? -0.03 : 0.012 + inl * inl * peak * clamp(n * 0.9 + ridge * 0.75 - 0.72, 0.03, 1) * 1.5;
      pos.push(cx + x, h, cy + z); const q = h / peak; c.copy(sand).lerp(green, clamp((h - 0.014) / 0.035, 0, 1)).lerp(dry, clamp(n * 2.4 - 1.05, 0, 0.8)).lerp(rock, clamp(q * 1.8 - 0.55, 0, 1)); col.push(c.r, c.g, c.b);
    }
    for (let i = 0; i < B; i++) for (let k = 0; k < A; k++) { const a = i * A + k, b = i * A + (k + 1) % A, d = a + A, e = b + A; idx.push(a, b, d, b, e, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide })));
    // shallow water around it
    const p2 = [], a2 = [], i2 = []; for (let k = 0; k < A; k++) { const a = k / A * PI * 2; [[0.97, 0.75], [1 + (big ? 0.035 : 0.13), 0.32], [1 + (big ? 0.08 : 0.34), 0]].forEach(([m, al]) => { p2.push(cx + Math.cos(a) * rx * rad(a) * m, 0.006, cy + Math.sin(a) * ry * rad(a) * m); a2.push(0.16, 0.52, 0.50, al); }); }
    for (let k = 0; k < A; k++) for (let m = 0; m < 2; m++) { const a = k * 3 + m, b = ((k + 1) % A) * 3 + m; i2.push(a, b, a + 1, b, b + 1, a + 1); }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); s.setAttribute('color', new THREE.Float32BufferAttribute(a2, 4)); s.setIndex(i2);
    const sm = new THREE.Mesh(s, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 })); sm.renderOrder = -5; scene.add(sm);
  });
}
function buildClouds() {
  const tex = canvasTex(256, (c, n) => { const im = c.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, dx = x / n - 0.5, dy = y / n - 0.5, r = Math.hypot(dx, dy * 1.25) * 2, f = fbm(x / n, y / n, 4, 5), a = clamp((1 - r) * 1.5 + (f - 0.52) * 2.4, 0, 1) * clamp((1 - r) * 3, 0, 1), l = clamp(0.72 + (f - 0.5) * 0.7 - dy * 0.55, 0, 1); im.data[i] = 255 * clamp(l * 1.05, 0, 1); im.data[i + 1] = 255 * l * 0.955; im.data[i + 2] = 255 * l * 0.90; im.data[i + 3] = 235 * a; } c.putImageData(im, 0, 0); }, true);
  clouds = new THREE.Group(); let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const m = [0, 1, 2].map(i => new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, rotation: i * 2.1, opacity: 0.8, fog: true }));
  m.push(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.5, fog: true }));
  for (let i = 0; i < 46; i++) { const x = -75 + rnd() * 160, z = -62 + rnd() * 122, y = 1.0 + rnd() * 0.5, n = 3 + (rnd() * 5 | 0), sz = 1.6 + rnd() * 2.8; for (let k = 0; k < n; k++) { const p = new THREE.Sprite(m[(rnd() * 3) | 0]); p.position.set(x + (rnd() - 0.5) * sz * 2.2, y + rnd() * sz * 0.13, z + (rnd() - 0.5) * sz * 1.4); const q = sz * (0.7 + rnd() * 0.7); p.scale.set(q * 1.5, q * 0.72, 1); p.userData.far = i % 2; clouds.add(p); } }
  for (let i = 0; i < 26; i++) { const x = -45 + rnd() * 95, z = -40 + rnd() * 80, y = 2.0 + rnd() * 1.1, sz = 0.35 + rnd() * 0.7; for (let k = 0; k < 4; k++) { const p = new THREE.Sprite(m[3]); p.position.set(x + (rnd() - 0.5) * sz * 2, y + rnd() * sz * 0.15, z + (rnd() - 0.5) * sz * 1.4); p.scale.set(sz * 1.5, sz * 0.7, 1); clouds.add(p); } }
  clouds.userData.m = m; scene.add(clouds);
}

/* ---------- particles: smoke and fire. Each one is written once, the graphics card moves it ---------- */
class Puffs {
  constructor(max, additive) {
    this.max = max; this.i = 0; const g = this.g = new THREE.BufferGeometry(), mk = (n, s) => { const a = new THREE.BufferAttribute(new Float32Array(max * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.p = mk('position', 3); this.v = mk('vel', 3); this.c = mk('col', 4); this.s = mk('size', 4); for (let i = 0; i < max; i++) this.s.array[i * 4 + 2] = -1e6; // size: from, to, birth, life
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { t: { value: 0 }, h: { value: 800 }, grav: { value: additive ? 0.0 : 0.0 } },
      vertexShader: `attribute vec3 vel; attribute vec4 col, size; uniform float t, h; varying vec4 c; void main(){ float a = (t-size.z)/size.w; c = col; if (a<0.||a>1.) { gl_Position = vec4(9.,9.,9.,1.); gl_PointSize = 0.; return; } float q = t-size.z; vec3 p = position + vel*(1.-exp(-q*1.4))/1.4; vec4 m = modelViewMatrix*vec4(p,1.);
        c.a *= ${additive ? '(1.-a)*(1.-a)' : 'smoothstep(0.,.06,a)*(1.-a)'}; float s = mix(size.x,size.y,sqrt(a)); gl_PointSize = clamp(s*h/max(-m.z,.02), ${additive ? '2.2' : '1.6'}, 420.); gl_Position = projectionMatrix*m; }`,
      fragmentShader: `varying vec4 c; void main(){ vec2 q = gl_PointCoord*2.-1.; float r = dot(q,q); if (r>=1.) discard; float a = ${additive ? 'pow(1.-r,2.)' : '(1.-r)*(.75+.25*(-q.y*.5+.5))'}; gl_FragColor = vec4(c.rgb*${additive ? '1.' : '(.82-.22*q.y)'}, c.a*a); }` });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = additive ? 6 : 5; scene.add(this.o); this.lo = max; this.hi = -1;
  }
  add(x, y, z, vx, vy, vz, s0, s1, life, r, g, b, a) { const i = this.i; this.i = (i + 1) % this.max; this.p.array.set([x, y, z], i * 3); this.v.array.set([vx, vy, vz], i * 3); this.c.array.set([r, g, b, a], i * 4); this.s.array.set([s0, s1, time, life], i * 4); this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i); }
  flush(t) { this.m.uniforms.t.value = t; this.m.uniforms.h.value = H * (R ? R.getPixelRatio() : 1) / (2 * Math.tan(FOV * PI / 360)); if (this.hi < 0) return; for (const a of [this.p, this.v, this.c, this.s]) { a.clearUpdateRanges(); a.addUpdateRange(this.lo * a.itemSize, (this.hi - this.lo + 1) * a.itemSize); a.needsUpdate = true; } this.lo = this.max; this.hi = -1; }
  clear() { for (let i = 0; i < this.max; i++) this.s.array[i * 4 + 2] = -1e6; this.lo = 0; this.hi = this.max - 1; }
}

/* ---------- ribbons: a trail that always faces the camera ---------- */
class Ribbon {
  constructor(n, color, op) { this.n = n; this.pts = []; const g = this.g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(new Float32Array(n * 6), 3); this.a = new THREE.BufferAttribute(new Float32Array(n * 8), 4); g.setAttribute('position', this.p); g.setAttribute('color', this.a); const ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    this.c = new THREE.Color(color); this.op = op; this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.m.frustumCulled = false; this.m.renderOrder = 4; scene.add(this.m); }
  push(x, y, z, a) { this.pts.push([x, y, z, a, time]); if (this.pts.length > this.n) this.pts.shift(); }
  draw(head, life, width) { const P = head ? this.pts.concat([head]) : this.pts, n = Math.min(P.length, this.n), o = P.length - n; this.g.setDrawRange(0, Math.max(0, n - 1) * 6); if (n < 2) return; const cp = camera.position;
    for (let i = 0; i < n; i++) { const p = P[i + o], q = P[Math.min(P.length - 1, i + o + 1)], r = P[Math.max(o, i + o - 1)]; v1.set(q[0] - r[0], q[1] - r[1], q[2] - r[2]); v2.set(p[0] - cp.x, p[1] - cp.y, p[2] - cp.z); const D = v2.length(); v3.crossVectors(v1, v2).normalize(); const age = clamp((time - p[4]) / life, 0, 1), w = Math.max(width * (0.5 + age * 0.8), D * 0.00085);
      this.p.array.set([p[0] + v3.x * w, p[1] + v3.y * w, p[2] + v3.z * w, p[0] - v3.x * w, p[1] - v3.y * w, p[2] - v3.z * w], i * 6); const al = p[3] * this.op * (1 - age) * (i === 0 ? 0 : 1); for (const k of [0, 4]) this.a.array.set([this.c.r, this.c.g, this.c.b, al], i * 8 + k); }
    this.p.needsUpdate = this.a.needsUpdate = true; }
  dispose() { scene.remove(this.m); this.g.dispose(); this.m.material.dispose(); }
}

/* ---------- things that fly ---------- */
const proto = {}; let custom = null;
const glowTex = canvasTex(128, (c, n) => { const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, n, n); });
const glow = (hex, op = 1) => new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: op }));
const flameMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying float k; varying float f; void main(){ k = uv.y; vec3 n = normalize(normalMatrix*normal); f = abs(n.z); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float k; varying float f; uniform float t; void main(){ float q = clamp(k,0.,1.); float d = .75+.25*sin(q*42.+t*60.); vec3 c = mix(vec3(1.,.38,.10), vec3(1.6,1.25,.9), q*q); gl_FragColor = vec4(c*d, pow(q+.0001,1.3)*(.25+.75*clamp(f,0.,1.))*.85); }' });
function flame(flat) { const g = new THREE.CylinderGeometry(0.46, 0.08, 7, 14, 6, true); g.rotateZ(-PI / 2); g.translate(-3.5, 0, 0); if (flat) g.scale(1, 0.62, 1.1); return new THREE.Mesh(g, flameMat); }

const actors = new Map(); let wrecks = [], seenBooms = new WeakSet(), seenFlares = new WeakMap(), bulletAlt = new WeakMap(), lastG = null;
function newJet(j) {
  const F = j.side === 'F', o = new THREE.Group(), body = new THREE.Group(); let info = (F ? proto.friend : proto.enemy).userData, mixer = null, clips = null;
  if (F && custom) { const c = cloneSkinned(custom.scene); body.add(c); info = { ...info, len: 18.9 }; if (custom.clips.length) { mixer = new THREE.AnimationMixer(c); clips = {}; custom.clips.forEach(k => { if (!/^(Stick_Pitch|Stick_Roll|Pedals|Nozzles_Steer|Nozzles_Open|Leading_Edge_Down|Air_Brake_Out)$/.test(k.name)) return; const a = mixer.clipAction(k); a.play(); a.paused = true; clips[k.name] = a; }); } }
  else body.add((F ? proto.friend : proto.enemy).clone());
  const flames = info.exhaust.map(p => { const f = flame(info.flat); f.position.set(...p); body.add(f); return f; }); const gl = info.exhaust.map(p => { const s = glow(0xff8a3c, 0.8); s.position.set(p[0] - 0.4, p[1], p[2]); s.scale.setScalar(2.6); body.add(s); return s; });
  o.add(body); scene.add(o);
  return { kind: 'jet', o, body, flames, gl, info, mixer, clips, alt: j.alt, L: 0, trail: new Ribbon(70, F ? 0xffd27a : 0xff5a62, 0.75), vap: [0, 1].map(() => new Ribbon(46, 0xffffff, 0.8)), trT: 0, vT: 0, ab: 0, smT: 0 };
}
function altOf(o) { return o.alt != null ? o.alt : ALT; }
function chuteAlt(c) { return c.alt; }

function explode(x, y, z, big) {
  const L = camState.L, k = big ? clamp(L * 2.4, 0.05, 0.9) : clamp(L * 0.45, 0.012, 0.14), r = Math.random;
  fire.add(x, y, z, 0, 0, 0, k * 5, k * 6, 0.35, 3, 2.4, 1.6, 1);
  for (let i = 0; i < (big ? 46 : 10); i++) { const a = r() * 6.28, b = Math.acos(2 * r() - 1), s = k * (1 + r() * 2.6); fire.add(x, y, z, Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s, k * 1.1, k * 0.3, 0.5 + r() * 0.8, 2.2, 0.75 + r() * 0.5, 0.18, 0.9); }
  for (let i = 0; i < (big ? 26 : 8); i++) { const a = r() * 6.28, s = k * (0.3 + r()), q = big ? 0.16 + r() * 0.1 : 0.55; smoke.add(x, y, z, Math.cos(a) * s, (r() - 0.3) * s, Math.sin(a) * s, k * 0.7, k * (1.6 + r()), (big ? 3.2 : 0.9) + r() * (big ? 1.6 : 0.6), q, q * 0.95, q * 0.9, big ? 0.75 : 0.4); }
  if (big) for (let i = 0; i < 9; i++) { const a = r() * 6.28, s = k * (3 + r() * 3), dx = Math.cos(a) * s, dz = Math.sin(a) * s, dy = (r() - 0.2) * s; for (let n = 0; n < 9; n++) smoke.add(x + dx * n * 0.05, y + dy * n * 0.05 - n * n * k * 0.004, z + dz * n * 0.05, dx * 0.1, dy * 0.1, dz * 0.1, k * 0.10, k * 0.3, 1.5 + n * 0.12, 0.3, 0.28, 0.26, 0.6); }
}

/* ---------- camera ---------- */
export function setCam(c) {
  const d = H / (2 * Math.tan(FOV * PI / 360) * c.s), t = clamp(Math.log(d / 0.8) / Math.log(140), 0, 1), pitch = (c.pitch != null ? 0 : 0) + lerp(0.20, 1.12, Math.pow(t, 0.85)) + (c.tilt || 0);
  const p = clamp(pitch, 0.06, 1.5), y = c.yaw || 0, ta = c.alt == null ? ALT : c.alt; camState.d = d; camState.near = 1 - t; camState.pitch = p; camState.yaw = y;
  camState.L = Math.max(REAL, lerp(32, 36, t) / c.s); // real size up close. From far away: a minimum size on the screen, or nobody could see them
  camera.position.set(c.x + Math.sin(y) * Math.cos(p) * d, ta + Math.sin(p) * d, c.y + Math.cos(y) * Math.cos(p) * d); camera.up.set(0, 1, 0); camera.lookAt(c.x, ta, c.y);
  if (c.cine && c.cine.on > 0) { const e = c.cine; camera.position.lerp(e.p, e.on); v1.set(c.x, ta, c.y).lerp(e.l, e.on); camera.lookAt(v1); camState.L = Math.exp(lerp(Math.log(camState.L), Math.log(REAL), e.on)); }
  if (camera.position.y < 0.12) camera.position.y = 0.12;
  camera.near = c.cine && c.cine.on > 0.5 ? 0.003 : clamp(d * 0.02, 0.003, 1); camera.far = 2200; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
}
const Vq = new THREE.Vector3();
// World to screen. Returns null when it is behind the camera
export function P(x, y, alt) { Vq.set(x, alt == null ? ALT : alt, y).applyMatrix4(camera.matrixWorldInverse); if (Vq.z > -camera.near) return null; const z = -Vq.z; Vq.applyMatrix4(camera.projectionMatrix); return { x: (Vq.x + 1) * W / 2, y: (1 - Vq.y) * H / 2, z }; }
// A line that is cut where it passes behind the camera
export function seg(a, b) { const A = new THREE.Vector3(a[0], a[2], a[1]).applyMatrix4(camera.matrixWorldInverse), B = new THREE.Vector3(b[0], b[2], b[1]).applyMatrix4(camera.matrixWorldInverse), n = -camera.near * 1.01; if (A.z > n && B.z > n) return null; if (A.z > n) A.lerp(B, (A.z - n) / (A.z - B.z)); else if (B.z > n) B.lerp(A, (B.z - n) / (B.z - A.z)); const o = v => { v.applyMatrix4(camera.projectionMatrix); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; }; return [o(A), o(B)]; }
const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
export function ground(px, py, alt = ALT) { nd.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(nd, camera); const o = ray.ray.origin, d = ray.ray.direction; let t = (alt - o.y) / d.y; if (!(t > 0) || t > 400) t = Math.min(400, 60 / Math.max(0.05, Math.hypot(d.x, d.z))); return { x: o.x + d.x * t, y: o.z + d.z * t }; }

/* ---------- range shapes ---------- */
const shapes = {}; const shapeRoot = new THREE.Group();
function fan(id, color, fill, line, parts) { // parts: [radius, from, to]
  let s = shapes[id]; if (!s) { const pts = []; parts.forEach(([r, a, b]) => { const n = Math.max(8, Math.ceil(Math.abs(b - a) * 14)); for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; pts.push(Math.cos(q) * r, 0, Math.sin(q) * r); } }); const ix = [], n = pts.length / 3; for (let i = 0; i < n; i++) ix.push(n, i, (i + 1) % n); pts.push(0, 0, 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(ix); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts.slice(0, n * 3), 3));
    s = shapes[id] = new THREE.Group(); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide }))); s.add(new THREE.LineLoop(lg, new THREE.LineBasicMaterial({ color, transparent: true, depthWrite: false }))); s.renderOrder = 2; shapeRoot.add(s); }
  s.children[0].material.opacity = fill; s.children[1].material.opacity = line; s.visible = true; s.used = true; return s;
}

const spr = new Map();
/* Zoomed out, a formation is drawn as one jet: the leader. Zoom in and it opens up into the single jets, always in the same shape and the same places.
   A little further in everybody is drawn exactly where he is. */
let one = false;
function spread(g, S, L, dt, cam) {
  const px = 40 + 46 * clamp((cam.s / cam.fit - 1.3) / 0.8, 0, 1); one = !cam.cine && cam.s < cam.fit * 2.1;
  g.jets.forEach(j => {
    let o = spr.get(j.id); if (!o || o.g !== g) spr.set(j.id, o = { g, x: 0, y: 0, hide: false }); let tx = 0, ty = 0; const l = cam.cine ? null : S.merged(g, j); o.hide = false;
    if (l) {
      if (one && (j.side === 'F' || S.visible(g, l))) { tx = l.x - j.x; ty = l.y - j.y; o.hide = Math.hypot(tx - o.x, ty - o.y) * cam.s < 7; }
      else { const k = Math.max(0, px / cam.s / (j.formGap * 1.2) - 1), f = S.formOffset(j, l, true); tx = f[0] * k; ty = f[1] * k; }
    }
    const q = Math.min(1, dt * (l ? 7 : 1.6)); o.x += (tx - o.x) * q; o.y += (ty - o.y) * q; if (cam.cine) o.x = o.y = 0;
  });
}

/* ---------- one picture ---------- */
export function frame(g, S, acc, dt, cam, sel) {
  const T = S.TUNE; real += dt; if (g !== lastG) reset(g); const dT = Math.min(0.5, Math.max(0, g.t + acc - time)); time = g.t + acc; const L = camState.L, r = Math.random;
  const near = camState.near, far = camState.d;
  // Zoomed out, jets in formation would be one blob. Their pictures are pushed apart a little; close up everybody is drawn exactly where he is
  spread(g, S, L, dt, cam);
  // jets
  g.jets.forEach((j, n) => {
    let a = actors.get(j.id); const vis = j.state === 'fly' && (j.side === 'F' || S.visible(g, j)) && !(spr.get(j.id) || 0).hide; if (!a) { if (j.state !== 'fly') return; a = newJet(j); actors.set(j.id, a); a.st = 'fly'; }
    if (a.st === 'fly' && j.state !== 'fly') { a.st = j.state; if (j.state !== 'home' && j.state !== 'left') { wrecks.push({ o: a.o, a, x: j.x, y: a.alt, z: j.y, vx: j.f[0] * j.v * 0.7, vz: j.f[1] * j.v * 0.7, vy: j.f[2] * j.v * 0.7, w: (r() - 0.5) * 5, t: time, k: L / a.info.len }); a.flames.concat(a.gl).forEach(f => f.visible = false); } else a.o.visible = false; a.trail.pts = []; a.vap.forEach(v => v.pts = []); a.trail.draw(null, 1, 0); a.vap.forEach(v => v.draw(null, 1, 0)); return; }
    if (j.state !== 'fly') return;
    // everything here comes from the real flight in the rules: f = where it flies, l = where its roof points, n = g
    a.alt = j.alt + j.f[2] * j.v * acc; const sp = spr.get(j.id) || { x: 0, y: 0 }, x = j.x + j.f[0] * j.v * acc + sp.x, z = j.y + j.f[1] * j.v * acc + sp.y, h = j.h, lat = j.n; a.x = x; a.z = z;
    a.aoa = lerp(a.aoa || 0, clamp(0.02 + j.n * 0.016 * Math.pow(0.25 / Math.max(0.1, j.v), 1.4), 0.01, 0.55), Math.min(1, dT * 4)); // in a hard turn the nose points well inside the turn
    bF.set(j.f[0], j.f[2], j.f[1]).normalize(); bU.set(j.l[0], j.l[2], j.l[1]).addScaledVector(bF, -bU.dot(bF)).normalize(); bN.copy(bF).multiplyScalar(Math.cos(a.aoa)).addScaledVector(bU, Math.sin(a.aoa)); bU.addScaledVector(bN, -bU.dot(bN)).normalize(); bR.crossVectors(bN, bU); m4.makeBasis(bN, bU, bR); q1.setFromRotationMatrix(m4);
    if (!a.q) a.q = q1.clone(); else a.q.slerp(q1, Math.min(1, dT * 14 + (dT > 0 ? 0.05 : 0)));
    a.o.visible = vis; const k = L / a.info.len * (j.side === 'E' ? a.info.len / 18.9 : 1); a.o.scale.setScalar(k); a.o.position.set(x, a.alt, z); a.o.quaternion.copy(a.q);
    // burner: full power, or getting speed back
    const ab = clamp(((j.pw || 0) - 0.45) * 2.2, 0, 1); a.ab = lerp(a.ab, ab, Math.min(1, dT * 5)); a.flames.forEach(f => { f.visible = a.ab > 0.05; f.scale.set(0.15 + a.ab * (0.95 + r() * 0.1), 1, 1); }); a.gl.forEach(s => { s.material.opacity = 0.25 + a.ab * 0.75; s.scale.setScalar(1.6 + a.ab * 1.6); });
    if (a.clips) { const set = (n, v) => { const c = a.clips[n]; if (c) c.time = clamp(v, 0, 1) * c.getClip().duration; }, pull = clamp(lat / 9.5, 0, 1); set('Stick_Pitch', 0.5 - pull * 0.45); { const rr = a.lq ? a.lq.dot(bR) : 0; a.lq = (a.lq || new THREE.Vector3()).copy(bU); set('Stick_Roll', 0.5 - clamp(rr * 9, -0.5, 0.5)); } set('Pedals', 0.5); set('Nozzles_Steer', 0.5 + pull * 0.4); set('Nozzles_Open', a.ab > 0.5 ? 1 : 0.15); set('Leading_Edge_Down', pull); set('Air_Brake_Out', j.brakeT > g.t ? 1 : 0); a.mixer.update(0); }
    // trails
    a.trT -= dT; if (a.trT <= 0) { a.trT = 0.12; if (vis) a.trail.push(x, a.alt, z, 1); else a.trail.pts = []; }
    a.trail.op = cam.cine ? 0.1 : lerp(0.8, 0.28, near); a.trail.draw(vis ? [x, a.alt, z, 1, time] : null, lerp(9, 6, near), L * 0.035);
    const pullV = clamp((lat - 5) / 3, 0, 1); a.vT -= dT; if (a.vT <= 0) { a.vT = 0.05; a.vap.forEach((v, i) => { v1.set(...a.info.tips[i]).multiplyScalar(k).applyQuaternion(a.o.quaternion).add(a.o.position); if (vis) v.push(v1.x, v1.y, v1.z, pullV); else v.pts = []; }); }
    a.vap.forEach(v => { v.op = 0.75 * clamp(near * 2.2 - 0.5, 0, 1); v.draw(null, 2.2, L * (cam.cine ? 0.01 : 0.018)); });
    if (vis && lat > 7 && near > 0.35) { a.cv = (a.cv || 0) - dT; if (a.cv <= 0) { a.cv = 0.02; smoke.add(x + (r() - 0.5) * L * 0.5, a.alt + L * 0.05, z + (r() - 0.5) * L * 0.5, 0, 0, 0, L * 0.16, L * 0.26, 0.22, 0.95, 0.95, 0.97, 0.045); } } // mist over the wings in a hard turn
    if (j.hp < 2 && vis) { a.smT -= dT; if (a.smT <= 0) { a.smT = 0.05; smoke.add(x - bF.x * L * 0.5, a.alt - bF.y * L * 0.5, z - bF.z * L * 0.5, 0, 0.01, 0, L * 0.2, L * 0.6, 2.4, 0.3, 0.29, 0.28, 0.35); } }
    if (g.t - j.burstT < 0.12 && vis) { fire.add(x + bN.x * L * 0.42, a.alt + bN.y * L * 0.42, z + bN.z * L * 0.42, 0, 0, 0, L * 0.25, L * 0.1, 0.06, 2, 1.5, 0.8, 0.8); }
  });
  // wrecks fall, burn and hit the sea
  wrecks = wrecks.filter(w => { if (w.done) return false; w.vy = Math.max(-0.16, w.vy - 0.0098 * dT); w.vx *= 1 - 0.12 * dT; w.vz *= 1 - 0.12 * dT; w.x += w.vx * dT; w.z += w.vz * dT; w.y += w.vy * dT; w.o.position.set(w.x, w.y, w.z); w.o.rotateX(w.w * 0.5 * dT); w.o.rotateZ(-0.12 * dT); w.o.scale.setScalar(L / w.a.info.len);
    w.s = (w.s || 0) - dT; if (w.s <= 0 && dT > 0) { w.s = 0.035; const q = 0.13 + r() * 0.06; smoke.add(w.x, w.y, w.z, (r() - 0.5) * 0.02, 0.02, (r() - 0.5) * 0.02, L * 0.25, L * 1.1, 4.5, q, q, q, 0.8); fire.add(w.x, w.y, w.z, 0, 0, 0, L * 0.7, L * 0.15, 0.35, 2.2, 0.8, 0.2, 0.9); }
    if (w.y <= 0.01 || time - w.t > 34) { for (let i = 0; i < 22; i++) { const a = r() * 6.28, s = L * (0.4 + r()); smoke.add(w.x, 0.01, w.z, Math.cos(a) * s * 0.7, s * 1.8 * r(), Math.sin(a) * s * 0.7, L * 0.25, L * 0.9, 1.6 + r(), 0.86, 0.9, 0.9, 0.7); } scene.remove(w.o); w.done = true; return false; } return true; });
  // the AWACS
  { const A = g.awacs; let a = actors.get('awacs'); if (!a) { const o = proto.awacs.clone(); scene.add(o); a = { kind: 'awacs', o, dish: o.children.find(c => Math.abs(c.position.y - 5.9) < 0.01), trail: new Ribbon(60, 0xbfe6cf, 0.6), trT: 0, alt: ALT_AWACS }; actors.set('awacs', a); a.st = 'fly'; }
    if (A.state === 'fly') { const x = A.x + Math.cos(A.h) * A.v * acc, z = A.y + Math.sin(A.h) * A.v * acc; a.o.position.set(x, ALT_AWACS, z); a.o.scale.setScalar(Math.max(L / 46 * 1.75, 0.001)); e1.set(clamp(A.turn * 5, -0.5, 0.5), -A.h, 0, 'YZX'); a.o.quaternion.setFromEuler(e1); if (a.dish) a.dish.rotation.y += dT * 0.63; a.trT -= dT; if (a.trT <= 0) { a.trT = 0.5; a.trail.push(x, ALT_AWACS, z, 1); } a.trail.draw([x, ALT_AWACS, z, 1, time], 30, L * 0.05); if (A.hull < 3) { a.sm = (a.sm || 0) - dT; if (a.sm <= 0) { a.sm = 0.08; smoke.add(x, ALT_AWACS - L * 0.1, z, 0, 0, 0, L * 0.2, L * 0.9, 3, 0.2, 0.19, 0.18, 0.6); } } }
    else if (a.st === 'fly') { a.st = 'down'; explode(A.x, ALT_AWACS, A.y, true); wrecks.push({ o: a.o, a: { info: { len: 26 } }, x: A.x, y: ALT_AWACS, z: A.y, vx: Math.cos(A.h) * A.v, vz: Math.sin(A.h) * A.v, vy: 0, w: 0.5, t: time }); } }
  // missiles
  const live = new Set(); g.missiles.forEach(m => { const id = 'm' + m.id; live.add(id); let a = actors.get(id); if (!a) { const s = g.jets.find(j => j.id === m.from), sa = actors.get(m.from), o = proto.missile.clone(), gl = glow(m.side === 'F' ? 0xffc36b : 0xff6a4a); scene.add(o); scene.add(gl); a = { kind: 'msl', o, gl, alt: (sa ? sa.alt : ALT) - L * 0.04, trail: new Ribbon(40, m.side === 'F' ? 0xffd890 : 0xff7a78, 0.9), sT: 0, trT: 0 }; actors.set(id, a); }
    const t = S.find(g, m.to), ta = t ? altOf(t) : a.alt, x = m.x + Math.cos(m.h) * m.v * acc, z = m.y + Math.sin(m.h) * m.v * acc, tti = Math.max(0.15, (m.d || 5) / Math.max(0.3, m.v)); a.alt = m.alt + m.f[2] * m.v * acc; a.x = x; a.z = z;
    a.o.position.set(x, a.alt, z); a.o.scale.setScalar(L / 18.9 * (m.kind === 2 ? 0.78 : 1) * lerp(1, 1.35, clamp(L / 0.1, 0, 1))); e1.set(0, -m.h, Math.asin(clamp(m.f[2], -1, 1)), 'YZX'); a.o.quaternion.setFromEuler(e1); const bx = x - m.f[0] * L * 0.12, bz = z - m.f[1] * L * 0.12; a.gl.position.set(bx, a.alt - m.f[2] * L * 0.12, bz); a.gl.scale.setScalar(L * (m.age < 4.5 ? 0.42 + r() * 0.1 : 0.16)); 
    const st = m.age < 4.5 ? 0.028 : 0.06; a.sT += dT; let q = 0; while (a.sT > st && q++ < 12) { a.sT -= st; const b = a.sT * m.v, g1 = m.side === 'F' ? 0.86 : 0.80; smoke.add(bx - m.f[0] * b, a.alt - m.f[2] * b, bz - m.f[1] * b, (r() - 0.5) * 0.012, (r() - 0.4) * 0.012, (r() - 0.5) * 0.012, L * 0.07, L * 0.30, 3.2 + r(), g1, g1 * (m.side === 'F' ? 0.95 : 0.88), g1 * (m.side === 'F' ? 0.84 : 0.86), m.age < 4.5 ? 0.38 : 0.14); }
    a.trT -= dT; if (a.trT <= 0) { a.trT = 0.09; a.trail.push(x, a.alt, z, 1); } a.trail.op = lerp(0.95, 0.12, near); a.trail.draw([x, a.alt, z, 1, time], 3.2, L * 0.02); });
  actors.forEach((a, id) => { if (a.kind === 'msl' && !live.has(id)) { scene.remove(a.o); scene.remove(a.gl); a.gl.material.dispose(); a.trail.dispose(); actors.delete(id); } });
  // explosions
  g.booms.forEach(b => { if (seenBooms.has(b)) return; seenBooms.add(b); const alt = b.alt != null ? b.alt : ALT; explode(b.x, alt, b.y, b.big); });
  // flares
  g.flares.forEach(f => { let s = seenFlares.get(f); if (!s) { const a = actors.get(f.by), al = f.by === 'awacs' ? ALT_AWACS : a ? a.alt : ALT; s = { t: 0, p: [0, 1, 2, 3, 4].map(i => ({ dx: (i - 2) * 0.035 + (r() - 0.5) * 0.02, dy: -0.01 - r() * 0.02, dz: (r() - 0.5) * 0.12 })), al }; seenFlares.set(f, s); } s.t += dT; const age = g.t - f.t, sc = clamp(L * 9, 0.4, 2.2); s.e = (s.e || 0) - dT; if (s.e <= 0 && dT > 0) { s.e = 0.022; s.p.forEach(q => { const x = f.x + q.dx * age * sc * 2.4, z = f.y + q.dz * age * sc, y = f.alt + q.dy * age * sc; fire.add(x, y, z, 0, 0, 0, L * 0.20, L * 0.07, 0.12, 2.6, 1.8, 0.9, 0.8); if (r() < 0.5) smoke.add(x, y, z, 0, 0, 0, L * 0.04, L * 0.2, 1.5, 0.9, 0.88, 0.85, 0.22); }); } });
  // gun tracers
  { let n = 0; g.bullets.forEach(b => { if (n >= 240) return; v1.set(b.x + b.vx * acc, b.alt + b.vz * acc, b.y + b.vy * acc); e1.set(0, -Math.atan2(b.vy, b.vx), Math.asin(clamp(b.vz / 1.35, -1, 1)), 'YZX'); q1.setFromEuler(e1); const w = Math.max(L * 0.012, v2.copy(v1).sub(camera.position).length() * 0.0008); m4.compose(v1, q1, v3.set(Math.max(0.03, L * 0.55), w, w)); tracers.setMatrixAt(n, m4); tracers.setColorAt(n, b.side === 'F' ? cF : cE); n++; }); tracers.count = n; tracers.instanceMatrix.needsUpdate = true; if (tracers.instanceColor) tracers.instanceColor.needsUpdate = true; }
  // parachutes
  const lc = new Set(); g.chutes.forEach(c => { const id = 'c' + c.id; lc.add(id); let a = actors.get(id); if (!a) { const j = actors.get(c.id), o = proto.chute.clone(); scene.add(o); a = { kind: 'chute', o, alt0: j ? j.alt : ALT, t0: time }; actors.set(id, a); } const y = chuteAlt(c); a.alt = y; a.x = c.x; a.z = c.y; a.o.visible = c.state === 'air' || (c.state === 'safe' && c.side === 'F'); a.o.position.set(c.x, y + L * 0.2, c.y); a.o.rotation.set(Math.sin(real * 1.1) * 0.14, real * 0.2, Math.cos(real * 0.9) * 0.14); a.o.scale.setScalar(L / 18.9 * (c.side === 'F' ? 1.15 : 0.8) * clamp((time - a.t0) * 0.9, 0.05, 1)); if (c.state === 'dead' && !a.gone) { a.gone = true; for (let i = 0; i < 14; i++) smoke.add(c.x, y, c.y, (r() - 0.5) * L, (r() - 0.5) * L, (r() - 0.5) * L, L * 0.12, L * 0.3, 1.6, 0.9, 0.85, 0.78, 0.7); } });
  actors.forEach((a, id) => { if (a.kind === 'chute' && !lc.has(id)) { scene.remove(a.o); actors.delete(id); } });

  // radar and missile range
  for (const k in shapes) shapes[k].used = false; const fade = window.RANGES === false ? 0 : clamp(1.15 - near * 1.5, 0, 1), jn = near;
  if (g.awacs.state === 'fly' && fade > 0.02) { let s = fan('aw', 0xecb651, 0.03 * fade, 0.45 * fade, [[T.awacsRadar, 0, PI * 2]]); s.position.set(g.awacs.x, ALT, g.awacs.y); s = fan('awl', 0xecb651, 0.0, 0.22 * fade, [[T.awacsRadarLow, 0, PI * 2]]); s.position.set(g.awacs.x, ALT, g.awacs.y); }
  const mine = sel.map(i => S.find(g, i)).filter(j => j && !j.isAwacs && j.state === 'fly'), hid = mine.some(j => !S.seen(g, j));
  if (fade > 0.02) { const quiet = mine.length && mine.every(j => j.stance === 'hold'), la = T.lockAngle * PI / 180; // radar off: they must come much closer to see us
    S.flying(g, 'E').forEach(e => { if (!S.visible(g, e) || e.gone || (spr.get(e.id) || 0).hide) return; let s = fan((quiet ? 'h' : 'e') + e.id, 0xf0565f, (hid ? 0.05 : 0.02) * fade, (hid ? 0.4 : 0.2) * fade, [[quiet ? T.jetRadarOff : T.enemyRadar, 0, PI * 2]]); s.position.set(e.x, ALT, e.y);
      if (e.f3 > 0) { s = fan('k' + e.id, 0xf0565f, 0.035 * fade, 0.4 * fade, [[0.01, 0, 0.01], [T.lockRange, -la, la]]); s.position.set(e.x, ALT, e.y); s.rotation.y = -e.h; } });
    S.flying(g, 'F').forEach(j => { if ((spr.get(j.id) || 0).hide) return; const on = sel.includes(j.id), ra = T.jetRadarAngle * PI / 180, off = j.stance === 'hold', s = fan((off ? 'q' : 'r') + j.id, 0x7fd6c0, (on ? 0.020 : 0.008) * fade, (on ? 0.32 : 0.14) * fade, T.jetRadarAngle >= 180 ? [[S.jetEyes(j), 0, PI * 2]] : [[0.01, 0, 0.01], [S.jetEyes(j), -ra, ra]]); s.position.set(j.x, ALT, j.y); s.rotation.y = -j.h; }); // the radar of our own jets
    const l2 = T.fox2Angle * PI / 180; mine.forEach(j => { if ((spr.get(j.id) || 0).hide) return; if (j.f2 > 0 && mine.length === 1) { const q = fan('g' + j.id, 0xff9650, 0.05 * fade, 0.55 * fade, [[0.01, 0, 0.01], [T.fox2Range, -l2, l2]]); q.position.set(j.x, ALT, j.y); q.rotation.y = -j.h; }
      if (j.f3 <= 0) return; const s = fan('f' + j.id, 0xecb651, 0.028 * fade, 0.45 * fade, [[0.01, 0, 0.01], [T.lockRange, -la, la]]); s.position.set(j.x, ALT, j.y); s.rotation.y = -j.h; }); }
  for (const k in shapes) shapes[k].visible = shapes[k].used;

  if (cam.cine && dT > 0) { const ca = actors.get(cam.cine.id); if (ca && ca.x != null) { wisp += dT; while (wisp > 0.03) { wisp -= 0.03; const j = g.jets.find(k => k.id === cam.cine.id), c1 = Math.cos(j.h), s1 = Math.sin(j.h), f = 0.25 + r() * 0.35, sd = (r() - 0.5) * 0.24, up = (r() - 0.5) * 0.11; if (Math.hypot(sd, up) > 0.022) smoke.add(ca.x + c1 * f - s1 * sd, ca.alt + up, ca.z + s1 * f + c1 * sd, 0, 0, 0, 0.012 + r() * 0.02, 0.02 + r() * 0.03, 3, 0.97, 0.93, 0.9, 0.055); } } }
  // surroundings
  const fd = lerp(0.0014, 0.0075, clamp(near * 1.6, 0, 1)); scene.fog.density = fd; sea.material.uniforms.dens.value = fd;
  sky.position.copy(camera.position); sea.material.uniforms.t.value = real; sea.material.uniforms.cam.value.copy(camera.position); flameMat.uniforms.t.value = real; sea.position.x = Math.round(camera.position.x); sea.position.z = Math.round(camera.position.z);
  const co = clamp(0.30 + near * 1.1, 0, 0.85); clouds.userData.m.forEach((m, i) => { m.opacity = i === 3 ? clamp(near * 1.6 - 0.75, 0, 0.6) : co; });
  smoke.flush(time); fire.flush(time);
  composer.render(dt);
}
const bF = new THREE.Vector3(), bU = new THREE.Vector3(), bN = new THREE.Vector3(), bR = new THREE.Vector3(), m4 = new THREE.Matrix4(), cF = new THREE.Color(3, 2.3, 1.1), cE = new THREE.Color(3, 1.0, 0.6);

function reset(g) {
  actors.forEach(a => { scene.remove(a.o); if (a.gl && a.gl.isSprite) scene.remove(a.gl); if (a.trail) a.trail.dispose(); if (a.vap) a.vap.forEach(v => v.dispose()); }); wrecks.forEach(w => scene.remove(w.o)); actors.clear(); wrecks = []; smoke.clear(); fire.clear(); lastG = g; time = g.t;
}
export function actor(id) { return actors.get(id); }
export { altOf };

/* ---------- start ---------- */
export function init(canvas) {
  R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(HORIZON.clone().multiplyScalar(0.86), 0.0045); camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 2200); buildSky(); 
  const pm = new THREE.PMREMGenerator(R), es = new THREE.Scene(); es.add(sky.clone()); const under = new THREE.Mesh(new THREE.CircleGeometry(800, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x14303a, side: THREE.DoubleSide })); under.position.y = -30; es.add(under); scene.environment = pm.fromScene(es, 0.02, 0.1, 2000).texture; scene.environmentIntensity = 1.35;
  sunLight = new THREE.DirectionalLight(0xffd3a1, 3.4); sunLight.position.copy(SUN).multiplyScalar(100); scene.add(sunLight); scene.add(new THREE.HemisphereLight(0xb4cbe2, 0x4a5b5c, 1.7));
  buildSea(); buildLand(); buildClouds(); scene.add(shapeRoot);
  proto.friend = makeFriend(); proto.enemy = makeEnemy(); proto.awacs = makeAwacs(); proto.missile = makeMissile(); proto.chute = makeChute();
  smoke = new Puffs(9000, false); fire = new Puffs(3000, true);
  tracers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 240); tracers.frustumCulled = false; tracers.renderOrder = 7; scene.add(tracers);
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); composer = new EffectComposer(R, rt); composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.55, 0.95); composer.addPass(bloom); composer.addPass(new OutputPass());
}
export function resize(w, h) { W = w; H = h; const dpr = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : 1); R.setPixelRatio(dpr); R.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
export function setQuality(q) { quality = q; const hi = q === 'high'; bloom.enabled = hi; for (const t of [composer.renderTarget1, composer.renderTarget2]) { t.samples = hi ? 4 : 0; t.dispose(); } resize(W, H); }
export function getQuality() { return quality; }

/* ---------- your own F-22 (.glb) ---------- */
export async function loadModel(buf) {
  const gl = await new GLTFLoader().parseAsync(buf, ''); const s = gl.scene; s.traverse(o => { if (/flame/i.test(o.name) || (o.material && /flame/i.test(o.material.name || ''))) o.visible = false; if (o.isMesh) o.frustumCulled = false; });
  s.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(s), z = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), long = Math.max(z.x, z.z), w = new THREE.Group(), k = 18.9 / long; s.position.sub(c); const turn = new THREE.Group(); turn.add(s); turn.rotation.y = z.z >= z.x ? PI / 2 : 0; turn.scale.setScalar(k); w.add(turn); // the nose points to +Z in a .glb
  custom = { scene: w, clips: gl.animations || [] }; if (lastG) { const g = lastG; lastG = null; reset(g); } return { size: [z.x, z.y, z.z], clips: custom.clips.length };
}
export function dropModel() { custom = null; if (lastG) { const g = lastG; lastG = null; reset(g); } }
export function debug() { return { calls: R.info.render.calls, tris: R.info.render.triangles, near: camState.near, d: camState.d, L: camState.L }; }
export function vec(x, y, z) { return new THREE.Vector3(x, y, z); }
