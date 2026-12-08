// story3d/sets.js — ฉาก 3D (bg3d) ใช้ซ้ำได้ทุกตอน
// พิกัด: พื้น = ระนาบ x/z (y ขึ้น) · กล้องค่าเริ่มต้นอยู่ฝั่ง +z มองไป -z (หน้าตัวละคร "face":"front" = หันหากล้อง)
// build(scene, range) -> {tick?(t)} · range = {z0, z1} ช่วงที่ตัวละคร/กล้องไปถึง (สร้างฉากให้ยาวพอ)
import { THREE, C, makeFruitStall, makeShophouse } from "./lib.js";

const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
function lights(scene, sky) {
  scene.background = new THREE.Color(sky);
  scene.add(new THREE.HemisphereLight("#FFFFFF", "#E8D6B0", 1.6));
  const sun = new THREE.DirectionalLight("#FFFFFF", 2.2); sun.position.set(4, 8, 6); scene.add(sun);
}

export const SETS = {
  // ตลาดบ่าย (ลพบุรี สมมติ): ถนนกลางตามแนว z กว้าง 4 (x -2..2) · แผงผลไม้+ร่มสองข้าง x ±3.0–3.4 · ตึกแถว x ±6.6 · ธงราว
  //   วิ่งไล่: ตัวละครวิ่งไป +z ("face":"front") กล้อง "front" นำหน้า · ยืนคุย: ใช้ "cam" shot close/wide
  market(scene, { z0 = -20, z1 = 60 } = {}) {
    lights(scene, C.sky);
    scene.fog = new THREE.Fog(C.sky, 22, 48);
    const zA = Math.floor(z0) - 20, zB = Math.ceil(z1) + 30, len = zB - zA, zc = (zA + zB) / 2;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, len), basic("#EAD7B0")); ground.rotation.x = -Math.PI / 2; ground.position.z = zc; scene.add(ground);
    const street = new THREE.Mesh(new THREE.PlaneGeometry(4.0, len), basic("#D9BF92")); street.rotation.x = -Math.PI / 2; street.position.set(0, 0.005, zc); scene.add(street);
    const tileG = new THREE.PlaneGeometry(4.0, 0.06), tileM = basic("#C9AC7C");
    for (let z = zA; z < zB; z += 2.4) { const l = new THREE.Mesh(tileG, tileM); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.01, z); scene.add(l); }
    let k = 0;
    const s0 = Math.floor((zA + 6) / 3.4) * 3.4;
    for (let z = s0; z < zB - 6; z += 3.4) for (const side of [-1, 1]) {
      const st = makeFruitStall(Math.abs(Math.round(z / 3.4)) * 2 + (side > 0 ? 1 : 0), side); st.position.set((side > 0 ? 3.4 : 3.0) * side, 0, z + (side > 0 ? 1.4 : 0));
      st.rotation.y = -side * Math.PI / 2; scene.add(st); k++;
    }
    const h0 = Math.floor((zA + 4) / 3.3) * 3.3;
    for (let z = h0; z < zB - 4; z += 3.3) for (const side of [-1, 1]) {
      const sh = makeShophouse(Math.abs(Math.round(z / 3.3)) * 2 + (side > 0 ? 2 : 0)); sh.position.set(6.6 * side, 0, z);
      sh.rotation.y = -side * Math.PI / 2; scene.add(sh);
    }
    const flagG = new THREE.ConeGeometry(0.22, 0.45, 3), flagM = [C.hood, C.yellow, C.mint, C.sky].map(basic);
    for (let z = Math.floor(zA / 7) * 7 + 1; z < zB; z += 7) for (let i = 0; i < 9; i++) {
      const x = -4 + i, y = 4.4 - 0.35 * Math.cos((x / 4) * Math.PI / 2);
      const f = new THREE.Mesh(flagG, flagM[i % 4]); f.rotation.x = Math.PI; f.position.set(x, y - 0.25, z); scene.add(f);
    }
    return {};
  },
  // สตูดิโอครีม (เทียบ bg "cream" ของ 2.5D): พื้นครีม ฉากหลังครีมไล่เป็นเส้นขอบฟ้านุ่มๆ — ใช้กับท่าปิด/ช็อตอธิบาย/แผ่นท่า
  cream(scene) {
    lights(scene, C.cream);
    scene.fog = new THREE.Fog(C.cream, 14, 30);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(40, 64), basic("#F6EAD2")); fl.rotation.x = -Math.PI / 2; scene.add(fl);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.32, 64), basic("#EBD9B8")); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.006; scene.add(ring);
    return {};
  },
};
SETS.market_chase = SETS.market; // ชื่อเดิมในเอกสาร/เดโม
