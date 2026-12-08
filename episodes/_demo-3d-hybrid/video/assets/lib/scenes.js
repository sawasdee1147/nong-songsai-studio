// ฉากและท่าพิเศษสำหรับคลิปแนวเล่าเรื่อง — ลายเส้นของช่อง: ขอบหมึกหนา สีเรียบ ไม่มีไล่เฉด
// ใช้คู่กับ character/kid.js  (ต้องโหลด kid.js ก่อน)
const SC_INK = "#2B2B2B";
const _sv = inner => `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0">${inner}</svg>`;

// ---------- เตียง (ใช้ร่วมกับท่านอน) ----------
const BED = `<g stroke="${SC_INK}" stroke-width="8" stroke-linejoin="round">
  <rect x="160" y="1090" width="600" height="200" rx="30" fill="#7A86B8"/>
  <rect x="150" y="930" width="330" height="200" rx="70" fill="#FFF8EC"/>
  <path d="M180 990 Q315 955 450 990" fill="none" stroke-width="5" opacity=".35"/>
  <path d="M150 1290 H770"/></g>`;
const BLANKET = _sv(`<g transform="translate(120 0) scale(.92 1)"><path d="M300 990 Q330 960 380 965 L680 975 Q706 978 706 1005 L700 1180 Q698 1200 676 1200 L310 1200 Q290 1198 292 1176Z" fill="#9AA6D8" stroke="${SC_INK}" stroke-width="8" stroke-linejoin="round"/><path d="M300 1012 Q490 1000 700 1015" fill="none" stroke="${SC_INK}" stroke-width="6"/></g>`);

// ---------- ไรรูขุมขน (pore_zoom) ----------
// ไร 1 ตัว: รูขุมขนอยู่ที่จุด (0,0) ตัวโผล่ขึ้นด้านบน  ขอบรูด้านหน้าบังโคนตัว
// (ตามผลตรวจข้อเท็จจริง: ไรไม่มีตา -> ไม่วาดตา; โผล่จากรูเท่านั้น ไม่เดินบนผิว)
const _PORE = "#4A2C36", _MITE = "#FFF6E2";
function _mite(x, y, rot = 0, s = 1) {
  const leg = (lx, ly, dx) => `<path d="M${lx} ${ly} l${dx} 6" stroke="${SC_INK}" stroke-width="15" stroke-linecap="round"/><path d="M${lx} ${ly} l${dx} 6" stroke="${_MITE}" stroke-width="6" stroke-linecap="round"/>`;
  let legs = ""; for (const ly of [-124, -110, -96, -82]) legs += leg(-20, ly, -16) + leg(20, ly, 16);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <ellipse cx="0" cy="0" rx="40" ry="16" fill="${_PORE}" stroke="${SC_INK}" stroke-width="6"/>
    ${legs}
    <path d="M-21 8 L-23 -110 Q-23 -158 0 -158 Q23 -158 23 -110 L21 8Z" fill="${_MITE}" fill-opacity=".92" stroke="${SC_INK}" stroke-width="7" stroke-linejoin="round"/>
    <g fill="none" stroke="${SC_INK}" stroke-width="4" stroke-linecap="round" opacity=".3"><path d="M-17 -64 Q0 -58 17 -64"/><path d="M-17 -44 Q0 -38 17 -44"/><path d="M-17 -24 Q0 -18 17 -24"/></g>
    <ellipse cx="-14" cy="-117" rx="5" ry="3" fill="#FF9BA8" opacity=".8"/><ellipse cx="14" cy="-117" rx="5" ry="3" fill="#FF9BA8" opacity=".8"/>
    <path d="M-5 -118 Q0 -113 5 -118" fill="none" stroke="${SC_INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-40 0 A40 16 0 0 0 40 0Z" fill="${_PORE}"/><path d="M-40 0 A40 16 0 0 0 40 0" fill="none" stroke="${SC_INK}" stroke-width="6"/></g>`;
}
const _pore = (x, y, rx = 38) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .42}" fill="${_PORE}" stroke="${SC_INK}" stroke-width="6"/>`;
let _pzN = 0; // id ของ clipPath ต้องไม่ซ้ำ เมื่อใช้ฉากนี้หลายครั้งในหน้าเดียว
const PORE_ZOOM = (mites = true) => { const id = `pzLens${++_pzN}`; return _sv(`<rect width="1080" height="1920" fill="#2E2A47"/>
    <circle cx="600" cy="700" r="560" fill="#3B3352"/>
    <g fill="#26223B">${[[110,260,14],[260,1180,12],[90,620,10],[930,1240,14],[1000,300,11],[760,1500,12],[180,1620,10],[960,1700,13],[480,1320,9],[60,1020,11]].map(([x,y,r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .5}"/>`).join("")}</g>
    <defs><clipPath id="${id}"><circle cx="600" cy="700" r="356"/></clipPath></defs>
    <g transform="rotate(-45 600 700)" stroke="${SC_INK}" stroke-width="8" stroke-linejoin="round">
      <rect x="575" y="1080" width="50" height="40" fill="#8A7AA8"/>
      <rect x="560" y="1115" width="80" height="270" rx="36" fill="#6B4E8A"/>
      <path d="M580 1160 V1340" stroke="#FFF8EC" stroke-width="8" stroke-linecap="round" opacity=".35"/></g>
    <g clip-path="url(#${id})">
      <rect x="220" y="320" width="760" height="760" fill="#F2CCA6"/>
      <g fill="none" stroke="${SC_INK}" stroke-width="5" stroke-linecap="round" opacity=".14">
        <path d="M250 760 Q420 720 560 770 T900 740"/><path d="M300 980 Q500 940 700 990"/><path d="M330 430 Q520 400 760 440"/></g>
      ${_pore(560, 950, 32)}${_pore(330, 840, 26)}
      ${_pore(860, 580, 30)}
      <path d="M860 580 Q870 470 960 360" fill="none" stroke="${SC_INK}" stroke-width="24" stroke-linecap="round"/>
      <path d="M860 580 Q870 470 960 360" fill="none" stroke="#5A3A2A" stroke-width="12" stroke-linecap="round"/>
      <path d="M330 840 Q290 760 230 720" fill="none" stroke="${SC_INK}" stroke-width="20" stroke-linecap="round"/>
      <path d="M330 840 Q290 760 230 720" fill="none" stroke="#5A3A2A" stroke-width="10" stroke-linecap="round"/>
      ${mites ? `${_mite(440, 660, -16, 1.05)}${_mite(650, 520, 8, .82)}${_mite(780, 870, 20, .95)}` : ""}
      <path d="M380 470 A300 300 0 0 1 520 380" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity=".35"/>
    </g>
    <circle cx="600" cy="700" r="373" fill="none" stroke="${SC_INK}" stroke-width="50"/>
    <circle cx="600" cy="700" r="373" fill="none" stroke="#FFD84D" stroke-width="30"/>
    <rect x="390" y="205" width="420" height="78" rx="39" fill="#FFF8EC" stroke="${SC_INK}" stroke-width="7"/>
    <text x="600" y="258" text-anchor="middle" font-family="NST" font-weight="900" font-size="42" fill="${SC_INK}">ขยายหลายร้อยเท่า</text>`); };

const BG = {
  bedroom_night: () => _sv(`<rect width="1080" height="1920" fill="#2E3553"/>
    <rect y="1250" width="1080" height="670" fill="#3B3046"/><path d="M0 1250 H1080" stroke="${SC_INK}" stroke-width="8"/>
    <g stroke="${SC_INK}" stroke-width="8" stroke-linejoin="round">
      <rect x="640" y="430" width="320" height="400" rx="16" fill="#4F6FA8"/><path d="M800 430 V830 M640 630 H960" fill="none"/>
      <circle cx="880" cy="520" r="44" fill="#FFF3C4"/>
      <rect x="820" y="1080" width="130" height="210" rx="12" fill="#5A4A6A"/>
      <rect x="850" y="1040" width="70" height="44" rx="8" fill="#FFD84D"/></g>
    <circle cx="885" cy="1040" r="170" fill="#FFD84D" opacity=".10"/>${BED}`),
  bedroom_day: () => _sv(`<rect width="1080" height="1920" fill="#FFE9C9"/>
    <rect y="1250" width="1080" height="670" fill="#E8C9A0"/><path d="M0 1250 H1080" stroke="${SC_INK}" stroke-width="8"/>
    <g stroke="${SC_INK}" stroke-width="8" stroke-linejoin="round">
      <rect x="640" y="430" width="320" height="400" rx="16" fill="#9ED8FF"/><path d="M800 430 V830 M640 630 H960" fill="none"/>
      <circle cx="880" cy="520" r="50" fill="#FFD84D"/></g>${BED}`),
  dark: () => _sv(`<rect width="1080" height="1920" fill="#1B1E2E"/><circle cx="540" cy="900" r="560" fill="#2E3553"/>`),
  cream: () => _sv(`<rect width="1080" height="1920" fill="#FFF8EC"/><circle cx="540" cy="900" r="560" fill="#FFE9C9"/>`),
  street_night: () => _sv(`<rect width="1080" height="1920" fill="#232845"/>
    <g stroke="${SC_INK}" stroke-width="8" stroke-linejoin="round">
      <rect x="0" y="520" width="300" height="780" fill="#353B5E"/><rect x="300" y="380" width="260" height="920" fill="#2F3454"/>
      <rect x="560" y="600" width="240" height="700" fill="#3A3F63"/><rect x="800" y="440" width="280" height="860" fill="#30355A"/>
      <rect x="60" y="620" width="60" height="70" fill="#FFD84D"/><rect x="380" y="480" width="60" height="70" fill="#FFD84D"/>
      <rect x="880" y="560" width="60" height="70" fill="#FFD84D"/>
      <rect x="0" y="1300" width="1080" height="620" fill="#2A2438"/></g>`),
  pore_zoom: () => PORE_ZOOM(true), // แว่นขยายส่องผิวหน้า + ไรรูขุมขนน่ารัก 3 ตัว (โทนมืด) เว้นมุมล่างซ้ายให้ตัวละคร x40 y880 w380
  pore_zoom_empty: () => PORE_ZOOM(false), // ฉากเดียวกันแต่ส่องแล้ว "ไม่เห็น" ไร (รูขุมขนว่าง)
};

// ---------- ลิฟต์ (EP004 "ลิฟต์ค้าง" + ซีรีส์ "ถ้าคุณ… จะรอดไหม") ----------
// เรียกผ่าน BG ได้ทั้งแบบมีเลขชั้นท้ายชื่อ: "elevator_inside_7", "elevator_lit_B1" (ไม่ระบุ = "14")
// ไม่มีโลโก้/ชื่อยี่ห้อลิฟต์ใดๆ ทั้งหมดวาดจากโค้ด
// พื้นที่ว่าง (ใช้ร่วมกันทุกฉากลิฟต์):
//   - ตัวละคร: กลาง-ล่าง x 300–780, y 720–1440 (แนะนำ chars {x:310, y:760, w:460}) ยืนหน้าประตู/ใต้ช่องหลังคา
//   - ซับ: build.py วางที่ y 1440–1700 (ขวาเว้น 140) — ช่วงนี้เป็นพื้นลิฟต์สีเรียบ ไม่มีรายละเอียดรก
//   - การ์ด/ชิปนาฬิกา: y 230–530 จะบังจอเลขชั้น (y 500–600) ชั่วคราว — ช่องหลังคา (y 240–430) ยังเห็นบางส่วน
const _EL = {
  lit:  { wall: "#C9CED8", side: "#B3BAC6", seam: "#9AA2B0", ceil: "#E4E7ED", floor: "#9C8B78", tile: "#857563",
          door: "#D8DCE3", frame: "#A3AAB7", lamp: "#FFF6D0", hatch: "#C2C8D2", digit: "#FF8C69", panel: "#D9DDE4", btn: "#F4F5F8" },
  dark: { wall: "#353B52", side: "#2B3045", seam: "#454D69", ceil: "#202436", floor: "#272331", tile: "#1E1B27",
          door: "#3E4560", frame: "#2F3550", lamp: "#2E3347", hatch: "#2A2F44", digit: "#FFB347", panel: "#3A4058", btn: "#4A5170" },
};
function ELEVATOR_INSIDE(floor = "14", lit = false) {
  const c = lit ? _EL.lit : _EL.dark, I = SC_INK, f = String(floor);
  // ตะเข็บสแตนเลสบนผนังข้าง (เส้นตรงตามทัศนมิติ จุดลับตากลางจอ)
  const lseam = x => `M${x} ${2.4 * x} V${1920 - 1.8 * x}`, rseam = x => `M${1080 - x} ${2.4 * x} V${1920 - 1.8 * x}`;
  const btn = (x, y, rx, ry, on) => `<ellipse class="el-btn" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${on ? "#FFD84D" : c.btn}" stroke="${I}" stroke-width="5"/>`;
  let btns = ""; for (let r = 0; r < 4; r++) btns += btn(80, 830 + r * 62, 19, 23, !lit && false) + btn(138, 840 + r * 56, 15, 20, false);
  return _sv(`<rect width="1080" height="1920" fill="${c.wall}"/>
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <path d="M0 0 H1080 L880 480 H200Z" fill="${c.ceil}"/>
    <path d="M0 0 L200 480 V1560 L0 1920Z" fill="${c.side}"/>
    <path d="M1080 0 L880 480 V1560 L1080 1920Z" fill="${c.side}"/>
    <rect x="200" y="480" width="680" height="1080" fill="${c.wall}"/>
    <path d="M200 1560 H880 L1080 1920 H0Z" fill="${c.floor}"/></g>
  <g fill="none" stroke="${c.seam}" stroke-width="6" stroke-linecap="round">
    <path d="${lseam(70)} ${lseam(150)} ${rseam(70)} ${rseam(150)}"/>
    <path d="M260 500 V1540 M820 500 V1540"/></g>
  <g fill="none" stroke="${c.tile}" stroke-width="6"><path d="M150 1650 H930 M70 1790 H1010 M540 1560 V1920 M370 1560 L270 1920 M710 1560 L810 1920"/></g>
  <!-- ไฟเพดานหลัก (ด้านหน้า) -->
  <path class="el-mainlight" d="M300 40 H780 L740 170 H340Z" fill="${c.lamp}" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>
  ${lit ? "" : `<path d="M330 70 L380 150 M560 60 L600 150" stroke="${c.seam}" stroke-width="5" stroke-linecap="round"/>`}
  <!-- ช่องหลังคา (hatch) -->
  <g class="el-hatch" stroke="${I}" stroke-linejoin="round">
    <path d="M360 240 H720 L700 430 H380Z" fill="${lit ? "#AEB5C1" : "#151827"}" stroke-width="8"/>
    <path d="M378 254 H702 L686 416 H394Z" fill="${c.hatch}" stroke-width="6"/>
    <path d="M520 330 H560" stroke-width="12" stroke-linecap="round"/>
    <g fill="${I}" stroke="none"><circle cx="398" cy="270" r="7"/><circle cx="682" cy="270" r="7"/><circle cx="410" cy="400" r="6"/><circle cx="670" cy="400" r="6"/></g></g>
  <!-- กรอบประตู + บานประตูคู่ -->
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <rect x="318" y="618" width="444" height="942" fill="${c.frame}"/>
    <rect x="340" y="640" width="200" height="920" fill="${c.door}"/><rect x="540" y="640" width="200" height="920" fill="${c.door}"/></g>
  <g fill="none" stroke="${c.seam}" stroke-width="5" stroke-linecap="round" opacity=".7"><path d="M380 690 V1500 M700 690 V1500"/></g>
  <!-- จอเลขชั้นเหนือประตู -->
  <g class="el-display">
    <rect x="430" y="500" width="220" height="100" rx="16" fill="#17181F" stroke="${I}" stroke-width="7"/>
    <path d="M462 560 L482 528 L502 560Z" fill="${c.digit}"/>
    <text class="el-floor" x="580" y="578" text-anchor="middle" font-family="NS,NST" font-weight="900" font-size="72" fill="${c.digit}">${f}</text></g>
  <!-- แผงปุ่มผนังซ้าย: ลำโพงอินเตอร์คอม, ปุ่มชั้น, ปุ่มกระดิ่งฉุกเฉิน -->
  <g class="el-panel">
    <path d="M40 690 L172 742 V1222 L40 1296Z" fill="${c.panel}" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>
    <g class="el-intercom" stroke="${I}" stroke-width="5" stroke-linecap="round"><path d="M64 735 L150 768 M64 755 L150 786 M64 775 L150 804"/></g>
    ${btns}
    ${lit ? "" : `<circle cx="96" cy="1150" r="62" fill="#FFD84D" opacity=".22"/>`}
    <g class="el-bell"><ellipse cx="96" cy="1150" rx="38" ry="44" fill="#FFD84D" stroke="${I}" stroke-width="6"/>
      <path d="M78 1166 Q80 1124 96 1122 Q112 1124 114 1166Z M90 1170 Q96 1180 102 1170" fill="#FF8C69" stroke="${I}" stroke-width="4" stroke-linejoin="round"/></g>
    <g class="el-intercom-btn"><ellipse cx="96" cy="1240" rx="24" ry="22" fill="#7FD6C2" stroke="${I}" stroke-width="5"/>
      <path d="M88 1232 Q96 1226 104 1232 M86 1244 Q96 1252 106 1244" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/></g></g>
  <!-- ราวจับผนังขวา -->
  <path d="M1080 1210 L880 1130" stroke="${I}" stroke-width="22" stroke-linecap="round"/><path d="M1080 1210 L880 1130" stroke="${lit ? "#E8EBF0" : "#5A6280"}" stroke-width="10" stroke-linecap="round"/>
  ${lit ? "" : `<!-- ไฟฉุกเฉินสีเหลืองอ่อน (มุมเพดานขวา) + ลำแสงจางๆ -->
  <g class="el-emglow"><path d="M800 150 L560 1920 H1080 V420Z" fill="#FFE9A8" opacity=".09"/></g>
  <rect class="el-emlight" x="760" y="110" width="110" height="56" rx="14" fill="#FFE9A8" stroke="${I}" stroke-width="7"/>
  <g class="el-emglow"><circle cx="815" cy="138" r="70" fill="#FFE9A8" opacity=".16"/></g>`}`);
}

// ---------- แผนภาพปล่องลิฟต์ (โหมดอธิบาย พื้นครีม) ----------
// hl: "" | "cables" | "brake" | "sheave" | "cw"  ไฮไลต์เหลือง (ภาพนิ่ง)  labels: ป้ายชื่อภาษาไทย
// ทุกชิ้นมี class ให้ GSAP จับได้: el-car el-cable el-sheave el-cw el-rail el-brake el-buffer
// พื้นที่ว่าง: มุมล่างซ้าย x 20–400, y 980–1440 ให้ตัวละครยืนชี้ (แนะนำ chars {x:20, y:1000, w:380})
//   ซับ y 1440+ เป็นพื้นครีมโล่ง | ป้าย (labels) อยู่คอลัมน์ซ้าย x 50–330, y 300–960
function ELEVATOR_SHAFT(hl = "", labels = false) {
  const I = SC_INK, Y = "#FFD84D";
  const SX = 677, SY = 330, R = [112, 120, 128, 136, 144];       // รอก + รัศมีของสายแต่ละเส้น
  const CAR = { x: 400, y: 620, w: 300, h: 380 }, CW = { x: 760, y: 1080, w: 90, h: 330 };
  const cable = r => `M${SX - r} ${CAR.y} V${SY} A${r} ${r} 0 0 1 ${SX + r} ${SY} V${CW.y}`;
  const cables = R.map(cable).join(" ");
  const halo = (on, s) => on ? s : "";
  const brake = x => `<g class="el-brake"><path d="M${x - 26} ${CAR.y + CAR.h - 60} h52 v70 h-52Z" fill="#7FD6C2" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M${x - 14} ${CAR.y + CAR.h - 46} l8 20 l-8 20 M${x + 14} ${CAR.y + CAR.h - 46} l-8 20 l8 20" fill="none" stroke="${I}" stroke-width="6" stroke-linejoin="round"/></g>`;
  const lab = (x, y, t, tx, ty) => `<g class="el-label"><path d="M${x + 140} ${y} L${tx} ${ty}" stroke="${I}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
      <circle cx="${tx}" cy="${ty}" r="9" fill="${I}"/>
      <rect x="${x - 120}" y="${y - 36}" width="260" height="72" rx="36" fill="#FFF8EC" stroke="${I}" stroke-width="6"/>
      <text x="${x + 10}" y="${y + 14}" text-anchor="middle" font-family="NST" font-weight="900" font-size="40" fill="${I}">${t}</text></g>`;
  return _sv(`<rect width="1080" height="1920" fill="#FFF8EC"/>
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <rect x="330" y="160" width="620" height="320" rx="10" fill="#FFE9C9"/>
    <rect x="330" y="480" width="620" height="1240" fill="#F1E3CC"/>
    <rect x="310" y="470" width="660" height="34" rx="8" fill="#D9C4A2"/>
    <rect x="300" y="1720" width="680" height="40" rx="8" fill="#D9C4A2"/></g>
  <!-- ราง (car rails 385/715, cw rails 745/865) -->
  <g class="el-rail">${[385, 715, 745, 865].map(x => `<rect x="${x - 7}" y="504" width="14" height="1216" fill="#B8BDC9" stroke="${I}" stroke-width="5"/>`).join("")}</g>
  <!-- มอเตอร์ + รอก -->
  <rect x="380" y="270" width="150" height="120" rx="18" fill="#9ED8FF" stroke="${I}" stroke-width="7"/>
  <path d="M530 330 H${SX}" stroke="${I}" stroke-width="16" stroke-linecap="round"/>
  ${halo(hl === "sheave", `<circle cx="${SX}" cy="${SY}" r="182" fill="${Y}" opacity=".55"/>`)}
  <g class="el-sheave"><circle cx="${SX}" cy="${SY}" r="152" fill="#C9CED8" stroke="${I}" stroke-width="8"/>
    <circle cx="${SX}" cy="${SY}" r="96" fill="#E4E7ED" stroke="${I}" stroke-width="6"/>
    <path d="M${SX - 96} ${SY} H${SX + 96} M${SX} ${SY - 96} V${SY + 96}" stroke="${I}" stroke-width="6"/>
    <circle cx="${SX}" cy="${SY}" r="22" fill="${I}"/></g>
  <!-- สายเหล็ก 5 เส้น -->
  ${halo(hl === "cables", `<path d="${cables}" fill="none" stroke="${Y}" stroke-width="40" stroke-linejoin="round" opacity=".8"/>`)}
  <path d="${cables}" fill="none" stroke="${I}" stroke-width="10"/>
  ${R.map(r => `<path class="el-cable" d="${cable(r)}" fill="none" stroke="${hl === "cables" ? "#FF8C69" : "#8A90A0"}" stroke-width="4"/>`).join("")}
  <!-- ตัวลิฟต์ -->
  <g class="el-car" stroke="${I}" stroke-linejoin="round">
    <rect x="${CAR.x - 10}" y="${CAR.y - 24}" width="${CAR.w + 20}" height="34" rx="10" fill="#D9C4A2" stroke-width="7"/>
    <rect x="${CAR.x}" y="${CAR.y}" width="${CAR.w}" height="${CAR.h}" rx="18" fill="#FF8C69" stroke-width="8"/>
    <rect x="${CAR.x + 50}" y="${CAR.y + 60}" width="${CAR.w - 100}" height="${CAR.h - 90}" rx="10" fill="#FFE0C2" stroke-width="6"/>
    <path d="M${CAR.x + CAR.w / 2} ${CAR.y + 60} V${CAR.y + CAR.h - 30}" stroke-width="6"/></g>
  <!-- เบรกนิรภัย (ก้ามจับราง) ซ้าย-ขวาของตัวลิฟต์ -->
  ${halo(hl === "brake", `<g fill="${Y}" opacity=".6"><circle cx="385" cy="${CAR.y + CAR.h - 25}" r="72"/><circle cx="715" cy="${CAR.y + CAR.h - 25}" r="72"/></g>
    <g stroke="${I}" stroke-width="6" stroke-linecap="round">${[385, 715].map(x => `<path d="M${x - 70} ${CAR.y + CAR.h - 100} l-24 -22 M${x + 70} ${CAR.y + CAR.h - 100} l24 -22 M${x - 82} ${CAR.y + CAR.h + 30} l-28 12 M${x + 82} ${CAR.y + CAR.h + 30} l28 12"/>`).join("")}</g>`)}
  ${brake(385)}${brake(715)}
  <!-- ตุ้มถ่วงน้ำหนัก -->
  ${halo(hl === "cw", `<rect x="${CW.x - 26}" y="${CW.y - 26}" width="${CW.w + 52}" height="${CW.h + 52}" rx="30" fill="${Y}" opacity=".6"/>`)}
  <g class="el-cw" stroke="${I}" stroke-linejoin="round">
    <rect x="${CW.x}" y="${CW.y}" width="${CW.w}" height="${CW.h}" rx="12" fill="#7A86B8" stroke-width="8"/>
    <path d="${[1, 2, 3, 4, 5].map(i => `M${CW.x} ${CW.y + i * CW.h / 6} H${CW.x + CW.w}`).join(" ")}" stroke-width="5"/></g>
  <!-- กันชนก้นบ่อ -->
  <g class="el-buffer" stroke="${I}" stroke-width="6" stroke-linejoin="round">
    <rect x="510" y="1640" width="80" height="80" rx="8" fill="#FFD84D"/><path d="M510 1660 H590 M510 1680 H590 M510 1700 H590" fill="none"/>
    <rect x="775" y="1660" width="60" height="60" rx="8" fill="#FFD84D"/></g>
  ${labels ? lab(170, 300, "รอก", SX - 152, SY) + lab(170, 560, "สายเหล็ก", SX - 128, 560) + lab(170, 760, "ตัวลิฟต์", CAR.x, 760)
    + lab(170, 960, "เบรกนิรภัย", 360, CAR.y + CAR.h - 25) + `<g class="el-label"><rect x="520" y="1440" width="220" height="72" rx="36" fill="#FFF8EC" stroke="${I}" stroke-width="6"/>
      <text x="630" y="1490" text-anchor="middle" font-family="NST" font-weight="900" font-size="40" fill="${I}">ตุ้มถ่วง</text>
      <path d="M740 1476 L${CW.x + 20} ${CW.y + CW.h - 20}" stroke="${I}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/></g>` : ""}`);
}

// ---------- แหงนมองช่องหลังคาที่ปิดอยู่ (มืด น่ากลัว) ----------
// knock: true = เส้นสะเทือนรอบฝาช่อง (ใช้ตอน "มีเสียงเคาะจากข้างบน") | "open" = ฝาเปิด แสงไฟฉายส่องลงมา
// พื้นที่ว่าง: ตัวละครล่างกลาง x 300–780, y 1080–1440 (หันหน้าแหงนขึ้น) | ซับ y 1440+ เป็นผนังมืดเรียบ
function ELEVATOR_HATCH_UP(knock = false) {
  const I = SC_INK;
  return _sv(`<rect width="1080" height="1920" fill="#14161F"/>
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <path d="M0 0 H1080 L900 220 H180Z" fill="#232838"/>
    <path d="M0 0 L180 220 V960 L0 1920Z" fill="#1C2030"/>
    <path d="M1080 0 L900 220 V960 L1080 1920Z" fill="#1C2030"/>
    <path d="M180 960 H900 L1080 1920 H0Z" fill="#2A2F44"/>
    <rect x="180" y="220" width="720" height="740" fill="#202436"/></g>
  <g fill="none" stroke="#2F3550" stroke-width="6" stroke-linecap="round">
    <path d="M90 110 V1440 M990 110 V1440 M300 220 V960 M780 220 V960"/></g>
  <!-- ขอบบนประตู (ไม่มีจอเลขชั้น: หัวตัวละครจะบัง) -->
  <rect x="250" y="1120" width="580" height="40" rx="8" fill="#2F3550" stroke="${I}" stroke-width="7"/>
  <!-- ไฟเพดานดับ -->
  <rect x="250" y="270" width="140" height="300" rx="18" fill="#2E3347" stroke="${I}" stroke-width="7"/>
  <rect x="690" y="270" width="140" height="300" rx="18" fill="#2E3347" stroke="${I}" stroke-width="7"/>
  <!-- ไฟฉุกเฉิน (class ให้ "flicker" ใน build.py ดับตาม) -->
  <g class="el-emglow"><circle cx="760" cy="860" r="90" fill="#FFE9A8" opacity=".14"/></g>
  <rect class="el-emlight" x="705" y="835" width="110" height="50" rx="14" fill="#FFE9A8" stroke="${I}" stroke-width="7"/>
  ${knock === "open" ? `<!-- ช่องหลังคาเปิด: ฝาพับขึ้นไปทางขวา + ลำแสงไฟฉายส่องลง (ตัวละครที่ "โผล่" ให้วางใน x 390–690, y 400–700) -->
  <path d="M380 1920 L470 560 H610 L760 1920Z" fill="#FFF3C4" opacity=".13"/>
  <rect x="390" y="400" width="300" height="300" rx="12" fill="#07080D" stroke="${I}" stroke-width="10"/>
  <circle cx="540" cy="560" r="86" fill="#FFF3C4" opacity=".55"/><circle cx="540" cy="560" r="44" fill="#FFF8DC" stroke="${I}" stroke-width="6"/>
  <path d="M690 400 L770 330 L770 630 L690 700Z" fill="#2A2F44" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>` : `<!-- ช่องหลังคา (ปิด) -->
  ${knock ? `<rect x="370" y="380" width="340" height="340" rx="20" fill="#FFE9A8" opacity=".08"/>` : ""}
  <g class="el-hatch" stroke="${I}" stroke-linejoin="round">
    <rect x="390" y="400" width="300" height="300" rx="12" fill="#07080D" stroke-width="10"/>
    <rect x="404" y="414" width="272" height="272" rx="8" fill="#2A2F44" stroke-width="6"/>
    <path d="M420 430 L660 670 M660 430 L420 670" stroke="#353B52" stroke-width="10" stroke-linecap="round"/>
    <path d="M510 550 H570" stroke-width="16" stroke-linecap="round"/><path d="M510 550 H570" stroke="#4A5170" stroke-width="6" stroke-linecap="round"/>
    <g fill="${I}" stroke="none"><circle cx="424" cy="434" r="9"/><circle cx="656" cy="434" r="9"/><circle cx="424" cy="666" r="9"/><circle cx="656" cy="666" r="9"/></g></g>`}
  ${knock === true ? `<g class="el-knock" stroke="#FFE9A8" stroke-width="10" stroke-linecap="round" fill="none">
    <path d="M370 470 l-50 -20 M366 550 l-60 0 M370 630 l-50 20 M710 470 l50 -20 M714 550 l60 0 M710 630 l50 20"/>
    <path d="M470 380 l-14 -46 M540 376 v-50 M610 380 l14 -46"/></g>
    <g fill="#8A90A0">${[[455, 760, 6], [520, 800, 4], [600, 770, 5], [640, 830, 3], [480, 850, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>` : ""}`);
}

Object.assign(BG, {
  elevator_inside: () => ELEVATOR_INSIDE("14", false), // ตีสอง ไฟดับ เหลือไฟฉุกเฉิน
  elevator_lit: () => ELEVATOR_INSIDE("14", true),     // ห้องเดียวกัน ไฟสว่าง
  elevator_shaft: () => ELEVATOR_SHAFT(),
  elevator_shaft_labels: () => ELEVATOR_SHAFT("", true),
  elevator_shaft_cables: () => ELEVATOR_SHAFT("cables"),
  elevator_shaft_brake: () => ELEVATOR_SHAFT("brake"),
  elevator_shaft_sheave: () => ELEVATOR_SHAFT("sheave"),
  elevator_shaft_cw: () => ELEVATOR_SHAFT("cw"),
  elevator_hatch_up: () => ELEVATOR_HATCH_UP(false),
  elevator_hatch_up_knock: () => ELEVATOR_HATCH_UP(true),
  elevator_hatch_up_open: () => ELEVATOR_HATCH_UP("open"),
});
// เลขชั้นท้ายชื่อ: elevator_inside_<ชั้น>, elevator_lit_<ชั้น> (ฉาก hatch_up ไม่มีจอเลขชั้น)
// (build.py เรียก BG[ชื่อ]() ตรงๆ จึงลงทะเบียนชื่อไว้ล่วงหน้า: ชั้น 1–60, G, B1–B3, M)
for (const n of [...Array.from({ length: 60 }, (_, i) => String(i + 1)), "G", "B1", "B2", "B3", "M"]) {
  BG[`elevator_inside_${n}`] = () => ELEVATOR_INSIDE(n, false);
  BG[`elevator_lit_${n}`] = () => ELEVATOR_INSIDE(n, true);
}

// ---------- หลุมใต้ลิฟต์ (pit) มองขึ้น: เพดาน = ท้องลิฟต์เหล็ก (EP006) ----------
// แคบ มืด เพดานต่ำ: ท้องลิฟต์ (คานเหล็ก + รอยต่อ + รอยแยกมีแสงลอด + แถบเตือนเหลืองดำ) กินจอบน y 0–560
// วงแสงไฟคาดหัวบนท้องลิฟต์ตรงกลาง (x≈580, y≈330) — เข้าคู่กับ kid({hat:"helmet",lamp:true}) ที่ยืน {x:230, y:520, w:620}
// สปริงกันกระแทก 2 ตัวชิดผนัง (x 130–280 / 800–950, y 1050–1430) ไม่บังตัวละคร · ซับ y 1440+ เป็นพื้นปูนมืดเรียบ
function ELEVATOR_PIT() {
  const I = SC_INK, LT = "#FFF3C4";
  const beam = (y, t) => { const xl = y < 390 ? 0 : (y - 390); return `<path d="M${xl} ${y} H${1080 - xl} V${y + t} H${xl}Z" fill="#3A4058" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>
    <g fill="${I}">${[0.12, 0.3, 0.5, 0.7, 0.88].map(f => `<circle cx="${xl + f * (1080 - 2 * xl)}" cy="${y + t / 2}" r="${Math.max(4, t / 6)}"/>`).join("")}</g>`; };
  const spring = (x, top, bot) => { let z = `M${x - 52} ${top + 30}`; const n = 7, h = (bot - top - 60) / n;
    for (let k = 0; k < n; k++) z += ` L${x + 52} ${top + 30 + h * (k + .5)} L${x - 52} ${top + 30 + h * (k + 1)}`;
    return `<g class="el-buffer" stroke-linejoin="round" stroke-linecap="round">
      <rect x="${x - 74}" y="${bot - 26}" width="148" height="34" rx="8" fill="#4A5170" stroke="${I}" stroke-width="7"/>
      <path d="${z}" fill="none" stroke="${I}" stroke-width="24"/><path d="${z}" fill="none" stroke="#FFD84D" stroke-width="11"/>
      <rect x="${x - 66}" y="${top}" width="132" height="34" rx="10" fill="#2F3550" stroke="${I}" stroke-width="7"/>
      <rect x="${x - 40}" y="${top - 26}" width="80" height="30" rx="8" fill="#1B1E2E" stroke="${I}" stroke-width="6"/></g>`; };
  return _sv(`<rect width="1080" height="1920" fill="#0B0D14"/>
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <rect x="170" y="560" width="740" height="740" fill="#1B1F2E"/>
    <path d="M0 390 L170 560 V1300 L0 1470Z" fill="#161926"/><path d="M1080 390 L910 560 V1300 L1080 1470Z" fill="#161926"/>
    <path d="M0 1470 L170 1300 H910 L1080 1470 V1920 H0Z" fill="#1F1C26"/></g>
  <!-- ผนังปูน: คราบน้ำมัน + รางนำลิฟต์ (T-rail) บนผนังข้าง -->
  <g fill="#14161F"><path d="M300 560 q20 120 -6 260 q30 -90 40 -260Z"/><path d="M720 560 q-10 80 8 150 q16 -60 10 -150Z"/>
    <ellipse cx="560" cy="1640" rx="250" ry="46"/><ellipse cx="300" cy="1780" rx="120" ry="24"/></g>
  <g stroke="${I}" stroke-width="6">${[[78, 478, 1392], [1002, 478, 1392]].map(([x, a, b]) => `<rect x="${x - 12}" y="${a}" width="24" height="${b - a}" fill="#4A5170"/>
    <path d="M${x - 30} ${a + 200} h60 M${x - 30} ${a + 520} h60 M${x - 30} ${a + 820} h60" stroke-width="14" stroke-linecap="round"/>`).join("")}</g>
  <!-- ท้องลิฟต์ (เพดานต่ำ) -->
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round"><path d="M0 0 H1080 V390 L910 560 H170 L0 390Z" fill="#2A2F44"/></g>
  <g fill="none" stroke="#202436" stroke-width="7" stroke-linecap="round">
    <path d="M300 0 L390 560 M780 0 L690 560"/></g>
  ${beam(70, 60)}${beam(250, 44)}${beam(420, 30)}
  <!-- รอยแยกรอยต่อแผ่นเหล็ก มีแสงจางๆ ลอดลงมาจากในลิฟต์ -->
  <path d="M540 0 L548 130 L534 250 L546 420 L540 520" fill="none" stroke="${I}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M540 0 L548 130 L534 250 L546 420 L540 520" fill="none" stroke="#FFE9A8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
  <!-- แผ่นกันชนใต้ลิฟต์ + แถบเตือนเหลืองดำ ที่ขอบไกล -->
  <rect x="170" y="520" width="740" height="44" fill="#FFD84D" stroke="${I}" stroke-width="7"/>
  <g fill="${I}">${Array.from({ length: 13 }, (_, k) => `<path d="M${190 + k * 58} 520 h26 l-26 44 h-26Z"/>`).join("")}</g>
  <!-- วงแสงไฟคาดหัว (ตัวละครที่ใส่ lamp:true ส่องขึ้นมา) -->
  <ellipse cx="580" cy="330" rx="260" ry="150" fill="${LT}" opacity=".13"/>
  <ellipse cx="580" cy="330" rx="150" ry="86" fill="${LT}" opacity=".2"/>
  <ellipse cx="580" cy="330" rx="70" ry="40" fill="${LT}" opacity=".28"/>
  <!-- สายไฟห้อยจากท้องลิฟต์ -->
  <path d="M860 200 C930 500 1010 520 1040 300" fill="none" stroke="${I}" stroke-width="22" stroke-linecap="round"/>
  <path d="M860 200 C930 500 1010 520 1040 300" fill="none" stroke="#3E4560" stroke-width="10" stroke-linecap="round"/>
  ${spring(205, 1060, 1430)}${spring(875, 1060, 1430)}
  <!-- ขอบมืดรอบจอ (แคบ อึดอัด) -->
  <path fill-rule="evenodd" d="M0 0 H1080 V1920 H0Z M540 260 A600 980 0 1 0 540.1 260Z" fill="#05060B" opacity=".42"/>`);
}

// ---------- ล็อบบี้ตึกกลางคืน ประตูลิฟต์เปิด + ไฟตำรวจฟ้า-แดงสาดจากนอกตึก (EP006) ----------
// ไม่มีตัวตำรวจ · ไฟฟ้า/แดงอยู่ใน class fx-pulse-a (แดง) / fx-pulse-b (ฟ้า) -> build.py สลับสว่างแบบนุ่ม
//   (sine, รอบละ 1.2 วิ ต่อสี = เปลี่ยน < 2 ครั้ง/วิ ปลอดภัยต่อผู้ไวแสง) ภาพนิ่งเห็นทั้งสองสีจางๆ
// ตัวละคร: ยืนหน้าประตูลิฟต์ {x:300, y:900, w:460} (เท้าบนพื้นล็อบบี้ y≈1600) · ซับ y 1440+ พื้นมันเรียบ
function LOBBY_POLICE() {
  const I = SC_INK, RED = "#FF4D5E", BLU = "#4D8CFF";
  return _sv(`<rect width="1080" height="1920" fill="#262B45"/>
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <path d="M0 0 H1080 V300 H0Z" fill="#1E2236"/>
    <path d="M0 1360 H1080 V1920 H0Z" fill="#2E2A3C"/></g>
  <g fill="none" stroke="#3A3550" stroke-width="6"><path d="M0 1500 H1080 M0 1700 H1080 M270 1360 L120 1920 M540 1360 V1920 M810 1360 L960 1920"/></g>
  <!-- ไฟเพดานล็อบบี้ (ดับ เหลือดวงเดียวสลัว) -->
  <g stroke="${I}" stroke-width="6"><rect x="120" y="230" width="180" height="40" rx="12" fill="#3A3F58"/><rect x="780" y="230" width="180" height="40" rx="12" fill="#3A3F58"/></g>
  <!-- กระจกหน้าตึก (ซ้าย) มองเห็นถนนมืด -->
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <rect x="-10" y="380" width="230" height="980" fill="#10142A"/>
    <path d="M-10 1080 H220 M105 380 V1360" fill="none" stroke-width="10"/></g>
  <g fill="#0A0D1C"><rect x="0" y="560" width="70" height="520"/><rect x="120" y="640" width="90" height="440"/></g>
  <!-- ประตูลิฟต์ (เปิด) + ห้องลิฟต์ไฟสว่าง -->
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <rect x="290" y="500" width="500" height="900" fill="#5A6280"/>
    <rect x="330" y="560" width="420" height="840" fill="#FFF0C8"/>
    <path d="M330 1240 H750 V1400 H330Z" fill="#D9C4A2"/>
    <rect x="330" y="560" width="70" height="840" fill="#9AA2B0"/><rect x="680" y="560" width="70" height="840" fill="#9AA2B0"/></g>
  <path d="M440 600 H640" stroke="#FFF8DC" stroke-width="14" stroke-linecap="round"/>
  <path d="M330 1400 L250 1600 H830 L750 1400Z" fill="#FFF0C8" opacity=".12"/>
  <g stroke="${I}" stroke-width="7"><rect x="440" y="400" width="200" height="80" rx="14" fill="#17181F"/>
    <rect x="850" y="900" width="70" height="140" rx="14" fill="#4A5170"/><circle cx="885" cy="945" r="16" fill="#FFD84D"/><circle cx="885" cy="1000" r="16" fill="#C9CED8"/></g>
  <text x="540" y="458" text-anchor="middle" font-family="NS,NST" font-weight="900" font-size="58" fill="#FFB347">G</text>
  <!-- ไฟตำรวจ: แดง (fx-pulse-a) / ฟ้า (fx-pulse-b) — ดวงในกระจก + แสงสาดบนผนัง/พื้น -->
  <g class="fx-pulse-a" opacity=".55">
    <circle cx="90" cy="960" r="52" fill="${RED}" opacity=".6"/><circle cx="90" cy="960" r="20" fill="#FFD0D4"/>
    <path d="M220 380 L1080 160 V760 L220 1080Z" fill="${RED}" opacity=".24"/>
    <path d="M220 1360 L1080 1500 V1920 H360Z" fill="${RED}" opacity=".2"/></g>
  <g class="fx-pulse-b" opacity=".55">
    <circle cx="170" cy="975" r="52" fill="${BLU}" opacity=".6"/><circle cx="170" cy="975" r="20" fill="#D6E4FF"/>
    <path d="M220 700 L1080 900 V1360 H220Z" fill="${BLU}" opacity=".24"/>
    <path d="M220 1360 L620 1920 H0 V1500Z" fill="${BLU}" opacity=".2"/></g>`);
}

Object.assign(BG, {
  elevator_pit: () => ELEVATOR_PIT(),
  lobby_police: () => LOBBY_POLICE(),
});

// ---------- ท่าดันแว่นแบบทีละเวลา (ย้ายมาจาก character/outro-push-glasses.html) ----------
const _clamp = x => Math.max(0, Math.min(1, x));
const _seg = (t, a, b) => _clamp((t - a) / (b - a));
const _io = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const _back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function pushGlassesPose(t) { // t วินาทีนับจากเริ่มท่า (0..~3.8)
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

// ---------- ซอยไทยตอนดึก มองยาวไปปลายซอย (EP007) ----------
// ทัศนมิติจริง (เส้นขอบฟ้า y 880, จุดลับตา x 540) — กำแพงปูน/รั้วซ้าย, ตึกแถวขวา (ประตูเหล็กม้วน, ป้ายร้านชำเล็กๆ ไม่มีโลโก้),
// เสาไฟ 3 ต้นฝั่งขวา + สายไฟระโยงระยาง · ต้นสุดท้าย (ปลายซอย) มีวงแสงบนพื้น ใส่ class el-emlight / el-emglow
//   -> "flicker" ใน build.py ทำให้ "ไฟเสาต้นสุดท้าย" วูบดับตามจังหวะ (เหมือนไฟฉุกเฉินในลิฟต์) · soi_night_dark = เสาต้นสุดท้ายดับ
// พื้นที่: ตัวละครหน้า (น้องสงสัย) ล่างซ้าย {x:60, y:760, w:440} · เงาคน/หุ่น ใต้เสาต้นสุดท้าย {x:575, y:780, w:160}
//   (ยืนในวงแสง เท้า y≈1015; ขยายได้ถึง w 220 ถ้าอยากเห็นชัด) · ชิปนาฬิกา/การ์ด y 230–530 บังท้องฟ้า+สายไฟเท่านั้น
//   ซับ y 1440+ = พื้นถนนเรียบ
const _SOI = { HZ: 880, F: 1150, CH: 1.5 };
const _sp = (X, Y, Z) => [540 + _SOI.F * X / Z, _SOI.HZ + _SOI.F * (_SOI.CH - Y) / Z];
const _spt = (X, Y, Z) => _sp(X, Y, Z).map(v => v.toFixed(1)).join(" ");
const _quad = (pts, fill, extra = "") => `<path d="M${pts.map(p => _spt(...p)).join(" L")}Z" fill="${fill}" ${extra}/>`;
function _soiLamp(Z, on, last) {
  const I = SC_INK, X = 1.75, top = 6.6, ax = 1.0, ay = 6.0;
  const [px, py] = _sp(X, 0, Z), [tx, ty] = _sp(X, top, Z), w = Math.max(5, 2300 / Z / 10);
  const [hx, hy] = _sp(ax, ay, Z), s = 1150 / Z;
  let o = `<g class="soi-pole"><path d="M${px - w} ${py} L${tx - w * .7} ${ty} H${tx + w * .7} L${px + w} ${py}Z" fill="#4A4F66" stroke="${I}" stroke-width="${Math.max(3, s / 28)}" stroke-linejoin="round"/>
    <path d="M${px - w * .8} ${py - s * 2.2} H${px + w * .8} M${px - w * .8} ${py - s * 2.25} H${px + w * .8}" stroke="#FFD84D" stroke-width="${Math.max(2, s / 40)}" opacity=".5"/>
    <path d="M${tx} ${ty + s * .5} Q${tx} ${hy - s * .35} ${hx + s * .15} ${hy}" fill="none" stroke="${I}" stroke-width="${Math.max(4, s / 16)}" stroke-linecap="round"/>
    <path d="M${tx} ${ty + s * .5} Q${tx} ${hy - s * .35} ${hx + s * .15} ${hy}" fill="none" stroke="#5A6080" stroke-width="${Math.max(1.5, s / 34)}" stroke-linecap="round"/>
    <path d="M${hx - s * .32} ${hy} Q${hx} ${hy - s * .22} ${hx + s * .32} ${hy}Z" fill="#3A3F58" stroke="${I}" stroke-width="${Math.max(3, s / 30)}" stroke-linejoin="round"/></g>`;
  const bulb = `<ellipse ${last ? 'class="el-emlight" ' : ""}cx="${hx}" cy="${hy + s * .02}" rx="${s * .25}" ry="${s * .07}" fill="${on ? "#FFE9A8" : "#4F4A3A"}" stroke="${I}" stroke-width="${Math.max(2.5, s / 40)}"/>`;
  if (!on) return o + bulb;
  // วงแสงบนพื้น (วงกลมรัศมี R เมตรรอบจุดใต้ดวงไฟ แปลงเป็นทัศนมิติ) + ลำแสงจางๆ + แสงฟุ้งรอบดวงไฟ
  const pool = (R) => { let d = ""; for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; d += (k ? " L" : "M") + _spt(ax - .2 + R * Math.cos(a), 0, Z + R * .85 * Math.sin(a)); } return d + "Z"; };
  const [gl, gy] = _sp(ax - 2.4, 0, Z), [gr] = _sp(ax + 1.9, 0, Z);
  // ต้นสุดท้าย: ลำแสง + วงแสงชัด · ต้นอื่น: แค่ฟุ้งรอบดวงไฟ + วงแสงจางเล็ก (ไม่แย่งสายตาจากปลายซอย)
  const glow = last ? `<path d="M${hx - s * .22} ${hy} L${gl} ${gy} L${gr} ${gy} L${hx + s * .22} ${hy}Z" fill="#FFF3C4" opacity=".13"/>
    <path d="${pool(2.3)}" fill="#FFE9A8" opacity=".16"/><path d="${pool(1.3)}" fill="#FFE9A8" opacity=".2"/>
    <circle cx="${hx}" cy="${hy + 2}" r="${s * .55}" fill="#FFF3C4" opacity=".28"/>`
    : `<path d="${pool(1.1)}" fill="#FFE9A8" opacity=".06"/><circle cx="${hx}" cy="${hy + 2}" r="${s * .4}" fill="#FFF3C4" opacity=".12"/>`;
  return (last ? `<g class="el-emglow">${glow}</g>` : glow) + o + bulb;
}
function SOI_NIGHT(lastOn = true, opt = {}) {
  const I = SC_INK, ZE = 24, ZN = 1.2, W = 1.9;
  const poles = [12, 7.5, 4.4]; // ไกล -> ใกล้ (ต้นแรกในอาร์เรย์ = ต้นสุดท้ายปลายซอย)
  // ตึกแถวขวา: ห้องละ 4 ม. ประตูเหล็กม้วน
  let shops = "";
  for (let z = ZE; z > ZN + 1; z -= 4) {
    const z2 = Math.max(ZN, z - 4);
    shops += _quad([[W, 0, z], [W, 3.1, z], [W, 3.1, z2], [W, 0, z2]], "#2C3150", `stroke="${I}" stroke-width="${Math.max(3, 60 / z)}"`);
    shops += _quad([[W, .05, z - .4], [W, 2.6, z - .4], [W, 2.6, z2 + .4], [W, .05, z2 + .4]], "#3A4062", `stroke="${I}" stroke-width="${Math.max(2, 40 / z)}"`);
    let ln = ""; for (let y = .35; y < 2.6; y += .32) ln += `M${_spt(W, y, z - .4)} L${_spt(W, y, z2 + .4)} `;
    shops += `<path d="${ln}" stroke="#2A2F4A" stroke-width="${Math.max(1.5, 22 / z)}"/>`;
  }
  const upper = _quad([[W, 3.1, ZE], [W, 7.2, ZE], [W, 7.2, ZN], [W, 3.1, ZN]], "#262B47", `stroke="${I}" stroke-width="8"`);
  let wins = ""; for (let z = ZE - 1.2; z > ZN + 1; z -= 4)
    wins += _quad([[W, 4.0, z], [W, 5.6, z], [W, 5.6, z - 1.6], [W, 4.0, z - 1.6]], z > 14 && z < 19 ? "#FFD84D" : "#1C2036", `stroke="${I}" stroke-width="${Math.max(2, 50 / z)}"`);
  // ป้ายร้านชำแบบยื่นออกมา (หันหน้าเข้ากล้อง) — ไม่มีโลโก้/ยี่ห้อ
  const sg = (z, t, lit) => { const [x1, y1] = _sp(W - .9, 3.0, z), [x2, y2] = _sp(W - .05, 2.35, z), fs = (y2 - y1) * .52;
    return `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="${fs * .25}" fill="${lit ? "#FFF3D6" : "#4A4F66"}" stroke="${I}" stroke-width="${Math.max(3, 70 / z)}"/>
      ${lit ? `<rect x="${x1 - fs * .4}" y="${y1 - fs * .4}" width="${x2 - x1 + fs * .8}" height="${y2 - y1 + fs * .8}" rx="${fs}" fill="#FFF3D6" opacity=".14"/>` : ""}
      <text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + fs * .36}" text-anchor="middle" font-family="NST" font-weight="900" font-size="${fs}"${t.length > 4 ? ` textLength="${(x2 - x1) * .84}" lengthAdjust="spacingAndGlyphs"` : ""} fill="${lit ? "#B04A3A" : "#2C3150"}">${t}</text>`; };  // ข้อความยาว → บีบให้พอดีป้าย
  // กำแพงปูน/รั้วซ้าย (สูง 2.1 ม.) + เสารั้วทุก 2.5 ม. + บ้าน/ต้นไม้หลังรั้ว
  let posts = ""; for (let z = ZE; z > ZN; z -= 2.5) posts += `M${_spt(-W, 0, z)} L${_spt(-W, 2.25, z)} `;
  const back = _quad([[-W - 2.5, 0, ZE], [-W - 2.5, 6.5, ZE], [-W - 2.5, 6.5, ZN], [-W - 2.5, 0, ZN]], "#1E2238");
  // พุ่มไม้หลังรั้ว: ก้อนกลมซ้อนกันสีทึบ ไม่มีเส้นขอบ (กันดูเป็นวงแหวน)
  const trees = `<g fill="#15182A">${[[16, 3.6, 1.6], [13, 3.2, 1.3], [9, 3.4, 1.5], [6.5, 3.0, 1.2], [4.5, 3.3, 1.3]].map(([z, y, r]) => { const [x, yy] = _sp(-W - .9, y, z); return `<circle cx="${x}" cy="${yy}" r="${1150 / z * r}"/><circle cx="${x + 1150 / z * .9}" cy="${yy + 1150 / z * .5}" r="${1150 / z * r * .8}"/>`; }).join("")}</g>`;
  const wall = _quad([[-W, 0, ZE], [-W, 2.1, ZE], [-W, 2.1, ZN], [-W, 0, ZN]], "#3B3F57", `stroke="${I}" stroke-width="8" stroke-linejoin="round"`)
    + _quad([[-W, 2.1, ZE], [-W, 2.3, ZE], [-W, 2.3, ZN], [-W, 2.1, ZN]], "#4A4F6A", `stroke="${I}" stroke-width="6"`)
    + `<path d="${posts}" stroke="#2C3048" stroke-width="7"/>`
    + `<path d="M${_spt(-W, .9, 9)} q30 40 10 110 M${_spt(-W, 1.4, 4)} q60 70 20 220" fill="none" stroke="#2C3048" stroke-width="6" stroke-linecap="round"/>`;
  // ถนน + ทางเท้า + ท่อระบายน้ำ
  const road = _quad([[-W, 0, ZE], [W, 0, ZE], [W, 0, ZN], [-W, 0, ZN]], "#2A2638")
    + _quad([[1.35, 0, ZE], [W, 0, ZE], [W, 0, ZN], [1.35, 0, ZN]], "#332E44")
    + `<path d="M${_spt(1.35, 0, ZE)} L${_spt(1.35, 0, ZN)} M${_spt(-1.6, 0, ZE)} L${_spt(-1.6, 0, ZN)}" stroke="${I}" stroke-width="6"/>`
    + [3, 5, 9, 15].map(z => _quad([[-1.85, 0, z + .35], [-1.62, 0, z + .35], [-1.62, 0, z], [-1.85, 0, z]], "#1B1826")).join("")
    + `<path d="M${_spt(-.4, 0, 2.6)} q40 -6 90 4 M${_spt(.5, 0, 6)} q24 -3 50 2" fill="none" stroke="#3A344C" stroke-width="7" stroke-linecap="round"/>`;
  const end = _quad([[-W - 2.5, 0, ZE], [-W - 2.5, 6.5, ZE], [W, 7.2, ZE], [W, 0, ZE]], "#141627", `stroke="${I}" stroke-width="5"`);
  // สายไฟระโยงระยางระหว่างยอดเสา (ห้อยโค้ง)
  const tops = poles.map(z => _sp(1.75, 6.4, z)), farTop = _sp(1.75, 6.4, ZE), nearTop = [1180, -60];
  const chain = [farTop, ...tops, nearTop]; let wires = "";
  for (const [dy, sag] of [[0, 30], [14, 55], [30, 80], [-10, 18]]) for (let k = 0; k < chain.length - 1; k++) {
    const [a, b] = [chain[k], chain[k + 1]], sc = (b[1] - a[1] < 0 ? 1 : .5) * (1 + k);
    wires += `M${a[0]} ${a[1] + dy * (k + 1) / 3} Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag * sc} ${b[0]} ${b[1] + dy * (k + 2) / 3} `;
  }
  const cross = `M${_spt(1.75, 6.2, 7.5)} Q${_spt(0, 5.0, 9)} ${_spt(-W - 1, 5.6, 10)} M${_spt(1.75, 6.0, 4.4)} Q${_spt(0, 4.6, 4.8)} -40 260`;
  const stars = [[120, 140], [330, 90], [610, 170], [880, 120], [990, 300], [200, 420], [760, 330]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#C9CED8" opacity=".5"/>`).join("");
  return _sv(`<rect width="1080" height="1920" fill="#191C31"/>${stars}
  <circle cx="540" cy="${_SOI.HZ}" r="420" fill="#2E3553" opacity=".35"/>
  ${back}${trees}${end}${upper}${wins}${shops}${wall}${road}
  <g stroke-linejoin="round">${_soiLamp(poles[0], lastOn, true)}${_soiLamp(poles[1], true, false)}</g>
  ${sg(9.5, "เสื้อผ้า", true)}${sg(17, "ซ่อม", false)}
  ${_soiLamp(poles[2], true, false)}
  <path d="${wires}${cross}" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round"/>
  ${opt.vignette === false ? "" : `<path fill-rule="evenodd" d="M0 0 H1080 V1920 H0Z M540 300 A720 1000 0 1 0 540.1 300Z" fill="#05060B" opacity=".35"/>`}`);
}

// ---------- ในร้านสะดวกซื้อสว่าง มองออกกระจกหน้าร้านไปเห็นซอยมืด (EP007) ----------
// ร้านทั่วไป ไม่ใช่แบรนด์จริง (ไม่มีโลโก้ ไม่ใช้สีประจำแบรนด์) — ผนัง/พื้นขาวเทา ไฟนีออน ชั้นวางของสองข้าง ตู้แช่ซ้าย
// กระจกบานใหญ่ด้านหน้า (STORE_GLASS = [x, y, w, h]) มองเห็น "ซอยเดียวกับ soi_night" (เสาต้นสุดท้ายมี class el-emlight -> flicker ได้)
// ตัวละครนอกกระจก: ใส่ "behind_glass": true ใน char -> build.py ตัดให้อยู่ในกรอบกระจก + หรี่/จาง + วาดเงาสะท้อนกระจกและกรอบอะลูมิเนียมทับ
//   แนะนำ: ไกลใต้เสาไฟ {x:575, y:715, w:150} · ยืนชิดกระจก {x:600, y:560, w:300}
// ตัวละครในร้าน (ไม่ใส่ behind_glass): หน้ากระจก ล่างซ้าย {x:60, y:760, w:440} · ซับ y 1440+ = พื้นกระเบื้องเรียบ
const STORE_GLASS = [190, 330, 700, 880];
const GLASS = { store_inside: STORE_GLASS, store_inside_dark: STORE_GLASS };
function _storeOutside(lastOn) { // ซอยด้านนอก ย่อส่วนเข้ากรอบกระจก (viewBox ตัดเฉพาะช่วงปลายซอย)
  const [x, y, w, h] = STORE_GLASS, vw = 560, vh = vw * h / w;
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${660 - vw / 2} ${930 - vh * .55} ${vw} ${vh}" preserveAspectRatio="xMidYMid slice">
    ${SOI_NIGHT(lastOn, { vignette: false }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`;
}
function STORE_INSIDE(lastOn = true) {
  const I = SC_INK, [gx, gy, gw, gh] = STORE_GLASS, gb = gy + gh;
  const item = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="${I}" stroke-width="4"/>`;
  const PAL = ["#7FD6C2", "#FFD84D", "#9ED8FF", "#F2A7B6", "#C9B8F0", "#FFB38A", "#B8E08A", "#F4F5F8"];
  // ชั้นวางของในทัศนมิติ (ผนังข้าง) — side -1 = ซ้าย, 1 = ขวา
  const shelf = (side) => { let o = ""; const x0 = side < 0 ? 0 : 1080, x1 = side < 0 ? gx - 20 : gx + gw + 20;
    const yTop = k => 260 + k * 0, rows = [420, 620, 820, 1020, 1220];
    o += `<path d="M${x0} 120 L${x1} ${gy - 40} V${gb + 40} L${x0} 1620Z" fill="#E4E7ED" stroke="${I}" stroke-width="8" stroke-linejoin="round"/>`;
    rows.forEach((ry, r) => {
      const yn = ry + (ry - 900) * .55, yf = gy - 40 + (ry - 260) / (1220 - 260) * (gh + 80) * .98; // ใกล้ (ขอบจอ) / ไกล (ข้างกระจก)
      const n = 7; for (let k = 0; k < n; k++) { const f0 = k / n, f1 = (k + .8) / n, xa = x0 + (x1 - x0) * f0, xb = x0 + (x1 - x0) * f1;
        const ya = yn + (yf - yn) * f0, yb = yn + (yf - yn) * f1, hh = (110 - 70 * f0) * (side ? 1 : 1);
        o += `<path d="M${xa} ${ya} L${xb} ${yb} L${xb} ${yb - hh * (1 - .55 * f1)} L${xa} ${ya - hh * (1 - .55 * f0)}Z" fill="${PAL[(k * 3 + r * 5 + (side > 0 ? 2 : 0)) % PAL.length]}" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>`; }
      o += `<path d="M${x0} ${yn + 10} L${x1} ${yf + 4}" stroke="${I}" stroke-width="12" stroke-linecap="round"/><path d="M${x0} ${yn + 10} L${x1} ${yf + 4}" stroke="#B8BDC9" stroke-width="5" stroke-linecap="round"/>`;
    });
    return o; };
  return _sv(`<rect width="1080" height="1920" fill="#F2F3F5"/>
  <!-- เพดาน + ไฟนีออน -->
  <path d="M0 0 H1080 V120 L${gx + gw + 20} ${gy - 40} H${gx - 20} L0 120Z" fill="#E9EBEF" stroke="${I}" stroke-width="8" stroke-linejoin="round"/>
  <g stroke="${I}" stroke-width="6">${[[150, 30, 300], [630, 30, 300], [330, 200, 180], [570, 200, 180]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${y > 100 ? 26 : 38}" rx="12" fill="#FFFFFF"/>`).join("")}</g>
  <circle cx="540" cy="140" r="420" fill="#FFFFFF" opacity=".35"/>
  <!-- ผนังหน้าร้าน + กระจกบานใหญ่ (ด้านนอกคือซอยมืด) -->
  <rect x="${gx - 20}" y="${gy - 40}" width="${gw + 40}" height="${gh + 80}" fill="#D9DCE3" stroke="${I}" stroke-width="8"/>
  <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#191C31"/>
  ${_storeOutside(lastOn)}
  ${shelf(-1)}${shelf(1)}
  <!-- พื้นกระเบื้อง -->
  <path d="M0 1620 L${gx - 20} ${gb + 40} H${gx + gw + 20} L1080 1620 V1920 H0Z" fill="#DADDE3" stroke="${I}" stroke-width="8" stroke-linejoin="round"/>
  <g stroke="#C4C8D0" stroke-width="5" fill="none">${[0, 1, 2, 3, 4, 5, 6].map(k => { const xf = gx - 20 + (gw + 40) * k / 6; return `M${xf} ${gb + 40} L${-300 + 1680 * k / 6} 1920`; }).join(" ")}
    ${[1300, 1420, 1580, 1780].map(y => `M0 ${y} H1080`).join(" ")}</g>
  <path d="M${gx + 40} ${gb + 60} L${gx - 120} 1920 H${gx + gw + 120} L${gx + gw - 40} ${gb + 60}Z" fill="#FFFFFF" opacity=".25"/>`);
}
// ชั้นหน้า (วาดทับตัวละคร behind_glass แต่อยู่ใต้ตัวละครในร้าน): เงาสะท้อนกระจก + กรอบอะลูมิเนียม + ราวจับประตู
function STORE_GLASS_FRONT() {
  const I = SC_INK, [gx, gy, gw, gh] = STORE_GLASS, mid = gx + gw / 2;
  return _sv(`<g opacity=".22" fill="#E8F4FF">
    <path d="M${gx + 40} ${gy + gh} L${gx + 250} ${gy} H${gx + 320} L${gx + 110} ${gy + gh}Z"/>
    <path d="M${gx + 160} ${gy + gh} L${gx + 370} ${gy} H${gx + 395} L${gx + 185} ${gy + gh}Z"/>
    <path d="M${mid + 120} ${gy + gh} L${mid + 300} ${gy} H${mid + 340} L${mid + 160} ${gy + gh}Z"/></g>
  <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#BFD8EE" opacity=".08"/>
  <g stroke="${I}" stroke-width="8" stroke-linejoin="round">
    <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="none" stroke-width="10"/>
    <rect x="${mid - 9}" y="${gy}" width="18" height="${gh}" fill="#C9CED8"/>
    <rect x="${gx}" y="${gy + gh - 120}" width="${gw}" height="16" fill="#C9CED8"/>
    <rect x="${mid - 52}" y="${gy + gh * .42}" width="20" height="200" rx="10" fill="#E4E7ED"/>
    <rect x="${mid + 32}" y="${gy + gh * .42}" width="20" height="200" rx="10" fill="#E4E7ED"/></g>
  <text x="${mid - 170}" y="${gy + gh - 150}" text-anchor="middle" font-family="NST" font-weight="900" font-size="34" fill="#FFFFFF" opacity=".55">ดึง</text>
  <text x="${mid + 170}" y="${gy + gh - 150}" text-anchor="middle" font-family="NST" font-weight="900" font-size="34" fill="#FFFFFF" opacity=".55">เปิด 24 ชม.</text>`);
}
// FG = ชั้นหน้าของฉาก (build.py วาดทับตัวละคร behind_glass) — คีย์ใน FG ต้องเขียนบรรทัดละชื่อ (build.py อ่านชื่อด้วย regex)
const FG = {
  store_inside: () => STORE_GLASS_FRONT(),
  store_inside_dark: () => STORE_GLASS_FRONT(),
};
Object.assign(BG, {
  soi_night: () => SOI_NIGHT(true),         // ซอยดึก เสาไฟ 3 ต้น ต้นสุดท้ายมีวงแสง (flicker ได้)
  soi_night_dark: () => SOI_NIGHT(false),   // ซอยเดียวกัน เสาต้นสุดท้ายดับ ปลายซอยมืด
  store_inside: () => STORE_INSIDE(true),   // ในร้านสะดวกซื้อสว่าง กระจกหน้าร้านเห็นซอยมืด (เสาไกลติด)
  store_inside_dark: () => STORE_INSIDE(false), // เหมือนกัน แต่เสาไฟข้างนอกดับ
});

// ======================================================================
// ฉากเลื่อน (parallax) — เพิ่ม 2026-12-07
// PAR[ชื่อ] = { sky: () => svg เต็มจอ (นิ่ง), layers: [{f, w, tile: () => เนื้อ svg 1 ช่วงกว้าง w, front}], over: () => svg ทับทั้งฉาก }
//   f = ความเร็วเทียบพื้น (พื้นที่ตัวละครเหยียบ = 1, ไกล < 1, ฉากหน้า > 1) · ชั้นวาดซ้ำต่อกันแนวนอน (tile) เลื่อนได้ไม่จำกัด
//   front: true = วาดทับตัวละคร (ฉากหน้า) · build.py สร้างชั้นให้เมื่อฉากมี "track" (ไม่มี track = ภาพนิ่งจาก BG[ชื่อ])
// เส้นพื้น (เท้าตัวละคร) ของฉากด้านข้างทุกฉาก = y 1400 · ซับ y 1440+ อยู่บนทางเท้า/ถนน (ซับมีกล่องพื้นหลังอยู่แล้ว)
// ======================================================================
const PAR = {};
const _tileUse = (() => { let n = 0; return (inner, w, k0, k1) => { const id = `pt${++n}`; let u = ""; for (let k = k0; k <= k1; k++) u += `<use href="#${id}" x="${k * w}"/>`;
  return `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible"><defs><g id="${id}">${inner}</g></defs>${u}</svg>`; }; })();
function parStatic(name) { // ภาพนิ่ง (ทุกชั้นที่ตำแหน่ง 0) — ใช้เป็น BG[name]
  const P = PAR[name]; let o = P.sky();
  for (const L of P.layers) o += _tileUse(L.tile(), L.w, -1, Math.ceil(1080 / L.w));
  return o + (P.over ? P.over() : "");
}

// ---------- ซอยกลางคืน มองด้านข้าง (soi_side) ----------
// ทางเท้าเท้าตัวละคร y 1400 · ตัวละครกว้าง w -> top = 1400 - 0.955 * w * 400/260 (w 380 -> y 842, w 300 -> y 959)
// ชั้น: ฟ้า+ดาว+จันทร์ (นิ่ง) · ตึกไกล f .12 · ตึกแถว f .45 · ทางเท้า+เสาไฟ+สายไฟ f 1 · พุ่มไม้/หลักริมถนน (ฉากหน้า) f 1.5
const _SS = { G: 1400 };
function _ssSky() {
  const st = [[60, 120], [180, 300], [330, 80], [470, 220], [610, 140], [700, 360], [930, 90], [1010, 250], [120, 470], [400, 420], [880, 470], [560, 520]]
    .map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${k % 3 ? 2.5 : 4}" fill="#C9CED8" opacity="${k % 2 ? .45 : .7}"/>`).join("");
  return _sv(`<rect width="1080" height="1920" fill="#191C31"/>${st}
    <circle cx="820" cy="250" r="150" fill="#FFF3C4" opacity=".06"/><circle cx="820" cy="250" r="95" fill="#FFF3C4" opacity=".08"/>
    <circle cx="820" cy="250" r="62" fill="#FFF3C4" stroke="${SC_INK}" stroke-width="6"/><circle cx="800" cy="236" r="11" fill="#E9DDAE"/><circle cx="838" cy="270" r="7" fill="#E9DDAE"/>`);
}
function _ssFar() { // ตึกไกล ไม่มีเส้นขอบ (บรรยากาศ)
  const B = [[0, 160, 760], [150, 120, 860], [260, 210, 700], [460, 140, 820], [590, 180, 740], [760, 110, 880], [860, 220, 690]];
  let o = B.map(([x, w, y]) => `<rect x="${x}" y="${y}" width="${w}" height="${1300 - y}" fill="#22264A"/>`).join("");
  o += `<rect x="300" y="620" width="10" height="80" fill="#22264A"/><rect x="900" y="600" width="60" height="40" rx="6" fill="#22264A"/>`;
  for (const [x, w, y] of B) for (let yy = y + 40; yy < 1150; yy += 70) for (let xx = x + 18; xx < x + w - 24; xx += 44)
    o += `<rect x="${xx}" y="${yy}" width="18" height="26" fill="${(xx * 7 + yy * 3) % 11 === 0 ? "#B8A35A" : "#2C3158"}"/>`;
  return o;
}
function _ssShop(x, k) { // ตึกแถว 1 คูหา กว้าง 480 (3 ชั้น) — ประตูเหล็กม้วน ป้ายร้านไม่มียี่ห้อ
  const I = SC_INK, top = 640 + (k % 2) * 40, G = _SS.G, lit = k === 1;
  const sign = ["ร้านชำ", "ซ่อมรถ", "ก๋วยเตี๋ยว"][k % 3];
  let o = `<rect x="${x}" y="${top}" width="480" height="${G - top}" fill="${k % 2 ? "#2C3150" : "#30365A"}" stroke="${I}" stroke-width="8"/>
    <rect x="${x - 6}" y="${top - 26}" width="492" height="34" fill="#3A4062" stroke="${I}" stroke-width="7"/>`;
  for (const fy of [top + 70, top + 280]) for (const wx of [x + 50, x + 270]) {
    const on = lit && fy > top + 100 && wx > x + 200;
    o += `<rect x="${wx}" y="${fy}" width="160" height="150" fill="${on ? "#FFD84D" : "#1C2036"}" stroke="${I}" stroke-width="6"/>
      <path d="M${wx + 80} ${fy} V${fy + 150} M${wx} ${fy + 75} H${wx + 160}" stroke="${I}" stroke-width="5"/>
      ${on ? `<rect x="${wx - 20}" y="${fy - 20}" width="200" height="190" rx="30" fill="#FFD84D" opacity=".1"/>` : ""}`;
  }
  o += `<rect x="${x + 300}" y="${top + 440}" width="90" height="56" rx="6" fill="#8A8FA8" stroke="${I}" stroke-width="5"/><path d="M${x + 312} ${top + 456} H${x + 378} M${x + 312} ${top + 470} H${x + 378} M${x + 312} ${top + 484} H${x + 378}" stroke="${I}" stroke-width="3"/>`;
  // ชั้นล่าง: กันสาด + ประตูเหล็กม้วน
  o += `<path d="M${x - 4} 1040 H${x + 484} L${x + 470} 1090 H${x + 10}Z" fill="#4A4F6A" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="${x + 30}" y="1090" width="420" height="${G - 1090}" fill="#3A4062" stroke="${I}" stroke-width="7"/>`;
  let ln = ""; for (let y = 1120; y < G - 10; y += 28) ln += `M${x + 32} ${y} H${x + 448} `;
  o += `<path d="${ln}" stroke="#2A2F4A" stroke-width="5"/><rect x="${x + 210}" y="${G - 40}" width="60" height="14" rx="5" fill="#2A2F4A"/>`;
  o += `<rect x="${x + 120}" y="975" width="240" height="64" rx="12" fill="${k % 3 === 0 ? "#FFF3D6" : "#4A4F66"}" stroke="${I}" stroke-width="6"/>
    <text x="${x + 240}" y="1021" text-anchor="middle" font-family="NST" font-weight="900" font-size="40" fill="${k % 3 === 0 ? "#B04A3A" : "#2C3150"}">${sign}</text>`;
  o += `<rect x="${x + 462}" y="${top + 10}" width="14" height="${G - top - 10}" fill="#4A4F66" stroke="${I}" stroke-width="4"/>`; // ท่อน้ำฝน
  return o;
}
function _ssGround() { // ทางเท้า (กระเบื้องทุก 100px) + ขอบฟุตบาทแดงขาว + ถนน + เสาไฟฟ้า/สายไฟ ต่อช่วง 1200
  const I = SC_INK, G = _SS.G, W = 1200;
  let o = `<rect x="0" y="${G - 4}" width="${W}" height="100" fill="#3A3550"/>`;
  let j = ""; for (let x = 0; x < W; x += 100) j += `M${x} ${G} L${x - 14} ${G + 96} `;
  o += `<path d="${j}M0 ${G + 48} H${W}" stroke="#2C283E" stroke-width="5"/>`;
  for (let x = 0; x < W; x += 80) o += `<rect x="${x}" y="${G + 96}" width="80" height="34" fill="${(x / 80) % 2 ? "#B9BCC8" : "#8A3A44"}"/>`;
  o += `<path d="M0 ${G + 96} H${W} M0 ${G + 130} H${W}" stroke="${I}" stroke-width="7"/>
    <rect x="0" y="${G + 130}" width="${W}" height="${1920 - G - 130}" fill="#25212F"/>
    <rect x="560" y="${G + 136}" width="120" height="22" rx="4" fill="#191622"/><path d="M576 ${G + 140} v14 M596 ${G + 140} v14 M616 ${G + 140} v14 M636 ${G + 140} v14 M656 ${G + 140} v14" stroke="#2F2A3C" stroke-width="5"/>
    <path d="M0 1720 H260 M420 1720 H680 M840 1720 H1100" stroke="#5A5468" stroke-width="12" opacity=".55"/>
    <path d="M140 1600 q30 -5 70 2 M900 1820 q40 -8 90 0" stroke="#332E44" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  // เสาไฟฟ้าคอนกรีต + โคมไฟถนน + วงแสง
  const px = 200, ly = 520;
  o += `<path d="M${px + 120} ${ly + 30} L${px + 40} ${G + 40} H${px + 320} Z" fill="#FFF3C4" opacity=".07"/>
    <ellipse cx="${px + 170}" cy="${G + 44}" rx="210" ry="40" fill="#FFE9A8" opacity=".14"/>
    <path d="M${px - 16} ${G + 30} L${px - 10} 230 H${px + 10} L${px + 16} ${G + 30}Z" fill="#5A607A" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M${px - 70} 300 H${px + 70}" stroke="${I}" stroke-width="14" stroke-linecap="round"/><path d="M${px - 70} 300 H${px + 70}" stroke="#4A4F66" stroke-width="6" stroke-linecap="round"/>
    <rect x="${px - 44}" y="380" width="88" height="110" rx="14" fill="#4A4F66" stroke="${I}" stroke-width="6"/>
    <path d="M${px} ${ly - 60} Q${px + 10} ${ly - 90} ${px + 120} ${ly - 10}" fill="none" stroke="${I}" stroke-width="9" stroke-linecap="round"/>
    <path d="M${px + 80} ${ly} Q${px + 120} ${ly - 36} ${px + 160} ${ly}Z" fill="#3A3F58" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>
    <ellipse cx="${px + 120}" cy="${ly + 4}" rx="34" ry="9" fill="#FFE9A8" stroke="${I}" stroke-width="4"/>
    <circle cx="${px + 120}" cy="${ly + 4}" r="60" fill="#FFF3C4" opacity=".18"/>
    <path d="M${px - 70} 298 Q${px + 530} 420 ${px + W - 70} 298 M${px + 70} 298 Q${px + 670} 400 ${px + W + 70} 298 M${px} 240 Q${px + 600} 330 ${px + W} 240" fill="none" stroke="${I}" stroke-width="5"/>
    <rect x="${px - 22}" y="${G - 220}" width="44" height="70" rx="4" fill="#FFD84D" opacity=".7" stroke="${I}" stroke-width="4"/>`;
  // ถังขยะเล็กติดเสา + ต้นหญ้าริมทาง
  o += `<path d="M820 ${G + 6} q10 -40 4 -60 M836 ${G + 6} q-2 -50 16 -70 M850 ${G + 6} q8 -30 26 -40" fill="none" stroke="#2E3A3A" stroke-width="8" stroke-linecap="round"/>`;
  return o;
}
function _ssFront() { // ฉากหน้า (ทับตัวละคร) ช่วงกว้าง 2160: หลักกันรถ + พุ่มไม้มืดที่ขอบล่าง — ไม่บังกลางจอนาน
  const I = SC_INK;
  return `<g fill="#0E1020" stroke="${I}" stroke-width="6">
    <rect x="300" y="1560" width="56" height="420" rx="16"/><rect x="300" y="1600" width="56" height="26" fill="#B9BCC8"/>
    <path d="M1300 1920 Q1290 1760 1380 1720 Q1420 1640 1500 1690 Q1580 1650 1610 1740 Q1700 1760 1690 1920Z"/>
    <rect x="1900" y="1600" width="56" height="380" rx="16"/><rect x="1900" y="1640" width="56" height="26" fill="#B9BCC8"/></g>`;
}
function _speedLines() { // เส้นความเร็ว (ชั้นหน้า ช่วงกว้าง 1600) — build.py คุมความจางตามความเร็ว
  let o = ""; for (let k = 0; k < 16; k++) { const y = 160 + ((k * 389) % 1500), x = (k * 613) % 1600, l = 140 + (k * 97) % 220;
    o += `<path d="M${x} ${y} h${l}" stroke="#FFFFFF" stroke-width="${k % 3 ? 5 : 8}" stroke-linecap="round" opacity="${k % 2 ? .35 : .55}"/>`; }
  return o;
}
PAR.soi_side = {
  sky: _ssSky,
  layers: [
    { f: .12, w: 1080, tile: _ssFar },
    { f: .45, w: 1440, tile: () => _ssShop(0, 0) + _ssShop(480, 1) + _ssShop(960, 2) },
    { f: 1, w: 1200, tile: _ssGround },
    { f: 1.5, w: 2160, tile: _ssFront, front: true },
  ],
  over: () => _sv(`<path fill-rule="evenodd" d="M0 0 H1080 V1920 H0Z M540 260 A760 1060 0 1 0 540.1 260Z" fill="#05060B" opacity=".32"/>`),
};

// ---------- พร็อพ (ของในฉาก วางทับ/ใต้ตัวละคร) — ใช้ใน scene "props": [{"p":"bin","x":..,"y":..,"w":..,"front":true}] ----------
// แต่ละชิ้น: {w, h, svg} พิกัดภายในกล่อง w×h (จุดล่างกลาง = จุดวางบนพื้น) · front:true = ทับตัวละคร (ใช้หลบหลัง)
const PROPS = {
  bin: { w: 220, h: 300, svg: () => `<g stroke="${SC_INK}" stroke-width="8" stroke-linejoin="round">
    <path d="M30 70 H190 L176 286 Q110 298 44 286Z" fill="#3E7A6A"/>
    <path d="M58 100 L66 268 M110 100 V274 M162 100 L154 268" stroke="#2F5E52" stroke-width="7"/>
    <rect x="16" y="40" width="188" height="40" rx="12" fill="#4F9180"/><rect x="88" y="22" width="44" height="22" rx="8" fill="#4F9180"/>
    <circle cx="52" cy="288" r="12" fill="#2B2B2B"/><circle cx="168" cy="288" r="12" fill="#2B2B2B"/></g>
    <path d="M40 60 H120" stroke="#fff" stroke-width="5" opacity=".3" stroke-linecap="round"/>` },
  crates: { w: 300, h: 260, svg: () => `<g stroke="${SC_INK}" stroke-width="7" stroke-linejoin="round" fill="#B9935E">
    <rect x="10" y="120" width="160" height="134" rx="6"/><rect x="150" y="140" width="140" height="114" rx="6" fill="#A8804E"/>
    <rect x="40" y="14" width="150" height="110" rx="6" fill="#C9A46E"/><path d="M10 170 H170 M150 190 H290 M40 64 H190" stroke-width="5" opacity=".5"/></g>` },
  pole: { w: 120, h: 1500, svg: () => `<path d="M44 1500 L50 20 H70 L76 1500Z" fill="#5A607A" stroke="${SC_INK}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="38" y="1180" width="44" height="70" rx="4" fill="#FFD84D" opacity=".7" stroke="${SC_INK}" stroke-width="4"/>` },
};
Object.assign(BG, { soi_side: () => parStatic("soi_side") }); // ซอยกลางคืนด้านข้าง (ภาพนิ่ง; ใส่ "track" ในฉากเพื่อให้เลื่อน)

// ======================================================================
// ตลาดลพบุรีตอนบ่าย มองด้านข้าง (market_side) — เพิ่ม 2026-12-07 (EP008)
// พื้นเท้าตัวละคร y 1400 (เหมือน soi_side) · หลังคาผ้าใบแผงตลอดแนว (ชั้นพื้น f 1) ขอบบนเรียบที่ y 900 = ROOF ให้ลิงนั่ง/วิ่งบนหลังคาได้
//   ลิงบนหลังคา: top = 900 − 1.469·w (w 200 -> y 606, w 240 -> y 547) · บนพื้น: top = 1400 − 1.469·w (w 260 -> y 1018)
// ชั้น: ฟ้าบ่ายอุ่น+ดวงอาทิตย์ (นิ่ง) · พระปรางค์สามยอด+ทิวไม้ไกล แบบเรียบไม่มีเส้นขอบ f .1 · ตึกแถวหลังตลาด f .45
//       · แผงผ้าใบ+โต๊ะผลไม้/ขนม+ทางเดิน f 1 · ตะกร้า/ชายผ้าใบฉากหน้า (ทับตัวละคร) f 1.5
// ======================================================================
const _MK = { G: 1400, ROOF: 900 };
function _mkSky() {
  return _sv(`<rect width="1080" height="1920" fill="#FFE3B3"/><rect y="0" width="1080" height="330" fill="#FFD9A0" opacity=".55"/>
    <circle cx="840" cy="230" r="170" fill="#FFF4D6" opacity=".35"/><circle cx="840" cy="230" r="110" fill="#FFF4D6" opacity=".45"/>
    <circle cx="840" cy="230" r="70" fill="#FFF1C2" stroke="${SC_INK}" stroke-width="6"/>
    <g fill="#FFF6E6" opacity=".9"><path d="M80 300 q30 -46 80 -26 q36 -40 86 -4 q46 -8 54 30Z"/><path d="M520 180 q24 -36 64 -20 q30 -30 70 0 q36 -4 40 24Z"/></g>`);
}
function _mkPrang(x, base, h, s = 1) { // ปรางค์ 1 องค์ แบบเรียบ (ฐานสี่เหลี่ยม -> เรือนธาตุ -> ยอดฝักข้าวโพดเป็นชั้นๆ -> ยอดนภศูล)
  const w = 120 * s, top = base - h, c = "#C79A86", d = "#B5877A", hl = "#D8B3A0";
  let o = `<rect x="${x - w / 2 - 14 * s}" y="${base - 70 * s}" width="${w + 28 * s}" height="${70 * s}" fill="${d}"/>
    <rect x="${x - w / 2}" y="${base - 210 * s}" width="${w}" height="${144 * s}" fill="${c}"/>
    <rect x="${x - 22 * s}" y="${base - 175 * s}" width="${44 * s}" height="${105 * s}" rx="${20 * s}" fill="#8E6A62"/>`;
  const sh = base - 210 * s, sp = sh - top - 30 * s; // ความสูงยอด
  o += `<path d="M${x - w / 2 - 4 * s} ${sh} C${x - w / 2 + 2 * s} ${sh - sp * .55} ${x - 24 * s} ${sh - sp * .95} ${x} ${top + 30 * s} C${x + 24 * s} ${sh - sp * .95} ${x + w / 2 - 2 * s} ${sh - sp * .55} ${x + w / 2 + 4 * s} ${sh}Z" fill="${c}"/>`;
  for (let k = 1; k < 6; k++) { const y = sh - sp * k / 6.3, hw = (w / 2 + 2 * s) * Math.pow(1 - k / 6.6, .7);
    o += `<path d="M${(x - hw).toFixed(1)} ${y.toFixed(1)} Q${x} ${(y - 9 * s).toFixed(1)} ${(x + hw).toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${d}" stroke-width="${5 * s}"/>`; }
  o += `<path d="M${x - w / 2 + 10 * s} ${sh - 10 * s} C${x - w / 2 + 14 * s} ${sh - sp * .5} ${x - 18 * s} ${sh - sp * .85} ${x - 6 * s} ${top + 40 * s}" fill="none" stroke="${hl}" stroke-width="${7 * s}" stroke-linecap="round" opacity=".7"/>
    <rect x="${x - 3 * s}" y="${top}" width="${6 * s}" height="${34 * s}" fill="${d}"/>`;
  return o;
}
function _mkFar() { // ทิวไม้ไกล + พระปรางค์สามยอด (ไกล แบบเรียบ ไม่มีเส้นขอบ) — ช่วงกว้าง 2600 (ปรางค์โผล่ครั้งเดียวต่อช่วง)
  let o = `<path d="M0 640 Q60 560 140 600 Q200 540 280 590 Q360 530 440 585 Q520 545 600 600 L600 900 H0Z" fill="#C9C79A" opacity=".8"/>
    <path d="M1300 630 Q1380 550 1460 600 Q1540 540 1640 590 Q1720 560 1800 610 Q1900 550 2000 600 Q2100 560 2200 610 Q2300 560 2400 600 Q2500 570 2600 620 L2600 900 H1300Z" fill="#C9C79A" opacity=".8"/>`;
  o += `<g opacity=".92"><rect x="700" y="560" width="520" height="340" fill="#B5877A"/>${_mkPrang(800, 610, 320, .8)}${_mkPrang(1120, 610, 320, .8)}${_mkPrang(960, 600, 400, .95)}</g>`;
  return o;
}
function _mkShop(x, k) { // ตึกแถวหลังตลาด 1 คูหา กว้าง 480 สีอุ่น — ป้ายไม่มียี่ห้อ
  const I = SC_INK, top = 560 + (k % 2) * 36, cols = ["#F3D9B1", "#E9C3A0", "#F6E3C4"], wall = cols[k % 3];
  const sign = ["ของฝาก", "ร้านยา", "ข้าวแกง"][k % 3];
  let o = `<rect x="${x}" y="${top}" width="480" height="${1300 - top}" fill="${wall}" stroke="${I}" stroke-width="8"/>
    <rect x="${x - 6}" y="${top - 24}" width="492" height="32" fill="${shade(wall, .85)}" stroke="${I}" stroke-width="7"/>`;
  for (const wx of [x + 50, x + 270]) o += `<rect x="${wx}" y="${top + 60}" width="160" height="140" fill="#8FB6C9" stroke="${I}" stroke-width="6"/>
      <path d="M${wx + 80} ${top + 60} V${top + 200}" stroke="${I}" stroke-width="5"/><rect x="${wx - 10}" y="${top + 196}" width="180" height="14" fill="${shade(wall, .8)}" stroke="${I}" stroke-width="4"/>
      <path d="M${wx + 10} ${top + 74} L${wx + 30} ${top + 74}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  o += `<rect x="${x + 110}" y="${top + 236}" width="260" height="62" rx="12" fill="${k % 3 === 1 ? "#7FD6C2" : "#FFF8EC"}" stroke="${I}" stroke-width="6"/>
    <text x="${x + 240}" y="${top + 281}" text-anchor="middle" font-family="NST" font-weight="900" font-size="40" fill="${k % 3 === 1 ? "#2B5A52" : "#B04A3A"}">${sign}</text>`;
  o += `<rect x="${x + 462}" y="${top + 10}" width="14" height="${1300 - top - 10}" fill="${shade(wall, .75)}" stroke="${I}" stroke-width="4"/>`;
  return o;
}
function _mkWires() { return `<path d="M0 470 Q720 560 1440 470 M0 500 Q720 600 1440 500" fill="none" stroke="${SC_INK}" stroke-width="5"/>`; }
const _MKFRUIT = { // ผลไม้/ขนมบนโต๊ะ (x กลาง, y บนโต๊ะ)
  mango: (x, y) => [[-26, 0], [0, -6], [26, 0], [-13, -22], [13, -22]].map(([a, b]) => `<ellipse cx="${x + a}" cy="${y + b - 12}" rx="15" ry="12" fill="#FFC93C" stroke="${SC_INK}" stroke-width="4"/>`).join(""),
  rambutan: (x, y) => [[-24, 0], [0, -4], [24, 0], [-12, -20], [12, -20]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b - 12}" r="13" fill="#E0474C" stroke="${SC_INK}" stroke-width="4" stroke-dasharray="3 3"/><circle cx="${x + a}" cy="${y + b - 12}" r="8" fill="#F06A5A"/>`).join(""),
  banana: (x, y) => `<path d="M${x - 40} ${y - 30} Q${x - 30} ${y + 2} ${x + 30} ${y - 6} Q${x + 42} ${y - 12} ${x + 40} ${y - 20} Q${x} ${y - 14} ${x - 30} ${y - 40}Z" fill="#FFE066" stroke="${SC_INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 34} ${y - 30} Q${x - 4} ${y - 10} ${x + 34} ${y - 14}" fill="none" stroke="${SC_INK}" stroke-width="3"/>`,
  melon: (x, y) => `<path d="M${x - 40} ${y - 4} A40 40 0 0 1 ${x + 40} ${y - 4}Z" fill="#E8505B" stroke="${SC_INK}" stroke-width="4"/><path d="M${x - 40} ${y - 4} H${x + 40}" stroke="#5FA35F" stroke-width="8"/><circle cx="${x - 12}" cy="${y - 20}" r="3" fill="${SC_INK}"/><circle cx="${x + 10}" cy="${y - 26}" r="3" fill="${SC_INK}"/>`,
  snacks: (x, y) => [[-28, 4, -8], [0, 0, 4], [28, 4, 10]].map(([a, b, r]) => (typeof snackBag === "function" ? snackBag(x + a, y + b - 64, .95, r) : "")).join(""),
};
const _basket = (x, y, w = 110) => `<path d="M${x - w / 2} ${y - 28} H${x + w / 2} L${x + w / 2 - 12} ${y + 10} H${x - w / 2 + 12}Z" fill="#C8955A" stroke="${SC_INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${x - w / 2 + 8} ${y - 14} H${x + w / 2 - 8} M${x - w / 2 + 14} ${y} H${x + w / 2 - 14}" stroke="#9E6E3E" stroke-width="4"/>`;
function _mkTarp(x0, x1, top, lip, cols) { // หลังคาผ้าใบ: ขอบบนเรียบ (เดินได้) + ชายผ้าหยักห้อยด้านหน้า + ลายทาง
  const I = SC_INK; let st = "";
  for (let x = x0, k = 0; x < x1; x += 70, k++) if (k % 2) st += `<rect x="${x}" y="${top}" width="${Math.min(70, x1 - x)}" height="${lip - top}" fill="${cols[1]}"/>`;
  let sc = `M${x0} ${lip}`; for (let x = x0; x < x1; x += 70) sc += ` Q${x + 35} ${lip + 34} ${Math.min(x + 70, x1)} ${lip}`;
  return `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${lip - top}" fill="${cols[0]}"/>${st}
    <path d="${sc} L${x1} ${lip} H${x0}Z" fill="${cols[0]}" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="${x0}" y="${top}" width="${x1 - x0}" height="${lip - top}" fill="none" stroke="${I}" stroke-width="7"/>
    <path d="M${x0 + 10} ${top + 10} H${x1 - 10}" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/>`;
}
function _mkGround() { // แผงผ้าใบต่อเนื่อง 2 แผง/ช่วง (ช่วงกว้าง 1400) + โต๊ะผลไม้/ขนม + พื้นตลาด
  const I = SC_INK, G = _MK.G, R = _MK.ROOF, W = 1400;
  let o = "";
  const stalls = [[0, ["#4F86B8", "#6FA0CC"], ["mango", "rambutan", "banana", "melon"], "ผลไม้"], [700, ["#F08A4B", "#FFF1D6"], ["snacks", "snacks", "mango", "snacks"], "ขนม"]];
  for (const [x0, cols, goods, label] of stalls) {
    o += `<rect x="${x0}" y="${R + 40}" width="700" height="${G - R - 40}" fill="#6E5848"/>
      <rect x="${x0 + 30}" y="${R + 70}" width="640" height="200" fill="#5E4A3E"/>`;
    for (let k = 0; k < 3; k++) o += `<path d="M${x0 + 130 + k * 220} ${R + 60} V${R + 120}" stroke="${I}" stroke-width="3"/><circle cx="${x0 + 130 + k * 220}" cy="${R + 130}" r="14" fill="#FFF1C2" stroke="${I}" stroke-width="4"/><circle cx="${x0 + 130 + k * 220}" cy="${R + 130}" r="34" fill="#FFF1C2" opacity=".18"/>`;
    // โต๊ะ: หน้าโต๊ะ y 1190–1210, ผ้าคลุมหน้าโต๊ะลงถึงพื้น
    o += `<rect x="${x0 + 50}" y="1190" width="600" height="24" rx="6" fill="#B9874F" stroke="${I}" stroke-width="6"/>
      <rect x="${x0 + 62}" y="1214" width="576" height="${G - 1214}" fill="${cols[0]}" opacity=".55" stroke="${I}" stroke-width="5"/>`;
    goods.forEach((g, k) => { const cx = x0 + 125 + k * 150; o += (g === "snacks" ? "" : _basket(cx, 1186)) + _MKFRUIT[g](cx, 1180 - (g === "snacks" ? -6 : 18)); });
    o += `<rect x="${x0 + 270}" y="1226" width="160" height="56" rx="8" fill="#FFF8EC" stroke="${I}" stroke-width="5" transform="rotate(-3 ${x0 + 350} 1254)"/>
      <text x="${x0 + 350}" y="1266" text-anchor="middle" font-family="NST" font-weight="900" font-size="36" fill="#B04A3A" transform="rotate(-3 ${x0 + 350} 1254)">${label}</text>`;
    o += `<rect x="${x0 + 26}" y="${R + 40}" width="16" height="${G - R - 30}" fill="#8A8F9E" stroke="${I}" stroke-width="5"/><rect x="${x0 + 658}" y="${R + 40}" width="16" height="${G - R - 30}" fill="#8A8F9E" stroke="${I}" stroke-width="5"/>`;
    o += _mkTarp(x0 - 4, x0 + 704, R, R + 56, cols);
  }
  // พื้นตลาด (ปูนอุ่น) + ร่องน้ำ + ทางเดินด้านล่าง
  o += `<rect x="0" y="${G - 4}" width="${W}" height="110" fill="#CDB89A"/>`;
  let j = ""; for (let x = 0; x < W; x += 140) j += `M${x} ${G} L${x - 18} ${G + 106} `;
  o += `<path d="${j}M0 ${G + 52} H${W}" stroke="#B49E80" stroke-width="5"/>
    <path d="M0 ${G + 106} H${W}" stroke="${I}" stroke-width="7"/><rect x="0" y="${G + 110}" width="${W}" height="${1920 - G - 110}" fill="#9C8670"/>
    <path d="M0 ${G + 106} H${W}" stroke="${I}" stroke-width="7"/>
    <path d="M200 1640 q40 -6 90 2 M900 1780 q50 -8 110 0 M560 1860 q30 -5 70 1" stroke="#8A735E" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M520 ${G + 4} q-8 -30 0 -44 M534 ${G + 4} q4 -36 18 -48" fill="none" stroke="#5E7A4A" stroke-width="7" stroke-linecap="round"/>`;
  return o;
}
function _mkFront() { // ฉากหน้า (ทับตัวละคร) ช่วงกว้าง 2400: ตะกร้าซ้อน + กระสอบที่ขอบล่าง, ชายผ้าใบห้อยขอบบน — ไม่บังกลางจอนาน
  const I = SC_INK;
  return `<g stroke="${I}" stroke-width="7" stroke-linejoin="round">
    <path d="M-40 1940 L-24 1760 H170 L186 1940Z" fill="#B07A44"/><path d="M-20 1810 H174 M-24 1870 H178" stroke="#8A5A30" stroke-width="6"/>
    <path d="M-10 1760 L6 1660 H136 L152 1760Z" fill="#C8955A"/>
    <path d="M1500 1940 Q1480 1720 1600 1700 Q1720 1690 1720 1940Z" fill="#D9C7A0"/><path d="M1560 1720 q40 -30 90 -6" fill="none"/>
    <path d="M900 -10 H1300 V70 Q1250 110 1200 70 Q1150 110 1100 70 Q1050 110 1000 70 Q950 110 900 70Z" fill="#E8505B"/>
    <path d="M1000 -10 V80 M1100 -10 V80 M1200 -10 V80" stroke="#FFF1D6" stroke-width="18"/></g>`;
}
PAR.market_side = {
  sky: _mkSky,
  layers: [
    { f: .1, w: 2600, tile: _mkFar },
    { f: .45, w: 1440, tile: () => _mkShop(0, 0) + _mkShop(480, 1) + _mkShop(960, 2) + _mkWires() },
    { f: 1, w: 1400, tile: _mkGround },
    { f: 1.5, w: 2400, tile: _mkFront, front: true },
  ],
  over: () => _sv(`<path fill-rule="evenodd" d="M0 0 H1080 V1920 H0Z M540 260 A780 1080 0 1 0 540.1 260Z" fill="#5A3A1A" opacity=".07"/>`),
};
Object.assign(BG, { market_side: () => parStatic("market_side") }); // ตลาดบ่ายด้านข้าง (ภาพนิ่ง; ใส่ "track" ในฉากเพื่อให้เลื่อน)

// ---------- พร็อพตลาด (EP008) ----------
// fruit_stall: แผงผลไม้ตั้งเดี่ยว หลังคาผ้าใบส้มขาว (ขอบบนเรียบ = ลิงขึ้นได้: y_หลังคา = y + 0.04·w) โต๊ะ+ผ้าคลุม (front:true = ลอด/หลบหลังโต๊ะ)
// umbrella: ร่มตลาดใหญ่ลายแดงขาว เอียงเข้าหากล้องเหมือนโล่ + ตะกร้าที่ฐาน (front:true = มุดหลบหลังร่ม)
// snack_bag: ถุงขนมใสมีประกาย (ตัวเดียวกับ hold:"bag")
Object.assign(PROPS, {
  fruit_stall: { w: 560, h: 620, svg: () => { const I = SC_INK; let o = "";
    o += `<rect x="36" y="60" width="16" height="560" fill="#8A8F9E" stroke="${I}" stroke-width="5"/><rect x="508" y="60" width="16" height="560" fill="#8A8F9E" stroke="${I}" stroke-width="5"/>`;
    o += _mkTarp(10, 550, 22, 84, ["#F08A4B", "#FFF1D6"]);
    o += `<rect x="20" y="380" width="520" height="26" rx="6" fill="#B9874F" stroke="${I}" stroke-width="6"/>
      <rect x="32" y="406" width="496" height="214" fill="#7FD6C2" stroke="${I}" stroke-width="6"/>
      <path d="M32 440 H528" stroke="#5FB3A0" stroke-width="8"/><path d="M60 470 Q90 520 70 600 M480 470 Q450 520 470 600" fill="none" stroke="#5FB3A0" stroke-width="6" opacity=".7"/>`;
    ["mango", "rambutan", "banana", "melon"].forEach((g, k) => { const cx = 92 + k * 125; o += _basket(cx, 376) + _MKFRUIT[g](cx, 358); });
    o += `<rect x="200" y="488" width="160" height="58" rx="8" fill="#FFF8EC" stroke="${I}" stroke-width="5"/><text x="280" y="530" text-anchor="middle" font-family="NST" font-weight="900" font-size="38" fill="#B04A3A">ผลไม้</text>`;
    return o; } },
  umbrella: { w: 520, h: 860, svg: () => { const I = SC_INK, cx = 250, cy = 330; let seg = "";
    for (let k = 0; k < 8; k++) { const a0 = k * Math.PI / 4, a1 = (k + 1) * Math.PI / 4;
      seg += `<path d="M0 0 L${(240 * Math.cos(a0)).toFixed(1)} ${(200 * Math.sin(a0)).toFixed(1)} Q${(262 * Math.cos((a0 + a1) / 2)).toFixed(1)} ${(220 * Math.sin((a0 + a1) / 2)).toFixed(1)} ${(240 * Math.cos(a1)).toFixed(1)} ${(200 * Math.sin(a1)).toFixed(1)}Z" fill="${k % 2 ? "#FFF1D6" : "#E8505B"}" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>`; }
    return `<path d="M${cx + 6} ${cy} L262 860" stroke="${I}" stroke-width="18" stroke-linecap="round"/><path d="M${cx + 6} ${cy} L262 860" stroke="#C9CED8" stroke-width="8" stroke-linecap="round"/>
      <g transform="translate(${cx} ${cy}) rotate(-14)">${seg}<circle r="18" fill="#FFD84D" stroke="${I}" stroke-width="6"/></g>
      <path d="M150 860 L170 740 H360 L380 860Z" fill="#C8955A" stroke="${I}" stroke-width="7" stroke-linejoin="round"/><path d="M160 800 H370" stroke="#9E6E3E" stroke-width="6"/>
      <g>${_MKFRUIT.mango(265, 742)}</g>`; } },
  snack_bag: { w: 120, h: 170, svg: () => snackBag(60, 22, 2, 0, true) },
});
