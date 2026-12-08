// story3d/lib.js — ชุดปั้น 3D แบบ toon จาก primitive (Three.js r187 ในโฟลเดอร์ vendor/)
// ทุกชิ้น: MeshToonMaterial 3 โทน + เส้นขอบเข้มแบบ inverted hull (#2B2B2B) ให้เข้ากับลายเส้น show bible
import * as THREE from "./vendor/three.module.js";
export { THREE };

export const INK = "#2B2B2B";
export const C = {
  hood: "#FF8C69", hoodDk: "#E0704F", yellow: "#FFD84D", cheek: "#FF9AA2", skin: "#FFE0C2",
  sky: "#9ED8FF", mint: "#7FD6C2", cream: "#FFF8EC", fur: "#A8784A", furDk: "#86603A", mface: "#F2C9A0",
};

// gradient 3 ขั้น = เงาแบบการ์ตูน (ไม่มีไล่เฉด)
const grad = (() => {
  const d = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
})();
const matCache = new Map();
export function toon(color) {
  if (!matCache.has(color)) matCache.set(color, new THREE.MeshToonMaterial({ color, gradientMap: grad }));
  return matCache.get(color);
}
const flatCache = new Map();
export function flat(color) {
  if (!flatCache.has(color)) flatCache.set(color, new THREE.MeshBasicMaterial({ color }));
  return flatCache.get(color);
}

// เส้นขอบ: ดันจุดออกตาม normal (ทรงโค้ง) — ความหนาคงที่ในหน่วยโลก
const outlineMats = new Map();
export function outlineMat(w) {
  const k = w.toFixed(3);
  if (!outlineMats.has(k)) {
    outlineMats.set(k, new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { w: { value: w }, col: { value: new THREE.Color(INK) } },
      vertexShader: `uniform float w; void main(){ vec3 p = position + normalize(normal)*w; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
      fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.0); }`,
    }));
  }
  return outlineMats.get(k);
}
const boxOutline = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

// mesh + ขอบ  (opts.box = ทรงกล่อง: ขยายสเกลแทนการดัน normal เพื่อไม่ให้ขอบแตกตามมุม)
export function part(geo, color, { w = 0.025, box = false, noOutline = false, basic = false } = {}) {
  const m = new THREE.Mesh(geo, basic ? flat(color) : toon(color));
  if (!noOutline && w > 0) {
    let o;
    if (box) {
      geo.computeBoundingBox(); const s = new THREE.Vector3(); geo.boundingBox.getSize(s);
      o = new THREE.Mesh(geo, boxOutline);
      o.scale.set(1 + 2 * w / Math.max(s.x, 1e-3), 1 + 2 * w / Math.max(s.y, 1e-3), 1 + 2 * w / Math.max(s.z, 1e-3));
    } else o = new THREE.Mesh(geo, outlineMat(w));
    m.add(o);
  }
  return m;
}
export const sphere = (r, ws = 28, hs = 20) => new THREE.SphereGeometry(r, ws, hs);
export const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 8, 16);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const cyl = (rt, rb, h, s = 20) => new THREE.CylinderGeometry(rt, rb, h, s);

// ขา/แขน: pivot ที่ข้อต่อด้านบน ห้อยลงตามแกน -y
export function limb(r, len, color, w) {
  const pivot = new THREE.Group();
  const m = part(capsule(r, len), color, { w });
  m.position.y = -len / 2; pivot.add(m);
  pivot.userData.len = len;
  return pivot;
}

// ---------------------------------------------------------------- น้องสงสัย 3D
// หันหน้าไป +z · สูง ~2.1 หน่วย (หัวโตจิบิ) · update(o) รับ {t, run(0..1), phase, look, mouth:"smile"|"o", blink}
export function makeKid() {
  const root = new THREE.Group(), body = new THREE.Group(), headG = new THREE.Group();
  root.add(body);
  // ลำตัว (ฮู้ดส้ม)
  const torso = part(capsule(0.3, 0.28), C.hood, { w: 0.03 }); torso.position.y = 0.78; torso.scale.set(1, 1, 0.85); body.add(torso);
  const pocket = part(box(0.36, 0.14, 0.04), C.hoodDk, { box: true, w: 0.015 }); pocket.position.set(0, 0.66, 0.25); body.add(pocket);
  const hood = part(new THREE.TorusGeometry(0.22, 0.08, 12, 24), C.hoodDk, { w: 0.025 });
  hood.position.set(0, 1.07, -0.06); hood.rotation.x = Math.PI / 2 + 0.35; body.add(hood);
  for (const sx of [-1, 1]) { // เชือกฮู้ด
    const s = part(cyl(0.018, 0.018, 0.2, 8), C.cream, { w: 0.012 }); s.position.set(0.08 * sx, 0.93, 0.26); s.rotation.x = 0.25; body.add(s);
  }
  // หัว
  headG.position.y = 1.12; body.add(headG);
  const head = part(sphere(0.56), C.skin, { w: 0.03 }); head.position.y = 0.5; headG.add(head);
  // ผมดำ: ครอบครึ่งบน + ผมหน้าม้า
  const hair = part(new THREE.SphereGeometry(0.585, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), INK, { w: 0.02 });
  hair.position.y = 0.5; hair.rotation.x = -0.5; headG.add(hair);
  // ผมชี้ "?"
  const qPts = [[0, 0.5], [0.0, 0.62], [0.1, 0.7], [0.16, 0.82], [0.1, 0.93], [-0.02, 0.95], [-0.1, 0.88]]
    .map(([x, y]) => new THREE.Vector3(x, y + 0.5, 0.02));
  const qGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(qPts), 40, 0.04, 10, false);
  const ahoge = part(qGeo, INK, { w: 0.0 }); headG.add(ahoge);
  const qEnd = part(sphere(0.045), INK, { w: 0 }); qEnd.position.copy(qPts[qPts.length - 1]); headG.add(qEnd);
  const qBase = part(sphere(0.045), INK, { w: 0 }); qBase.position.copy(qPts[0]); headG.add(qBase);
  // หน้า: ตา (ดำ), แว่นกลมกรอบหนา, แก้ม, ปาก
  const face = new THREE.Group(); face.position.set(0, 0.46, 0); headG.add(face);
  const eyes = [], glasses = new THREE.Group();
  for (const sx of [-1, 1]) {
    const e = part(sphere(0.06, 16, 12), INK, { w: 0, basic: true }); e.position.set(0.2 * sx, 0.04, 0.53); e.scale.set(1, 1.3, 0.5); face.add(e); eyes.push(e);
    const hl = part(sphere(0.02, 8, 6), "#FFFFFF", { w: 0, basic: true }); hl.position.set(0.02, 0.03, 0.05); e.add(hl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 32), flat(INK)); rim.position.set(0.21 * sx, 0.04, 0.55);
    rim.rotation.y = 0.28 * sx; glasses.add(rim);
    const ch = part(sphere(0.08, 16, 10), C.cheek, { w: 0, basic: true }); ch.position.set(0.34 * sx, -0.14, 0.44); ch.scale.set(1, 0.6, 0.4); face.add(ch);
  }
  const bridge = new THREE.Mesh(cyl(0.025, 0.025, 0.1, 8), flat(INK)); bridge.rotation.z = Math.PI / 2; bridge.position.set(0, 0.07, 0.6); glasses.add(bridge);
  face.add(glasses);
  const mSmile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 16, Math.PI), flat(INK)); mSmile.rotation.z = Math.PI; mSmile.position.set(0, -0.17, 0.545); face.add(mSmile);
  const mO = part(sphere(0.07, 16, 12), "#7A2E2E", { w: 0.018, basic: true }); mO.scale.set(0.9, 1.15, 0.35); mO.position.set(0, -0.2, 0.53); face.add(mO);
  // แขน / ขา
  const arms = [], legs = [];
  for (const sx of [-1, 1]) {
    const a = limb(0.085, 0.36, C.hood, 0.025); a.position.set(0.33 * sx, 1.0, 0); a.rotation.z = 0.25 * sx; body.add(a);
    const hnd = part(sphere(0.1), C.skin, { w: 0.022 }); hnd.position.y = -0.5; a.add(hnd); arms.push(a);
    const l = limb(0.07, 0.3, INK, 0.0); l.position.set(0.14 * sx, 0.5, 0); root.add(l);
    const shoe = part(sphere(0.12, 16, 12), "#3A3F52", { w: 0.022 }); shoe.scale.set(0.9, 0.6, 1.35); shoe.position.set(0, -0.44, 0.05); l.add(shoe); legs.push(l);
  }
  // ถุงขนม (มือขวา) — ที่มาของการไล่
  const bag = part(box(0.26, 0.32, 0.12), C.yellow, { box: true, w: 0.025 }); bag.position.set(0, -0.72, 0.02); arms[1].add(bag);
  const bagTop = part(box(0.27, 0.06, 0.13), "#F0C02E", { box: true, w: 0.02 }); bagTop.position.y = 0.17; bag.add(bagTop);

  const TAU = Math.PI * 2;
  root.userData.update = (o) => {
    const run = o.run ?? 1, p = o.phase ?? 0, s = Math.sin(TAU * p);
    const bob = Math.abs(Math.cos(TAU * p));
    body.position.y = run * 0.09 * bob + (1 - run) * 0.012 * Math.sin(o.t * 2.4); // วิ่งเด้ง / หายใจ
    body.rotation.x = run * 0.16;
    body.rotation.z = run * 0.05 * s;
    legs[0].rotation.x = run * 0.95 * s; legs[1].rotation.x = -run * 0.95 * s;
    legs[0].position.y = legs[1].position.y = 0.5 + body.position.y * 0.6;
    arms[0].rotation.x = -run * 1.05 * s; arms[1].rotation.x = run * 0.8 * s - 0.15;
    headG.rotation.y = o.look ?? 0; headG.rotation.x = -run * 0.1 + (o.headTilt ?? 0);
    headG.rotation.z = 0.04 * Math.sin(TAU * p * 0.5) * run;
    ahoge.rotation.z = qEnd.rotation.z = 0;
    const ahWig = 0.12 * Math.sin(TAU * (p - 0.2)) * run; ahoge.rotation.x = ahWig; qEnd.position.z = qPts[6].z;
    const sq = o.blink ? 0.12 : 1; eyes.forEach((e) => (e.scale.y = 1.3 * sq));
    mSmile.visible = o.mouth !== "o"; mO.visible = o.mouth === "o";
    if (o.mouth === "o") mO.scale.y = 1.0 + 0.25 * Math.abs(Math.sin(o.t * 14));
  };
  return root;
}

// ---------------------------------------------------------------- ลิงสี่ขา 3D (หันไป +z)
export function makeMonkey() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const torso = part(sphere(0.38), C.fur, { w: 0.03 }); torso.scale.set(0.85, 0.8, 1.35); torso.position.y = 0.72; body.add(torso);
  const belly = part(sphere(0.3), C.mface, { w: 0 }); belly.scale.set(0.7, 0.55, 1.1); belly.position.set(0, 0.6, 0.05); body.add(belly);
  const headG = new THREE.Group(); headG.position.set(0, 0.98, 0.5); body.add(headG);
  const head = part(sphere(0.3), C.fur, { w: 0.03 }); headG.add(head);
  const muzzle = part(sphere(0.2), C.mface, { w: 0.022 }); muzzle.scale.set(1.15, 0.9, 0.7); muzzle.position.set(0, -0.05, 0.2); headG.add(muzzle);
  const brow = part(sphere(0.16), C.mface, { w: 0 }); brow.scale.set(1.5, 0.6, 0.5); brow.position.set(0, 0.08, 0.22); headG.add(brow);
  for (const sx of [-1, 1]) {
    const ear = part(sphere(0.09, 14, 10), C.mface, { w: 0.02 }); ear.scale.set(0.5, 1, 1); ear.position.set(0.3 * sx, 0.04, 0); headG.add(ear);
    const e = part(sphere(0.045, 12, 8), INK, { w: 0, basic: true }); e.position.set(0.09 * sx, 0.08, 0.32); headG.add(e);
    const hl = part(sphere(0.014, 8, 6), "#FFFFFF", { w: 0, basic: true }); hl.position.set(0.015, 0.02, 0.035); e.add(hl);
  }
  // ปากแยกเขี้ยว (กลัว/ตื่น) : ช่องปากดำ + ฟันขาว
  const mouth = part(box(0.16, 0.05, 0.04), "#5A1E1E", { box: true, w: 0.012, basic: true }); mouth.position.set(0, -0.1, 0.33); headG.add(mouth);
  const teeth = part(box(0.13, 0.02, 0.02), "#FFFFFF", { w: 0, basic: true }); teeth.position.set(0, 0.01, 0.015); mouth.add(teeth);
  // หาง
  const tailPts = [[0, 0.8, -0.45], [0, 1.0, -0.7], [0, 1.3, -0.75], [0, 1.45, -0.55]].map((a) => new THREE.Vector3(...a));
  const tail = part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts), 24, 0.05, 8, false), C.fur, { w: 0.02 });
  const tailG = new THREE.Group(); tailG.add(tail); body.add(tailG);
  // สี่ขา
  const legs = [];
  for (const [x, z, front] of [[-0.2, 0.32, 1], [0.2, 0.32, 1], [-0.2, -0.32, 0], [0.2, -0.32, 0]]) {
    const l = limb(0.08, 0.32, C.fur, 0.022); l.position.set(x, 0.62, z); body.add(l);
    const paw = part(sphere(0.085, 12, 10), C.mface, { w: 0.018 }); paw.scale.set(1, 0.6, 1.3); paw.position.set(0, -0.48, 0.04); l.add(paw);
    l.userData.front = front; legs.push(l);
  }
  const TAU = Math.PI * 2;
  root.userData.update = (o) => {
    const p = o.phase ?? 0, air = o.air ?? 0;
    // ควบ: ขาหน้าคู่/หลังคู่สลับ (gallop)
    const g = (off) => Math.sin(TAU * (p + off));
    body.position.y = 0.1 * Math.abs(Math.sin(TAU * p)) + air;
    body.rotation.x = 0.18 * g(0.25) - air * 0.5;
    legs[0].rotation.x = 1.0 * g(0.0) * (1 - air) - air * 1.1; legs[1].rotation.x = 1.0 * g(0.08) * (1 - air) - air * 1.1;
    legs[2].rotation.x = 1.0 * g(0.5) * (1 - air) + air * 1.0; legs[3].rotation.x = 1.0 * g(0.58) * (1 - air) + air * 1.0;
    tailG.rotation.z = 0.35 * g(0.3); tailG.rotation.x = 0.15 * g(0.1) + air * 0.6;
    headG.rotation.x = -0.15 * g(0.25) - 0.1;
    headG.rotation.y = o.look ?? 0;
  };
  return root;
}

// ---------------------------------------------------------------- ฉากตลาด
const FRUITS = [["#FF8C42", 0.11], ["#E8453C", 0.1], ["#9BD34B", 0.12], ["#FFD84D", 0.1], ["#8A4FB5", 0.08]];
export function makeFruitStall(seed = 0, flip = 1) {
  const g = new THREE.Group();
  const rnd = mulberry(seed + 7);
  const table = part(box(1.8, 0.12, 1.0), "#C98B55", { box: true, w: 0.03 }); table.position.y = 0.85; g.add(table);
  const skirt = part(box(1.8, 0.75, 0.05), stripeColor(seed), { box: true, w: 0.025 }); skirt.position.set(0, 0.42, 0.48 * 1); g.add(skirt);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = part(cyl(0.04, 0.04, 0.85, 8), "#8A5A35", { w: 0.02 }); leg.position.set(0.82 * sx, 0.42, 0.42 * sz); g.add(leg);
  }
  // กองผลไม้ 3 กอง ในถาด
  for (let k = 0; k < 3; k++) {
    const [col, r] = FRUITS[Math.floor(rnd() * FRUITS.length)];
    const cx = -0.56 + k * 0.56;
    const tray = part(cyl(0.27, 0.22, 0.06, 18), "#7FD6C2", { w: 0.02 }); tray.position.set(cx, 0.94, 0.05); g.add(tray);
    const pile = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.5, 0.5, 1], [-0.5, -0.5, 1], [0, 0, 2]];
    for (const [a, b, lev = 0] of pile) {
      const f = part(sphere(r, 16, 12), col, { w: 0.018 });
      f.position.set(cx + a * r * 1.6, 0.97 + r + lev * r * 1.5, 0.05 + b * r * 1.6); g.add(f);
    }
  }
  // แตงโม 2 ลูกหน้าแผง
  for (const dx of [-0.5, 0.45]) {
    const wm = part(sphere(0.2, 20, 14), "#3E9B4F", { w: 0.025 }); wm.scale.set(1, 0.85, 1.25); wm.position.set(dx, 0.17, 0.75); g.add(wm);
  }
  // ร่มสนาม 8 แฉก สลับสี
  const pole = part(cyl(0.035, 0.035, 2.4, 8), "#8A8F9E", { w: 0.018 }); pole.position.set(0.95 * -flip, 1.2, -0.45); g.add(pole);
  g.add(makeUmbrella(seed, 1.45, pole.position.x, 2.4, -0.45));
  return g;
}
export function makeUmbrella(seed, R, x, y, z) {
  const cols = [[C.hood, C.cream], [C.sky, C.cream], [C.yellow, C.cream], [C.mint, C.cream]][seed % 4];
  const g = new THREE.Group(); g.position.set(x, y, z);
  const n = 8;
  for (let i = 0; i < n; i++) {
    const geo = new THREE.ConeGeometry(R, 0.55, 1, 1, true, (i / n) * Math.PI * 2, (Math.PI * 2) / n);
    g.add(new THREE.Mesh(geo, toon(cols[i % 2])));
    const tri = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: cols[i % 2], gradientMap: grad, side: THREE.BackSide })); g.add(tri);
  }
  // ขอบร่ม (ขอบเข้ม)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.03, 6, 48), flat(INK)); rim.rotation.x = Math.PI / 2; rim.position.y = -0.275; g.add(rim);
  const top = part(sphere(0.07, 10, 8), INK, { w: 0 }); top.position.y = 0.3; g.add(top);
  // เส้นแบ่งแฉก
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const pts = [new THREE.Vector3(0, 0.275, 0), new THREE.Vector3(Math.sin(a) * R, -0.275, Math.cos(a) * R)];
    const rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(...pts), 1, 0.015, 5), flat(INK)); g.add(rib);
  }
  return g;
}
const stripeColor = (s) => [C.hood, C.sky, C.mint, C.yellow][s % 4];

// ตึกแถวด้านหลัง (ห้องแถวสีพาสเทล หน้าต่าง กันสาด)
export function makeShophouse(seed, w = 3.2) {
  const g = new THREE.Group();
  const cols = ["#F7D9A8", "#CDE8D8", "#F5C8B8", "#D8DDF0", "#FBE6B0"];
  const h = 4.6 + (seed % 3) * 0.7;
  const wall = part(box(w, h, 1.5), cols[seed % cols.length], { box: true, w: 0.04 }); wall.position.y = h / 2; g.add(wall);
  for (let fl = 0; fl < 2; fl++) for (const dx of [-0.75, 0.75]) {
    const win = part(box(0.75, 0.85, 0.06), "#5C7FA6", { box: true, w: 0.03 }); win.position.set(dx, 2.5 + fl * 1.3, 0.76); g.add(win);
  }
  const awn = part(box(w * 0.98, 0.1, 1.1), seed % 2 ? C.hoodDk : "#5E8C61", { box: true, w: 0.03 }); awn.position.set(0, 2.0, 1.15); awn.rotation.x = 0.28; g.add(awn);
  const door = part(box(w * 0.8, 1.6, 0.05), "#8A8F9E", { box: true, w: 0.03 }); door.position.set(0, 0.8, 0.76); g.add(door);
  return g;
}

export function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
