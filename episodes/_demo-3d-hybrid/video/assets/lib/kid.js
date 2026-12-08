
function pushArm(p){
  const lerp=(a,b)=>a+(b-a)*p;
  const s=[194,248], c=[lerp(210,226),lerp(280,214)], e=[lerp(204,154),lerp(302,182)];
  const d=`M${s[0]} ${s[1]} Q${c[0]} ${c[1]} ${e[0]} ${e[1]}`;
  let o=`<path d="${d}" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${HOOD}" stroke-width="13" stroke-linecap="round"/>`;
  const fp=Math.max(0,(p-0.5)/0.5); // finger extends late
  if(fp>0){const fx=e[0]-3, fy=e[1]-6, tx=fx-2, ty=fy-30*fp;
    o+=`<path d="M${fx} ${fy} L${tx} ${ty}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${fx} ${fy} L${tx} ${ty}" stroke="${SKIN}" stroke-width="5.5" stroke-linecap="round"/>`;}
  o+=`<ellipse cx="${e[0]}" cy="${e[1]}" rx="12" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="4.5"/>`;
  return o;
}

const INK="#2B2B2B", CHEEK="#FF9AA2", YEL="#FFD84D";
// สีที่เปลี่ยนได้ต่อตัวละคร (ค่าเริ่มต้น = น้องสงสัย) — kid() ตั้งค่าชั่วคราวระหว่างวาด
let SKIN="#FFE0C2", HAIR="#2B2B2B", HOOD="#FF8C69", HOODD="#E0704F", ARMC="", MANQ=false;
const SKINS={nong:"#FFE0C2", light:"#FBE6D3", tan:"#E2A874", dark:"#A8704A", ghost:"#E4E6EE"};
function shade(hex,f){const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return "#"+c.map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,"0")).join("");}
// ทรงผม (ด้านหน้า, ด้านหลัง) — "nong" คือทรงของน้องสงสัย
const HAIRS={
  nong:{front:'M62 150 C52 72 102 46 150 46 C200 46 250 72 238 150 C230 130 222 116 210 106 C202 122 186 124 172 112 C160 128 132 126 120 112 C108 126 86 132 62 150Z'},
  short:{front:'M64 140 C58 76 104 50 150 50 C198 50 244 76 236 140 C222 112 196 96 170 94 C150 104 120 104 100 96 C86 104 72 118 64 140Z'},
  spiky:{front:'M62 142 L70 92 L92 102 L100 58 L126 84 L150 44 L172 84 L200 58 L208 102 L230 92 L238 142 C220 118 196 104 150 104 C104 104 80 118 62 142Z'},
  long:{front:'M60 160 C52 76 102 48 150 48 C200 48 250 76 240 160 C228 120 206 100 182 92 C168 112 140 118 112 108 C92 116 72 132 60 160Z',
        back:'M60 150 C40 210 52 262 70 290 L118 280 L150 240 L182 280 L230 290 C248 262 260 210 240 150Z'},
  bun:{front:'M62 148 C54 76 104 50 150 50 C198 50 248 76 238 148 C222 112 190 98 150 98 C110 98 78 112 62 148Z',
       top:'<circle cx="150" cy="40" r="30"/>'},
  bald:{front:''}
};

const EY=152, L=118, R=182;
function star(x,y){let p="";for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,r=i%2?9:22;p+=`${x+r*Math.cos(a)},${y+r*Math.sin(a)} `}return `<polygon points="${p}" fill="${YEL}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`}
// ตาหุ่นโชว์ (mannequin): ตาวาดแบบหุ่น ขอบอัลมอนด์ขาว ม่านตาเทาเข้ม ไม่มีประกาย — "side" = เหลือบไปทางอื่น, "norm" = จ้องตรงมาที่คนดู
function mqEyes(t){
  const dx=t==="side"?-9:t==="up"?0:0, dy=t==="side"?-1:t==="up"?-5:0;
  return [L,R].map(x=>`<path d="M${x-19} ${EY} Q${x} ${EY-15} ${x+19} ${EY} Q${x} ${EY+13} ${x-19} ${EY}Z" fill="#FBF8F2" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`
    +`<circle cx="${x+dx}" cy="${EY+dy}" r="${t==="norm"?8.5:7.5}" fill="#3A3F52"/><circle cx="${x+dx}" cy="${EY+dy}" r="3.5" fill="${INK}"/>`
    +`<path d="M${x-21} ${EY-6} Q${x} ${EY-21} ${x+21} ${EY-6}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`).join("");
}
function eyes(t){
  if(MANQ&&["norm","side","up","creepy"].includes(t)) return mqEyes(t==="creepy"?"norm":t);
  const dot=(x,dx=0,dy=0)=>`<ellipse cx="${x+dx}" cy="${EY+dy}" rx="11" ry="14" fill="${INK}"/><circle cx="${x+dx+4}" cy="${EY+dy-5}" r="4" fill="#fff"/>`;
  const arc=(x,up=true)=>`<path d="M${x-14} ${EY+(up?4:-2)} Q${x} ${EY+(up?-12:10)} ${x+14} ${EY+(up?4:-2)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  switch(t){
    case "up": return dot(L,3,-5)+dot(R,3,-5);
    case "smug": return `<path d="M104 152 L132 152" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`+`<path d="M168 154 Q182 146 196 154" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    case "shock": return `<circle cx="${L}" cy="${EY}" r="17" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="${R}" cy="${EY}" r="17" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="${L}" cy="${EY}" r="5" fill="${INK}"/><circle cx="${R}" cy="${EY}" r="5" fill="${INK}"/>`;
    case "spark": return star(L,EY)+star(R,EY);
    case "laugh": return arc(L)+arc(R);
    case "side": return `<path d="M104 136 L132 136 M168 136 L196 136" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`+dot(L,-6,-8).replace(/ry="14"/g,'ry="8"')+dot(R,-6,-8).replace(/ry="14"/g,'ry="8"');
    case "wink": return dot(L)+`<path d="M168 148 L194 154 L168 160" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "cool": return [L,R].map(x=>`<path d="M${x-13} ${EY} Q${x} ${EY+20} ${x+13} ${EY}Z" fill="${INK}"/><circle cx="${x+5}" cy="${EY+5}" r="3" fill="#fff"/><path d="M${x-15} ${EY} L${x+15} ${EY-1}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`).join("");
    case "sad": return dot(L,0,3)+dot(R,0,3);
    case "sleep": return eyes("blink");
    case "creepy": return [L,R].map(x=>`<circle cx="${x}" cy="${EY}" r="15" fill="${INK}"/>`).join("");
    case "none": return "";
    case "blink": return arc(L,false)+arc(R,false); // ตาปิด (กะพริบ) วาดใต้ชั้นแว่นตามลำดับเดิม
    default: return dot(L)+dot(R);
  }
}

function glasses(t,dy=0,glint=0){
  if(t==="none") return "";
  if(dy||glint){const inner=glasses(t);const gl=glint?`<g transform="translate(${R+12} ${EY-14}) scale(${glint})"><path d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5Z" fill="#fff" stroke="${INK}" stroke-width="3"/></g>`:"";return `<g transform="translate(0 ${dy})">${inner}</g>`+gl;}
  const lens=(x)=>{
    const fill = t==="glare" ? `fill="#fff" fill-opacity=".97"` : `fill="#BDE6FF" fill-opacity=".18"`;
    let shine = t==="glare"
      ? `<path d="M${x-14} ${EY+6} L${x+4} ${EY-14} M${x-4} ${EY+12} L${x+14} ${EY-6}" stroke="#9ED8FF" stroke-width="5" stroke-linecap="round"/>`
      : `<path d="M${x-14} ${EY-6} Q${x-10} ${EY-14} ${x-2} ${EY-16}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;
    return `<circle cx="${x}" cy="${EY}" r="25" ${fill} stroke="${INK}" stroke-width="6.5"/>`+shine;
  };
  const g=`${lens(L)}${lens(R)}
    <path d="M143 ${EY-3} Q150 ${EY-9} 157 ${EY-3}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M93 ${EY-4} L64 ${EY+2} M207 ${EY-4} L236 ${EY+2}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  if(t==="askew") return `<g transform="rotate(-12 150 ${EY}) translate(0 6)">${g}</g>`;
  if(t==="down") return `<g transform="translate(150 182) scale(.78) translate(-150 -152)">${g}</g>`;
  return g;
}
function brows(t){
  const b=d=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  switch(t){
    case "smug": return b("M104 126 L130 130")+b("M168 122 Q182 112 198 120");
    case "up": return b("M104 124 Q117 118 130 124")+b("M170 124 Q183 118 196 124");
    case "shock": return b("M102 120 Q117 112 132 120")+b("M168 120 Q183 112 198 120");
    case "worry": return b("M104 128 L130 122")+b("M170 122 L196 128");
    case "cool": return b("M104 132 L130 131")+b("M168 126 Q183 118 198 126");
    case "none": return "";
    default: return b("M104 128 L130 126")+b("M170 124 L196 130");
  }
}
function mouth(t){
  switch(t){
    case "none": return "";
    case "o": return `<ellipse cx="150" cy="192" rx="7" ry="8" fill="${INK}"/>`;
    case "smirk": return `<path d="M136 190 Q156 200 168 184" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    case "shock": return `<ellipse cx="150" cy="196" rx="13" ry="16" fill="${INK}"/><ellipse cx="150" cy="205" rx="7" ry="5" fill="#FF7B8A"/>`;
    case "grin": return `<path d="M128 184 Q150 220 172 184 Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M139 201 Q150 210 161 201" fill="#FF7B8A"/>`;
    case "tongue": return `<path d="M134 188 Q150 198 166 188" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M146 192 Q147 210 156 209 Q164 206 161 191" fill="#FF7B8A" stroke="${INK}" stroke-width="4"/>`;
    case "flatlow": return `<path d="M142 212 L160 210" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    case "flat": return `<path d="M140 192 L162 190" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    case "wobble": return `<path d="M136 194 q5 -6 10 0 t10 0 t10 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    default: return `<path d="M138 188 Q150 198 162 188" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  }
}
function ahoge(t){
  if(t==="none") return "";
  const p=d=>`<path d="${d}" fill="none" stroke="${HAIR}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(t==="!") return p("M150 48 L150 2")+`<circle cx="150" cy="-14" r="7" fill="${YEL}" stroke="${INK}" stroke-width="4"/>`;
  if(t==="zig") return p("M150 48 L138 30 L160 18 L142 0 L164 -14");
  if(t==="droop") return p("M150 48 C150 30 120 22 104 38 C96 46 102 58 112 56");
  if(t==="heart") return p("M150 48 L150 30")+`<path d="M150 28 C130 10 132 -8 150 2 C168 -8 170 10 150 28Z" fill="#FF7B8A" stroke="${INK}" stroke-width="4"/>`;
  return p("M128 18 C126 -12 178 -14 178 14 C178 34 152 32 152 48");
}
function arms(t){
  const sleeve=d=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${ARMC||HOOD}" stroke-width="13" stroke-linecap="round"/>`;
  const hand=(x,y)=>`<circle cx="${x}" cy="${y}" r="11" fill="${SKIN}" stroke="${INK}" stroke-width="4.5"/>`;
  const Ls=[106,248], Rs=[194,248];
  const arm=(s,c,e)=>sleeve(`M${s[0]} ${s[1]} Q${c[0]} ${c[1]} ${e[0]} ${e[1]}`)+hand(e[0],e[1]+ (e[1]>s[1]?6:-6));
  switch(t){
    case "chin": return arm(Ls,[86,280],[96,300])+arm(Rs,[230,250],[176,212]);
    case "up": return arm(Ls,[70,220],[66,180])+arm(Rs,[230,220],[234,180]);
    case "point": return arm(Ls,[86,280],[96,300])+arm(Rs,[236,240],[258,210]);
    case "belly": return arm(Ls,[100,290],[132,282])+arm(Rs,[200,290],[168,282]);
    case "shrug": return arm(Ls,[76,262],[66,236])+arm(Rs,[224,262],[234,236]);
    case "left": return arm(Ls,[90,280],[96,302]);
    case "cover": return arm(Ls,[90,220],[122,196])+arm(Rs,[210,220],[178,196]);
    case "raise": return arm(Ls,[90,280],[96,302])+arm(Rs,[230,220],[234,180]);   // ยกมือขวาข้างเดียว (ชูถุง)
    case "raise_l": return arm(Ls,[70,220],[66,180])+arm(Rs,[210,280],[204,302]); // ยกมือซ้ายข้างเดียว
    default: return arm(Ls,[90,280],[96,302])+arm(Rs,[210,280],[204,302]);
  }
}
// ===================== ของถือ (hold) — เพิ่ม 2026-12-07 (EP008) =====================
// hold: "bag" = ถือถุงขนมใส (ในมือ — แกว่งตามก้าวเมื่อเดิน/วิ่ง; arm "belly"/"cover" = กอดถุงไว้หน้าท้อง)
//       "shirt" = ยัดถุงไว้ในเสื้อ (ท้องป่อง) · "shirt_peek" = ท้องป่อง + ชายถุงโผล่ใต้ชายเสื้อ
// glow: true = ถุงมีประกาย (วงแสงเหลือง + ดาววิบ) · ค่าเริ่มต้นไม่มี hold -> ภาพเดิมทุกตัวอักษร
// ถุงมี class "kbag" (build.py ใช้หาตำแหน่งถุงบนจอให้ลิงหันหัวตาม "watch")
const HANDS={chin:{L:[96,306],R:[176,206]},up:{L:[66,174],R:[234,174]},point:{L:[96,306],R:[258,204]},belly:{L:[132,288],R:[168,288]},
  shrug:{L:[66,230],R:[234,230]},left:{L:[96,308]},cover:{L:[122,190],R:[178,190]},raise:{L:[96,308],R:[234,174]},raise_l:{L:[66,174],R:[204,308]},
  down:{L:[96,308],R:[204,308]}};
function bagSide(arm){ // มือที่ถือถุง: มือที่ยกขึ้น / มือที่ว่าง
  if(arm==="belly"||arm==="cover") return "hug";
  if(arm==="chin"||arm==="point"||arm==="left"||arm==="raise_l") return "L";
  return "R";
}
function _spark(x,y,r){return `<path d="M${x} ${y-r} Q${x+r*.18} ${y-r*.18} ${x+r} ${y} Q${x+r*.18} ${y+r*.18} ${x} ${y+r} Q${x-r*.18} ${y+r*.18} ${x-r} ${y} Q${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="${YEL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;}
// ถุงขนมใส: จุดหมุน = กลางขอบบน (x,y) · กว้าง 48 สูง 62 ที่ s=1 · ไม่มียี่ห้อ
function snackBag(x,y,s=1,rot=0,glow=false){
  const I=INK;
  return `<g class="kbag" transform="translate(${_f1(x)} ${_f1(y)}) rotate(${_f1(rot)}) scale(${s})">`
   +(glow?`<circle cx="0" cy="32" r="50" fill="${YEL}" opacity=".28"/><circle cx="0" cy="32" r="36" fill="${YEL}" opacity=".22"/>`:"")
   +`<path d="M-22 6 L22 6 Q27 34 23 60 Q0 65 -23 60 Q-27 34 -22 6Z" fill="#E4F4FF" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>
   <g stroke="${I}" stroke-width="2.5"><circle cx="-10" cy="47" r="7" fill="#FFC24D"/><circle cx="7" cy="52" r="6" fill="#F29A4A"/><circle cx="12" cy="40" r="6" fill="#FFC24D"/><circle cx="-13" cy="56" r="4.5" fill="#F29A4A"/></g>
   <rect x="-17" y="14" width="34" height="16" rx="5" fill="${YEL}" stroke="${I}" stroke-width="3"/><circle cx="-7" cy="22" r="4" fill="#E23B3B"/><path d="M0 19 H11 M0 25 H8" stroke="${I}" stroke-width="2.5" stroke-linecap="round"/>
   <path d="M-24 -3 H24 V8 L20 5 L16 8 L12 5 L8 8 L4 5 L0 8 L-4 5 L-8 8 L-12 5 L-16 8 L-20 5 L-24 8Z" fill="#E0704F" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>
   <path d="M-15 34 L-16 56" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`
   +(glow?_spark(32,0,11)+_spark(-33,22,8)+_spark(28,58,7):"")+`</g>`;
}
// ถุงในมือ: วาดถุงห้อยจากมือ แล้ววาดมือทับ (ให้ดูเหมือนกำปากถุง)
function bagInHand(h,rot,glow){return snackBag(h[0],h[1]+3,1,rot,glow)+`<circle cx="${_f1(h[0])}" cy="${_f1(h[1])}" r="11" fill="${SKIN}" stroke="${INK}" stroke-width="4.5"/>`;}
// ท้องป่อง (ถุงอยู่ในเสื้อ) — d = ทิศหัน (0 = หน้าตรง) · peek = ชายถุงโผล่ใต้ชายเสื้อ (วาดก่อนท้อง ให้ท้องบังครึ่งบน)
function shirtBag(d,peek,glow){
  const cx=150+d*12, I=INK;
  let o=peek?snackBag(cx+(d||1)*24,298,.85,(d||1)*-26,glow):"";
  o+=`<ellipse cx="${cx}" cy="294" rx="${d?50:57}" ry="31" fill="${HOOD}" stroke="${I}" stroke-width="6"/>
   <path d="M${cx-30} 283 Q${cx-8} 274 ${cx+6} 286 M${cx+8} 300 Q${cx+24} 292 ${cx+34} 302" fill="none" stroke="${HOODD}" stroke-width="5" stroke-linecap="round"/>
   <path d="M${cx-34} 290 Q${cx-30} 272 ${cx-14} 268" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>`;
  return o;
}

// หมวก (วาดทับผม หลังวาดหน้า) — hat: "none" | "guard" (แก๊ปยาม) | "helmet" (หมวกนิรภัยเหลือง)
// lamp: true = ไฟคาดหัว + ลำแสงจางๆ ชี้ขึ้นข้างบน (svg ล้นกรอบได้), "lens" = ไฟติดอยู่แต่ไม่มีลำแสง (build.py ใช้กับชั้นกะพริบตา)
// hatTilt: องศา เอียงหมวก (เช่น 8 = หมวกยามปลอมใส่ไม่เข้าที่)
function hatSvg(t,lamp,tilt){
  let o="";
  if(t==="guard"){
    o=`<path d="M46 30 Q150 56 254 30 L228 84 Q150 96 72 84Z" fill="#24345C" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <ellipse cx="150" cy="28" rx="106" ry="24" fill="#2E4170" stroke="${INK}" stroke-width="6"/>
    <path d="M72 82 Q150 94 228 82 L230 100 Q150 112 70 100Z" fill="#171A26" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M80 90 Q150 101 220 90" fill="none" stroke="${YEL}" stroke-width="4" stroke-linecap="round"/>
    <path d="M70 99 Q150 114 230 99 Q240 110 224 120 Q150 134 76 120 Q60 110 70 99Z" fill="#12141C" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M96 112 Q130 120 160 119" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>
    <path d="M150 38 L172 46 Q172 70 150 80 Q128 70 128 46Z" fill="${YEL}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M150 49 l3.5 7.5 8 .8 -6 5.4 1.8 8 -7.3 -4.2 -7.3 4.2 1.8 -8 -6 -5.4 8 -.8Z" fill="#E0704F"/>`;
  } else if(t==="helmet"){
    o=`<path d="M62 96 C56 30 102 2 150 2 C198 2 244 30 238 96Z" fill="${YEL}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M134 6 Q150 0 166 6 L162 92 H138Z" fill="#F0C02E" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M86 50 Q96 24 122 14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>
    <path d="M38 92 Q150 72 262 92 Q270 106 252 110 Q150 94 48 110 Q30 106 38 92Z" fill="${YEL}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  if(lamp){
    const ly=t==="helmet"?50:t==="guard"?58:64;
    if(lamp!=="lens") o+=`<path d="M141 ${ly} L159 ${ly} L214 -420 L96 -420Z" fill="#FFF3C4" opacity=".2"/>`;
    o+=`${t==="helmet"?"":`<path d="M64 ${ly+6} Q150 ${ly-14} 236 ${ly+6}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>`}
    <circle cx="150" cy="${ly}" r="${lamp==="lens"?24:32}" fill="#FFF3C4" opacity=".35"/>
    <rect x="124" y="${ly-18}" width="52" height="36" rx="11" fill="#3A3F52" stroke="${INK}" stroke-width="5"/>
    <circle cx="150" cy="${ly}" r="12" fill="#FFF8DC" stroke="${INK}" stroke-width="4"/><circle cx="146" cy="${ly-4}" r="4" fill="#fff"/>`;
  }
  return tilt?`<g transform="rotate(${tilt} 150 90)">${o}</g>`:o;
}
// เงาคน (silhouette): ทั้งตัวสีเข้มทึบ ไม่มีหน้า + ขอบแสงจางๆ (rim light) รอบรูปทรง ให้เห็นบนฉากมืด
// ทำด้วย SVG filter: ขยายขอบ alpha 5px แล้วระบายสีฟ้าอมม่วงจาง วางใต้ตัว (เงาพื้นอยู่นอก filter)
function silWrap(svg,col){
  svg=svg.split(INK).join(col).replace(/<ellipse cx="120" cy="80" rx="22" ry="10" fill="#fff" opacity=".35"\/>/,"");
  return svg.replace(/<g transform="rotate\(([^)]*)\)">\s*<ellipse cx="150" cy="344" rx="([\d.]+)" ry="8" fill="#0002"\/>/,
    (m,r,rx)=>`<defs><filter id="kidSilRim" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/>`
      +`<feFlood flood-color="#A9B4E8" flood-opacity=".75"/><feComposite in2="d" operator="in" result="rim"/><feGaussianBlur in="rim" stdDeviation="2.2" result="rb"/>`
      +`<feMerge><feMergeNode in="rb"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`
      +`<g transform="rotate(${r})"><ellipse cx="150" cy="344" rx="${rx}" ry="8" fill="#0005"/><g filter="url(#kidSilRim)">`)
    .replace(/<\/g><\/svg>$/,"</g></g></svg>");
}
function kid(o={}){
  if(o.gait||o.turn||o.back||o.sweat) return kidMotion(o);
  return kidStill(o);
}
function kidStill({gdy=0,glint=0,push=0,gl="norm",eye="norm",brow="norm",mo="smile",ah="?",arm="down",extra="",tilt=0,front=false,
             skin="nong",hair="nong",hairColor="#2B2B2B",top="#FF8C69",pocket=true,strings=true,hat="none",hatTilt=0,lamp=false,mannequin=false,silhouette=false,
             hold="",glow=false}={}){
  if(mannequin||silhouette){ah="none";gl="none";pocket=false;strings=false;hair="bald";}
  if(silhouette){eye="none";brow="none";mo="none";}
  // ตั้งค่าสีของตัวละครนี้ชั่วคราว (arms/pushArm ใช้ตัวแปรเดียวกัน)
  const saved=[SKIN,HAIR,HOOD,HOODD,ARMC,MANQ];
  if(mannequin&&skin==="nong") skin="#EDE4D3";
  if(silhouette){skin=typeof silhouette==="string"?silhouette:"#0E1020";top=skin;}
  MANQ=!!mannequin; ARMC=mannequin?(SKINS[skin]||skin):"";
  SKIN=SKINS[skin]||skin; HAIR=hairColor; HOOD=top; HOODD=(top==="#FF8C69")?"#E0704F":shade(top,.86);
  const H=HAIRS[hair]||HAIRS.nong, ghost=skin==="ghost"||mannequin||silhouette;
  const hairBack=H.back?`<path d="${H.back}" fill="${HAIR}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`:"";
  const hairTop=H.top?`<g fill="${HAIR}" stroke="${INK}" stroke-width="6">${H.top}</g>`:"";
  const hairFront=H.front?`<path d="${H.front}" fill="${HAIR}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`:"";
  const shine=(hair==="bald")?`<ellipse cx="120" cy="80" rx="22" ry="10" fill="#fff" opacity=".35"/>`:`<path d="M104 64 Q122 54 140 56" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35"/>`;
  const head=`
   ${hairTop}
   <circle cx="150" cy="140" r="90" fill="${SKIN}" stroke="${INK}" stroke-width="7"/>
   ${hairFront}
   ${shine}
   <ellipse cx="60" cy="160" rx="10" ry="16" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
   <ellipse cx="240" cy="160" rx="10" ry="16" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
   ${eyes(eye)}${glasses(gl,gdy,glint)}<g transform="translate(0 -9)">${brows(brow)}</g>${mouth(mo)}
   ${ghost?"":`<ellipse cx="96" cy="178" rx="13" ry="7" fill="${CHEEK}" opacity=".75"/><ellipse cx="204" cy="178" rx="13" ry="7" fill="${CHEEK}" opacity=".75"/>`}`;
  const legs=mannequin
   ?`<path d="M100 338 Q150 326 200 338 Q200 350 150 352 Q100 350 100 338Z" fill="#8A8F9E" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
   <rect x="143" y="306" width="14" height="36" fill="#B8BDC9" stroke="${INK}" stroke-width="5"/>`
   :`<path d="M128 318 L126 340 L110 340 M172 318 L174 340 L190 340" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const neck=mannequin?`<path d="M134 196 V246 Q150 252 166 246 V196Z" fill="${SKIN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
   <path d="M134 232 Q150 240 166 232" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`:"";
  const joints=mannequin?[[106,248],[194,248]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="${SKIN}" stroke="${INK}" stroke-width="5"/><path d="M${x-9} ${y+2} Q${x} ${y+9} ${x+9} ${y+2}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>`).join(""):"";
  const body=`
   ${legs}
   <path d="M104 245 Q150 222 196 245 L204 312 Q150 328 96 312Z" fill="${HOOD}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
   ${pocket?`<path d="M122 290 Q150 298 178 290 L176 306 Q150 312 124 306Z" fill="${HOODD}" stroke="${INK}" stroke-width="4"/>`:""}
   ${strings?`<path d="M138 236 L136 262 M162 236 L164 262" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`:""}`;
  let holdUnder="", holdHand="";
  if(hold==="shirt"||hold==="shirt_peek") holdUnder=shirtBag(0,hold==="shirt_peek",glow);
  else if(hold==="bag"){const sd=bagSide(push?"left":arm);
    if(sd==="hug") holdUnder=snackBag(150,262,1,0,glow); else holdHand=bagInHand((HANDS[arm]||HANDS.down)[sd]||HANDS.down.L,0,glow);}
  const out=`<svg viewBox="20 -40 260 400"${lamp===true?' style="overflow:visible"':""}><g transform="rotate(${tilt} 150 220)">
   <ellipse cx="150" cy="344" rx="66" ry="8" fill="#0002"/>
   ${hairBack}${body}${holdUnder}${front?"":arms(arm)+joints+holdHand}${neck}${ahoge(ah)}${mannequin?`<g transform="translate(0 -16)">${head}</g>`:head}${(hat!=="none"||lamp)?hatSvg(hat,lamp,hatTilt):""}${front?arms(arm)+joints+holdHand:""}${push?pushArm(push):""}${extra}</g></svg>`;
  [SKIN,HAIR,HOOD,HOODD,ARMC,MANQ]=saved;
  if(silhouette) return silWrap(out,SKINS[skin]||skin);
  return out;
}

// ===================== ท่าเคลื่อนไหว (motion) — เพิ่ม 2026-12-07 =====================
// kid({gait, phase, dir, turn, back, sweat, pant}) วาด "ภาพหนึ่งเฟรม" ของท่าเดิน/วิ่ง/ยืนหายใจ ที่จังหวะ phase (0..1 = หนึ่งรอบ)
// ค่าเริ่มต้น (ไม่ใส่ gait/turn/back/sweat) = kidStill() เดิมทุกตัวอักษร -> ภาพตอนเก่าไม่เปลี่ยน
// ขาเป็น 2 ท่อน (ต้นขา/หน้าแข้ง) งอเข่าด้วย IK เท้าแตะพื้นจริงช่วงยืน · แขน 2 ท่อน (ต้นแขน/แขนท่อนล่าง) งอศอก
// ตัวโยกขึ้นลง + squash/stretch · หัว/ผมชี้/เชือกฮู้ดเด้งตามหลัง (follow-through) · ฝุ่นที่เท้าตอนวิ่ง · เงาหดตอนลอย
const GAIT={ // P = วินาที/รอบ (build.py/scenes.js ใช้ค่านี้) S = ครึ่งก้าว lift = ยกเท้า bob = ตัวโยก duty = สัดส่วนเท้าแตะพื้น
  idle:    {P:2.6, S:0,  lift:0,  bob:0,   duty:1,   low:0,  lean:0,  arm:0,   bend:0,    sq:.014},
  walk:    {P:.9,  S:21, lift:14, bob:6.5, duty:.58, low:1,  rise:10, lean:6,  arm:1.0, bend:.5,   sq:.045},
  run:     {P:.5,  S:28, lift:22, bob:9,   duty:.36, low:4,  rise:14, lean:15, arm:1.0, bend:1.6,  sq:.06},
  sneak:   {P:1.3, S:12, lift:14, bob:2.5, duty:.62, low:10, rise:6,  lean:9,  arm:0,   bend:0,    sq:.02},
  backstep:{P:1.05,S:12, lift:9,  bob:3,   duty:.6,  low:2,  rise:5,  lean:-5, arm:.4,  bend:.3,   sq:.025},
  crouch:  {P:1.7, S:0,  lift:0,  bob:0,   duty:1,   low:17, lean:4,  arm:0,   bend:0,    sq:.02},
  air:     {P:1,   S:0,  lift:0,  bob:0,   duty:1,   low:0,  lean:6,  arm:0,   bend:0,    sq:0},
};
const _f1=v=>Math.round(v*10)/10;
function _leg(H,F,bendX,L1=17,L2=17){ // IK 2 ท่อน: สะโพก H -> เท้า F, เข่างอไปทาง bendX (+1 ขวา / -1 ซ้าย)
  let dx=F[0]-H[0], dy=F[1]-H[1], d=Math.hypot(dx,dy)||1; const L=L1+L2-.01;
  if(d>L){F=[H[0]+dx*L/d,H[1]+dy*L/d];dx=F[0]-H[0];dy=F[1]-H[1];d=L;}
  const a=(L1*L1-L2*L2+d*d)/(2*d), h=Math.sqrt(Math.max(0,L1*L1-a*a));
  let nx=-dy/d, ny=dx/d; if(nx*bendX<0){nx=-nx;ny=-ny;}
  return [F,[H[0]+dx*a/d+nx*h, H[1]+dy*a/d+ny*h]];
}
function kidMotion(o){
  let {gdy=0,glint=0,push=0,gl="norm",eye="norm",brow="norm",mo="smile",ah="?",arm="down",extra="",tilt=0,front=false,
       skin="nong",hair="nong",hairColor="#2B2B2B",top="#FF8C69",pocket=true,strings=true,hat="none",hatTilt=0,lamp=false,mannequin=false,silhouette=false,
       back=false,sweat=false,pant=false,hold="",glow=false,htilt=0}=o;
  const gn=GAIT[o.gait]?o.gait:"idle", g=GAIT[gn], TAU=Math.PI*2;
  const dir=o.dir>0?1:o.dir<0?-1:0, side=dir!==0, cyc=g.S>0;
  let p=(((o.phase||0)%1)+1)%1; if(gn==="backstep") p=1-p;
  const turn=back?0:(o.turn!==undefined?o.turn:(cyc?dir*.55:0));
  if(mannequin||silhouette){ah="none";gl="none";pocket=false;strings=false;hair="bald";}
  if(silhouette){eye="none";brow="none";mo="none";}
  const saved=[SKIN,HAIR,HOOD,HOODD,ARMC,MANQ];
  if(mannequin&&skin==="nong") skin="#EDE4D3";
  if(silhouette){skin=typeof silhouette==="string"?silhouette:"#0E1020";top=skin;}
  MANQ=!!mannequin; ARMC=mannequin?(SKINS[skin]||skin):"";
  SKIN=SKINS[skin]||skin; HAIR=hairColor; HOOD=top; HOODD=(top==="#FF8C69")?"#E0704F":shade(top,.86);
  const Hh=HAIRS[hair]||HAIRS.nong, ghost=skin==="ghost"||mannequin||silhouette;
  // ---- จังหวะตัว: โยก / squash-stretch / หัวและผมตามหลัง ----
  let by=0, sx=1, sy=1, hy=0, hr=0, ahr=0, str=0, air=0;
  const lean=(side?dir:0)*g.lean + (gn==="crouch"?0:0);
  if(cyc){
    const pk=gn==="run"?(g.duty+.5)/2:g.duty/2, c2=Math.cos(2*TAU*(p-pk));
    by=-g.bob*(.5+.5*c2);                       // ลบ = ตัวลอยขึ้น
    sy=1+g.sq*c2; sx=(1-g.sq*.6*c2)*(side?.93:1); // บนสุด = ยืด, ล่างสุด = ยุบ · ด้านข้างตัวแคบลงนิด (3/4)
    hy=g.bob*.4*Math.cos(2*TAU*(p-pk-.09))-g.bob*.1; // หัวตามหลังตัวเล็กน้อย
    hr=(side?dir:1)*1.8*Math.sin(2*TAU*(p-pk-.1))+(side?dir*g.lean*.25:2.5*Math.sin(TAU*p));
    ahr=-(side?dir:0)*g.lean*.9+(6+g.bob*1.1)*Math.sin(2*TAU*(p-pk-.16))*(side?dir:1);
    str=-(side?dir:0)*g.lean*1.2+7*Math.sin(2*TAU*(p-pk-.2));
    air=gn==="run"?Math.max(0,-by/g.bob-.55)/.45:0;
  } else { // ยืน/หมอบ: หายใจ + โยกหัวเบาๆ ไม่นิ่งเป็นหิน (pant = หอบ ถี่และแรง)
    const k=pant?2.6:1, b=Math.sin(TAU*p);
    sy=1+g.sq*k*b; sx=1-g.sq*.45*k*b; by=-(pant?2.2:.8)*b;
    hy=-(pant?3:1.4)*Math.sin(TAU*(p-.12)); hr=1.7*Math.sin(TAU*p+1.1)+(side?dir*2:0);
    ahr=5*Math.sin(TAU*(p-.22)); str=4*Math.sin(TAU*(p-.25));
    if(gn==="air"){sy=1.04;sx=.97;hy=-2;ahr=-14;str=-10;}
  }
  const low=g.low-(g.rise||0), LL=(28+(g.rise||0))/2+2.5; // rise = ยกตัวขึ้นให้เห็นขายาวขึ้นตอนเดิน/วิ่ง
  // ---- ขา ----
  let legsSvg="";
  const legP=(d)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(mannequin){
    legsSvg=`<path d="M100 338 Q150 326 200 338 Q200 350 150 352 Q100 350 100 338Z" fill="#8A8F9E" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
   <rect x="143" y="${306+by}" width="14" height="${36-by}" fill="#B8BDC9" stroke="${INK}" stroke-width="5"/>`;
  } else {
    const hipY=314+low+by;
    for(let k=0;k<2;k++){
      const sgn=k?1:-1;
      let H, F, bendX, foot;
      if(gn==="air"){ // ลอยกลางอากาศ: เข่าพับขึ้น
        H=[150+sgn*(side?7:20),hipY]; F=[H[0]+(side?-dir*10:sgn*6),hipY+16+(k?4:0)]; bendX=side?dir:sgn;
      } else if(cyc){
        const pl=(p+k*.5)%1; let fx, fy;
        if(pl<g.duty){const u=pl/g.duty; fx=g.S*(1-2*u); fy=0;}
        else {const u=(pl-g.duty)/(1-g.duty), e=u*u*(3-2*u); fx=-g.S+2*g.S*e; fy=-g.lift*Math.sin(Math.PI*u)*(gn==="run"&&u<.5?1.25:1);}
        if(side){H=[150-dir*2+sgn*7,hipY]; F=[H[0]+dir*fx,342+fy]; bendX=dir;}
        else {H=[150+sgn*22,hipY]; F=[H[0]+sgn*2,342+fy+(fx*.15)]; bendX=sgn;}
      } else { // ยืน/หมอบ: เท้าแนบพื้น
        H=[150+sgn*(side?9:22),hipY]; F=[150+sgn*(side?11:24)+(gn==="crouch"?sgn*6:0),342]; bendX=side?dir:sgn;
      }
      const [Fa,K]=_leg(H,F,bendX,cyc?LL:17,cyc?LL:17);
      const fl=side?dir*15:sgn*16, ft=(cyc&&Fa[1]<340)?(side?4:2):0;
      legsSvg+=legP(`M${_f1(H[0])} ${_f1(H[1])} L${_f1(K[0])} ${_f1(K[1])} L${_f1(Fa[0])} ${_f1(Fa[1])} l${fl} ${ft}`);
    }
  }
  // ---- ฝุ่นที่เท้าตอนวิ่ง (ลอยไปข้างหลัง จางหาย) ----
  let dust="";
  if(gn==="run"&&side) for(let k=0;k<2;k++){
    const age=((p-k*.5)%1+1)%1; if(age>.45) continue; const f=age/.45, x0=150+dir*(g.S-4)-dir*f*78;
    dust+=[[0,0,1],[-dir*16,-6,.75],[-dir*30,2,.6]].map(([dx,dy,s])=>`<circle cx="${_f1(x0+dx*(1+f))}" cy="${_f1(338+dy-f*12)}" r="${_f1((5+13*f)*s)}" fill="#C9C3D6" opacity="${_f1((1-f)*.55*10)/10}"/>`).join("");
  }
  // ---- แขน ----
  const sleeve=d=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${ARMC||HOOD}" stroke-width="13" stroke-linecap="round"/>`;
  const hand=(x,y)=>`<circle cx="${_f1(x)}" cy="${_f1(y)}" r="11" fill="${SKIN}" stroke="${INK}" stroke-width="4.5"/>`;
  const limb=(S0,a,bend,sgn)=>{ // a = ต้นแขนเหวี่ยงไปข้างหน้า (เรเดียน) bend = งอศอก
    let E,Hd;
    if(side){E=[S0[0]+dir*27*Math.sin(a),S0[1]+27*Math.cos(a)];Hd=[E[0]+dir*26*Math.sin(a+bend),E[1]+26*Math.cos(a+bend)];}
    else {E=[S0[0]+sgn*(5+3*Math.abs(Math.sin(a))),S0[1]+27*Math.cos(a*.7)];Hd=[E[0]-sgn*(2+10*Math.sin(Math.min(bend,1.4))),E[1]+26*Math.cos((a+bend)*.75)];}
    const C=[2*E[0]-(S0[0]+Hd[0])/2,2*E[1]-(S0[1]+Hd[1])/2];
    HP[sgn<0?"L":"R"]=Hd;
    return sleeve(`M${_f1(S0[0])} ${_f1(S0[1])} Q${_f1(C[0])} ${_f1(C[1])} ${_f1(Hd[0])} ${_f1(Hd[1])}`)+hand(Hd[0],Hd[1]);
  };
  const HP={}; // ตำแหน่งมือของแขนที่แกว่ง (ใช้วางถุง)
  const SL=side?[114,250]:[106,248], SR=side?[186,250]:[194,248];
  let armsSvg, armsBack="";
  const swing=(arm==="down"||arm==="swing");
  if(!swing||push) armsSvg=arms(arm);
  else if(cyc&&gn!=="sneak"){
    const q=TAU*(p-.04), aL=-g.arm*Math.cos(q), aR=g.arm*Math.cos(q);
    const bd=a=>g.bend+(gn==="walk"?.3*Math.max(0,a)/g.arm:.15*Math.sin(a));
    const lA=limb(SL,aL,bd(aL),-1), rA=limb(SR,aR,bd(aR),1);
    if(side){armsBack=dir>0?lA:rA; armsSvg=dir>0?rA:lA;} else armsSvg=lA+rA; // แขนฝั่งหลังอยู่หลังลำตัว
  } else if(gn==="sneak"){ // เดินย่อง: ยกมือขึ้นหน้าอก นิ้วเขย่ง
    const w=.12*Math.sin(TAU*p); armsSvg=limb(SL,1.05+w,1.55,-1)+limb(SR,.95-w,1.6,1);
  } else if(gn==="crouch"){ armsSvg=limb(SL,.55,1.0,-1)+limb(SR,.45,1.1,1);
  } else if(gn==="air"){ armsSvg=arms("up");
  } else armsSvg=arms(arm);
  if(front&&swing&&!push) armsSvg=arms(arm);
  // ---- ของถือ: ถุงในมือ (แกว่งตามก้าว) / กอดถุง / ถุงในเสื้อ ----
  let holdUnder="", holdHand="";
  if(hold==="shirt"||hold==="shirt_peek") holdUnder=shirtBag(dir,hold==="shirt_peek",glow);
  else if(hold==="bag"){
    const usedLimb=swing&&!push&&!(front)&&(cyc||gn==="sneak"||gn==="crouch")&&HP.R;
    const sd=usedLimb?(side?(dir>0?"R":"L"):"R"):bagSide(push?"left":(gn==="air"&&swing?"up":arm));
    if(sd==="hug") holdUnder=snackBag(150,262,1,0,glow);
    else {
      const h=usedLimb?HP[sd]:((HANDS[gn==="air"&&swing?"up":arm]||HANDS.down)[sd]||HANDS.down.L);
      const sw=cyc?(gn==="run"?22:14)*Math.sin(TAU*(p-.12))*(side?dir:1):3*Math.sin(TAU*p);
      holdHand=bagInHand(h,sw,glow);
    }
  }
  // ---- หัว ----
  const t=Math.max(-1,Math.min(1,turn)), fx=_f1(20*t);
  const hairBack=Hh.back?`<path d="${Hh.back}" fill="${HAIR}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`:"";
  const hairTop=Hh.top?`<g fill="${HAIR}" stroke="${INK}" stroke-width="6">${Hh.top}</g>`:"";
  const hairFront=Hh.front?`<path d="${Hh.front}" fill="${HAIR}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`:"";
  const shine=(hair==="bald")?`<ellipse cx="120" cy="80" rx="22" ry="10" fill="#fff" opacity=".35"/>`:`<path d="M104 64 Q122 54 140 56" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35"/>`;
  const ear=(x)=>`<ellipse cx="${x}" cy="160" rx="10" ry="16" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>`;
  const drops=(sweat||pant)?`<path d="M236 ${92+(pant?_f1(6*((p*2)%1)):0)} q12 22 0 30 q-12 -8 0 -30Z" fill="#9ED8FF" stroke="${INK}" stroke-width="4"/><path d="M64 ${104+(pant?_f1(6*((p*2+.5)%1)):0)} q10 18 0 25 q-10 -7 0 -25Z" fill="#9ED8FF" stroke="${INK}" stroke-width="4"/>`:"";
  let head;
  if(back){ // ด้านหลัง: ท้ายทอยผมดำ เห็นคอ/หู ไม่มีหน้า
    head=`${hairTop}<circle cx="150" cy="140" r="90" fill="${SKIN}" stroke="${INK}" stroke-width="7"/>
   ${hair==="bald"?shine:`<path d="M60 150 C52 72 102 46 150 46 C200 46 250 72 240 150 C236 182 222 198 206 206 Q150 192 94 206 C78 198 64 182 60 150Z" fill="${HAIR}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${shine}`}
   ${ear(60)}${ear(240)}${gl==="none"?"":`<path d="M52 150 L70 152 M248 150 L230 152" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`}`;
  } else {
    const nearL=t>.05, nearR=t<-.05; // หันขวา = หูขวาไปอยู่หลังหัว
    const feat=`${eyes(eye)}${glasses(gl,gdy,glint)}<g transform="translate(0 -9)">${brows(brow)}</g>${mouth(mo)}
   ${ghost?"":`<ellipse cx="96" cy="178" rx="13" ry="7" fill="${CHEEK}" opacity=".75"/><ellipse cx="204" cy="178" rx="13" ry="7" fill="${CHEEK}" opacity=".75"/>`}`;
    head=`${hairTop}${t>.05&&t<.3?ear(240-_f1(8*t)):""}${t<-.05&&t>-.3?ear(60-_f1(8*t)):""}
   <circle cx="150" cy="140" r="90" fill="${SKIN}" stroke="${INK}" stroke-width="7"/>
   ${hairFront}${shine}
   ${t>.05?"":ear(60)}${t<-.05?"":ear(240)}
   ${t?`<clipPath id="kidHC"><circle cx="150" cy="140" r="87"/></clipPath><g clip-path="url(#kidHC)"><g transform="translate(${fx} 0)">${feat}</g></g>`:feat}${drops}`;
    void nearL; void nearR;
  }
  const hatS=(hat!=="none"||lamp)?hatSvg(hat,lamp,hatTilt):"";
  const body=`<path d="M104 245 Q150 222 196 245 L204 312 Q150 328 96 312Z" fill="${HOOD}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
   ${back?`<path d="M106 240 Q150 222 194 240 Q196 282 150 288 Q104 282 106 240Z" fill="${HOODD}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`:""}
   ${pocket&&!back?`<path d="M122 290 Q150 298 178 290 L176 306 Q150 312 124 306Z" fill="${HOODD}" stroke="${INK}" stroke-width="4"/>`:""}
   ${strings&&!back?`<g transform="rotate(${_f1(str)} 138 236)"><path d="M138 236 L136 262" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g><g transform="rotate(${_f1(str*.8)} 162 236)"><path d="M162 236 L164 262" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`:""}`;
  const neck=mannequin?`<path d="M134 196 V246 Q150 252 166 246 V196Z" fill="${SKIN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`:"";
  const headG=`<g transform="translate(0 ${_f1(hy+(mannequin?-16:0))}) rotate(${_f1(hr+htilt)} 150 230)">${ahoge(ah)?`<g transform="rotate(${_f1(ahr)} 150 50)">${ahoge(ah)}</g>`:""}${head}${hatS}</g>`;
  const shadowRx=_f1(66*(1-.35*air)*(gn==="crouch"?1.08:1));
  const out=`<svg viewBox="20 -40 260 400" style="overflow:visible"><g transform="rotate(${tilt} 150 220)">
   <ellipse cx="150" cy="344" rx="${shadowRx}" ry="8" fill="#0002"/>
   ${dust}${legsSvg}
   <g transform="translate(0 ${_f1(by+low)}) rotate(${_f1(lean)} 150 318) translate(150 318) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-150 -318)">
   <g transform="translate(0 ${_f1(hy*.5)})">${hairBack}</g>${armsBack}${body}${holdUnder}${front?"":armsSvg+holdHand}${neck}${headG}${front?armsSvg+holdHand:""}${push?pushArm(push):""}${extra}</g></g></svg>`;
  [SKIN,HAIR,HOOD,HOODD,ARMC,MANQ]=saved;
  if(silhouette) return silWrap(out,SKINS[skin]||skin);
  return out;
}

// ===================== นักแสดงอื่น (actor) — เพิ่ม 2026-12-07 =====================
// build.py เลือกฟังก์ชันวาดจาก "kind" ใน cast (ไม่ใส่ = kid) · ทุกตัวรับ {gait, phase, dir, ...} ชุดเดียวกับ kid() และใช้ viewBox เดียวกัน
// (กล่อง w × w*400/260, เท้าแตะพื้นที่ y 342 ของ viewBox) จึงวาง/เดิน/วิ่ง/กระโดดด้วย key เดิมใน story.json ได้ทันที
// monkey = ลิงสี่ขา (มองด้านข้าง หันตาม dir): idle = นั่งยองๆ หางแกว่ง · walk/run = ควบสี่ขา ตัวโยก+หางสะบัด · air = กระโจน ขาเหยียด
//   options: fur (สีขน hex, ค่าเริ่ม "#A8784A"), face ("#F2C9A0"), eye "norm"|"angry"|"shock"|"wary"(ตาเล็กระแวง+คิ้วกังวล)|"big"(ตาโตใส)|"blink",
//            mo "smile"|"o"|"grin" (ยิ้มยิงฟันแบบกลัว/ยอม fear grimace: ปากกว้างดึงมุมไปหลัง ฟันขาวกัดกันแถวเดียว ไม่มีเขี้ยว + คิ้วกังวล + ตัวหด), extra
//            (2026-12-07 EP008) turn: -1..1 จอ (ตรงข้ามทิศ = หันหัวมองข้างหลัง) · gaze: องศาบนจอ (0 ขวา, 90 ลง, -90 ขึ้น, 180 ซ้าย) หันหัวมองจุดนั้น
//            htilt: องศา เอียงหัว (งงๆ) · young: true = ลูกลิง หัวโต ตาโตใส · cower: true = ตัวหด (grin ใส่ให้เอง)
function monkey(o={}){
  const fur=o.fur||"#A8784A", fd=shade(fur,.8), face=o.face||"#F2C9A0", I=INK, TAU=Math.PI*2;
  const gn=GAIT[o.gait]?o.gait:"idle", g=GAIT[gn], cyc=g.S>0, d=o.dir<0?-1:1;
  const p=(((o.phase||0)%1)+1)%1;
  let by=0, pitch=0, tail=0, hy=0;
  if(cyc){ by=-(gn==="run"?10:5)*(.5+.5*Math.cos(2*TAU*(p-.25))); pitch=(gn==="run"?9:4)*Math.sin(TAU*p); tail=18*Math.sin(TAU*(p-.2)); hy=3*Math.sin(2*TAU*(p-.35)); }
  else if(gn==="air"){ by=-6; pitch=-12; tail=-20; }
  else { by=-1.5*Math.sin(TAU*p); tail=10*Math.sin(TAU*p); hy=-2*Math.sin(TAU*(p-.15)); }
  const sit=!cyc&&gn!=="air";
  const leg=(H,F,bx,col,L=26)=>{const [Fa,K]=_leg(H,F,bx,L,L);
    const dd=`M${_f1(H[0])} ${_f1(H[1])} L${_f1(K[0])} ${_f1(K[1])} L${_f1(Fa[0])} ${_f1(Fa[1])}`;
    return `<path d="${dd}" fill="none" stroke="${I}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="${dd}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`
      +`<ellipse cx="${_f1(Fa[0]+5)}" cy="${_f1(Fa[1])}" rx="11" ry="7" fill="${face}" stroke="${I}" stroke-width="4"/>`;};
  const foot=(hx,ph,S,lift,duty)=>{const pl=((ph%1)+1)%1; if(pl<duty){const u=pl/duty;return [hx+S*(1-2*u),342];}
    const u=(pl-duty)/(1-duty), e=u*u*(3-2*u); return [hx-S+2*S*e,342-lift*Math.sin(Math.PI*u)];};
  const S=gn==="run"?30:18, lift=gn==="run"?22:12, duty=gn==="run"?.4:.6;
  const RH=[108,292+by], FH=[192,290+by]; let far="", near="";
  if(cyc){
    far+=leg(RH,foot(108,p+.1,S,lift,duty),-1,fd)+leg(FH,foot(192,p+.6,S,lift,duty),1,fd);
    near+=leg([RH[0]+6,RH[1]],foot(114,p,S,lift,duty),-1,fur)+leg([FH[0]+4,FH[1]],foot(196,p+.5,S,lift,duty),1,fur);
  } else if(gn==="air"){
    far+=leg(RH,[60,326+by],-1,fd)+leg(FH,[250,318+by],1,fd); near+=leg([RH[0]+6,RH[1]],[70,332+by],-1,fur)+leg([FH[0]+4,FH[1]],[258,326+by],1,fur);
  } else { // นั่ง: ขาหลังพับ มือหน้าแตะพื้น
    far+=leg([110,312],[132,342],1,fd,20)+leg([186,282+by],[184,342],1,fd,32);
    near+=leg([118,314],[146,342],1,fur,20)+leg([196,282+by],[198,342],1,fur,32);
  }
  const bodyY=sit?290:286;
  const body=sit?`<ellipse cx="135" cy="${_f1(290+by)}" rx="56" ry="50" fill="${fur}" stroke="${I}" stroke-width="7"/><ellipse cx="150" cy="${_f1(300+by)}" rx="28" ry="32" fill="${face}" opacity=".9"/>`
    :`<ellipse cx="150" cy="${_f1(bodyY+by)}" rx="72" ry="40" fill="${fur}" stroke="${I}" stroke-width="7"/><ellipse cx="160" cy="${_f1(bodyY+by+14)}" rx="40" ry="18" fill="${face}" opacity=".8"/>`;
  const tx=sit?84:80, ty=(sit?310:280)+by;
  const tl=`<path d="M${tx} ${_f1(ty)} Q${_f1(tx-50)} ${_f1(ty-10-tail)} ${_f1(tx-40+tail*.6)} ${_f1(ty-70)} Q${_f1(tx-30+tail)} ${_f1(ty-100)} ${_f1(tx-8+tail*.8)} ${_f1(ty-86)}" fill="none" stroke="${I}" stroke-width="16" stroke-linecap="round"/>`
    +`<path d="M${tx} ${_f1(ty)} Q${_f1(tx-50)} ${_f1(ty-10-tail)} ${_f1(tx-40+tail*.6)} ${_f1(ty-70)} Q${_f1(tx-30+tail)} ${_f1(ty-100)} ${_f1(tx-8+tail*.8)} ${_f1(ty-86)}" fill="none" stroke="${fur}" stroke-width="7" stroke-linecap="round"/>`;
  const hx=sit?170:228, hY=(sit?212:240)+by+hy, mo=o.mo||"smile", eye=o.eye||(o.young?"big":"norm");
  const ey=(x)=>eye==="blink"?`<path d="M${x-7} ${_f1(hY-7)} Q${x} ${_f1(hY-1)} ${x+7} ${_f1(hY-7)}" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`
    :eye==="wary"?`<ellipse cx="${x+2}" cy="${_f1(hY-5)}" rx="4.5" ry="5.5" fill="${I}"/><circle cx="${x+3}" cy="${_f1(hY-7)}" r="1.6" fill="#fff"/>`
    :eye==="big"?`<circle cx="${x}" cy="${_f1(hY-6)}" r="10.5" fill="${I}"/><circle cx="${x+3.5}" cy="${_f1(hY-10)}" r="3.8" fill="#fff"/><circle cx="${x-3.5}" cy="${_f1(hY-2)}" r="1.8" fill="#fff"/>`
    :eye==="shock"?`<circle cx="${x}" cy="${_f1(hY-6)}" r="9" fill="#fff" stroke="${I}" stroke-width="4"/><circle cx="${x}" cy="${_f1(hY-6)}" r="3.5" fill="${I}"/>`
    :`<ellipse cx="${x}" cy="${_f1(hY-6)}" rx="6" ry="8" fill="${I}"/><circle cx="${x+2}" cy="${_f1(hY-9)}" r="2.2" fill="#fff"/>`;
  const worry=(mo==="grin"||eye==="wary")&&eye!=="angry";
  const brow=eye==="angry"?`<path d="M${hx-22} ${_f1(hY-24)} L${hx-4} ${_f1(hY-16)} M${hx+26} ${_f1(hY-24)} L${hx+8} ${_f1(hY-16)}" stroke="${I}" stroke-width="6" stroke-linecap="round"/>`
    :worry?`<path d="M${hx-19} ${_f1(hY-19)} L${hx-3} ${_f1(hY-26)} M${hx+14} ${_f1(hY-27)} L${hx+29} ${_f1(hY-19)}" stroke="${I}" stroke-width="5" stroke-linecap="round"/>`:"";
  const mouth=mo==="grin"?`<path d="M${hx-14} ${_f1(hY+19)} L${hx+29} ${_f1(hY+14)} Q${hx+32} ${_f1(hY+22)} ${hx+28} ${_f1(hY+27)} L${hx-11} ${_f1(hY+28)} Q${hx-16} ${_f1(hY+25)} ${hx-14} ${_f1(hY+19)}Z" fill="#fff" stroke="${I}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M${hx-12} ${_f1(hY+23.5)} L${hx+29} ${_f1(hY+21)} M${hx-3} ${_f1(hY+18)} V${_f1(hY+28)} M${hx+7} ${_f1(hY+17)} V${_f1(hY+28)} M${hx+17} ${_f1(hY+16)} V${_f1(hY+28)}" fill="none" stroke="${I}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M${hx+40} ${_f1(hY-30)} q8 14 0 20 q-8 -6 0 -20Z" fill="#9ED8FF" stroke="${I}" stroke-width="3"/>`
    :mo==="o"?`<ellipse cx="${hx+10}" cy="${_f1(hY+22)}" rx="7" ry="8" fill="${I}"/>`:`<path d="M${hx} ${_f1(hY+20)} Q${hx+10} ${_f1(hY+27)} ${hx+20} ${_f1(hY+19)}" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`;
  const head=`<circle cx="${hx-30}" cy="${_f1(hY-14)}" r="15" fill="${face}" stroke="${I}" stroke-width="5"/>
    <circle cx="${hx}" cy="${_f1(hY)}" r="44" fill="${fur}" stroke="${I}" stroke-width="7"/>
    <path d="M${hx-20} ${_f1(hY-12)} Q${hx+4} ${_f1(hY-34)} ${hx+28} ${_f1(hY-14)} Q${hx+44} ${_f1(hY+8)} ${hx+30} ${_f1(hY+30)} Q${hx+6} ${_f1(hY+40)} ${hx-14} ${_f1(hY+26)} Q${hx-32} ${_f1(hY+6)} ${hx-20} ${_f1(hY-12)}Z" fill="${face}" stroke="${I}" stroke-width="5"/>
    ${ey(hx-6)}${ey(hx+18)}${brow}<ellipse cx="${hx+8}" cy="${_f1(hY+8)}" rx="7" ry="4" fill="${shade(face,.7)}"/>${mouth}
    <path d="M${hx-34} ${_f1(hY-38)} q10 -14 22 -4 q8 -14 20 -2" fill="none" stroke="${fd}" stroke-width="6" stroke-linecap="round"/>`;
  const rx=_f1(70*(1-(cyc&&gn==="run"?Math.max(0,-by/10-.5):0)*.5));
  // หัว: มองตามจุด (gaze) / หันกลับหลัง (turn ตรงข้ามทิศ) / เอียงหัว (htilt) / ตัวหด (cower) / ลูกลิงหัวโต (young)
  let hT="";
  const cower=o.cower||(mo==="grin"&&!cyc);
  if(o.gaze!==undefined||o.turn||o.htilt||cower||o.young){
    let back=false, rot=0;
    if(o.gaze!==undefined){let a=d>0?o.gaze:180-o.gaze; a=((a%360)+540)%360-180;
      if(Math.abs(a)<=100) rot=Math.max(-45,Math.min(40,a)); else {back=true; rot=Math.max(-40,Math.min(40,a>0?a-180:a+180));}}
    else if((o.turn||0)*d<-.3) back=true;
    rot+=o.htilt||0;
    const px=hx-22, py=hY+24;
    hT=(cower?`translate(-6 10) `:"")+(rot?`rotate(${_f1(rot)} ${px} ${_f1(py)}) `:"")+(o.young?`translate(${hx} ${_f1(hY)}) scale(1.2) translate(${-hx} ${_f1(-hY)}) `:"")+(back?`translate(${2*hx} 0) scale(-1 1)`:"");
  }
  const headS=hT?`<g transform="${hT.trim()}">${head}</g>`:head;
  const bodyS=cower&&sit?`<g transform="translate(0 344) scale(1.04 .93) translate(0 -344)">${body}</g>`:body;
  const inner=`<ellipse cx="150" cy="344" rx="${rx}" ry="8" fill="#0002"/>${far}${tl}<g transform="rotate(${_f1(-pitch)} 150 ${bodyY})">${bodyS}${headS}</g>${near}${o.extra||""}`;
  return `<svg viewBox="20 -40 260 400" style="overflow:visible"><g transform="translate(${d<0?300:0} 0) scale(${d} 1)">${inner}</g></svg>`;
}
const ACTORS={kid, monkey};
