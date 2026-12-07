// ฉากทดสอบ 3D: น้องสงสัยถือถุงขนมวิ่งหนีลิงในตลาด (7 วิ)
import { THREE, C, makeKid, makeMonkey, makeFruitStall, makeShophouse, part, box } from "./lib.js";

export const DURATION = 7.0;

export function build(scene) {
  scene.background = new THREE.Color(C.sky);
  scene.fog = new THREE.Fog(C.sky, 22, 48);
  scene.add(new THREE.HemisphereLight("#FFFFFF", "#E8D6B0", 1.6));
  const sun = new THREE.DirectionalLight("#FFFFFF", 2.2); sun.position.set(4, 8, 6); scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 120), new THREE.MeshBasicMaterial({ color: "#EAD7B0" }));
  ground.rotation.x = -Math.PI / 2; ground.position.z = 20; scene.add(ground);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 120), new THREE.MeshBasicMaterial({ color: "#D9BF92" }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0.005, 20); scene.add(street);
  for (let z = -20; z < 70; z += 2.4) { // เส้นกระเบื้อง
    const l = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.06), new THREE.MeshBasicMaterial({ color: "#C9AC7C" }));
    l.rotation.x = -Math.PI / 2; l.position.set(0, 0.01, z); scene.add(l);
  }
  let k = 0;
  for (let z = -14; z < 60; z += 3.4) for (const side of [-1, 1]) {
    const st = makeFruitStall(k++, side); st.position.set((side > 0 ? 3.4 : 3.0) * side, 0, z + (side > 0 ? 1.4 : 0));
    st.rotation.y = -side * Math.PI / 2; scene.add(st);
  }
  k = 0;
  for (let z = -16; z < 64; z += 3.3) for (const side of [-1, 1]) {
    const sh = makeShophouse(k++ + (side > 0 ? 2 : 0)); sh.position.set(6.6 * side, 0, z);
    sh.rotation.y = -side * Math.PI / 2; scene.add(sh);
  }
  // ธงราวข้ามถนน
  for (let z = -6; z < 60; z += 7) {
    for (let i = 0; i < 9; i++) {
      const x = -4 + i;
      const y = 4.4 - 0.35 * Math.cos((x / 4) * Math.PI / 2);
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), new THREE.MeshBasicMaterial({ color: [C.hood, C.yellow, C.mint, C.sky][i % 4] }));
      flag.rotation.x = Math.PI; flag.position.set(x, y - 0.25, z); scene.add(flag);
    }
  }

  const kid = makeKid(); scene.add(kid);
  const mk = makeMonkey(); scene.add(mk);
  const blob = (r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; scene.add(m); return m; };
  const kShadow = blob(0.45), mShadow = blob(0.5);
  return { kid, mk, kShadow, mShadow };
}

const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export function update(ctx, t, camera) {
  const { kid, mk, kShadow, mShadow } = ctx;
  const V = 4.0;
  const kz = V * t;
  kid.position.set(0.15 * Math.sin(t * 1.3), 0, kz);
  const lookBack = sstep(2.4, 2.8, t) * (1 - sstep(3.4, 3.8, t)) + sstep(5.0, 5.3, t) * (1 - sstep(6.0, 6.4, t));
  kid.userData.update({
    t, run: 1, phase: t * 2.6, look: 1.15 * lookBack, headTilt: 0.15 * lookBack,
    mouth: t > 2.7 && t < 4.4 || t > 5.1 ? "o" : "smile",
    blink: [1.0, 4.6, 6.6].some((b) => t > b && t < b + 0.1),
  });
  kid.rotation.y = 0.35 * lookBack;

  // ลิง: เริ่มห่าง 3.2 → ไล่ใกล้ขึ้น → กระโจนที่ 4.6–5.4 → เกาะติด
  let gap = 3.6 - 1.0 * sstep(0, 4.4, t);
  const leap = sstep(4.6, 5.4, t);
  gap -= 1.1 * leap;
  const air = t > 4.6 && t < 5.4 ? 0.9 * Math.sin(Math.PI * (t - 4.6) / 0.8) : 0;
  mk.position.set(1.0 + 0.25 * Math.sin(t * 1.7 + 1) - 0.3 * leap, 0, kz - gap);
  mk.userData.update({ phase: t * 3.2, air, look: 0.12 * Math.sin(t * 2) });
  kShadow.position.set(kid.position.x, 0.02, kz);
  mShadow.position.set(mk.position.x, 0.02, mk.position.z); mShadow.scale.setScalar(1 - air * 0.4);

  // กล้อง: นำหน้าตัวละคร มุมสามส่วนสี่ ต่ำนิดๆ · ช่วงท้ายชะลอให้ตัวละครพุ่งเข้าหากล้อง
  const lag = 1.1 * Math.max(0, t - 5.6) ** 2;
  const push = 0.8 * (1 - sstep(0, 1.2, t)); // ต้นคลิปซูมถอยออก (เฟรมแรกใกล้ สะดุดตา)
  camera.position.set(1.3 - push * 0.8 + 0.08 * Math.sin(t * 2.1), 3.3 - push * 0.6 + 0.05 * Math.sin(t * 5.2), kz + 6.8 - push * 2.2 - lag);
  camera.lookAt(0.1, 0.75 + push * 0.3, kz - 1.8 - lag * 0.3);
}
