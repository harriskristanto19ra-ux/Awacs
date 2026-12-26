// Aircraft built in code. Our own shapes, no downloaded meshes. Units: metres, nose along +X, up +Y, right wing +Z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function tint(geo, hex) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = new THREE.Color(hex), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
}

// A body from cross-sections: [x, halfWidth, top, bottom, squareness, centreHeight]
function loft(secs, hex, seg = 20) {
  const pos = [], idx = [];
  secs.forEach(([x, w, t, b, sq = 1, cy = 0]) => {
    for (let k = 0; k < seg; k++) {
      const a = k / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = 1 / sq;
      const z = Math.sign(c) * Math.pow(Math.abs(c), p) * w, y = Math.sign(s) * Math.pow(Math.abs(s), p) * (s > 0 ? t : b) + cy;
      pos.push(x, y, z);
    }
  });
  for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < seg; k++) {
    const a = i * seg + k, b = i * seg + (k + 1) % seg, c = a + seg, d = b + seg; idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return tint(g, hex);
}

// A flat surface with real thickness. pts: outline [x, z] ; thick at the root and at the tip ; place() moves it into position
function slab(pts, y0, thick, hex, opt = {}) {
  const zs = pts.map(p => p[1]), z0 = Math.min(...zs), z1 = Math.max(...zs), cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const pos = [], tri = (a, b, c) => pos.push(...a, ...b, ...c), H = (z) => (thick * (1 - 0.65 * (z - z0) / (z1 - z0 || 1))) / 2;
  const dih = opt.dihedral || 0, Y = (z) => y0 + (z - z0) * dih, n = pts.length;
  // the edge is sharp, the middle is thick
  const inner = pts.map(([x, z]) => [x + (cx - x) * 0.22, z + (cz - z) * 0.22]);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, A = [pts[i][0], Y(pts[i][1]), pts[i][1]], B = [pts[j][0], Y(pts[j][1]), pts[j][1]];
    for (const s of [1, -1]) {
      const a = [inner[i][0], Y(inner[i][1]) + s * H(inner[i][1]), inner[i][1]], b = [inner[j][0], Y(inner[j][1]) + s * H(inner[j][1]), inner[j][1]], m = [cx, Y(cz) + s * H(cz), cz];
      if (s > 0) { tri(A, a, B); tri(a, b, B); tri(a, m, b); } else { tri(A, B, a); tri(a, B, b); tri(a, b, m); }
    }
  }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (opt.flip) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i)); for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, ...a); } }
  g.computeVertexNormals(); return tint(g, hex);
}
const pair = (pts, y, t, hex, opt) => [slab(pts, y, t, hex, opt), slab(pts, y, t, hex, { ...opt, flip: true })];

// Upright or canted fin: outline [x, height]
function fin(pts, x0, y0, z0, cant, thick, hex, side) {
  const g = slab(pts.map(p => [p[0], p[1]]), 0, thick, hex); // lies flat, span along +Z
  g.rotateX(-Math.PI / 2 + cant); // stand it up
  if (side < 0) { g.scale(1, 1, -1); const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, ...a); } g.computeVertexNormals(); }
  g.translate(x0, y0, z0 * side); return g;
}
function tube(r0, r1, len, x, y, z, hex, open) { const g = new THREE.CylinderGeometry(r1, r0, len, 18, 1, !!open); g.rotateZ(-Math.PI / 2); g.translate(x, y, z); return tint(g, hex); }
function disc(r, x, y, z, hex) { const g = new THREE.CircleGeometry(r, 18); g.rotateY(-Math.PI / 2); g.translate(x, y, z); return tint(g, hex); }

const mat = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0.28, side: THREE.DoubleSide, ...o });
export const bodyMat = mat({}), glassMat = new THREE.MeshStandardMaterial({ color: 0x2a2012, roughness: 0.08, metalness: 0.95, side: THREE.DoubleSide });

function pack(parts, glass, extra) {
  const g = new THREE.Group(), clean = parts.flat(); g.add(new THREE.Mesh(mergeGeometries(clean), bodyMat));
  if (glass) { const c = new THREE.Mesh(mergeGeometries(glass.map(x => { x.deleteAttribute('color'); return x; })), glassMat); g.add(c); }
  g.userData = extra; return g;
}

// Ours: a stealthy twin-tail fighter with diamond wings and flat nozzles. 18.9 m long
export function makeFriend() {
  const top = 0x8d9298, dark = 0x6b7077, edge = 0xa3a8ab, ember = 0xff8347;
  const p = [
    loft([[9.45, 0.02, 0.02, 0.02, 1], [8.2, 0.42, 0.30, 0.26, 1.1], [6.4, 0.86, 0.58, 0.48, 1.15], [4.6, 1.12, 0.78, 0.66, 1.25], [3.0, 1.55, 0.86, 0.82, 1.6], [0.5, 1.85, 0.86, 0.90, 1.9], [-3, 1.95, 0.80, 0.86, 1.9], [-5.6, 1.85, 0.66, 0.66, 1.9], [-7.2, 1.65, 0.45, 0.42, 2.2]], top),
    // intakes and shoulders
    ...[1, -1].map(s => { const g = loft([[4.4, 0.42, 0.50, 0.52, 2.6], [3.2, 0.55, 0.62, 0.66, 2.4], [0, 0.6, 0.64, 0.66, 2.2], [-4, 0.5, 0.5, 0.5, 2]], dark); g.translate(0, -0.12, 1.62 * s); return g; }),
    ...[1, -1].map(s => { const g = new THREE.PlaneGeometry(0.9, 0.95); g.rotateY(Math.PI / 2); g.translate(4.42, -0.13, 1.62 * s); return tint(g, 0x14171a); }),
    pair([[4.7, 1.3], [1.9, 2.1], [-2.0, 6.75], [-3.7, 6.75], [-5.0, 5.2], [-4.6, 1.5]], 0.18, 0.42, top, { dihedral: -0.04 }),
    pair([[2.3, 2.25], [-1.75, 6.75], [-2.1, 6.72], [1.7, 2.3]], 0.20, 0.13, edge, { dihedral: -0.04 }),
    pair([[-5.0, 1.5], [-7.4, 4.35], [-8.6, 4.35], [-9.3, 3.2], [-8.3, 1.5]], 0.05, 0.22, top),
    fin([[0, 0], [-1.9, 2.75], [-3.3, 2.75], [-4.4, 1.9], [-4.1, 0]], -3.3, 0.45, 1.75, 0.49, 0.2, dark, 1), fin([[0, 0], [-1.9, 2.75], [-3.3, 2.75], [-4.4, 1.9], [-4.1, 0]], -3.3, 0.45, 1.75, 0.49, 0.2, dark, -1),
    // flat nozzles
    ...[1, -1].map(s => { const g = loft([[-6.8, 0.62, 0.42, 0.42, 3], [-8.5, 0.52, 0.27, 0.27, 5]], 0x5b5249); g.translate(0, 0.02, 0.72 * s); return g; }),
    // the ember-orange stripe of Last Light
    ...[1, -1].map(s => fin([[-1.45, 1.9], [-1.9, 2.55], [-3.3, 2.55], [-3.75, 1.9]], -3.3, 0.45, 1.79, 0.49, 0.24, ember, s)),
    slab([[2.4, -0.16], [2.4, 0.16], [-5.2, 0.16], [-5.2, -0.16]], 0.86, 0.06, ember),
  ];
  const glass = [loft([[6.5, 0.05, 0.05, 0.05, 1, 0.5], [5.7, 0.40, 0.45, 0.2, 1, 0.55], [4.7, 0.52, 0.72, 0.2, 1, 0.6], [3.4, 0.46, 0.58, 0.2, 1, 0.62], [1.9, 0.12, 0.2, 0.1, 1, 0.68]], 0xffffff)];
  return pack(p, glass, { exhaust: [[-8.6, 0.02, 0.72], [-8.6, 0.02, -0.72]], flat: true, tips: [[-3, -0.05, 6.75], [-3, -0.05, -6.75]], len: 18.9 });
}

// The enemy: a big near-black twin-boom fighter with crimson markings. Long nose, round engines, tall fins. 21 m long
export function makeEnemy() {
  const top = 0x4a4d55, dark = 0x2f3238, red = 0xd02a3e;
  const p = [
    loft([[11, 0.03, 0.03, 0.03, 1, -0.35], [9.6, 0.45, 0.42, 0.4, 1, -0.2], [7.8, 0.72, 0.68, 0.6, 1, 0], [5.8, 0.85, 0.95, 0.7, 1, 0.2], [3.4, 0.9, 1.0, 0.7, 1.05, 0.3], [0, 0.95, 0.75, 0.6, 1.2, 0.3], [-4, 0.7, 0.45, 0.4, 1.3, 0.2], [-9.2, 0.28, 0.22, 0.22, 1, 0.1], [-10.4, 0.16, 0.14, 0.14, 1, 0.1]], top),
    ...[1, -1].flatMap(s => { const g = loft([[1.8, 0.72, 0.6, 0.66, 2.6], [0, 0.78, 0.68, 0.72, 1.8], [-4, 0.82, 0.74, 0.74, 1.1], [-7.4, 0.7, 0.66, 0.66, 1]], dark); g.translate(0, -0.62, 1.55 * s); const m = new THREE.PlaneGeometry(1.15, 1.3); m.rotateY(Math.PI / 2); m.translate(1.82, -0.62, 1.55 * s); return [g, tint(m, 0x0b0c0e), tube(0.66, 0.5, 1.5, -8.1, -0.62, 1.55 * s, 0x4b443d)]; }),
    pair([[5.2, 0.6], [2.6, 1.6], [1.6, 2.5], [-3.2, 7.35], [-5.0, 7.35], [-4.9, 2.3], [-6.4, 2.2], [-6.4, 0.4]], 0.22, 0.42, top),
    pair([[-3.05, 7.0], [-3.3, 7.5], [-5.2, 7.5], [-5.1, 6.9]], 0.22, 0.2, red),
    pair([[-6.0, 2.2], [-8.5, 4.9], [-9.8, 4.9], [-9.6, 2.2]], -0.35, 0.18, top),
    fin([[0, 0], [-2.0, 3.0], [-3.7, 3.0], [-3.9, 0]], -4.9, 0.0, 2.2, 0.03, 0.18, dark, 1), fin([[0, 0], [-2.0, 3.0], [-3.7, 3.0], [-3.9, 0]], -4.9, 0.0, 2.2, 0.03, 0.18, dark, -1),
    ...[1, -1].map(s => fin([[-1.55, 2.3], [-2.0, 3.04], [-3.7, 3.04], [-3.75, 2.3]], -4.9, 0.0, 2.2, 0.03, 0.22, red, s)),
    pair([[6.6, 0.55], [5.4, 2.2], [4.7, 2.2], [4.9, 0.6]], 0.3, 0.12, dark),
  ];
  const glass = [loft([[7.6, 0.05, 0.05, 0.05, 1, 0.62], [6.7, 0.42, 0.5, 0.2, 1, 0.75], [5.5, 0.52, 0.72, 0.2, 1, 0.9], [4.2, 0.45, 0.5, 0.2, 1, 1.0], [3.2, 0.1, 0.16, 0.1, 1, 1.12]], 0xffffff)];
  return pack(p, glass, { exhaust: [[-8.9, -0.62, 1.55], [-8.9, -0.62, -1.55]], tips: [[-4.2, 0.22, 7.45], [-4.2, 0.22, -7.45]], len: 21.4 });
}

// The AWACS: a big four-engine plane with a turning radar disc. 46 m long
export function makeAwacs() {
  const w = 0xe6dfcd, d = 0xb9b3a4, gold = 0xecb651;
  const p = [
    loft([[23, 0.05, 0.05, 0.05, 1, -0.5], [21.5, 1.1, 1.05, 1.0, 1, -0.2], [18.5, 1.85, 1.95, 1.8, 1], [14, 1.95, 2.1, 1.95, 1], [-9, 1.95, 2.1, 1.95, 1], [-16, 1.4, 1.75, 1.2, 1, 0.4], [-22, 0.45, 0.6, 0.4, 1, 1.0], [-23.4, 0.1, 0.12, 0.1, 1, 1.1]], w, 26),
    loft([[14, 1.97, 0.12, 0.12, 1, 0.35], [-14, 1.8, 0.12, 0.12, 1, 0.5]], gold, 26),
    pair([[6.5, 1.5], [-9.5, 22], [-12.2, 22], [-6.0, 6.5], [-5.0, 1.5]], -0.7, 0.9, d, { dihedral: 0.10 }),
    pair([[-17.2, 0.6], [-21.8, 7.4], [-23.6, 7.4], [-22.2, 0.6]], 1.1, 0.4, d),
    fin([[0, 0], [-5.4, 7.6], [-8.2, 7.6], [-7.2, 0]], -14.8, 1.6, 0, 0, 0.5, w, 1), fin([[-3.9, 5.5], [-5.4, 7.65], [-8.2, 7.65], [-7.95, 5.5]], -14.8, 1.6, 0, 0, 0.55, gold, 1),
    ...[7.6, 14].flatMap(z => [1, -1].flatMap(s => { const x = 3.6 - z * 0.62, y = -2.1 + z * 0.09; return [tube(0.72, 0.95, 4.4, x, y, z * s, w), disc(0.93, x + 2.21, y, z * s, 0x1a1c1e), tube(0.42, 0.72, 0.8, x - 2.6, y, z * s, 0x55504a)]; })),
    tube(0.01, 0.01, 0.01, 0, 0, 0, w)
  ];
  for (const s of [1, -1]) { const g = new THREE.BoxGeometry(1.4, 3.4, 0.35); g.rotateX(0.22 * s); g.translate(-6.5, 3.5, 0.9 * s); p.push(tint(g, d)); }
  const a = pack(p, [loft([[21.3, 0.5, 0.2, 0.1, 1, 0.75], [20.4, 1.15, 0.55, 0.1, 1, 0.95], [19.2, 1.3, 0.35, 0.1, 1, 1.45]], 0xffffff)], { exhaust: [], tips: [[-11, 1.4, 22], [-11, 1.4, -22]], len: 46 });
  const disc1 = new THREE.CylinderGeometry(4.6, 4.6, 1.1, 36), r = new THREE.CylinderGeometry(4.0, 4.6, 0.35, 36); r.translate(0, 0.72, 0); const r2 = new THREE.CylinderGeometry(4.6, 4.0, 0.35, 36); r2.translate(0, -0.72, 0);
  const strip = new THREE.BoxGeometry(9.3, 1.16, 1.3), dish = new THREE.Mesh(mergeGeometries([tint(disc1, 0x4d4a45), tint(r, 0x4d4a45), tint(r2, 0x4d4a45), tint(strip, w)]), bodyMat); dish.position.set(-6.5, 5.9, 0); a.add(dish); a.userData.dish = dish;
  return a;
}

export function makeMissile() {
  const w = 0xdedbd2, g = new THREE.Group(); const parts = [tube(0.09, 0.09, 3.2, 0, 0, 0, w), tube(0.09, 0.005, 0.5, 1.85, 0, 0, 0x55585c)];
  for (let i = 0; i < 4; i++) { const f = new THREE.BoxGeometry(0.4, 0.62, 0.03); f.rotateX(i * Math.PI / 4 * 2 / 2); f.translate(-1.35, 0, 0); parts.push(tint(f, 0x8a8d90)); }
  g.add(new THREE.Mesh(mergeGeometries(parts), bodyMat)); g.userData = { len: 3.7 }; return g;
}

export function makeChute() {
  const g = new THREE.Group(), dome = new THREE.SphereGeometry(4.2, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), n = dome.toNonIndexed(), c = [], p = n.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 3), a = Math.atan2((p.getZ(t * 3) + p.getZ(t * 3 + 1) + p.getZ(t * 3 + 2)) / 3, (p.getX(t * 3) + p.getX(t * 3 + 1) + p.getX(t * 3 + 2)) / 3), k = Math.floor((a / Math.PI + 1) * 6) % 2, q = new THREE.Color(k ? 0xff8347 : 0xfff3df); c.push(q.r, q.g, q.b); }
  n.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); n.computeVertexNormals(); g.add(new THREE.Mesh(n, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 })));
  const L = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; L.push(Math.cos(a) * 4.05, 1.05, Math.sin(a) * 4.05, 0, -5.2, 0); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xe9dfca, transparent: true, opacity: 0.6 })));
  const man = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.0, 4, 8), new THREE.MeshStandardMaterial({ color: 0x5c6145 })); man.position.y = -5.9; g.add(man); g.userData = { len: 9 }; return g;
}
