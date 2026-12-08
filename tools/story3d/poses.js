// story3d/poses.js — แผ่นท่า 3D ทั้งหมด (ตาราง) เทียบชื่อ key กับ 2.5D
// ใช้: node tools/story3d/render.mjs --poses episodes/_demo-3d-hybrid/poses.png
import { THREE } from "./lib.js";
import { kid3d, monkey3d, prop3d, pushGlassesPose } from "./actors.js";
import { SETS } from "./sets.js";

const CW = 300, CH = 400;
const K = (label, code, st = {}, o = {}) => ({ label, code, st, ...o });
const PRESET = {
  "สงสัย": { eye: "up", brow: "up", mo: "o", arm: "chin", front: true },
  "กวนๆ (แว่นแวบ)": { gl: "glare", eye: "smug", brow: "smug", mo: "smirk", arm: "shrug", tilt: 5 },
  "ตกใจ": { gl: "askew", eye: "shock", brow: "shock", mo: "shock", ah: "zig", arm: "up" },
  "ปิ๊ง!": { eye: "spark", brow: "none", mo: "grin", ah: "!", arm: "point" },
  "หัวเราะ": { eye: "laugh", brow: "none", mo: "grin", arm: "belly", tilt: -6, front: true },
  "แลบลิ้น": { eye: "wink", brow: "none", mo: "tongue", arm: "point", tilt: 6 },
  "มองข้ามแว่น": { gl: "down", eye: "side", brow: "none", mo: "flatlow", ah: "droop" },
  "ดันแว่น (ท่าปิด)": { eye: "cool", brow: "cool", mo: "smirk", arm: "left", push: 1, gdy: -5, glint: 1 },
  "เขินๆ": { eye: "sad", brow: "worry", mo: "wobble", ah: "heart", arm: "cover", front: true },
};
const SECTIONS = [
  ["ท่าสำเร็จรูป (preset) — pose เดียวกับ character/README.md", Object.entries(PRESET).map(([k, p]) => K(k, JSON.stringify(p).replace(/"/g, "").slice(0, 60), { pose: p }, { shot: "body" }))],
  ["ท่าปิดดันแว่น (\"anim\":\"push_glasses\") ตามเวลา", [0, 0.9, 1.25, 1.45, 2.4, 3.7].map((t) => K(`t = ${t} วิ`, "anim push_glasses", { pose: pushGlassesPose(t) }, { shot: "body" }))],
  ["ตา eye", ["norm", "up", "smug", "shock", "spark", "laugh", "side", "wink", "cool", "sad", "blink", "sleep", "creepy"].map((e) => K(e, `eye:"${e}"`, { pose: { eye: e } }, { shot: "face" }))],
  ["คิ้ว brow", ["norm", "smug", "up", "shock", "worry", "cool", "none"].map((e) => K(e, `brow:"${e}"`, { pose: { brow: e } }, { shot: "face" }))],
  ["ปาก mo", ["smile", "o", "smirk", "shock", "grin", "tongue", "flat", "flatlow", "wobble"].map((e) => K(e, `mo:"${e}"`, { pose: { mo: e } }, { shot: "face" }))],
  ["ผมชี้ ah / แว่น gl", [...["?", "!", "zig", "droop", "heart", "none"].map((e) => K(`ah ${e}`, `ah:"${e}"`, { pose: { ah: e } }, { shot: "head" })),
    ...["norm", "glare", "askew", "down", "none"].map((e) => K(`gl ${e}`, `gl:"${e}"`, { pose: { gl: e } }, { shot: "face" }))]],
  ["แขน arm (+ push)", [...["down", "chin", "up", "point", "belly", "shrug", "cover", "left", "raise", "raise_l"].map((e) => K(e, `arm:"${e}"`, { pose: { arm: e } }, { shot: "body" })),
    K("push .5", "arm:left,push:.5", { pose: { arm: "left", push: 0.5 } }, { shot: "body" })]],
  ["ท่าเคลื่อนไหว gait (มุมข้าง)", [["idle", 0], ["walk", .2], ["walk", .7], ["run", .2], ["run", .7], ["sneak", .3], ["backstep", .3], ["crouch", 0], ["air", 0]]
    .map(([g, p]) => K(`${g} ${p ? "ph " + p : ""}`, `gait:"${g}"`, { gait: g, phase: p, t: 0.6 }, { shot: "side3q" }))],
  ["react / look / hold", [
    K("jump", 'react:"jump"', { gait: "air", jumpY: 0.5, pose: { eye: "shock", brow: "shock", mo: "shock", ah: "zig" } }, { shot: "body" }),
    K("trip (ล้ม)", 'react:"trip"', { trip: 1.25, pose: { eye: "shock", mo: "shock", ah: "zig" } }, { shot: "trip" }),
    K("pant (หอบ+เหงื่อ)", "pant:true", { pant: true, t: 0.3, pose: { mo: "o", brow: "worry" } }, { shot: "body" }),
    K("tilt (เอียงหัว)", 'react:"tilt"', { htilt: 12, pose: { eye: "up", mo: "o", ah: "?" } }, { shot: "body" }),
    K("look back (วิ่งหันหลังมอง)", 'look:"back"', { gait: "run", phase: .2, headYaw: 0.8, twist: .22, pose: { eye: "shock", mo: "shock", ah: "zig" } }, { shot: "front" }),
    K("look around", 'look:"around"', { headYaw: -0.9, pose: { eye: "side" } }, { shot: "body" }),
    K("hold bag", 'hold:"bag"', { gait: "walk", phase: .2, hold: "bag" }, { shot: "body" }),
    K("hold bag + glow", 'hold:"bag",glow', { hold: "bag", glow: true, t: .4, pose: { arm: "raise" } }, { shot: "body" }),
    K("กอดถุง belly", 'hold:"bag",arm:"belly"', { hold: "bag", pose: { arm: "belly", eye: "shock", mo: "shock" } }, { shot: "body" }),
    K("shirt (ยัดในเสื้อ)", 'hold:"shirt"', { hold: "shirt", pose: { arm: "belly", eye: "side", mo: "o", ah: "droop" } }, { shot: "body" }),
    K("shirt_peek + glow", 'hold:"shirt_peek"', { hold: "shirt_peek", glow: true, pose: { arm: "belly" } }, { shot: "body" }),
  ]],
  ["ตัวละครอื่น (cast) — ไม่มีแว่น/ผมชี้", [
    K("short / tan", "hair:short,skin:tan", { pose: {} }, { shot: "body", cast: { skin: "tan", hair: "short", hairColor: "#3A2A20", top: "#4F6FA8", gl: "none", ah: "none", pocket: false, strings: false } }),
    K("long / light", "hair:long", { pose: { mo: "o" } }, { shot: "body", cast: { skin: "light", hair: "long", top: "#B04A6A", gl: "none", ah: "none", pocket: false, strings: false } }),
    K("bun", "hair:bun", { pose: {} }, { shot: "body", cast: { skin: "nong", hair: "bun", hairColor: "#5A3A28", top: "#7FD6C2", gl: "none", ah: "none", pocket: false, strings: false } }),
    K("spiky / dark", "hair:spiky,skin:dark", { pose: { mo: "grin", eye: "laugh" } }, { shot: "body", cast: { skin: "dark", hair: "spiky", top: "#FFD84D", gl: "none", ah: "none", pocket: false, strings: false } }),
    K("bald", "hair:bald", { pose: { mo: "flat" } }, { shot: "body", cast: { skin: "light", hair: "bald", top: "#5E8C61", gl: "none", ah: "none", pocket: false, strings: false } }),
    K("ghost", "skin:ghost", { pose: { eye: "creepy", mo: "flat", brow: "none" } }, { shot: "body", cast: { skin: "ghost", hair: "long", top: "#E4E6EE", gl: "none", ah: "none", pocket: false, strings: false } }),
  ]],
  ["ลิง (cast kind:\"monkey\")", [
    ...["norm", "angry", "shock", "wary", "big", "blink"].map((e) => K(`eye ${e}`, `eye:"${e}"`, { pose: { eye: e } }, { mon: {}, shot: "mface" })),
    ...["smile", "o", "grin"].map((e) => K(`mo ${e}${e === "grin" ? " (กลัว/ยอม)" : ""}`, `mo:"${e}"`, { pose: { mo: e } }, { mon: {}, shot: "mface" })),
    K("wary + grin (EP008)", 'eye:"wary",mo:"grin"', { pose: { eye: "wary", mo: "grin" } }, { mon: {}, shot: "mbody" }),
    K("young (ลูกลิง)", "young:true", { pose: {} }, { mon: { young: true }, shot: "mbody" }),
    K("idle นั่ง", 'gait:"idle"', { gait: "idle" }, { mon: {}, shot: "mside" }),
    K("walk", 'gait:"walk"', { gait: "walk", phase: .3 }, { mon: {}, shot: "mside" }),
    K("run", 'gait:"run"', { gait: "run", phase: .3 }, { mon: {}, shot: "mside" }),
    K("air กระโจน", 'gait:"air"', { gait: "air", jumpY: .5 }, { mon: {}, shot: "mside" }),
    K("watch (หันหัวตามถุง)", 'watch:"N"', { headYaw: 1.0, headPitch: -0.45 }, { mon: {}, shot: "mbody" }),
    K("tilt", 'react:"tilt"', { htilt: 18, pose: { eye: "big" } }, { mon: { young: true }, shot: "mbody" }),
  ]],
];
const CAMS = {
  face: { pos: [0, 1.62, 2.15], look: [0, 1.55, 0], fov: 30 },
  head: { pos: [0, 1.85, 3.0], look: [0, 1.75, 0], fov: 34 },
  body: { pos: [0.5, 1.7, 5.6], look: [0, 1.2, 0], fov: 34 },
  side3q: { pos: [4.0, 1.5, 3.2], look: [0, 1.0, 0], fov: 32 },
  front: { pos: [1.3, 2.2, 5.6], look: [0, 1.2, 0], fov: 34 },
  trip: { pos: [0.8, 1.9, 5.2], look: [0.9, 0.5, 0], fov: 36 },
  mface: { pos: [0, 0.95, 2.4], look: [0, 0.8, 0.4], fov: 30 },
  mbody: { pos: [1.2, 1.3, 3.6], look: [0, 0.75, 0], fov: 34 },
  mside: { pos: [3.8, 1.2, 1.2], look: [0, 0.7, 0], fov: 34 },
};

export async function run(renderer) {
  renderer.setSize(CW, CH);
  const scene = new THREE.Scene(); SETS.cream(scene);
  const cam = new THREE.PerspectiveCamera(34, CW / CH, 0.1, 60);
  const cache = new Map();
  const actorFor = (o) => { const k = JSON.stringify(o.mon ? { m: o.mon } : { c: o.cast || {} }); if (!cache.has(k)) cache.set(k, o.mon ? monkey3d(o.mon) : kid3d(o.cast || {})); return cache.get(k); };
  let html = `<style>@font-face{font-family:NST;font-weight:700;src:url(/fonts/noto-sans-thai-thai-700-normal.woff2)}@font-face{font-family:NST;font-weight:900;src:url(/fonts/noto-sans-thai-thai-900-normal.woff2)}
  body{margin:0;background:#FFF8EC;font-family:NST,sans-serif;color:#2B2B2B;width:${6 * (CW + 16) + 40}px;padding:20px;overflow:visible}
  h1{font-size:44px;margin:4px 0 2px} h2{font-size:28px;margin:22px 0 8px} .g{display:flex;flex-wrap:wrap;gap:16px}
  .c{width:${CW}px;border:4px solid #2B2B2B;border-radius:18px;overflow:hidden;background:#fff;box-shadow:5px 5px 0 #2B2B2B}
  .c img{display:block;width:${CW}px;height:${CH}px}.c b{display:block;font-size:22px;padding:4px 10px 0}.c i{display:block;font-style:normal;font-size:14px;color:#7a6f60;padding:0 10px 6px;font-family:monospace}</style>
  <h1>น้องสงสัย 3D — คลังท่า (key เดียวกับ 2.5D)</h1><div style="font-size:20px">tools/story3d/actors.js · ใช้ใน story.json ฉาก "bg3d" · สร้างโดย render.mjs --poses</div>`;
  for (const [title, items] of SECTIONS) {
    html += `<h2>${title}</h2><div class="g">`;
    for (const it of items) {
      scene.children.filter((c) => c.userData.actor).forEach((c) => scene.remove(c));
      const a = actorFor(it); a.root.userData.actor = true; a.root.position.set(0, 0, 0);
      a.root.rotation.y = it.shot === "side3q" || it.shot === "mside" || it.shot === "trip" ? Math.PI / 2 : 0;
      if (it.shot === "mbody") a.root.rotation.y = 0.5;
      scene.add(a.root);
      a.set({ t: 0, gait: "idle", phase: 0, ...it.st, pose: { ...(it.cast || {}), ...(it.mon || {}), ...(it.st.pose || {}) } });
      const C = CAMS[it.shot] || CAMS.body;
      cam.position.set(...C.pos); cam.lookAt(...C.look); cam.fov = C.fov; cam.updateProjectionMatrix();
      renderer.render(scene, cam);
      html += `<div class="c"><img src="${renderer.domElement.toDataURL("image/png")}"><b>${it.label}</b><i>${it.code}</i></div>`;
    }
    html += `</div>`;
  }
  renderer.domElement.remove();
  document.body.style.overflow = "visible"; document.documentElement.style.overflow = "visible";
  document.body.innerHTML = html;
  await new Promise((r) => setTimeout(r, 50));
  await Promise.all([...document.images].map((im) => im.decode().catch(() => {})));
}
