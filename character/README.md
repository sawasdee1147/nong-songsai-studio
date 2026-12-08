# ตัวละคร: น้องสงสัย

ไลบรารีวาดตัวละครเป็น SVG ด้วยโค้ด ทุกท่าประกอบจากชิ้นส่วนชุดเดียวกัน จึงขยับเป็นอนิเมชั่นได้โดยไม่ต้องวาดใหม่

- `kid.js` — ไลบรารีหลัก (ห้ามแก้ลายเส้น/สีโดยไม่ได้รับอนุมัติจากเจ้าของช่อง)
- `sheet.html` / `sheet.png` — แผ่นตัวละคร (ท่ามาตรฐานทั้งหมด)
- `outro-push-glasses.html` / `.mp4` / `.gif` — ท่าปิดคลิปประจำตัว (ดันแว่น)

## วิธีใช้

```html
<script src="kid.js"></script>
<script>
  el.innerHTML = kid({ eye: "cool", brow: "cool", mo: "smirk", arm: "left", push: 1, gdy: -5, glint: 1 });
</script>
```

`kid(options)` คืนค่าเป็นสตริง `<svg>` (viewBox `20 -40 260 400`, สัดส่วนกว้าง:สูง ≈ 0.65)

| option | ค่า | ความหมาย |
|---|---|---|
| `eye` | `norm` `up` `smug` `shock` `spark` `laugh` `side` `wink` `cool` `sad` `blink` | ตา (`cool` = ตาแอ๊คครึ่งปิด, `blink` = ตาปิดโค้งลง ใช้ทำกะพริบตา 3–4 เฟรม) |
| `brow` | `norm` `smug` `up` `shock` `worry` `cool` `none` | คิ้ว |
| `mo` | `smile` `o` `smirk` `shock` `grin` `tongue` `flat` `flatlow` `wobble` | ปาก |
| `ah` | `?` `!` `zig` `droop` `heart` | ผมชี้ (สงสัย / เข้าใจแล้ว / ตกใจ / เบื่อ / เขิน) |
| `gl` | `norm` `glare` `askew` `down` `none` | แว่น (เลนส์แวบ / เบี้ยว / เลื่อนลงจมูก) |
| `arm` | `down` `chin` `up` `point` `belly` `shrug` `cover` `left` | แขน (`left` = แขนซ้ายอย่างเดียว ใช้คู่กับ `push`) |
| `push` | 0–1 | แขนขวายกขึ้นดันแว่น (0 = ลง, 1 = นิ้วแตะกลางแว่น) |
| `gdy` | ตัวเลข | เลื่อนแว่นขึ้นลง (บวก = ไหลลง) |
| `glint` | 0–1+ | ขนาดประกายดาวบนเลนส์ |
| `tilt` | องศา | เอียงตัว |
| `front` | true/false | วาดแขนทับหน้า (ท่าเอามือแตะหน้า) |
| `extra` | SVG string | ของประกอบเพิ่ม เช่น เหงื่อ ประกาย เครื่องหมายคำถาม |

## ท่ามาตรฐาน (preset)

| ท่า | ใช้ตอน | options |
|---|---|---|
| สงสัย | ฮุกเปิดคลิป | `{eye:"up",brow:"up",mo:"o",arm:"chin",front:true}` |
| กวนๆ (แว่นแวบ) | "รู้ป่าว~ ไม่บอกหรอก" | `{gl:"glare",eye:"smug",brow:"smug",mo:"smirk",arm:"shrug",tilt:5}` |
| ตกใจ | ข้อเท็จจริงแปลกๆ | `{gl:"askew",eye:"shock",brow:"shock",mo:"shock",ah:"zig",arm:"up"}` |
| ปิ๊ง! | เฉลย | `{eye:"spark",brow:"none",mo:"grin",ah:"!",arm:"point"}` |
| หัวเราะ | หลังแกล้งคนดู | `{eye:"laugh",brow:"none",mo:"grin",arm:"belly",tilt:-6,front:true}` |
| แลบลิ้น | ปิดแบบซนๆ | `{eye:"wink",brow:"none",mo:"tongue",arm:"point",tilt:6}` |
| มองข้ามแว่น | "เธอก็สงสัยใช่มั้ยล่ะ" | `{gl:"down",eye:"side",brow:"none",mo:"flatlow",ah:"droop"}` |
| ดันแว่น | **ท่าปิดคลิปประจำตัว** | `{eye:"cool",brow:"cool",mo:"smirk",arm:"left",push:1,gdy:-5,glint:1}` |
| เขินๆ | โดนจับได้ว่าผิด | `{eye:"sad",brow:"worry",mo:"wobble",ah:"heart",arm:"cover",front:true}` |

ดูจังหวะดันแว่นแบบเต็มได้ที่ฟังก์ชัน `draw(t)` ใน `outro-push-glasses.html`

## ตัวละครอื่นในเรื่อง (เพิ่ม 2026-11-22 — เจ้าของช่องอนุมัติ)
`kid()` วาดตัวละครใหม่ในลายเส้นเดียวกันได้ ค่าเริ่มต้นทั้งหมด = น้องสงสัย (ตรวจแล้วว่าภาพเหมือนเดิมทุกพิกเซล)

| option | ค่า | ความหมาย |
|---|---|---|
| `skin` | `nong` `light` `tan` `dark` `ghost` หรือ hex | สีผิว (`ghost` = ผีซีด ไม่มีแก้มแดง) |
| `hair` | `nong` `short` `spiky` `long` `bun` `bald` | ทรงผม (`nong` = ทรงน้องสงสัย) |
| `hairColor` | hex | สีผม |
| `top` | hex | สีเสื้อ |
| `pocket`, `strings` | true/false | กระเป๋าหน้าท้อง / เชือกฮู้ด (ตัวละครอื่นควรปิดทั้งคู่ ให้ต่างจากน้องสงสัย) |
| `eye` เพิ่ม | `sleep` `creepy` | หลับ / ตาดำล้วนแบบหลอน |
| `ah` เพิ่ม | `none` | ไม่มีผมชี้ — **ผมชี้ ? และแว่นกลมสงวนไว้ให้น้องสงสัยเท่านั้น** ตัวละครอื่นใช้ `ah:"none"` และ `gl:"none"` |

ตัวอย่าง: `kid({skin:"tan",hair:"short",hairColor:"#3A2A20",top:"#4F6FA8",gl:"none",ah:"none",pocket:false,strings:false})`

## หมวก / ไฟคาดหัว (เพิ่ม 2026-11-28 — EP006) — ค่าเริ่มต้นไม่มีหมวก ภาพเดิมไม่เปลี่ยน (ตรวจ SVG ตรงกันทุกตัวละคร EP001–005)
| option | ค่า | ความหมาย |
|---|---|---|
| `hat` | `none` `guard` `helmet` | `guard` = แก๊ปยามสีกรม ป้ายโล่เหลือง · `helmet` = หมวกนิรภัยเหลือง (ช่าง) |
| `hatTilt` | องศา | เอียงหมวก เช่น `10` = ใส่ไม่เข้าที่ (ยามปลอม) |
| `lamp` | `true` / `"lens"` | ไฟคาดหัวบนหน้าผาก/หมวก + ลำแสงจางๆ ชี้ขึ้น (svg ล้นกรอบขึ้นไปได้) · `"lens"` = ดวงไฟอย่างเดียว ไม่มีลำแสง |

ตัวอย่างช่าง: `kid({skin:"light",hair:"short",top:"#5E8C61",hat:"helmet",lamp:true,gl:"none",ah:"none",pocket:false,strings:false})`
ใช้ใน story.json ได้ทั้งใน `cast` และ `pose` (build.py ส่งต่อให้ kid() ตรงๆ)

## หุ่นโชว์เสื้อ / เงาคน (เพิ่ม 2026-12-01 — EP007) — ค่าเริ่มต้นปิด ภาพเดิมไม่เปลี่ยน (ตรวจ SVG ตรงกันทุกตัวละคร EP001–006 + TEST)
| option | ค่า | ความหมาย |
|---|---|---|
| `mannequin` | true | หุ่นโชว์เสื้อ: ผิวครีมเรียบ (`skin` ไม่ใส่ = `#EDE4D3`, ใส่ hex เทาได้) หัวโล้นมันวาว คอเป็นท่อนมีรอยต่อ ข้อไหล่กลมมีรอยต่อ แขนสีผิว (ใส่เสื้อแขนกุดสี `top`) ขาเป็นเสาตั้งบนฐานกลม ไม่มีแก้มแดง · ตาวาดแบบหุ่น: `eye:"side"` = เหลือบไปทางอื่น, `"norm"` = จ้องตรงมาที่คนดู, `"up"` = เหลือบขึ้น (ตาแบบอื่นใช้ตาปกติ) |
| `silhouette` | true หรือ hex | เงาคน: ทั้งตัวสีเข้มทึบ (ค่าเริ่มต้น `#0E1020`) ไม่มีหน้า + ขอบแสงฟ้าจางๆ (rim light) รอบรูปทรง ให้เห็นบนฉากมืด |

ทั้งสองแบบบังคับ `ah:"none"`, `gl:"none"`, ไม่มีกระเป๋า/เชือก, หัวโล้น · ใน story.json (build.py) ไม่กะพริบตาและไม่หายใจ (ยืนนิ่ง)
ตัวอย่าง: หุ่น `{"mannequin":true,"top":"#B04A6A","eye":"side","brow":"none","mo":"flat"}` · เงา `{"silhouette":true}`

## ท่าเคลื่อนไหว (เพิ่ม 2026-12-07) — ค่าเริ่มต้นไม่เปลี่ยนภาพเดิม (ตรวจ SVG ตรงกันทุกตัวละคร EP003–007 + TEST: 576 จุด ต่าง 0)
`kid({gait, phase, ...})` วาด 1 เฟรมของท่าเคลื่อนไหว ที่จังหวะ `phase` (0..1 = หนึ่งรอบ) — build.py สร้างเฟรมให้เองจาก story.json
(ขา/แขน 2 ท่อนงอเข่า/ศอก, ตัวโยก + squash/stretch, หัว/ผมชี้/เชือกฮู้ดเด้งตามหลัง, ฝุ่นที่เท้าตอนวิ่ง, เงาหดตอนลอย)

| option | ค่า | ความหมาย |
|---|---|---|
| `gait` | `idle` `walk` `run` `sneak` `backstep` `crouch` `air` | ยืนหายใจ / เดิน / วิ่ง / เดินย่อง / ถอยหลัง / หมอบหลบ / ลอยกลางอากาศ (ความยาวรอบใน `GAIT[...].P` วินาที) |
| `phase` | 0..1 | จังหวะในรอบท่า |
| `dir` | `1` `-1` `0` | หันขวา / ซ้าย / เข้าหากล้อง |
| `turn` | -1..1 | หันหัว (หน้าเลื่อนไปข้าง แบบ 3/4) — ท่าเดิน/วิ่งด้านข้างค่าเริ่ม = มองไปทางที่เดิน |
| `back` | true | มุมหลัง (ท้ายทอย ไม่มีหน้า) ใช้เดินออกห่างกล้อง |
| `pant` | true | หอบ: หายใจถี่แรง + เหงื่อหยด |
| `sweat` | true | เหงื่อหยดสองข้างหัว |

ถ้า `arm` ไม่ใช่ `down` (เช่น `up` = วิ่งชูมือตกใจ) แขนจะค้างท่านั้นแทนแกว่ง

ตัวอย่าง: `kid({gait:"run",phase:.25,dir:1,turn:-1,eye:"shock",mo:"shock",ah:"zig"})` = วิ่งไปขวา หันหน้ามองข้างหลัง

### ใน story.json (ดูสคีมาเต็มใน `tools/story/build.py`)
| key | ตัวอย่าง | ผล |
|---|---|---|
| `motion` (ระดับ story) | `"motion": true` | ทุกตัวละครไม่นิ่ง: หายใจ โยกหัว ผมแกว่ง กะพริบตา |
| `gait` + `face` | `{"who":"N","gait":"walk","face":"right"}` | เดิน/วิ่งอยู่กับที่ (คู่กับฉาก `track`) |
| `to` | `"act":{"N":{"to":{"x":600,"y":842}}}` | เดินจาก A→B ในบรรทัด (หันตามทิศ หยุดยืนเมื่อถึง) |
| `to` + `w` | `"act":{"N":{"to":{"x":420,"y":1000,"w":560}}}` | เดินเข้าหากล้อง (ตัวใหญ่ขึ้น) |
| `enter` / `exit` | `{"who":"S","enter":"left",...}` · `"act":{"N":{"exit":"right","gait":"run"}}` | เดินเข้า/วิ่งออกนอกเฟรม |
| `look` | `"act":{"N":{"look":"back"}}` · `"look":"around"` | หันมองข้างหลัง / หันซ้ายขวาไปมา |
| `react` | `"act":{"N":{"react":"jump"}}` · `"trip"` · `"pant"` | สะดุ้งกระโดด / สะดุดล้ม / หอบ |
| `hop` | `"act":{"M":{"to":{"x":700,"y":600},"hop":260}}` | กระโดดโค้งขึ้นที่สูง (หลังคาแผง) |
| `by` | `"act":{"M":{"by":{"x":500},"gait":"run"}}` | เลื่อนสัมพัทธ์ — สั่งฝูงที่ who เดียวกันพร้อมกัน |
| `track` (scene/บรรทัด) | `"scene":{"bg":"soi_side","track":680,...}` | ฉากเลื่อน parallax 4 ชั้น กล้องตามตัวละคร |
| `cam` | `"cam":{"z":1.3,"x":470,"y":1130,"dur":.5}` | ซูม/แพนกล้อง (ช็อตกว้าง→ใกล้) |
| `trans` | `"trans":"whip"` · `"punch"` · `"fade"` | เปลี่ยนช็อตแบบแพนเร็ว/ซูมกระแทก/ซ้อนจาง |
| `props` | `"props":[{"p":"bin","x":230,"y":1010,"w":290,"front":true}]` | ของในฉาก (front = หลบหลังได้) |

## ลิง (actor "monkey", เพิ่ม 2026-12-07)
`monkey({gait, phase, dir, fur, face, eye, mo})` ลิงสี่ขามองด้านข้าง ลายเส้นเดียวกัน: `idle` นั่งยองหางแกว่ง · `walk`/`run` ควบสี่ขา · `air` กระโจนขาเหยียด
`eye`: `norm` `angry` `shock` `wary` (ตาเล็กระแวง+คิ้วกังวล) `big` (ตาโตใส) `blink` · `mo`: `smile` `o` `grin` — **grin = ยิ้มยิงฟันแบบกลัว/ยอม** (fear grimace: ปากกว้างดึงมุมไปหลัง ฟันกัดกันแถวเดียว ไม่มีเขี้ยว + คิ้วกังวล + เหงื่อ + ตัวหดเมื่อนั่ง) — ห้ามใช้ `angry` กับลิงในเรื่องที่ไม่ได้ตั้งใจให้ลิงร้าย
`young: true` = ลูกลิงหัวโต ตาโตใส · `htilt` = เอียงหัว (องศา) · `gaze` = หันหัวมองไปที่มุมบนจอ (0 ขวา, 90 ลง, −90 ขึ้น, 180 ซ้าย; อยู่ข้างหลัง = หันหัวกลับ) · `turn` ตรงข้ามทิศ = มองข้างหลัง
ใน story.json: `"cast":{"M":{"kind":"monkey","eye":"wary","mo":"grin"},"B":{"kind":"monkey","young":true}}`
ใช้ key การเคลื่อนไหวชุดเดียวกับน้องสงสัยได้ทั้งหมด (ลิงอยู่ครึ่งล่างของกล่อง w×w·400/260)

## ของถือ (hold) + key ใหม่ EP008 (เพิ่ม 2026-12-07) — ค่าเริ่มต้นไม่ถือ ภาพเดิมไม่เปลี่ยน (ตรวจ SVG ตรงกัน 957 ท่าคน + 252 ท่าลิง)
| option | ค่า | ความหมาย |
|---|---|---|
| `hold` | `bag` `shirt` `shirt_peek` | ถือถุงขนมใส (ห้อยจากมือ แกว่งตามก้าว) / ยัดถุงในเสื้อ ท้องป่อง / ท้องป่อง + ชายถุงโผล่ใต้เสื้อ |
| `glow` | true | ถุงมีประกาย (วงแสงเหลือง + ดาว) |
| `arm` เพิ่ม | `raise` `raise_l` | ชูมือขวา / ซ้ายข้างเดียว (ชูถุง) — ถุงไปอยู่มือที่ชู; `point` = ถุงมือซ้าย; `belly`/`cover` = กอดถุงหน้าท้อง |
| `htilt` | องศา | เอียงหัว (ท่าเคลื่อนไหว) |

ตัวอย่าง: `kid({gait:"walk",phase:.2,dir:1,hold:"bag"})` · กอดถุง `kid({hold:"bag",arm:"belly",eye:"shock",mo:"shock"})` · `kid({hold:"shirt_peek",glow:true,arm:"belly"})`
`snackBag(x,y,s,rot,glow)` วาดถุงใบเดียวกันที่อื่นได้ (พร็อพ `snack_bag` ใช้ตัวนี้)

### ใน story.json (EP008)
| key | ตัวอย่าง | ผล |
|---|---|---|
| `hold` / `glow` | `{"who":"N",...,"hold":"bag"}` · `"act":{"N":{"hold":"shirt"}}` | ถือถุง / เปลี่ยนเป็นยัดในเสื้อกลางฉาก (ค้างจนเปลี่ยน) |
| `watch` | `{"who":"M",...,"watch":"N"}` | หันหัวตามถุงของ N ทุกเฟรม (ลิงก้ม/เงย/หันกลับ) · `"watch":null` เลิก |
| `react:"tilt"` | `"act":{"B":{"react":"tilt","delay":1}}` | เอียงหัวงงๆ |
| `scatter` | `"act":{"M":{"scatter":{"keep":["M3"]}},"M3":{"look":"around"}}` | ฝูงแยกย้ายวิ่งออกคนละทิศ เหลือ M3 |
| `scroll` | `{"who":"M","x":560,"y":562,"w":230,"scroll":true}` | (ฉาก track) ลิงนั่งบนหลังคาเลื่อนไปกับฉาก |
| ฉาก `market_side` | `"scene":{"bg":"market_side","track":160}` | ตลาดลพบุรีบ่าย เลื่อน 4 ชั้น · หลังคาผ้าใบ y 900 · พื้น y 1400 |
| พร็อพ | `{"p":"fruit_stall","x":600,"y":780,"w":560,"scroll":true}` · `{"p":"umbrella","x":250,"y":560,"w":520,"front":true}` · `{"p":"snack_bag",...}` | แผงผลไม้ / ร่มตลาด (มุดหลบ) / ถุงขนม |
ดูตัวอย่างครบทุก key: `episodes/_demo-market/story.json`

## ตัวละคร 3D (เพิ่ม 2026-12-08 — แบบผสม EP009 / ฟูล 3D EP010)
`tools/story3d/actors.js` — `kid3d(cast)` / `monkey3d(cast)` ปั้นจากทรงพื้นฐาน + เงาการ์ตูน 3 ขั้น + เส้นขอบเข้ม (#2B2B2B)
**สีหน้าวาดด้วยฟังก์ชันเดียวกับ 2.5D** (`eyes()` `brows()` `mouth()` ใน kid.js) แปะเป็นผิวบนทรงกลมหัว → ทุกค่า eye/brow/mo ได้หน้าตาตรงกับ 2.5D ทันที และถ้าแก้ kid.js สีหน้า 3D เปลี่ยนตาม
แขน/ขาเป็นท่อโค้ง (rubber-hose) ไปหาตำแหน่งมือ/เท้า · ผมเป็นหมวกครอบที่มีไรผม (หน้าม้าหยัก / ลงถึงหู / ท้ายทอย) → หันข้าง/หันหลังมองยังเห็นหน้า (แก้ปัญหาเดิม "ผมดำบังหน้า")
แผ่นท่าทั้งหมด: `episodes/_demo-3d-hybrid/poses.png` (สร้างใหม่: `node tools/story3d/render.mjs --poses <ไฟล์.png>`)

### key ที่ใช้ได้ใน 3D (ชื่อเดียวกับ 2.5D)
| กลุ่ม | ค่า |
|---|---|
| `eye` | norm up smug shock spark laugh side wink cool sad blink sleep creepy (กะพริบเองอัตโนมัติ) |
| `brow` | norm smug up shock worry cool none |
| `mo` | smile o smirk shock grin tongue flat flatlow wobble |
| `ah` | ? ! zig droop heart none (แกว่งตามก้าว) |
| `gl` / `gdy` / `glint` | norm glare askew down none · เลื่อนแว่น · ประกายดาวบนเลนส์ |
| `arm` / `push` | down chin up point belly shrug cover left raise raise_l · push 0–1 (นิ้วแตะสะพานแว่น) |
| `tilt` / `htilt` | เอียงตัว / เอียงหัว (องศา) |
| ท่าสำเร็จรูป | สงสัย, กวนๆ, ตกใจ, ปิ๊ง!, หัวเราะ, แลบลิ้น, มองข้ามแว่น, ดันแว่น, เขินๆ — ใช้ options ในตาราง preset ด้านบนได้ตรงๆ |
| ท่าปิดดันแว่น | `"act":{"N":{"anim":"push_glasses"}}` (จังหวะเดียวกับ pushGlassesPose) หรือ `"outro3d": true` ที่บรรทัด outro |
| `gait` | idle walk run sneak backstep crouch air — เดิน/วิ่งจริงไปตามทิศที่หัน (`"stay":true` = ย่ำอยู่กับที่) |
| `react` | jump trip(ล้ม ค้างจน act ถัดไปจึงลุก) look pant tilt |
| `look` | back (หันไม่สุด+บิดตัว ให้หน้ายังหันมาทางกล้อง) front(มองกล้อง) left right around ตัวเลข -1..1 |
| `hold` / `glow` | bag shirt shirt_peek · ประกาย (วงแสง + ดาว) |
| `pant` / `sweat` | หอบ + เหงื่อหยด |
| cast อื่น | skin (nong light tan dark ghost hex) · hair (nong short spiky long bun bald) · hairColor · top · pocket · strings · gl:"none" ah:"none" |
| ลิง | eye norm angry shock wary big blink · mo smile o grin (ยิ้มยิงฟันแบบกลัว: คิ้วกังวล เหงื่อ ตัวหดเมื่อนั่ง) · young · gait idle(นั่ง) walk run air · watch (หันหัวตามถุงของเป้า ทั้งซ้ายขวา/ก้มเงย) · scatter · tilt |

### ใน story.json
ใส่ `"bg3d"` แทน `"bg"` ในฉาก → ช็อตนั้นเป็น 3D (ซับ ป้ายแดง การ์ด นาฬิกา trans flicker ของ build.py ซ้อนบนตามเดิม) ดูสคีมาเต็มที่ docstring `tools/story/build.py` หัวข้อ "ช็อต 3D"
```json
{"cap": "*วิ่ง!!*", "scene": {"bg3d": "market", "trans": "whip",
   "chars": [{"who":"N","x":0,"z":0,"face":"front","gait":"run","hold":"bag","glow":true,"pose":{"eye":"shock","mo":"shock","ah":"zig"}},
             {"who":"M","id":"M1","x":0.9,"z":-3.2,"face":"front","gait":"run","watch":"N"}],
   "cam": {"shot":"front","from":{"shot":"front","z":1.35},"dur":0.7}}},
{"cap": "อย่าชูถุงให้ลิงเห็น!", "rule": true,
 "act": {"N":{"look":"back","pose":{"arm":"raise"}}, "M1":{"by":{"z":3.4},"hop":1.1,"dur":0.8,"delay":0.6,"stop":false}},
 "cam": {"shot":"front","orbit":-28,"dur":0.9}}
```
พิกัด 3D เป็นหน่วยโลก (x ซ้าย-ขวาจอ, z + เข้าหากล้อง; น้องสงสัยสูง ~2.2) ไม่ใช่พิกเซล · มุมกล้อง `shot`: front close medium wide side behind low top ots

### ยังขาดสำหรับฟูล 3D (EP010)
1. **ฉาก 3D มีแค่ `market` และ `cream`** — ฉากใน scenes.js ที่ยังไม่มีแบบ 3D: `bedroom_night` `bedroom_day` `dark` `street_night` `pore_zoom(_empty)` · ลิฟต์ทั้งชุด `elevator_inside/lit(_ชั้น)` `elevator_shaft(_labels/_cables/_brake/_sheave/_cw)` `elevator_hatch_up(_knock/_open)` `elevator_pit` `lobby_police` · `soi_night(_dark)` `soi_side` `store_inside(_dark)` · `market_side` (ใช้ `market` แทนได้ แต่ไม่มีหลังคาผ้าใบต่อเนื่อง/พระปรางค์)
2. **พร็อพ 3D ที่ยังไม่มี:** `pole` (เสาไฟ) — มีแล้ว: fruit_stall umbrella shophouse snack_bag crates bin
3. **ตัวละครพิเศษที่ยังไม่มีใน 3D:** `hat` guard/helmet, `lamp`, `mannequin`, `silhouette`, ตาแบบหุ่น
4. **เอฟเฟกต์ที่ยังผูกกับ 2.5D:** `jumpscare` (ทั้งแบบพุ่งเต็มจอและแบบโผล่จากช่อง `peek`), `lying` + ผ้าห่ม, `behind_glass`, `struggle`, ไฟสลับสี `fx-pulse` / ไฟฉุกเฉินลิฟต์ที่ดับตาม `flicker` (ตอนนี้ flicker เป็นแค่หรี่จอทับวิดีโอ 3D)
5. **ปากขยับตอนพูด** ยังไม่มีทั้ง 2.5D/3D · ลิงยังไม่มี `fur`/`face` หลายแบบในแผ่นท่า (ใส่สีได้แล้ว)
6. **ความเร็วเรนเดอร์** ~10 วิ ต่อ 1 วิคลิป (CPU SwiftShader) → คลิปฟูล 3D 90 วิ ≈ 15 นาที/รอบ (make.sh แคชช็อตที่ไม่เปลี่ยน)
