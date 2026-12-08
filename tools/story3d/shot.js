// story3d/shot.js — ช็อต 3D แบบประกาศ (สร้างจาก story.json โดย tools/story/build.py -> video/3d/scN.json)
// spec = {bg3d, dur, cast:{who:{...}}, chars:[...], props:[...], events:[{t, key, act, tend}], cams:[{t, ...}]}
//   chars: {who, id, x, z, y(ความสูงที่ยืน เช่นบนโต๊ะ), face, gait, speed, stay, pose, hold, glow, pant, look, watch, enter}
//   act (ระดับบรรทัด, key เดียวกับ 2.5D): gait face speed pose hold glow pant look watch react(jump|trip|look|pant|tilt)
//        to{x,z,y} by{x,z} exit(left|right|front|back) hop(สูงเป็นหน่วยโลก) stop dur delay ease scatter stay anim("push_glasses")
//   cams: {t, shot(front|close|wide|side|behind|low|top|two|ots), follow(who/id|null), pos[], look[], orbit(องศา), z(ซูม), dur, ease, lag}
// จำลองล่วงหน้าทีละ 1/60 วิ ตอนโหลด -> update(t) อ่านค่าที่เวลา t (เรนเดอร์ซ้ำได้ผลเดิมทุกเฟรม ข้ามเวลาไปมาได้)
import { THREE } from "./lib.js";
import { kid3d, monkey3d, prop3d, GAIT3, MGAIT, pushGlassesPose } from "./actors.js";
import { SETS } from "./sets.js";

const HZ = 60, DT = 1 / HZ;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const EASE = {
  none: (u) => u, linear: (u) => u,
  "sine.inOut": (u) => 0.5 - 0.5 * Math.cos(Math.PI * u), "sine.out": (u) => Math.sin(Math.PI * u / 2), "sine.in": (u) => 1 - Math.cos(Math.PI * u / 2),
  "power1.in": (u) => u * u, "power1.out": (u) => 1 - (1 - u) ** 2, "power1.inOut": (u) => (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2),
  "power2.in": (u) => u ** 3, "power2.out": (u) => 1 - (1 - u) ** 3, "power2.inOut": (u) => (u < .5 ? 4 * u ** 3 : 1 - 4 * (1 - u) ** 3),
  "expo.out": (u) => (u >= 1 ? 1 : 1 - 2 ** (-10 * u)),
};
const ease = (n) => EASE[n] || EASE["sine.inOut"];
const FACE = { front: 0, back: Math.PI, right: Math.PI / 2, left: -Math.PI / 2 };
const faceYaw = (f, cur = 0) => (f === undefined || f === null ? cur : typeof f === "number" ? (f * Math.PI) / 180 : FACE[f] ?? cur);
const DIRV = { left: [-1, 0], right: [1, 0], front: [0, 1], back: [0, -1] };
const angDiff = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
// มุมกล้องสำเร็จรูป: ระยะจากเป้า (pos) และจุดมอง (look) — ฝั่ง +z = หน้าตัวละครที่ "face":"front"
export const SHOTS = {
  front:  { pos: [1.3, 3.3, 6.8],  look: [0.1, 0.75, -1.8] },  // ไล่ล่า: กล้องนำหน้าตัววิ่ง เห็นตัวไล่ข้างหลัง
  close:  { pos: [0.35, 2.0, 2.7], look: [0, 1.55, 0] },        // หน้าใกล้ (สีหน้า)
  medium: { pos: [0.6, 2.2, 4.6],  look: [0, 1.15, 0] },        // ครึ่งตัว-เต็มตัว
  wide:   { pos: [2.2, 4.8, 12],   look: [0, 1.0, -2] },        // กว้าง เห็นฉาก
  side:   { pos: [7.5, 2.0, 0.5],  look: [0, 1.0, 0.5] },        // ด้านข้าง (แบบ 2.5D)
  behind: { pos: [0.9, 3.0, -6.5], look: [0, 1.0, 3] },         // ตามหลัง
  low:    { pos: [0.8, 0.45, 3.6], look: [0, 1.6, 0] },         // มุมต่ำ (ตัวละครดูใหญ่/น่ากลัว)
  top:    { pos: [0.01, 10, 3],    look: [0, 0, 0] },           // มุมสูง
  ots:    { pos: [-0.9, 2.4, -2.6], look: [0.3, 1.1, 3] },      // ข้ามไหล่ (มองสิ่งที่ตัวละครเห็นข้างหน้า -z... ใช้คู่ orbit)
};

export function build(scene, spec) {
  const cast = { N: {}, ...(spec.cast || {}) };
  const chars = (spec.chars || []).map((c, i) => {
    const who = c.who || "N", opts = { ...(cast[who] || {}) };
    const a = opts.kind === "monkey" ? monkey3d(opts) : kid3d(opts);
    scene.add(a.root);
    return { i, c, who, id: c.id, a, mon: opts.kind === "monkey", base: opts };
  });
  // ---------- จำลอง ----------
  const N = Math.ceil(spec.dur * HZ) + 1;
  const ev = [];
  for (const e of spec.events || []) {
    const tgt = chars.filter((ch) => ch.id === e.key || ch.who === e.key);
    const A = e.act || {};
    if (A.scatter) { // แยกย้าย: สลับซ้าย/ขวา ทุกตัวที่ 3 กระโจน ออกตัวเหลื่อม 0.12 วิ
      const keep = (typeof A.scatter === "object" && A.scatter.keep) || [];
      const grp = tgt.filter((ch) => !keep.includes(ch.id)), mx = grp.reduce((s, ch) => s + (ch.c.x || 0), 0) / Math.max(1, grp.length);
      grp.forEach((ch, gi) => {
        const right = (ch.c.x || 0) >= mx, go = gi % 2 === 0 ? right : !right;
        const B = { ...A, exit: go ? "right" : "left", gait: A.gait || "run", speed: A.speed || 1 + 0.12 * (gi % 3) }; delete B.scatter;
        if (gi % 3 === 2 && B.hop === undefined) B.hop = 0.9;
        ev.push({ t: e.t + 0.12 * gi, ch, A: B, tend: e.tend });
      });
      continue;
    }
    tgt.forEach((ch) => ev.push({ t: e.t, ch, A, tend: e.tend }));
  }
  ev.sort((p, q) => p.t - q.t);
  const S = chars.map((ch) => {
    const c = ch.c, G = ch.mon ? MGAIT : GAIT3;
    const s = { x: c.x || 0, z: c.z || 0, y: c.y || 0, yaw: faceYaw(c.face), gait: c.gait || "idle", sp: c.speed || 1, stay: !!c.stay,
      pose: { ...ch.base, ...(c.pose || {}) }, hold: c.hold ?? ch.base.hold ?? "", glow: !!(c.glow ?? ch.base.glow), pant: !!c.pant,
      look: c.look ?? null, lookT: 0, watch: c.watch ?? null, tiltT: c.react === "tilt" ? 0 : null, jumpT: null, tripT: null, upT: null, tripped: false,
      anim: null, animT: 0, move: null, phase: 0, G, smooth: null };
    s.yawT = s.yaw;
    if (c.enter && DIRV[c.enter]) { // เดินเข้าฉากจากนอกเฟรม
      const [dx, dz] = DIRV[c.enter], d = c.enter_dist || 9;
      const to = [s.x, s.z]; s.x += dx * d; s.z += dz * d;
      s.move = { from: [s.x, s.z, s.y], to: [to[0], to[1], s.y], t0: 0, dur: c.enter_dur || 1.6, e: ease("sine.out"), hop: 0, stop: true, gait: c.gait && c.gait !== "idle" ? c.gait : "walk" };
      s.yawT = s.yaw = Math.atan2(-dx, -dz); s.gait = s.move.gait;
    }
    return s;
  });
  const apply = (k, A, t, tend) => {
    const s = S[k];
    if (s.tripped && A.react !== "trip") { s.upT = t; s.tripped = false; }
    if ("gait" in A) s.gait = A.gait;
    if ("speed" in A) s.sp = A.speed;
    if ("stay" in A) s.stay = !!A.stay;
    if ("pant" in A) s.pant = !!A.pant;
    if (A.pose) s.pose = { ...s.pose, ...A.pose };
    if ("hold" in A) s.hold = A.hold; if ("glow" in A) s.glow = !!A.glow;
    if ("watch" in A) s.watch = A.watch || null;
    if ("face" in A) s.yawT = faceYaw(A.face, s.yawT);
    if (A.anim) { s.anim = A.anim; s.animT = t; } else if (A.pose) s.anim = null;
    let look = A.look; if (A.react === "look") look = "around";
    if (look !== undefined) { s.look = look; s.lookT = t; } else s.look = null;
    if (A.react === "tilt") s.tiltT = t; else s.tiltT = null;
    if (A.react === "jump") s.jumpT = t;
    if (A.react === "trip") { s.tripT = t; s.tripped = true; s.gait = "idle"; s.move = null; }
    if (A.react === "pant") s.pant = true;
    let to = null;
    if (A.to) to = [A.to.x ?? s.x, A.to.z ?? s.z, A.to.y ?? s.y];
    if (A.by) to = [s.x + (A.by.x || 0), s.z + (A.by.z || 0), s.y + (A.by.y || 0)];
    if (A.exit && DIRV[A.exit]) { const [dx, dz] = DIRV[A.exit]; to = [s.x + dx * 14, s.z + dz * 14, s.y]; if (!("gait" in A)) s.gait = "run"; }
    if (to) {
      const dur = A.dur ?? Math.max(0.3, (tend ?? t + 1) - t);
      if ((s.gait === "idle" || s.gait === "crouch") && !("gait" in A) && !A.hop) s.gait = "walk";
      const dx = to[0] - s.x, dz = to[1] - s.z;
      if (!("face" in A) && Math.hypot(dx, dz) > 0.05) s.yawT = Math.atan2(dx, dz) + (s.gait === "backstep" ? Math.PI : 0);
      s.move = { from: [s.x, s.z, s.y], to, t0: t, dur, e: ease(A.ease || (A.exit ? "power1.in" : "sine.inOut")), hop: A.hop ? (A.hop > 10 ? A.hop / 200 : A.hop) : 0,
        stop: A.stop ?? !A.exit, gait: s.gait, crouch: s.gait === "crouch" };
    }
  };
  const rec = S.map(() => new Array(N));
  let ei = 0;
  for (let f = 0; f < N; f++) {
    const t = f / HZ;
    while (ei < ev.length && ev[ei].t <= t + 1e-6) { apply(ev[ei].ch.i, ev[ei].A, ev[ei].t, ev[ei].tend); ei++; }
    S.forEach((s, k) => {
      let hopY = 0, g = s.gait, spEff = s.sp;
      const GG = s.G[g] || s.G.idle, isCyc = (s.G[g] || {}).v ? true : false;
      if (s.move) {
        const m = s.move, u = clamp((t - m.t0) / m.dur, 0, 1), e = m.e(u);
        s.x = lerp(m.from[0], m.to[0], e); s.z = lerp(m.from[1], m.to[1], e); s.y = lerp(m.from[2], m.to[2], e);
        if (m.hop) { hopY = m.hop * Math.sin(Math.PI * u); g = u > 0.02 && u < 0.98 ? "air" : g; }
        const dist = Math.hypot(m.to[0] - m.from[0], m.to[1] - m.from[1]);
        if (isCyc && GG.v) spEff = clamp((dist / m.dur) / Math.abs(GG.v), 0.5, 2.6);
        if (u >= 1) { s.move = null; if (m.stop) s.gait = m.crouch ? "crouch" : "idle"; }
      } else if (isCyc && !s.stay) {
        const v = GG.v * s.sp; s.x += Math.sin(s.yaw) * v * DT; s.z += Math.cos(s.yaw) * v * DT;
      }
      s.yaw += clamp(angDiff(s.yaw, s.yawT), -9 * DT, 9 * DT);
      if (isCyc) s.phase += DT / (GG.P / spEff);
      let jumpY = hopY, squash = 0, trip = 0;
      if (s.jumpT !== null) { const u = (t - s.jumpT) / 0.38; if (u < 1) { jumpY += 0.55 * Math.sin(Math.PI * u); g = "air"; } else if (u < 1.66) squash = -0.12 * (1 - (u - 1) / 0.66); }
      if (s.tripT !== null) { const u = clamp((t - s.tripT) / 0.36, 0, 1); trip = 1.3 * u * u; if (!s.tripped) { const v = clamp((t - s.upT) / 0.4, 0, 1); trip = 1.3 * (1 - EASE["power2.out"](v)); if (v >= 1) s.tripT = null; } }
      rec[k][f] = { x: s.x, y: s.y, z: s.z, yaw: s.yaw, gait: g, phase: s.phase, pose: s.pose, hold: s.hold, glow: s.glow, pant: s.pant,
        look: s.look, lookT: s.lookT, watch: s.watch, tiltT: s.tiltT, jumpY, squash, trip, anim: s.anim, animT: s.animT };
    });
  }
  // ---------- กล้อง ----------
  const findCh = (key) => (key === null ? -1 : chars.findIndex((ch) => ch.id === key || ch.who === key));
  // "from": มุมเริ่มของคีย์นี้ (เหมือน cam.from ของ 2.5D) -> แทรกคีย์ตัดทันทีก่อน แล้วค่อยเคลื่อนไปมุมหลักใน dur
  const cams = (spec.cams && spec.cams.length ? spec.cams : [{ t: 0 }]).flatMap((c) => (c.from ? [{ follow: c.follow, ...c.from, t: c.t, delay: 0, dur: 0, from: undefined }, { ...c, from: undefined, dur: c.dur ?? 1.0 }] : [{ ...c }]))
    .map((c, n) => ({ ...c, _n: n })).sort((a, b) => a.t - b.t || a._n - b._n);
  const defFollow = chars.find((ch) => ch.who === "N") ? "N" : chars[0] ? (chars[0].id || chars[0].who) : null;
  cams.forEach((c) => { c.fi = findCh(c.follow === undefined ? defFollow : c.follow); });
  // ตำแหน่งเป้าแบบนุ่ม (กล้องตามช้ากว่าตัวละครนิดหน่อย)
  const sm = chars.map((_, k) => { const out = new Array(N); let x = rec[k][0].x, y = rec[k][0].y, z = rec[k][0].z;
    for (let f = 0; f < N; f++) { const r = rec[k][f], a = 1 - Math.exp(-DT * 7); x += (r.x - x) * a; y += (r.y - y) * a; z += (r.z - z) * a; out[f] = [x, y, z]; } return out; });
  const rotY = (v, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
  const camEval = (c, f) => {
    const P = SHOTS[c.shot] || SHOTS[c.fi >= 0 ? "front" : "wide"];
    let pos = c.pos || P.pos, look = c.look || P.look;
    if (c.orbit) { pos = rotY(pos, c.orbit); look = rotY(look, c.orbit); }
    const base = c.fi >= 0 ? (c.lag === 0 ? [rec[c.fi][f].x, rec[c.fi][f].y, rec[c.fi][f].z] : sm[c.fi][f]) : [0, 0, 0];
    return { pos: pos.map((v, i) => v + base[i]), look: look.map((v, i) => v + base[i]), fov: 42 / (c.z || 1) };
  };
  const camRec = new Array(N);
  for (let f = 0; f < N; f++) {
    const t = f / HZ; let ci = 0;
    while (ci + 1 < cams.length && cams[ci + 1].t + (cams[ci + 1].delay || 0) <= t + 1e-6) ci++;
    const c = cams[ci], cur = camEval(c, f);
    const t0 = c.t + (c.delay || 0), dur = ci === 0 ? 0 : c.dur ?? 0.6;
    if (ci > 0 && t - t0 < dur) {
      const u = ease(c.ease || "power2.inOut")(clamp((t - t0) / dur, 0, 1)), pr = camEval(cams[ci - 1], f);
      camRec[f] = { pos: pr.pos.map((v, i) => lerp(v, cur.pos[i], u)), look: pr.look.map((v, i) => lerp(v, cur.look[i], u)), fov: lerp(pr.fov, cur.fov, u) };
    } else camRec[f] = cur;
  }
  // ---------- ฉาก + พร็อพ ----------
  let z0 = 0, z1 = 0;
  for (let f = 0; f < N; f += 6) { for (const r of rec) { z0 = Math.min(z0, r[f].z); z1 = Math.max(z1, r[f].z); } z0 = Math.min(z0, camRec[f].pos[2]); z1 = Math.max(z1, camRec[f].pos[2]); }
  const set = (SETS[spec.bg3d] || SETS.cream)(scene, { z0, z1 });
  const props = (spec.props || []).map((p) => { const o = prop3d(p.p, p); o.position.set(p.x || 0, p.y || 0, p.z || 0); o.rotation.y = ((p.rot || 0) * Math.PI) / 180; if (p.scale) o.scale.setScalar(p.scale); scene.add(o); return o; });
  return { chars, rec, camRec, N, set, props, scene };
}

const _v = new THREE.Vector3(), _w = new THREE.Vector3();
function localAngle(ch, r, wx, wz) { // มุมของจุดโลก (wx,wz) เทียบทิศที่ตัวละครหัน
  return angDiff(r.yaw, Math.atan2(wx - r.x, wz - r.z));
}
export function update(ctx, t, camera) {
  const f = clamp(Math.round(t * HZ), 0, ctx.N - 1);
  const cr = ctx.camRec[f];
  camera.position.set(...cr.pos); camera.lookAt(...cr.look);
  if (camera.fov !== cr.fov) { camera.fov = cr.fov; camera.updateProjectionMatrix(); }
  const st = [];
  ctx.chars.forEach((ch, k) => {
    const r = ctx.rec[k][f];
    ch.a.root.position.set(r.x, r.y, r.z); ch.a.root.rotation.y = r.yaw;
    let pose = r.pose; if (r.anim === "push_glasses") pose = { ...pose, ...pushGlassesPose(t - r.animT) };
    const s = { t, gait: r.gait, phase: r.phase, pose, hold: r.hold, glow: r.glow, pant: r.pant, jumpY: r.jumpY, squash: r.squash, trip: r.trip,
      blink: ((t + 1.3 + k * 0.77) % 2.9) < 0.12 };
    // หันหัว
    const lim = ch.mon ? 1.5 : 1.25;
    if (r.look === "around") s.headYaw = 0.9 * Math.sin(((t - r.lookT) / 1.5) * Math.PI * 2);
    else if (r.look === "back") { // หันมองข้างหลัง: หันไม่สุด (0.8) + บิดตัวนิด ให้หน้ายังหันมาทางกล้องแบบ 3/4 (ไม่เห็นแต่ผม)
      const a = localAngle(ch, r, cr.pos[0], cr.pos[2]); const sg = a >= 0 ? 1 : -1; s.headYaw = sg * (ch.mon ? lim : 0.8); s.twist = sg * 0.22; }
    else if (r.look === "front") s.headYaw = clamp(localAngle(ch, r, cr.pos[0], cr.pos[2]), -lim, lim);
    else if (r.look === "left" || r.look === "right") s.headYaw = clamp(localAngle(ch, r, r.x + (r.look === "right" ? 5 : -5), r.z), -lim, lim);
    else if (typeof r.look === "number") s.headYaw = clamp(r.look * 1.2, -lim, lim);
    if (r.tiltT !== null && r.tiltT !== undefined) s.htilt = (ch.mon ? 18 : 12) * clamp((t - r.tiltT) / 0.3, 0, 1);
    st.push(s); ch.a.set(s);
  });
  // มองตาม (watch): หันหัวไปที่ถุงของเป้า (วัดตำแหน่งจริงหลังจัดท่าทุกตัวแล้ว)
  if (ctx.chars.some((ch, k) => ctx.rec[k][f].watch)) {
    ctx.scene.updateMatrixWorld(true);
    ctx.chars.forEach((ch, k) => {
      const r = ctx.rec[k][f]; if (!r.watch || r.gait === "air") return;
      const tg = ctx.chars.find((c) => c.id === r.watch || c.who === r.watch); if (!tg || tg === ch) return;
      tg.a.bagWorld(_v); ch.a.headWorld(_w);
      const lim = ch.mon ? 1.6 : 1.25, s = st[k];
      s.headYaw = clamp(localAngle(ch, r, _v.x, _v.z), -lim, lim);
      s.headPitch = clamp(-Math.atan2(_v.y - _w.y, Math.hypot(_v.x - _w.x, _v.z - _w.z)) * 0.8, -0.6, 0.6);
      ch.a.set(s);
    });
  }
  ctx.props.forEach((p) => p.userData.tick && p.userData.tick(t));
}
