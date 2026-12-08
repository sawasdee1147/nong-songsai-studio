// story3d/actors.js — ตัวละคร 3D ที่รับ "ท่า" ชื่อเดียวกับ 2.5D (character/kid.js)
//   kid3d(cast)    น้องสงสัย / เด็กคนอื่น: eye brow mo ah gl arm push gdy glint tilt htilt hold glow pant sweat
//                  + gait idle walk run sneak backstep crouch air (phase 0..1) — สีหน้าวาดด้วยโค้ด SVG ชุดเดียวกับ kid.js
//                  (eyes()/brows()/mouth() ของ kid.js ต้องโหลดเป็น <script> ก่อน) แปะเป็นผิวบนทรงกลมหัว
//   monkey3d(cast) ลิงสี่ขา: eye norm angry shock wary big blink · mo smile o grin(ยิ้มยิงฟันแบบกลัว) · young · gait idle(นั่ง) walk run air
//   prop3d(name)   พร็อพ: fruit_stall umbrella shophouse snack_bag crates bin
// แขน/ขาเป็นท่อโค้ง (rubber-hose) จากไหล่/สะโพกไปหาตำแหน่งมือ/เท้า — ท่าแขนทุกแบบกำหนดด้วยจุดมือ (ARM ด้านล่าง)
import { THREE, C, INK, part, toon, flat, outlineMat, sphere, capsule, box, cyl, makeFruitStall, makeUmbrella, makeShophouse } from "./lib.js";

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sstep = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const SKINS = { nong: "#FFE0C2", light: "#FBE6D3", tan: "#E2A874", dark: "#A8704A", ghost: "#E4E6EE" };
function shade(hex, f) { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return "#" + c.map((v) => clamp(Math.round(v * f), 0, 255).toString(16).padStart(2, "0")).join(""); }

// ---------------------------------------------------------------- SVG -> canvas (สีหน้าจาก kid.js)
function applyTf(ctx, tf) {
  for (const m of tf.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const a = m[2].split(/[\s,]+/).filter(Boolean).map(Number);
    if (m[1] === "translate") ctx.translate(a[0], a[1] || 0);
    else if (m[1] === "scale") ctx.scale(a[0], a.length > 1 ? a[1] : a[0]);
    else if (m[1] === "rotate") { if (a.length > 2) ctx.translate(a[1], a[2]); ctx.rotate(a[0] * Math.PI / 180); if (a.length > 2) ctx.translate(-a[1], -a[2]); }
  }
}
function drawSvgEls(ctx, el, inh) {
  for (const c of el.children) {
    const st = { ...inh };
    for (const k of ["fill", "stroke", "stroke-width", "opacity", "fill-opacity", "stroke-linecap", "stroke-linejoin"]) if (c.hasAttribute(k)) st[k] = c.getAttribute(k);
    ctx.save();
    if (c.getAttribute("transform")) applyTf(ctx, c.getAttribute("transform"));
    const n = (k) => +c.getAttribute(k) || 0;
    let p = null;
    if (c.tagName === "g") drawSvgEls(ctx, c, st);
    else if (c.tagName === "path") p = new Path2D(c.getAttribute("d"));
    else if (c.tagName === "ellipse") { p = new Path2D(); p.ellipse(n("cx"), n("cy"), n("rx"), n("ry"), 0, 0, TAU); }
    else if (c.tagName === "circle") { p = new Path2D(); p.arc(n("cx"), n("cy"), n("r"), 0, TAU); }
    else if (c.tagName === "rect") { p = new Path2D(); p.rect(n("x"), n("y"), n("width"), n("height")); }
    else if (c.tagName === "polygon") { p = new Path2D("M" + c.getAttribute("points").trim().split(/\s+/).join(" L") + "Z"); }
    if (p) {
      const op = st.opacity !== undefined ? +st.opacity : 1;
      const fill = st.fill === undefined ? "#000" : st.fill;
      if (fill !== "none") { ctx.globalAlpha = op * (st["fill-opacity"] !== undefined ? +st["fill-opacity"] : 1); ctx.fillStyle = fill; ctx.fill(p); }
      if (st.stroke && st.stroke !== "none") {
        ctx.globalAlpha = op; ctx.strokeStyle = st.stroke; ctx.lineWidth = +(st["stroke-width"] || 1);
        ctx.lineCap = st["stroke-linecap"] || "butt"; ctx.lineJoin = st["stroke-linejoin"] || "miter"; ctx.stroke(p);
      }
    }
    ctx.restore();
  }
}
const PARSER = new DOMParser();
function svgToCanvas(ctx, inner) {
  const d = PARSER.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`, "image/svg+xml");
  drawSvgEls(ctx, d.documentElement, {});
}

// ผิวหน้า: แผ่นทรงกลม (ส่วนหน้า ±A เรเดียน) ที่ map พิกัด 2.5D ของหัว (cx150 cy140 r90) -> มุมบนทรงกลม
const FA = 1.0, TEX = 1024;
function faceShell(r, A = FA) { return new THREE.SphereGeometry(r, 48, 36, Math.PI / 2 - A, 2 * A, Math.PI / 2 - A, 2 * A); }
const texCache = new Map();
function canvasTex(key, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const cv = document.createElement("canvas"); cv.width = cv.height = TEX;
  const ctx = cv.getContext("2d"); draw(ctx);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(key, t); return t;
}
// 2.5D (svg หน่วย) -> canvas: n = (u-150)/90 ≈ มุม/1.05 เรเดียน
function kidSpace(ctx) { const s = (TEX / 2 / FA) * (1.05 / 90); ctx.setTransform(s, 0, 0, s, TEX / 2 - 150 * s, TEX / 2 - 140 * s); }
const CHEEK = "#FF9AA2";
function kidFaceTex(eye, mo, ghost) {
  return canvasTex(`kf|${eye}|${mo}|${ghost}`, (ctx) => {
    kidSpace(ctx);
    let s = "";
    if (!ghost) s += `<ellipse cx="96" cy="178" rx="13" ry="7" fill="${CHEEK}" opacity=".75"/><ellipse cx="204" cy="178" rx="13" ry="7" fill="${CHEEK}" opacity=".75"/>`;
    s += globalThis.eyes(eye) + globalThis.mouth(mo);
    svgToCanvas(ctx, s);
  });
}
function kidBrowTex(brow) {
  return canvasTex(`kb|${brow}`, (ctx) => { kidSpace(ctx); svgToCanvas(ctx, `<g transform="translate(0 -9)">${globalThis.brows(brow)}</g>`); });
}
function lensTex(kind) {
  return canvasTex(`lens|${kind}`, (ctx) => {
    ctx.setTransform(TEX / 64, 0, 0, TEX / 64, TEX / 2, TEX / 2); // หน่วย svg รอบจุดกลางเลนส์ (r 25 -> 32)
    const s = kind === "glare"
      ? `<circle cx="0" cy="0" r="31" fill="#fff" fill-opacity=".97"/><path d="M-14 6 L4 -14 M-4 12 L14 -6" stroke="#9ED8FF" stroke-width="5" stroke-linecap="round"/>`
      : `<circle cx="0" cy="0" r="31" fill="#BDE6FF" fill-opacity=".18"/><path d="M-14 -6 Q-10 -14 -2 -16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;
    svgToCanvas(ctx, s);
  });
}
// สไปรต์ (หันหาลกล้องเสมอ): ดาวประกาย / วงแสง / หยดเหงื่อ
function spriteTex(kind) {
  return canvasTex(`sp|${kind}`, (ctx) => {
    ctx.setTransform(TEX / 64, 0, 0, TEX / 64, TEX / 2, TEX / 2);
    if (kind === "glow") { const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 31); g.addColorStop(0, "rgba(255,232,120,.85)"); g.addColorStop(1, "rgba(255,216,77,0)"); ctx.fillStyle = g; ctx.fillRect(-32, -32, 64, 64); return; }
    if (kind === "drop") { svgToCanvas(ctx, `<path d="M0 -26 Q16 2 10 14 Q0 26 -10 14 Q-16 2 0 -26Z" fill="#9ED8FF" stroke="${INK}" stroke-width="4.5"/>`); return; }
    if (kind === "glint") { svgToCanvas(ctx, `<path d="M0 -28 L6 -6 L28 0 L6 6 L0 28 L-6 6 L-28 0 L-6 -6Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/>`); return; }
    const r = 26; // spark (ดาวเหลือง)
    svgToCanvas(ctx, `<path d="M0 ${-r} Q${r * .18} ${-r * .18} ${r} 0 Q${r * .18} ${r * .18} 0 ${r} Q${-r * .18} ${r * .18} ${-r} 0 Q${-r * .18} ${-r * .18} 0 ${-r}Z" fill="#FFD84D" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`);
  });
}
function sprite(kind, size) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex(kind), transparent: true, depthWrite: false }));
  s.scale.set(size, size, 1); return s;
}
function shellMesh(geo, tex) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.renderOrder = 2; return m;
}

// ท่อโค้ง (แขน/ขา): a -> c (ข้อศอก/เข่า) -> b
class Hose {
  constructor(r, color, w) {
    this.r = r; this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), toon(color));
    if (w) { this.out = new THREE.Mesh(this.mesh.geometry, outlineMat(w)); this.mesh.add(this.out); }
  }
  set(a, c, b) {
    const g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 12, this.r, 8, false);
    this.mesh.geometry.dispose(); this.mesh.geometry = g; if (this.out) this.out.geometry = g;
  }
}
// จุดงอ: ให้ความยาวโค้งราว L0 — ยิ่งมือใกล้ไหล่ยิ่งงอ ไปทาง bend
function bendPt(a, b, L0, bend) {
  const mid = a.clone().add(b).multiplyScalar(0.5), ab = b.clone().sub(a), d = ab.length();
  const h = 0.6 * Math.sqrt(Math.max(0, L0 * L0 - d * d));
  const n = bend.clone(); if (d > 1e-4) { ab.normalize(); n.sub(ab.multiplyScalar(n.dot(ab))); }
  if (n.lengthSq() < 1e-6) n.set(0, -1, 0);
  return mid.add(n.normalize().multiplyScalar(h));
}

// ---------------------------------------------------------------- ท่าเดิน (หน่วยโลก ตัวสูง ~2.2)
// P วินาที/รอบ · S ครึ่งก้าว · v ความเร็วเดินหน้า (หน่วย/วิ) ให้เท้าไม่ไถล = 2S/(duty·P)
export const GAIT3 = {
  idle:     { P: 2.6, S: 0,   lift: 0,   bob: 0,    duty: 1,   low: 0,   lean: 0,   arm: 0 },
  walk:     { P: .9,  S: .2,  lift: .12, bob: .035, duty: .58, low: .01, lean: 6,   arm: .22 },
  run:      { P: .5,  S: .36, lift: .24, bob: .08,  duty: .36, low: .03, lean: 15,  arm: .34 },
  sneak:    { P: 1.3, S: .14, lift: .13, bob: .015, duty: .62, low: .12, lean: 14,  arm: 0 },
  backstep: { P: 1.05, S: .14, lift: .08, bob: .02, duty: .6,  low: .03, lean: -6,  arm: .1, back: true },
  crouch:   { P: 1.7, S: 0,   lift: 0,   bob: 0,    duty: 1,   low: .2,  lean: 18,  arm: 0 },
  air:      { P: 1,   S: 0,   lift: 0,   bob: 0,    duty: 1,   low: 0,   lean: 6,   arm: 0 },
};
for (const g of Object.values(GAIT3)) g.v = g.S ? (g.back ? -1 : 1) * 2 * g.S / (g.duty * g.P) : 0;
function footAt(g, q) { // q = เฟสของเท้านี้ -> [z, y]
  q = ((q % 1) + 1) % 1;
  let z, y = 0;
  if (q < g.duty) { const u = q / g.duty; z = g.S * (1 - 2 * u); }
  else { const u = (q - g.duty) / (1 - g.duty); z = -g.S + 2 * g.S * sstep(u); y = g.lift * Math.sin(Math.PI * u); }
  return [g.back ? -z : z, y];
}

// ตำแหน่งมือ (พื้นที่ลำตัว: จุดกำเนิด = กลางสะโพก, หันหน้า +z, +x = ขวาจอเมื่อหันหากล้อง) — [มือขวาจอ(+x), มือซ้ายจอ(-x)]
const DOWN_R = [0.42, 0.02, 0.06];
const mir = (p) => [-p[0], p[1], p[2]];
const ARM = {
  down:   [DOWN_R, mir(DOWN_R)],
  chin:   [[0.1, 0.76, 0.5], mir(DOWN_R)],
  up:     [[0.62, 1.5, 0.12], [-0.62, 1.5, 0.12]],
  point:  [[0.82, 1.22, 0.32], mir(DOWN_R)],
  belly:  [[0.15, 0.24, 0.4], [-0.15, 0.24, 0.4]],
  shrug:  [[0.7, 0.5, 0.28], [-0.7, 0.5, 0.28]],
  cover:  [[0.18, 0.86, 0.55], [-0.18, 0.86, 0.55]],
  left:   [DOWN_R, mir(DOWN_R)],
  raise:  [[0.6, 1.7, 0.12], mir(DOWN_R)],
  raise_l:[DOWN_R, [-0.6, 1.7, 0.12]],
};
const PUSH_HAND = [0.02, 1.13, 0.68]; // นิ้วแตะสะพานแว่น

// ---------------------------------------------------------------- น้องสงสัย / เด็ก 3D
export function kid3d(cast = {}) {
  const skinKey = cast.skin || "nong", SK = SKINS[skinKey] || skinKey, ghost = skinKey === "ghost";
  const TOP = cast.top || C.hood, TOPD = TOP === C.hood ? C.hoodDk : shade(TOP, .86);
  const HC = cast.hairColor || INK, hairKind = cast.hair || "nong";
  const root = new THREE.Group(), rig = new THREE.Group(), upper = new THREE.Group(), headG = new THREE.Group();
  root.add(rig); rig.add(upper); upper.add(headG);
  // เงา
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.015; root.add(shadow);
  // ลำตัว (ฮู้ด)
  const torso = part(capsule(0.3, 0.28), TOP, { w: 0.03 }); torso.position.y = 0.28; torso.scale.set(1, 1, 0.85); upper.add(torso);
  const pocket = part(box(0.36, 0.14, 0.04), TOPD, { box: true, w: 0.015 }); pocket.position.set(0, 0.16, 0.25); pocket.visible = cast.pocket !== false; upper.add(pocket);
  const hood = part(new THREE.TorusGeometry(0.22, 0.08, 12, 24), TOPD, { w: 0.025 });
  hood.position.set(0, 0.57, -0.06); hood.rotation.x = Math.PI / 2 + 0.35; upper.add(hood);
  if (cast.strings !== false) for (const sx of [-1, 1]) {
    const s = part(cyl(0.018, 0.018, 0.2, 8), C.cream, { w: 0.012 }); s.position.set(0.08 * sx, 0.43, 0.26); s.rotation.x = 0.25; upper.add(s);
  }
  // ท้องป่อง (ยัดถุงในเสื้อ)
  const belly = part(sphere(0.25), TOP, { w: 0.025 }); belly.position.set(0, 0.2, 0.17); belly.scale.set(0.95, 0.82, 0.75); belly.visible = false; upper.add(belly);
  const peek = part(box(0.16, 0.1, 0.05), C.yellow, { box: true, w: 0.015 }); peek.position.set(0.07, 0.0, 0.33); peek.rotation.z = 0.35; peek.visible = false; upper.add(peek);
  // หัว
  headG.position.y = 0.62;
  const head = part(sphere(0.56, 40, 28), SK, { w: 0.03 }); head.position.y = 0.5; headG.add(head);
  for (const sx of [-1, 1]) { const ear = part(sphere(0.075, 14, 10), SK, { w: 0.02 }); ear.scale.set(0.55, 1, 0.8); ear.position.set(0.55 * sx, 0.38, 0.02); headG.add(ear); }
  // ผม: หมวกครอบที่ไรผมกำหนดตามมุมรอบหัว (หน้าม้าหยักด้านหน้า / ลงถึงหูด้านข้าง / ท้ายทอยด้านหลัง) -> หันข้าง/หันหลังมอง ยังเห็นหน้า
  const hairG = new THREE.Group(); hairG.position.y = 0.5; headG.add(hairG);
  const hairline = {
    nong: (a) => { const fr = (x) => 0.2 + 0.12 * Math.abs(Math.sin(x * 4.2)); if (a < 1.0) return fr(a); if (a < 1.5) return lerp(fr(1.0), -0.12, sstep((a - 1) / 0.5)); return lerp(-0.12, -0.55, (a - 1.5) / (Math.PI - 1.5)); },
    short: (a) => (a < 1.1 ? 0.36 : a < 1.6 ? lerp(0.36, 0.0, sstep((a - 1.1) / 0.5)) : lerp(0.0, -0.4, (a - 1.6) / (Math.PI - 1.6))),
    long: (a) => (a < 1.0 ? 0.3 : a < 1.5 ? lerp(0.3, -0.7, sstep((a - 1) / 0.5)) : lerp(-0.7, -1.3, (a - 1.5) / (Math.PI - 1.5))),
  };
  const hk = { nong: "nong", short: "short", spiky: "short", bun: "short", long: "long" }[hairKind];
  if (hk) {
    const R = 0.585, NU = 72, NV = 18, pos = [], nor = [], idx = [];
    for (let i = 0; i <= NU; i++) {
      const phi = -Math.PI + (i / NU) * TAU, up = hairline[hk](Math.abs(phi)), tmax = Math.PI / 2 - up;
      for (let j = 0; j <= NV; j++) {
        const th = (j / NV) * tmax, d = [Math.sin(phi) * Math.sin(th), Math.cos(th), Math.cos(phi) * Math.sin(th)];
        const rr = R * (1 + 0.03 * Math.cos(th)); pos.push(d[0] * rr, d[1] * rr * 1.02, d[2] * rr); nor.push(...d);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const hm = part(g, HC, { w: 0.022 }); hm.material = new THREE.MeshToonMaterial({ color: HC, gradientMap: toon(HC).gradientMap, side: THREE.DoubleSide }); hairG.add(hm);
    // เงาวาวบนผม (เส้นขาวจาง) แบบ 2.5D
    const shine = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 6, 20, 0.7), new THREE.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0.35 }));
    shine.position.set(-0.05, 0.36, 0.33); shine.rotation.set(-0.75, 0.2, 1.75); hairG.add(shine);
    if (hairKind === "spiky") for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU, sp = part(new THREE.ConeGeometry(0.11, 0.3, 10), HC, { w: 0.02 });
      sp.position.set(Math.sin(a) * 0.36, 0.5, Math.cos(a) * 0.36 - 0.05); sp.rotation.set(Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6); hairG.add(sp);
    }
    if (hairKind === "bun") { const bn = part(sphere(0.2), HC, { w: 0.022 }); bn.position.set(0, 0.68, -0.1); hairG.add(bn); }
    if (hairKind === "long") { const bk = part(capsule(0.42, 0.4), HC, { w: 0.025 }); bk.scale.set(1.05, 1, 0.45); bk.position.set(0, -0.45, -0.3); hairG.add(bk); }
  }
  // หน้า: ผิวสีหน้า (ตา ปาก แก้ม) + คิ้ว (ชั้นนอกผม ให้เห็นทับหน้าม้าเหมือน 2.5D)
  const faceM = shellMesh(faceShell(0.563), kidFaceTex("norm", "smile", ghost)); faceM.position.y = 0.5; headG.add(faceM);
  const browM = shellMesh(faceShell(0.628), kidBrowTex("norm")); browM.position.y = 0.5; browM.renderOrder = 3; headG.add(browM);
  // แว่นกลม (ตำแหน่งเดียวกับ 2.5D: L/R 118/182, EY 152)
  const glasses = new THREE.Group(); glasses.position.set(0, 0.5, 0); headG.add(glasses);
  const glassIn = new THREE.Group(); glasses.add(glassIn);
  const lenses = [];
  for (const sx of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.028, 10, 36), flat(INK)); rim.position.set(0.205 * sx, -0.078, 0.575); rim.rotation.y = 0.32 * sx; glassIn.add(rim);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.152, 32), new THREE.MeshBasicMaterial({ map: lensTex("norm"), transparent: true, depthWrite: false }));
    lens.position.copy(rim.position); lens.rotation.y = rim.rotation.y; lens.renderOrder = 4; glassIn.add(lens); lenses.push(lens);
    const tp = [V3(0.35 * sx, -0.07, 0.52), V3(0.5 * sx, -0.05, 0.3), V3(0.57 * sx, -0.06, 0.02)];
    glassIn.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp), 8, 0.02, 6), flat(INK)));
  }
  const bridge = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(-0.055, -0.06, 0.6), V3(0, -0.02, 0.62), V3(0.055, -0.06, 0.6)), 6, 0.022, 6), flat(INK));
  glassIn.add(bridge);
  const glint = sprite("glint", 0.3); glint.position.set(0.3, 0.02, 0.66); glasses.add(glint);
  // ผมชี้ (ah): ? ! zig droop heart
  const ahG = new THREE.Group(); ahG.position.y = 0.5; headG.add(ahG);
  const tube = (pts, r = 0.042) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z = 0]) => V3(x, y, z))), 40, r, 10, false), toon(HC));
  const cap = (p, r = 0.045, col = HC) => { const m = part(sphere(r, 12, 10), col, { w: 0 }); m.position.set(p[0], p[1], p[2] || 0); return m; };
  const AH = {};
  const mkAh = (name, pts, extra = []) => { const g = new THREE.Group(); g.add(tube(pts), cap(pts[0]), cap(pts[pts.length - 1]), ...extra); g.visible = false; ahG.add(g); AH[name] = g; };
  mkAh("?", [[0, 0.5], [0, 0.62], [0.1, 0.7], [0.16, 0.82], [0.1, 0.93], [-0.02, 0.95], [-0.1, 0.88]].map(([x, y]) => [x, y + 0.08, 0.02]));
  { const ball = part(sphere(0.055), C.yellow, { w: 0.02 }); ball.position.set(0, 1.18, 0.02); mkAh("!", [[0, 0.58, 0.02], [0, 1.04, 0.02]], [ball]); }
  mkAh("zig", [[0, 0.58], [-0.07, 0.7], [0.07, 0.8], [-0.05, 0.92], [0.09, 1.02]].map(([x, y]) => [x, y, 0.02]));
  mkAh("droop", [[0, 0.58, 0.02], [0, 0.72, 0.06], [-0.14, 0.78, 0.14], [-0.26, 0.68, 0.2], [-0.24, 0.6, 0.22]]);
  { // หัวใจ
    const hs = new THREE.Shape(); hs.moveTo(0, -0.11); hs.bezierCurveTo(-0.2, 0.05, -0.12, 0.17, 0, 0.07); hs.bezierCurveTo(0.12, 0.17, 0.2, 0.05, 0, -0.11);
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }); hg.center();
    const ht = part(hg, "#FF7B8A", { w: 0.015 }); ht.position.set(0, 0.92, 0.02);
    mkAh("heart", [[0, 0.58, 0.02], [0, 0.82, 0.02]], [ht]);
  }
  // แขน/มือ/ขา/รองเท้า
  const arms = [new Hose(0.085, TOP, 0.025), new Hose(0.085, TOP, 0.025)];
  const hands = [0, 1].map(() => part(sphere(0.1), SK, { w: 0.022 }));
  arms.forEach((a) => upper.add(a.mesh)); hands.forEach((h) => upper.add(h));
  const finger = part(capsule(0.03, 0.1), SK, { w: 0.015 }); hands[0].add(finger); finger.visible = false;
  const legs = [new Hose(0.065, INK, 0), new Hose(0.065, INK, 0)];
  legs.forEach((l) => rig.add(l.mesh));
  const shoes = [0, 1].map(() => { const s = part(sphere(0.12, 16, 12), "#3A3F52", { w: 0.022 }); s.scale.set(0.9, 0.6, 1.35); rig.add(s); return s; });
  // ถุงขนม (ถือ) + ประกาย
  const bag = makeSnackBag3D(); upper.add(bag); bag.visible = false;
  // เหงื่อ
  const drops = [sprite("drop", 0.16), sprite("drop", 0.12)]; drops[0].position.set(0.6, 0.68, 0.25); drops[1].position.set(-0.6, 0.6, 0.22); drops.forEach((d) => { headG.add(d); d.visible = false; });

  const shoulder = (s) => V3(0.3 * s, 0.5, 0);
  let lastFace = "", lastBrow = "", lastAh = "", lastGl = "";
  const api = { root, kind: "kid", headG, bagObj: bag, upper };
  api.set = (st) => {
    const P = st.pose || {}, t = st.t || 0;
    const gn = GAIT3[st.gait] ? st.gait : "idle", g = GAIT3[gn], ph = st.phase || 0, cyc = g.S > 0;
    const air = gn === "air" ? 1 : 0;
    // ลำตัว
    let bob = cyc ? g.bob * (0.5 - 0.5 * Math.cos(TAU * 2 * ph)) : 0;
    const breath = gn === "idle" || gn === "crouch" ? (st.pant ? 0.035 : 0.012) * Math.sin(t * (st.pant ? 11 : 2.4)) : 0;
    const hipY = 0.5 - g.low + bob - (gn === "crouch" ? 0.0 : 0);
    upper.position.set(0, hipY, 0);
    upper.rotation.x = (g.lean * Math.PI) / 180 + (cyc ? 0.03 * Math.sin(TAU * 2 * ph) : 0);
    upper.rotation.z = -((P.tilt || 0) * Math.PI) / 180 + (cyc ? 0.05 * Math.sin(TAU * ph) * (gn === "run" ? 1 : 0.5) : 0);
    upper.rotation.y = st.twist || 0;
    const sq = (st.squash || 0);
    upper.scale.set(1 - sq * 0.5, 1 + breath + sq, 1 - sq * 0.5);
    // หัว
    headG.rotation.set(-(g.lean * Math.PI) / 180 * 0.6 + (st.headPitch || 0), st.headYaw || 0, -((st.htilt || 0) * Math.PI) / 180 + (cyc ? 0.04 * Math.sin(TAU * ph) : 0));
    // สีหน้า (กะพริบ = eye blink ชั่วคราว)
    let eye = P.eye || "norm"; if (st.blink && ["norm", "up", "side", "shock", "sad", "worry", undefined].includes(P.eye)) eye = "blink";
    const mo = P.mo || "smile", brow = P.brow || "norm", ah = P.ah || cast.ah || "?", gl = P.gl || cast.gl || "norm";
    const fk = eye + "|" + mo; if (fk !== lastFace) { faceM.material.map = kidFaceTex(eye, mo, ghost); lastFace = fk; }
    if (brow !== lastBrow) { browM.material.map = kidBrowTex(brow); browM.visible = brow !== "none"; lastBrow = brow; }
    if (ah !== lastAh) { Object.entries(AH).forEach(([k, v]) => (v.visible = k === ah)); lastAh = ah; }
    ahG.rotation.x = cyc ? 0.12 * Math.sin(TAU * (ph - 0.2)) : 0.05 * Math.sin(t * 2.4 - 0.6);
    // แว่น
    glasses.visible = gl !== "none";
    if (gl !== lastGl) { lenses.forEach((l) => (l.material.map = lensTex(gl === "glare" ? "glare" : "norm"))); lastGl = gl; }
    const gdy = -(P.gdy || 0) * 0.0062;
    if (gl === "askew") { glassIn.rotation.z = 0.21; glasses.position.set(0, 0.5 - 0.037 + gdy, 0); glassIn.scale.setScalar(1); }
    else if (gl === "down") { glassIn.rotation.z = 0; glasses.position.set(0, 0.5 - 0.17 + gdy, 0.04); glassIn.scale.setScalar(0.8); }
    else { glassIn.rotation.z = 0; glasses.position.set(0, 0.5 + gdy, 0); glassIn.scale.setScalar(1); }
    glint.visible = (P.glint || 0) > 0.02; glint.scale.setScalar(0.3 * (P.glint || 0));
    // ขา/เท้า
    const feet = [];
    for (const s of [0, 1]) {
      const sx = s ? -1 : 1, hip = V3(0.13 * sx, hipY + 0.02, 0);
      let F;
      if (air) F = V3(0.16 * sx, hipY - 0.3, -0.08 + 0.08 * sx);
      else if (cyc) { const [z, y] = footAt(g, ph + s * 0.5); F = V3(0.14 * sx, 0.07 + y, z + 0.05); }
      else F = V3((gn === "crouch" ? 0.26 : 0.15) * sx, 0.07, gn === "crouch" ? 0.16 : 0.05);
      const K = bendPt(hip, F, 0.5, V3(0.15 * sx * (gn === "crouch" ? 2 : 0.3), 0, 1));
      legs[s].set(hip, K, F); shoes[s].position.copy(F).add(V3(0, -0.02, 0.05));
      shoes[s].rotation.x = cyc ? -0.6 * Math.min(1, (F.y - 0.07) / Math.max(0.01, g.lift)) : air ? -0.5 : 0;
      feet.push(F);
    }
    // แขน
    const armName = ARM[P.arm] ? P.arm : "down", push = P.push || 0;
    let tg = ARM[armName].map((p) => V3(...p));
    const swingL = (k) => { // แกว่งแขนตามก้าว (เฉพาะแขนที่ปล่อยลง)
      const [z] = footAt(g, ph + (k ? 0 : 0.5)); return g.arm * (z / Math.max(0.01, g.S)) * (g.back ? -1 : 1);
    };
    for (const k of [0, 1]) {
      const isDown = ARM[armName][k] === DOWN_R || ARM[armName][k][0] === -DOWN_R[0] && ARM[armName][k][1] === DOWN_R[1];
      if (!isDown) continue;
      if (cyc && gn !== "sneak") { tg[k].z += swingL(k); tg[k].y += gn === "run" ? 0.22 : 0.04; tg[k].x *= gn === "run" ? 0.9 : 1; }
      else if (gn === "sneak") tg[k] = V3(0.2 * (k ? -1 : 1), 0.55, 0.42);
      else if (gn === "crouch") tg[k] = V3(0.26 * (k ? -1 : 1), -0.08, 0.5);
      else if (air) tg[k] = V3(0.7 * (k ? -1 : 1), 0.9, -0.05);
      else tg[k].y += breath * 0.5;
    }
    if (push > 0) tg[0] = tg[0].clone().lerp(V3(...PUSH_HAND), sstep(push));
    finger.visible = push > 0.5; if (finger.visible) { finger.position.set(-0.02, 0.06 + 0.08 * (push - 0.5) * 2, 0.02); }
    for (const k of [0, 1]) {
      const sh = shoulder(k ? -1 : 1), sx = k ? -1 : 1;
      const up = tg[k].y > 0.9;
      const el = bendPt(sh, tg[k], 0.62, up ? V3(sx * 0.8, -0.4, -0.2) : V3(sx * 0.7, -0.5, -0.3));
      arms[k].set(sh, el, tg[k]); hands[k].position.copy(tg[k]);
    }
    // ของถือ
    const hold = st.hold ?? P.hold ?? "";
    bag.visible = hold === "bag"; belly.visible = hold === "shirt" || hold === "shirt_peek"; peek.visible = hold === "shirt_peek";
    if (bag.visible) {
      const side = armName === "raise" ? 0 : armName === "raise_l" || armName === "point" || push > 0 ? 1 : (armName === "belly" || armName === "cover") ? -1 : 0;
      if (side < 0) bag.position.set(0, 0.24, 0.5), bag.rotation.set(0, 0, 0);
      else { bag.position.copy(tg[side]).add(V3(0, -0.2, 0.03)); bag.rotation.set(0, 0, cyc ? 0.15 * Math.sin(TAU * ph) : 0); }
    }
    bag.userData.setGlow(!!(st.glow ?? P.glow) && (bag.visible), t);
    if (peek.visible && (st.glow ?? P.glow)) peek.material = toon(C.yellow);
    // เหงื่อ
    const sw = !!(st.pant || P.sweat || st.sweat);
    drops.forEach((d, i) => { d.visible = sw; d.position.y = 0.68 - 0.08 * i - ((t * 0.6 + i * 0.5) % 1) * 0.25; });
    // ล้ม / กระโดด / เงา
    rig.position.y = st.jumpY || 0;
    rig.rotation.x = st.trip || 0;
    rig.position.z = (st.trip || 0) * 0.12;
    shadow.scale.setScalar((gn === "crouch" ? 1.15 : 1) * (1 - 0.4 * clamp((st.jumpY || 0) / 1.2, 0, 1)));
    shadow.position.y = 0.015 - (st.jumpY || 0) * 0; // เงาอยู่ที่พื้นเสมอ (rig ลอย root ไม่ลอย)
  };
  api.bagWorld = (v = V3()) => { const o = bag.visible ? bag : hands[0]; return o.getWorldPosition(v); };
  api.headWorld = (v = V3()) => head.getWorldPosition(v);
  api.set({ t: 0 });
  return api;
}

// ถุงขนมใส 3D (ตัวเดียวกับที่ตัวละครถือ) + ประกาย
export function makeSnackBag3D() {
  const g = new THREE.Group();
  const bagM = part(box(0.26, 0.32, 0.12), C.yellow, { box: true, w: 0.025 }); g.add(bagM);
  const top = part(box(0.27, 0.06, 0.13), "#F0C02E", { box: true, w: 0.02 }); top.position.y = 0.17; g.add(top);
  const lbl = part(box(0.14, 0.1, 0.02), C.hood, { box: true, w: 0.01 }); lbl.position.set(0, 0, 0.065); g.add(lbl);
  const halo = sprite("glow", 0.9); const sp = [sprite("spark", 0.16), sprite("spark", 0.12), sprite("spark", 0.1)];
  sp[0].position.set(0.22, 0.12, 0.08); sp[1].position.set(-0.22, 0.2, 0.08); sp[2].position.set(0.18, -0.2, 0.08);
  g.add(halo, ...sp); halo.renderOrder = 1;
  g.userData.setGlow = (on, t = 0) => { halo.visible = on; sp.forEach((s, i) => { s.visible = on; const k = 0.75 + 0.35 * Math.abs(Math.sin(t * 5 + i * 1.7)); s.scale.setScalar([0.16, 0.12, 0.1][i] * k); }); };
  g.userData.setGlow(false);
  return g;
}

// ---------------------------------------------------------------- ลิง 3D
const MSPACE = (ctx, A) => { const s = TEX / 2 / A / 100; ctx.setTransform(s, 0, 0, s, TEX / 2, TEX / 2); }; // หน่วย = 0.01 เรเดียน
function monkeyHeadTex(eye, mo, face, fd, young) {
  return canvasTex(`mh|${eye}|${mo}|${face}|${young}`, (ctx) => {
    MSPACE(ctx, 1.1);
    const I = INK, worry = (mo === "grin" || eye === "wary") && eye !== "angry";
    // หน้ากากสีหน้า (รูปหัวใจคว่ำ)
    svgToCanvas(ctx, `<path d="M0 -8 C-20 -62 -78 -58 -72 -14 C-68 20 -40 40 0 52 C40 40 68 20 72 -14 C78 -58 20 -62 0 -8Z" fill="${face}" stroke="${I}" stroke-width="5"/>`
      + `<path d="M-58 -66 q14 -18 30 -6 q12 -18 28 -3" fill="none" stroke="${fd}" stroke-width="8" stroke-linecap="round"/>`);
    const ey = (x) => {
      const y = -22;
      if (eye === "blink") return `<path d="M${x - 11} ${y - 2} Q${x} ${y + 8} ${x + 11} ${y - 2}" fill="none" stroke="${I}" stroke-width="6" stroke-linecap="round"/>`;
      if (eye === "wary") return `<ellipse cx="${x}" cy="${y + 2}" rx="7" ry="8" fill="${I}"/><circle cx="${x + 2}" cy="${y - 1}" r="2.4" fill="#fff"/>`;
      if (eye === "big") return `<circle cx="${x}" cy="${y}" r="17" fill="${I}"/><circle cx="${x + 6}" cy="${y - 6}" r="6" fill="#fff"/><circle cx="${x - 5}" cy="${y + 6}" r="2.8" fill="#fff"/>`;
      if (eye === "shock") return `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${I}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="5.5" fill="${I}"/>`;
      return `<ellipse cx="${x}" cy="${y}" rx="${young ? 13 : 10}" ry="${young ? 15 : 13}" fill="${I}"/><circle cx="${x + 3}" cy="${y - 5}" r="${young ? 4.5 : 3.4}" fill="#fff"/>`;
    };
    let s = ey(-27) + ey(27);
    if (eye === "angry") s += `<path d="M-48 -52 L-14 -38 M48 -52 L14 -38" stroke="${I}" stroke-width="8" stroke-linecap="round"/>`;
    else if (worry) s += `<path d="M-46 -40 L-14 -52 M46 -40 L14 -52" stroke="${I}" stroke-width="7" stroke-linecap="round"/>`;
    if (mo === "grin") s += `<path d="M58 -70 q11 18 0 26 q-11 -8 0 -26Z" fill="#9ED8FF" stroke="${I}" stroke-width="4"/>`;
    svgToCanvas(ctx, s);
  });
}
function monkeyMuzzleTex(mo, face) {
  return canvasTex(`mm|${mo}|${face}`, (ctx) => {
    MSPACE(ctx, 1.2);
    const I = INK; let s = `<ellipse cx="0" cy="-30" rx="14" ry="8" fill="${shade(face, .7)}"/>`;
    if (mo === "grin") s += `<path d="M-52 8 Q0 0 52 8 Q58 22 50 34 Q0 44 -50 34 Q-58 22 -52 8Z" fill="#fff" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>`
      + `<path d="M-50 21 Q0 18 50 21 M-30 6 V38 M-10 4 V40 M10 4 V40 M30 6 V38" fill="none" stroke="${I}" stroke-width="3.5" stroke-linecap="round"/>`;
    else if (mo === "o") s += `<ellipse cx="0" cy="18" rx="11" ry="14" fill="${I}"/>`;
    else s += `<path d="M-22 10 Q0 28 22 10" fill="none" stroke="${I}" stroke-width="6" stroke-linecap="round"/>`;
    svgToCanvas(ctx, s);
  });
}
export const MGAIT = { idle: { P: 2.6, v: 0 }, walk: { P: .7, v: 1.3 }, run: { P: .42, v: 4.6 }, sneak: { P: 1.0, v: .6 }, backstep: { P: .9, v: -.6 }, crouch: { P: 2.6, v: 0 }, air: { P: 1, v: 0 } };
export function monkey3d(cast = {}) {
  const fur = cast.fur || C.fur, face = cast.face || C.mface, fd = shade(fur, .8), young = !!cast.young;
  const root = new THREE.Group(), rig = new THREE.Group(), body = new THREE.Group(); root.add(rig); rig.add(body);
  if (young) rig.scale.setScalar(0.66);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.015; root.add(shadow); if (young) shadow.scale.setScalar(0.66);
  const torso = part(sphere(0.38), fur, { w: 0.03 }); torso.scale.set(0.85, 0.8, 1.35); body.add(torso);
  const bel = part(sphere(0.3), face, { w: 0 }); bel.scale.set(0.7, 0.55, 1.1); bel.position.set(0, -0.12, 0.05); body.add(bel);
  const headG = new THREE.Group(); headG.position.set(0, 0.26, 0.5); body.add(headG);
  const headS = new THREE.Group(); headG.add(headS); if (young) headS.scale.setScalar(1.3);
  const head = part(sphere(0.3), fur, { w: 0.03 }); headS.add(head);
  const hface = shellMesh(faceShell(0.305, 1.1), monkeyHeadTex("norm", "smile", face, fd, young)); headS.add(hface);
  const muzzle = part(sphere(0.2), face, { w: 0.022 }); muzzle.scale.set(1.15, 0.85, 0.7); muzzle.position.set(0, -0.1, 0.2); headS.add(muzzle);
  const mface = shellMesh(faceShell(0.203, 1.2), monkeyMuzzleTex("smile", face)); muzzle.add(mface);
  for (const sx of [-1, 1]) { const ear = part(sphere(0.09, 14, 10), face, { w: 0.02 }); ear.scale.set(0.5, 1, 1); ear.position.set(0.3 * sx, 0.04, 0); headS.add(ear); }
  const tailPts = [[0, 0.08, -0.45], [0, 0.28, -0.7], [0, 0.58, -0.75], [0, 0.73, -0.55]].map((a) => V3(...a));
  const tailG = new THREE.Group(); tailG.position.set(0, 0, -0.3); body.add(tailG);
  tailG.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts.map((p) => p.clone().add(V3(0, 0, 0.3)))), 24, 0.05, 8, false), fur, { w: 0.02 }));
  const legs = [];
  for (const [x, z, front] of [[-0.2, 0.32, 1], [0.2, 0.32, 1], [-0.2, -0.32, 0], [0.2, -0.32, 0]]) {
    const l = new THREE.Group(); l.position.set(x, -0.1, z); body.add(l);
    const m = part(capsule(0.08, 0.32), fur, { w: 0.022 }); m.position.y = -0.16; l.add(m);
    const paw = part(sphere(0.085, 12, 10), face, { w: 0.018 }); paw.scale.set(1, 0.6, 1.3); paw.position.set(0, -0.36, 0.04); l.add(paw);
    l.userData.front = front; legs.push(l);
  }
  let lastH = "", lastM = "";
  const api = { root, kind: "monkey", headG };
  api.set = (st) => {
    const P = st.pose || {}, t = st.t || 0, p = st.phase || 0;
    const gn = MGAIT[st.gait] ? st.gait : "idle", cyc = MGAIT[gn].v !== 0, air = gn === "air" ? 1 : 0, sit = !cyc && !air;
    let eye = P.eye || cast.eye || (young ? "big" : "norm"); const mo = P.mo || cast.mo || "smile";
    if (st.blink && ["norm", "big", "wary", "shock"].includes(eye)) eye = "blink";
    const hk = eye + mo; if (hk !== lastH) { hface.material.map = monkeyHeadTex(eye, mo, face, fd, young); lastH = hk; }
    if (mo !== lastM) { mface.material.map = monkeyMuzzleTex(mo, face); lastM = mo; }
    const g = (off) => Math.sin(TAU * (p + off));
    const amp = gn === "run" ? 1.0 : gn === "walk" ? 0.6 : 0.45;
    if (sit) {
      const cower = mo === "grin" ? 1 : 0, br = 0.015 * Math.sin(t * 2.4);
      body.position.set(0, 0.42 - 0.05 * cower + br, -0.1); body.rotation.set(-0.75 + 0.15 * cower, 0, 0);
      body.scale.set(1, 1 - 0.06 * cower, 1);
      legs[0].rotation.x = legs[1].rotation.x = 0.72; legs[2].rotation.x = legs[3].rotation.x = -0.75;
      legs[2].rotation.z = 0.35; legs[3].rotation.z = -0.35; legs[0].rotation.z = legs[1].rotation.z = 0;
      tailG.rotation.set(0.5, 0.3 * Math.sin(t * 1.5), 0);
      headG.rotation.x = 0.7 - 0.12 * cower;
    } else {
      body.scale.set(1, 1, 1);
      body.position.set(0, 0.5 + (cyc ? 0.08 * Math.abs(g(0)) * amp : 0) + air * 0.1, 0);
      body.rotation.set(cyc ? 0.18 * g(0.25) * amp : -0.25 * air, 0, 0);
      legs.forEach((l) => (l.rotation.z = 0));
      if (air) { legs[0].rotation.x = legs[1].rotation.x = -1.1; legs[2].rotation.x = legs[3].rotation.x = 1.0; }
      else { legs[0].rotation.x = amp * g(0); legs[1].rotation.x = amp * g(0.08); legs[2].rotation.x = amp * g(0.5); legs[3].rotation.x = amp * g(0.58); }
      tailG.rotation.set(0.15 * g(0.1) + air * 0.6, 0, 0.35 * g(0.3));
      headG.rotation.x = cyc ? -0.12 * g(0.25) - 0.08 : 0.15;
    }
    headG.rotation.y = st.headYaw || 0;
    headG.rotation.x += st.headPitch || 0;
    headG.rotation.z = -((st.htilt || 0) * Math.PI) / 180;
    rig.position.y = st.jumpY || 0;
    rig.rotation.x = st.trip || 0;
    shadow.scale.setScalar((young ? 0.66 : 1) * (1 - 0.4 * clamp((st.jumpY || 0) / 1.2, 0, 1)));
  };
  api.bagWorld = (v = V3()) => head.getWorldPosition(v);
  api.headWorld = (v = V3()) => head.getWorldPosition(v);
  api.set({ t: 0 });
  return api;
}

// ---------------------------------------------------------------- พร็อพ
export function prop3d(name, o = {}) {
  const seed = o.seed || 0;
  if (name === "fruit_stall") return makeFruitStall(seed, o.flip ? -1 : 1);
  if (name === "umbrella") {
    const g = new THREE.Group(); const pole = part(cyl(0.035, 0.035, 2.4, 8), "#8A8F9E", { w: 0.018 }); pole.position.y = 1.2; g.add(pole);
    const base = part(cyl(0.25, 0.3, 0.25, 16), "#C98B55", { w: 0.02 }); base.position.y = 0.12; g.add(base);
    g.add(makeUmbrella(seed, o.r || 1.45, 0, 2.4, 0)); return g;
  }
  if (name === "shophouse") return makeShophouse(seed, o.w || 3.2);
  if (name === "snack_bag") { const b = makeSnackBag3D(); b.position.y = 0.16; b.userData.setGlow(o.glow !== false); const g = new THREE.Group(); g.add(b); g.userData.tick = (t) => b.userData.setGlow(o.glow !== false, t); return g; }
  if (name === "crates") {
    const g = new THREE.Group();
    [[0, 0.25, 0], [0.55, 0.25, 0.05], [0.25, 0.75, 0]].forEach(([x, y, z], i) => { const c = part(box(0.5, 0.5, 0.5), ["#C98B55", "#B47A48", "#D9A066"][i], { box: true, w: 0.025 }); c.position.set(x, y, z); g.add(c); });
    return g;
  }
  if (name === "bin") {
    const g = new THREE.Group(); const b = part(cyl(0.3, 0.26, 0.8, 18), "#5E8C61", { w: 0.025 }); b.position.y = 0.4; g.add(b);
    const lid = part(cyl(0.33, 0.33, 0.08, 18), "#4A7350", { w: 0.02 }); lid.position.y = 0.84; g.add(lid); return g;
  }
  console.warn("prop3d: ไม่รู้จัก", name); return new THREE.Group();
}

// ท่าดันแว่น (ท่าปิดประจำตัว) — จังหวะเดียวกับ pushGlassesPose() ใน tools/story/scenes.js (t วินาทีจากเริ่มท่า)
const _seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), _io = (u) => u * u * (3 - 2 * u);
const _back = (u) => { const s = 1.70158; u -= 1; return u * u * ((s + 1) * u + s) + 1; };
export function pushGlassesPose(t) {
  const raise = _io(_seg(t, .5, 1.15)), lower = _io(_seg(t, 3.35, 3.8)), push = raise * (1 - lower);
  const pushUp = _back(_seg(t, 1.15, 1.35)), slip = _io(_seg(t, 3.4, 4.0));
  let gdy = 9 - 14 * pushUp * (t < 3.4 ? 1 : 0) + (t >= 3.4 ? -5 + 14 * slip : 0); if (t < 1.15) gdy = 9;
  const gp = _seg(t, 1.3, 1.5);
  const glint = t < 1.3 ? 0 : t < 3.4 ? (gp < 1 ? _back(gp) * 1.1 : 1 + .12 * Math.sin((t - 1.5) * 9)) : 1 - _seg(t, 3.4, 3.6);
  const cool = t >= 1.45 && t < 3.65;
  return { gl: (t > 1.3 && t < 1.5) ? "glare" : "norm", eye: cool ? "cool" : "norm", brow: cool ? "cool" : "norm",
    mo: cool ? "smirk" : "smile", arm: push > .02 ? "left" : "down", push: push > .02 ? push : 0, gdy, glint,
    tilt: cool ? -4 * _io(_seg(t, 1.45, 1.7)) : 0 };
}
