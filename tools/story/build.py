#!/usr/bin/env python3
"""story.json + audio/timings.json -> video/index.html (HyperFrames 1080x1920) ในลายเส้นของช่อง

ใช้: python3 tools/story/build.py episodes/<EP>
ต้องมี: <EP>/story.json, <EP>/audio/timings.json, <EP>/audio/mix.wav

story.json (ย่อ):
{
 "next": "ตอนหน้า: ...",                    # การ์ดตอนหน้า (ขึ้นตอนท้าย)
 "next_label": "ตอนหน้า",                   # (ไม่บังคับ) หัวการ์ดท้าย เช่น "จบแล้ว" สำหรับตอนจบซีรีส์
 "next_top": 1100,                          # (ไม่บังคับ) ตำแหน่งบนของการ์ดตอนหน้า px ค่าเดิม 300 — ย้ายเมื่อบังภาพสำคัญ
 "cast": {"G": {kid options}},             # ตัวละครเสริม; "N" = น้องสงสัย (ค่าเริ่มต้น)
 "lines": [ {                               # 1 บรรทัด = 1 บรรทัดใน script.tts.txt (เรียงตรงกัน)
   "cap": "ข้อความซับ *คำเน้น*",              # *...* = สีส้ม
   "scene": {"bg": "bedroom_night", "push": 1.08, "shake": false,
             "chars": [{"who": "N", "x": 300, "y": 700, "w": 460, "pose": {...}, "lying": false,
                        "enter": "fade", "blink": true}]},
   "card": {"k": "หัวข้อ", "n": "7.6", "u": "%", "src": "ผู้แต่ง ปี · วารสาร"},
   "clock": {"t": "03:00", "s": "ตีสาม"},
   "rule": true,                            # ป้ายแดงคำสั่งเอาตัวรอด: ซับบรรทัดนี้กลายเป็นป้ายแดงตัวหนาขาว เด้งเข้า+สั่นเล็กน้อย
                                            #   (ตำแหน่งเดียวกับซับ = พื้นที่ปลอดภัย; *...* ในป้าย = สีเหลือง)
   "jumpscare": "G",                        # ตุ้งแช่: ตัวละครนี้พุ่งเต็มจอ + แฟลช + จอสั่น (ตัวดึงคนดูกลับช่วง 8–13 วิ)
                                            #   แบบโผล่จากช่อง: {"who":"Y","pose":{...},"bg":"elevator_hatch_up_open","peek":"down",
                                            #   "hole":[390,400,300,300],"zoom":2.6} -> หัวโผล่ในช่อง แล้วกล้องพุ่งเข้าหาช่อง + แฟลช + สั่น
   "outro": true                            # บรรทัดปิด: น้องสงสัยดันแว่นกลางจอ (ใส่ที่บรรทัดแรกของท่าปิด)
 } ]
}
ตัวละครโผล่จากช่อง (ใน chars หรือ jumpscare): "peek": "down" | "up", "hole": [x, y, กว้าง, สูง] (ค่าเริ่มต้น = ช่องหลังคา
  ของ elevator_hatch_up_open [390,400,300,300]) -> เห็นแค่หัวในกรอบช่อง ตัวที่เหลือถูกตัดออก
  "down" = ห้อยหัวลงมาจากข้างบน (กลับหัว ตัวอยู่เหนือช่อง), "up" = โผล่หัวขึ้นจากขอบล่างของช่อง
  x/y ไม่ต้องใส่ (คำนวณให้หัวอยู่กลางช่อง) · "w" = ขนาดตัว (ค่าเริ่มต้น ≈ หัวกว้าง 85% ของช่อง) · "dy" = เลื่อนหัวลง/ขึ้นเพิ่ม (px)
  "drop": px ให้หัวล้นขอบล่างของช่องได้ · เข้าฉากแบบเลื่อนออกมาจากช่อง 0.45 วิ (ปิดด้วย "enter": "none")
ฉากต่อเนื่อง: ถ้าบรรทัดไม่มี "scene" จะใช้ฉากของบรรทัดก่อนหน้าต่อ (ไม่ตัดภาพ)
ไฟกะพริบ (หลอดไฟจะเสีย): "flicker" ใส่ใน "scene" (เริ่มที่บรรทัดแรกของฉาก) หรือที่ระดับบรรทัด (เริ่มกลางฉากที่บรรทัดนั้น)
  "flicker": true                      -> ฉากมืดวูบ-สว่างไม่สม่ำเสมอ ตั้งแต่บรรทัดนั้นจนจบฉาก (ต่อเนื่องข้ามบรรทัดที่ไม่มี "scene")
  "flicker": 2.5                       -> กะพริบแค่ 2.5 วิ (ไม่เกินจบฉาก)
  "flicker": {"dur": 2.5, "rate": 1.6, "depth": 0.72, "seed": 7, "delay": 0.1}
             rate = ครั้ง/วิ เฉลี่ย (สูงสุด 2.5) · depth = ความมืดตอนดับ 0.2–0.85 · seed = เปลี่ยนแพตเทิร์น · delay = เริ่มหลังต้นบรรทัด
  เป็นการหรี่มืดทับฉาก (ไม่ใช่แฟลชขาว) เว้นจุดดับ ≥ 0.36 วิ -> ≤ 3 ครั้ง/วินาที ปลอดภัยต่อผู้ไวแสง; ซับ/การ์ดไม่มืดตาม
  จังหวะสุ่มแบบ seed คงที่ (tools/story/flicker.py) เรนเดอร์ซ้ำได้เท่าเดิม · ดวงไฟฉุกเฉิน (.el-emlight + แสง .el-emglow
  ใน elevator_inside*/elevator_hatch_up*) ดับตามพร้อมกัน · cues.py ใส่เสียงไฟช็อต (flicker_buzz) ตอนดับให้อัตโนมัติ
ไฟสลับสี (อัตโนมัติ ไม่ต้องใส่อะไรใน story.json): ฉากที่มีชิ้น class fx-pulse-a / fx-pulse-b (เช่น bg "lobby_police" ไฟตำรวจแดง/ฟ้า)
  สองกลุ่มสว่างสลับกันแบบ sine รอบละ 1.2 วิ (< 2 ครั้ง/วิ ปลอดภัยต่อผู้ไวแสง) ตลอดฉาก
หมวก/ไฟคาดหัว: ใส่ใน cast หรือ pose ได้เลย -> ส่งถึง kid() ตรงๆ: "hat": "guard" | "helmet", "hatTilt": องศา, "lamp": true
  (lamp ชั้นตาปิดจะวาดแค่ดวงไฟ ไม่วาดลำแสงซ้ำ)
ฉากใหม่ EP007:
  "soi_night" ซอยไทยตอนดึก มองยาวไปปลายซอย เสาไฟ 3 ต้น ต้นสุดท้ายมีวงแสงบนพื้น (ใส่ "flicker" -> เสาต้นสุดท้ายวูบดับ)
     น้องสงสัยหน้าล่างซ้าย {x:60,y:760,w:440} · เงาคน/หุ่นใต้เสาต้นสุดท้าย {x:575,y:780,w:160}
  "soi_night_dark" ซอยเดียวกัน เสาต้นสุดท้ายดับ
  "store_inside" / "store_inside_dark" ในร้านสะดวกซื้อสว่าง (ไม่ใช่แบรนด์จริง) กระจกหน้าร้านเห็นซอยมืด (_dark = เสาไฟข้างนอกดับ)
     ตัวละครข้างนอก: ใส่ "behind_glass": true (หรือตัวเลข 0–1 = ความทึบ ค่าเดิม .85) ใน char -> ถูกตัดให้อยู่ในกรอบกระจก
     หรี่/เบลอเล็กน้อย + มีเงาสะท้อนและกรอบกระจกทับ · ไกลใต้เสา {x:575,y:715,w:150} · ชิดกระจก {x:600,y:560,w:300}
     ตัวละครในร้าน (ไม่ใส่ behind_glass) วาดทับกระจกตามปกติ {x:60,y:760,w:440}
ตัวละครพิเศษ (kid.js): "mannequin": true = หุ่นโชว์เสื้อ (ผิวครีมเรียบ หัวโล้น รอยต่อคอ/ไหล่ ขาตั้งเสา ตาวาดแบบหุ่น
  eye "side" = มองไปทางอื่น, "norm" = จ้องมาที่คนดู) · "silhouette": true (หรือ hex) = เงาคนดำทึบ ไม่มีหน้า + ขอบแสงจางๆ ให้เห็นบนฉากมืด
  ทั้งสองแบบไม่กะพริบตาและไม่หายใจ (ยืนนิ่ง)
ฉากใหม่ EP006: "elevator_pit" (หลุมใต้ลิฟต์มองขึ้น — คู่กับช่างใส่ helmet+lamp ที่ {x:230,y:520,w:620}),
  "lobby_police" (ล็อบบี้กลางคืน ประตูลิฟต์เปิด ไฟตำรวจสาด — ตัวละคร {x:300,y:900,w:460})
อนิเมชัน (เพิ่ม 2026-12-07) — ใส่ key ใหม่เมื่อไรค่อยทำงาน ไม่ใส่ = ภาพเหมือนเดิมทุกพิกเซล
  "motion": true  (ระดับ story) -> ตัวละครทุกตัวมีชีวิตตลอด: หายใจ/โยกหัว/ผมชี้แกว่ง/กะพริบตา (ตอนใหม่ควรใส่เสมอ)
  ตัวละคร (ใน scene.chars) และ "act" ระดับบรรทัดใช้ key ชุดเดียวกัน:
   "gait": "idle"|"walk"|"run"|"sneak"(เดินย่อง)|"backstep"(ถอยหลัง)|"crouch"(หมอบ/หลบ)|"air"(ลอยกลางอากาศ)
   "face": "right"|"left"|"front"|"back"(หันหลัง)   "speed": 1.6 (รอบท่าเร็วขึ้น)   "pant": true (หอบ+เหงื่อ)
   "look": "back"(หันมองข้างหลัง)|"front"|"left"|"right"|"around"(หันซ้ายขวาไปมา)|ตัวเลข -1..1
   "to": {"x":..,"y":..,"w":..} เดินไปจุด (w เปลี่ยน = เดินเข้า/ออกห่างกล้อง) · "by": {"x":+600} เลื่อนสัมพัทธ์ (ใช้กับฝูง)
   "exit": "left"|"right" ออกนอกเฟรม · "dur"/"delay"/"ease" ของการเคลื่อนที่ (ค่าเริ่ม: ถึงต้นบรรทัดถัดไป, ease sine.inOut)
   "hop": 220 กระโดดโค้งสูง 220px ระหว่าง to (ขึ้นหลังคา/ข้ามของ) · "stop": false = เดินถึงแล้วไม่หยุดยืน
     (to โดยไม่ระบุ gait = เดินเอง หันตามทิศเอง ถึงแล้วยืนหายใจ; ฉากที่มี track = ไม่หยุด)
   "react": "jump"(สะดุ้งกระโดด) | "trip"(สะดุดล้ม ค้างจน act ถัดไปจึงลุก) | "look" | "pant"
  ตัวละคร: "enter": "left"|"right" = เดินเข้าจากนอกเฟรมมาที่ x,y · "id": "M2" = ชื่อเฉพาะให้ act อ้าง (ไม่ใส่ = อ้างด้วย who ทุกตัวที่ who ตรง)
  ตัวอย่าง: "chars":[{"who":"N","x":230,"y":842,"w":380,"gait":"walk","face":"right"}]
            บรรทัดถัดไป: "act": {"N": {"gait":"run","look":"back"}, "S": {"gait":"run","to":{"x":20}}}
  "kind" ใน cast = ตัววาดอื่นจาก ACTORS ใน kid.js: "monkey" (ลิงสี่ขา ควบ/นั่ง/กระโจน รับ gait/face/to/hop เหมือนกัน)
     เช่น "cast": {"M": {"kind":"monkey","eye":"angry","mo":"grin"}} — ลิงอยู่ครึ่งล่างของกล่อง (w 300 ≈ ตัวยาว 260px)
  ฉากเลื่อน (กล้องตามตัวละคร): "track": 300 ใน scene (px/วิ ของพื้น; ลบ = ไปทางซ้าย) หรือที่บรรทัด (เปลี่ยนความเร็วกลางฉาก เร่ง/ผ่อน 0.5 วิ)
     ใช้ได้กับฉากที่มีใน PAR (scenes.js): "soi_side" (ซอยกลางคืนด้านข้าง 4 ชั้น parallax), "market_side" (ตลาดบ่าย ดูด้านล่าง) — ตัวละครเดิน/วิ่งอยู่กับที่ ฉากไหลผ่าน
     แนะนำ: เดิน 150–300, วิ่ง 600–750 · ≥ 350 = มีเส้นความเร็ว + กล้องโยกตามจังหวะวิ่งอัตโนมัติ
     เว้นที่ด้านหน้าทิศวิ่ง (lead room): วิ่งไปขวา -> วางตัวเอก x≈200–260 (w 380) ตัวไล่ x -150..20
     เท้าบนพื้นฉากด้านข้าง y 1400: top = 1400 − 1.47·w (w 380 -> y 842, w 430 -> y 768)
  กล้อง: "cam": {"z":1.3,"x":470,"y":1130,"dur":.5,"ease":"power2.out","delay":0,"from":{"z":1,"x":540,"y":960}}
     ใน scene (เริ่มฉาก) หรือที่บรรทัด (ต่อจากค่าล่าสุด) -> ซูม/แพนให้จุด (x,y) อยู่กลางจอ (ช็อตกว้าง->ใกล้) แทน "push"
  เปลี่ยนช็อต: "trans": "whip" (แพนเร็ว+เบลอ ไปซ้าย) | "whip_right" | "punch" (ซูมกระแทกเข้า) | "fade" (ซ้อนจาง 0.35 วิ) ใน scene
  พร็อพ: "props": [{"p":"bin","x":230,"y":1010,"w":290,"front":true}] (PROPS ใน scenes.js: bin, crates, pole, fruit_stall, umbrella, snack_bag)
     front = ทับตัวละคร (หลบหลังของ) · "scroll": true = เลื่อนไปกับพื้นในฉาก track · "flip": true
  shake: ใช้เฉพาะจุดกระแทกจริง (ไฟดับ ตุ้งแช่) — ความตกใจอื่นใช้ react jump / look / gait แทน
  ของใหม่ EP008 (2026-12-07):
   ฉากเลื่อน "market_side" = ตลาดลพบุรีบ่าย 4 ชั้น (พระปรางค์สามยอดไกล f .1 · ตึกแถว f .45 · แผงผ้าใบ+โต๊ะผลไม้/ขนม f 1 · ตะกร้าฉากหน้า f 1.5)
     ไม่มี track = ภาพนิ่ง · เท้าบนพื้น y 1400 เหมือน soi_side · หลังคาผ้าใบต่อเนื่องตลอดแนว ขอบบน y 900 (ROOF) ลิงนั่ง/วิ่งบนหลังคาได้
     วางลิง: top = ROOF/พื้น − 1.469·w -> บนหลังคา w 200 -> y 606, w 230 -> y 562 · บนพื้น w 220 -> y 1077, w 170 (ลูกลิง) -> y 1150
     ลงจากหลังคา: "act":{"M":{"to":{"y":1077},"hop":70,"dur":.55}} (ทั้งฝูงพร้อมกัน; ลิงจะเป็นท่ากระโจนระหว่างลอย)
   พร็อพใหม่: "fruit_stall" (แผงผลไม้เดี่ยว หลังคาส้มขาว y_หลังคา = y + 0.04·w; วางพื้น: y = 1400 − 1.107·w; front:true = ลอด/หลบหลังโต๊ะ)
     "umbrella" (ร่มตลาดใหญ่หันหน้าเข้ากล้อง ฐานตะกร้า; วางพื้น: y = 1400 − 1.654·w; front:true = มุดหลังร่ม — วางตัวละครให้หน้าอยู่ข้างเสาร่ม ไม่ใช่หลังเสา)
     "snack_bag" (ถุงขนมมีประกาย ตัวเดียวกับที่ตัวละครถือ)
   "hold": "bag" | "shirt" | "shirt_peek" (ใน char / act / pose) -> ถือถุงขนมใส (แกว่งตามก้าว) / ยัดในเสื้อท้องป่อง / ท้องป่อง+ชายถุงโผล่
     "glow": true = ถุงมีประกาย · ค้างจนกว่า act ถัดไปเปลี่ยน ("hold": "" = ไม่ถือ) · มือที่ถือขึ้นกับ "arm" ใน pose:
     down/เดิน/วิ่ง = มือฝั่งใกล้กล้อง · "raise" = ชูถุงมือขวา · "raise_l" = ชูมือซ้าย · "point" = ชี้/โบกมือขวา ถุงอยู่มือซ้าย · "belly" = กอดถุงหน้าท้อง
   "watch": "N" (who หรือ id ในฉากเดียวกัน; ใน char หรือ act; "watch": null = เลิก) -> หันหัวตามถุงของเป้าหมายตลอดเวลา (วัดตำแหน่งถุงจริงบนจอ
     รวมกล้อง/ฉากเลื่อน/การเดิน ทีละ 1/15 วิ) — ลิงหันหัวขึ้นลง/หันกลับหลังได้ · คนจะหันซ้ายขวา · ไม่มีถุง = มองกลางตัวเป้า
   "react": "tilt" -> เอียงหัวงงๆ (ค่อยๆ เอียงใน 0.3 วิ ค้างจน act ถัดไป)
   "scatter": true | {"keep": ["M3"]} ใน act ของฝูง (who เดียวกัน) -> แยกย้ายวิ่งออกนอกเฟรมคนละทิศ (สลับซ้าย/ขวาตามลำดับในฝูง,
     ทุกตัวที่ 3 กระโจนออก, ออกตัวเหลื่อม 0.12 วิ) · keep = id ที่ไม่ไป (สั่ง act แยกด้วย id เช่น "M3":{"look":"around"})
   "scroll": true ใน char ของฉากที่มี track -> ตัวละครอยู่กับที่บนพื้น/หลังคา เลื่อนไปกับฉาก (เช่นลิงนั่งบนหลังคาแผงขณะ N เดินผ่าน)
     ห้ามใช้กับตัวที่เดิน/วิ่งตาม (ตัวที่วิ่งตามไม่ต้องใส่ — วิ่งอยู่กับที่แบบเดิม)
   ลิง (cast kind "monkey") เพิ่ม: mo "grin" = ยิ้มยิงฟันแบบกลัว/ยอม (ปากกว้าง ฟันกัดกัน คิ้วกังวล เหงื่อ ตัวหด — ไม่ใช่ขู่)
     eye "wary" (ตาเล็กระแวง) | "big" (ตาโตใส) · "young": true = ลูกลิงหัวโตตาโต · กะพริบตาเองเมื่อ motion
     ตัวอย่าง cast: "M": {"kind":"monkey","eye":"wary","mo":"grin"}, "B": {"kind":"monkey","young":true}
  ข้อจำกัด: ตัวละครที่ peek/lying/behind_glass ยังเป็นแบบเดิม (ไม่เคลื่อนไหว) · ทุกท่าเป็นเฟรมที่วาดล่วงหน้า 16 จังหวะ/รอบ
ช็อต 3D (เพิ่ม 2026-12-08) — แบบผสม: ฉากใดใส่ "bg3d" แทน "bg" = ช็อตนั้นเป็น 3D ทั้งช็อต (tools/story3d/) ไม่ใส่ = เหมือนเดิมทุกไบต์
  "scene": {"bg3d": "market", "trans": "whip",                       # ฉาก 3D: "market" (ตลาด ถนนตามแนว z) | "cream" (สตูดิโอครีม)
            "chars": [{"who":"N","x":0,"z":0,"face":"front","gait":"run","hold":"bag","glow":true,"pose":{"eye":"shock","mo":"shock","ah":"zig"}},
                      {"who":"M","id":"M1","x":0.9,"z":-3.2,"face":"front","gait":"run","watch":"N"}],
            "props": [{"p":"umbrella","x":-1.5,"z":2,"rot":0}],    # fruit_stall umbrella shophouse snack_bag crates bin (x z y rot scale seed)
            "cam": {"shot":"front","follow":"N","from":{"shot":"front","z":1.35},"dur":.7}}
  บรรทัดถัดไปในฉากเดียวกัน: "act" (key ชุดเดียวกับ 2.5D) + "cam" (เปลี่ยนมุมกลางฉาก) -> แปลงเป็นเหตุการณ์ในช็อต 3D ตามเวลาใน timings.json
  พิกัด 3D: หน่วยโลก (น้องสงสัยสูง ~2.2) · x ซ้าย/ขวาจอ, z เข้าหากล้อง(+)/ออกห่าง(-) · "y" = ยืนบนที่สูง (โต๊ะ 0.9, ร่ม 2.4)
    "face": "front"(หันหากล้อง) | "back" | "left" | "right" | องศา · ไม่ใช้ x/y/w แบบพิกเซลของ 2.5D
  ท่า/สีหน้า: "pose" ใช้ key เดียวกับ kid() ทุกตัว (eye brow mo ah gl arm push gdy glint tilt) · ลิง eye/mo/young เหมือน 2.5D
  การเคลื่อนไหว: gait idle walk run sneak backstep crouch air — gait ที่เดินได้ = เดินจริงไปตามทิศที่หัน (วิ่ง ~4.2 หน่วย/วิ) · "stay": true = ย่ำอยู่กับที่
    "speed" "to":{"x","z","y"} "by":{"x","z"} "exit":"left|right|front|back" "hop": สูง(หน่วยโลก ~1) "stop":false "dur" "delay" "ease"
    "look": back|front(มองกล้อง)|left|right|around|-1..1 · "react": jump|trip|look|pant|tilt · "watch":"N" · "scatter":{"keep":[..]}
    "hold": bag|shirt|shirt_peek · "glow" · "pant" · "enter": "left|right|front|back" (เดินเข้าฉาก) · "anim": "push_glasses" (ท่าดันแว่นตามเวลา)
  กล้อง "cam": {"shot": front(นำหน้าตัววิ่ง)|close|medium|wide|side|behind|low|top|ots, "follow": who/id (ค่าเริ่ม N; null = พิกัดโลก),
    "pos":[x,y,z] "look":[x,y,z] (ระยะจากเป้า — แทนค่าของ shot), "orbit": องศาหมุนรอบเป้า, "z": ซูม, "dur" "ease" "delay", "from": {มุมเริ่ม}}
  ซ้อนบนช็อต 3D ได้ตามเดิม: ซับ/rule/card/clock/flicker/trans/shake/next · "push" ค่าเริ่ม 1.0 (ใช้กล้อง 3D แทน)
  ท่าปิด 3D: "outro3d": true (ที่บรรทัด outro หรือระดับ story) -> ดันแว่นในสตูดิโอครีม 3D ("outro_bg3d": ชื่อฉาก 3D อื่นได้)
    "outro_cam": {"from": {"pos":[x,y,z],"look":[..]}, "pos":[..], "look":[..]} = มุมกล้องท่าปิด 3D (พิกัดโลก ตัวละครยืนที่ 0,0,0)
      ค่าเริ่ม from pos [0.5,2.1,4.4] look [0,1.25,0] -> pos [0.25,2.1,3.7] look [0,1.45,0] · มีการ์ด "next" มุมบน -> ถอยกล้อง/ยกจุดมองให้หัวพ้นการ์ด
  เรนเดอร์: build.py เขียน video/3d/<scN>.json -> make.sh เรียก tools/story3d/render.mjs -> video/assets/3d/<scN>.mp4 (ข้ามถ้า hash เดิม)
    ~10 วิ ต่อ 1 วิคลิป (SwiftShader 1080x1920) · ตัวอย่างครบ: episodes/_demo-3d-hybrid/story.json · แผ่นท่า: episodes/_demo-3d-hybrid/poses.png
"""
import json, os, re, shutil, sys, html
import flicker as FL

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
EP = os.path.abspath(sys.argv[1])
S = json.load(open(f"{EP}/story.json", encoding="utf-8"))
TM = json.load(open(f"{EP}/audio/timings.json", encoding="utf-8"))
L = S["lines"]; TL = TM["lines"]
assert len(L) == len(TL), f"story.json มี {len(L)} บรรทัด แต่ timings มี {len(TL)}"
OUT = f"{EP}/video"; A = f"{OUT}/assets"
for d in ("lib", "fonts", "audio"): os.makedirs(f"{A}/{d}", exist_ok=True)

# ---------- คัดลอก asset (ทั้งหมดอยู่ในโปรเจกต์ ไม่มีลิงก์ภายนอก) ----------
shutil.copy(f"{ROOT}/character/kid.js", f"{A}/lib/kid.js")
shutil.copy(f"{ROOT}/tools/story/scenes.js", f"{A}/lib/scenes.js")
gsap = f"{ROOT}/tools/story/vendor/gsap.min.js"
shutil.copy(gsap, f"{A}/lib/gsap.min.js")
for f in os.listdir(f"{ROOT}/assets/fonts"):
    if f.endswith((".woff2", ".txt")): shutil.copy(f"{ROOT}/assets/fonts/{f}", f"{A}/fonts/{f}")
shutil.copy(f"{EP}/audio/mix.wav", f"{A}/audio/mix.wav")
import wave
with wave.open(f"{EP}/audio/mix.wav") as w: END = round(w.getnframes() / w.getframerate(), 3)

T = [ln["start"] for ln in TL]; E = [ln["end"] for ln in TL]
CAST = {"N": {}}; CAST.update(S.get("cast", {}))
# ฉากที่มีชั้นหน้า (กระจก) — อ่านชื่อจาก const FG = {...} ใน scenes.js
_fg = re.search(r"^const FG = \{(.*?)^\};", open(f"{ROOT}/tools/story/scenes.js", encoding="utf-8").read(), re.M | re.S)
FG_BGS = set(re.findall(r"^\s*(\w+):", _fg.group(1), re.M)) if _fg else set()
_par = open(f"{ROOT}/tools/story/scenes.js", encoding="utf-8").read()
PAR_BGS = set(re.findall(r"^PAR\.(\w+) = \{", _par, re.M))  # ฉากเลื่อนได้ (parallax)
H, J = [], []  # html, gsap

def esc(s): return html.escape(s, quote=True)

MARKS = set("\u0e31\u0e34\u0e35\u0e36\u0e37\u0e38\u0e39\u0e3a\u0e47\u0e48\u0e49\u0e4a\u0e4b\u0e4c\u0e4d\u0e4e")

def words(text, hl=True):
    """ข้อความ -> HTML ที่ตัดบรรทัดเฉพาะตรงช่องว่าง (ภาษาไทยไม่มีช่องว่างระหว่างคำ เบราว์เซอร์ชอบตัดกลางคำ เช่น "รูท/วาร")
    แต่ละก้อนระหว่างช่องว่างห้ามตัด (.w nowrap) ยกเว้นก้อนกว้างเกิน ~20 ตัวอักษร (ไม่นับสระบน/ล่าง วรรณยุกต์) (ปล่อยให้ตัดเอง กันล้นกล่อง)
    *...* = คำเน้นสีส้ม (คร่อมช่องว่างได้)"""
    out, on = [], False
    for chunk in text.split(" "):
        seg, buf = [], ""
        for ch in chunk:
            if ch == "*" and hl:
                if buf: seg.append((on, buf)); buf = ""
                on = not on
            else: buf += ch
        if buf: seg.append((on, buf))
        inner = "".join(f'<span class="y">{esc(t)}</span>' if y else esc(t) for y, t in seg)
        n = sum(1 for c in chunk if c != "*" and c not in MARKS)  # นับเฉพาะตัวที่กินที่ (ไม่นับสระบน/ล่าง วรรณยุกต์)
        out.append(f'<span class="w">{inner}</span>' if 0 < n <= 20 else inner)
    return " ".join(out)

# เส้นเกร็ง + เหงื่อ รอบตัวละคร (พิกัดเดียวกับ kid.js) — ใช้กับ "struggle": true
STRAIN = ('<svg class="st" id="{id}s" viewBox="20 -40 260 400" style="position:absolute;inset:0;width:100%;height:100%">'
          '<g stroke="#2B2B2B" stroke-width="6" stroke-linecap="round" fill="none">'
          '<path d="M36 70 l-14 -10 M30 98 l-18 0 M36 126 l-14 10"/><path d="M264 70 l14 -10 M270 98 l18 0 M264 126 l14 10"/>'
          '<path d="M60 300 l-16 8 M70 322 l-12 14"/><path d="M240 300 l16 8 M230 322 l12 14"/></g>'
          '<path d="M236 92 Q248 114 236 122 Q224 114 236 92Z" fill="#9ED8FF" stroke="#2B2B2B" stroke-width="4"/>'
          '<path d="M70 104 Q80 122 70 129 Q60 122 70 104Z" fill="#9ED8FF" stroke="#2B2B2B" stroke-width="4"/></svg>')

def blink_opts(opts):
    """ชั้นตาปิด (ซ้อนทับตัวหลัก 0.12 วิ): ไฟคาดหัว lamp:true -> "lens" กันลำแสงซ้อนสองชั้นจนดูวูบ"""
    return {**opts, "eye": "blink", **({"lamp": "lens"} if opts.get("lamp") is True else {})}

def peek_html(cid, c, opts, blink=True):
    """ตัวละครโผล่จากช่อง: กล่องตัด (overflow hidden) ขนาดเท่าช่อง + ตัวละครกลับหัว (down) ให้หัวอยู่กลางช่อง
    สัดส่วน kid(): หัวกลม cx150 cy140 r90 ใน viewBox 20 -40 260 400 -> ศูนย์กลางหัวอยู่ที่ 50% กว้าง, 45% สูง; หัวกว้าง ≈ 0.69w"""
    hx, hy, hw, hh = c.get("hole", [390, 400, 300, 300]); down = c.get("peek") == "down"
    w = c.get("w", round(hw * .85 / .69)); h = round(w * 400 / 260)
    fy = .55 if down else .45  # ตำแหน่งศูนย์กลางหัวในกล่อง (หลังกลับหัว)
    left = round(hw / 2 - w / 2); top = round(hh / 2 - fy * h + c.get("dy", 0))
    bl = (f'<div class="k bl" id="{cid}x" data-kid="{esc(json.dumps(blink_opts(opts), ensure_ascii=False))}"></div>'
          if blink and opts.get("eye", "norm") not in ("sleep", "blink", "creepy", "laugh", "cool") else "")
    return (f'<div style="position:absolute;left:{hx}px;top:{hy}px;width:{hw}px;height:{hh + c.get("drop", 0)}px;overflow:hidden">'
            f'<div class="ch" id="{cid}" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px">'
            f'<div style="position:absolute;inset:0;transform:rotate({180 if down else 0}deg)"><div class="br" id="{cid}b">'
            f'<div class="k" data-kid="{esc(json.dumps(opts, ensure_ascii=False))}"></div>{bl}</div></div></div></div>'), (-h if down else h)

# ---------- การเคลื่อนไหว (motion) — เพิ่ม 2026-12-07 ดูสคีมาใน docstring หัวข้อ "อนิเมชัน" ----------
MOTION = {"used": False, "whip": False}
FACE = {"right": 1, "left": -1, "front": 0, "back": 0}
MKEYS = {"gait", "face", "to", "by", "exit", "look", "react", "kind", "pant", "speed", "id", "hop", "hold", "glow", "watch", "scatter", "scroll"}
SCN = {"ids": {}}  # ตัวละครในฉากปัจจุบัน: who/id -> cid (ใช้กับ "watch")
def scatter_fix(c, A):
    """"scatter" (แยกย้าย): แปลง act ของฝูงเป็น exit คนละทิศต่อตัว — สลับซ้าย/ขวาตามลำดับในฝูง, ทุกตัวที่ 3 กระโจนออก (hop),
    ออกตัวเหลื่อมกัน 0.12 วิ/ตัว · {"keep": ["M1"]} = ตัวที่ไม่แยกย้าย (ยืนอยู่ ใช้ act ด้วย id สั่งหันมองแทน)"""
    sc = A.get("scatter")
    if not sc: return A
    B = {k: v for k, v in A.items() if k != "scatter"}
    keep = sc.get("keep", []) if isinstance(sc, dict) else []
    if c.get("id") in keep: return B
    gi = c.get("_gi", 0); right = (c.get("x", 330) + c.get("w", 420) / 2) >= 540
    go_right = right if gi % 2 == 0 else not right
    B.update({"exit": "right" if go_right else "left", "delay": A.get("delay", 0) + .12 * gi})
    B.setdefault("gait", "run"); B.setdefault("speed", 1 + .12 * (gi % 3))
    if gi % 3 == 2: B.setdefault("hop", 170)
    return B
def fx(v): return round(float(v), 3)
def acts_for(c, i, j1):
    """act ระดับบรรทัดที่อ้างถึงตัวละครนี้ (ด้วย "id" หรือ "who") ในบรรทัด i..j1-1"""
    ids = {c.get("who", "N")} | ({c["id"]} if c.get("id") else set())
    return [(j, A) for j in range(i, j1) for key, A in (L[j].get("act") or {}).items() if key in ids]
def is_anim(c, i, j1, sc):
    if c.get("peek") or c.get("lying") or c.get("behind_glass"): return False
    return bool(S.get("motion") or sc.get("track") or MKEYS & set(c) or c.get("enter") in ("left", "right") or acts_for(c, i, j1))
def line_end(j): return (T[j + 1] - .05) if j + 1 < len(L) else END

def motion_char(cid, c, opts, i, j1, a, b, track):
    """ตัวละครเคลื่อนไหว: คืน HTML; ใส่ tween ตำแหน่ง/ท่า ลง J; เฟรมท่า (เดิน/วิ่ง/หายใจ/กะพริบ) สร้างฝั่ง JS ด้วย motion()"""
    MOTION["used"] = True
    x0, y0, w0 = c.get("x", 330), c.get("y", 700), c.get("w", 420); h0 = w0 * 400 / 260
    still = bool(opts.get("mannequin") or opts.get("silhouette"))
    for hk in ("hold", "glow"):
        if c.get(hk): opts[hk] = c[hk]
    first = {k: v for k, v in c.items() if k in MKEYS | {"pose", "dur", "delay", "ease", "stop"} and k != "pose"}
    cur = [x0, y0, w0]
    if c.get("enter") in ("left", "right"):  # เดินเข้าจากนอกเฟรม
        cur = [-w0 - 40 if c["enter"] == "left" else 1120, y0, w0]; first.setdefault("to", {"x": x0, "y": y0})
        J.append(f'tl.set("#{cid}",{{x:{fx(cur[0] - x0)},y:0,scale:1,transformOrigin:"0px 0px"}},{a:.3f});')
    acts = [(a if not first.get("delay") else T[i] + first["delay"], first, i)]
    acts += [(T[j] + A.get("delay", 0), A, j) for j, A in ((j, scatter_fix(c, A)) for j, A in acts_for(c, i, j1))]
    acts.sort(key=lambda z: z[0])
    changes, over = [], []
    d_now = FACE.get(c.get("face"), 0); g_now = c.get("gait", "idle"); rot = 0
    if c.get("watch"): first["watch"] = c["watch"]
    for k, (ta, A, j) in enumerate(acts):
        nxt = acts[k + 1][0] if k + 1 < len(acts) else b
        ch = {}
        if "gait" in A: ch["gait"] = A["gait"]
        if "face" in A: ch["dir"] = FACE[A["face"]]; ch["back"] = A["face"] == "back"; ch["turn"] = None
        if "speed" in A: ch["sp"] = A["speed"]
        if "pant" in A: ch["pant"] = bool(A["pant"])
        if "pose" in A and k: ch["pose"] = A["pose"]
        for hk in ("hold", "glow"):  # ของถือ: ส่งต่อให้ kid() เหมือน pose (ค้างจนเปลี่ยน; "hold": "" = ปล่อยมือ)
            if hk in A and k: ch["pose"] = {**ch.get("pose", {}), hk: A[hk]}
        if "watch" in A: ch["watch"] = SCN["ids"].get(A["watch"]) if A["watch"] else None
        tgt = None
        if "to" in A: tgt = [A["to"].get("x", cur[0]), A["to"].get("y", cur[1]), A["to"].get("w", cur[2])]
        if "by" in A: tgt = [cur[0] + A["by"].get("x", 0), cur[1] + A["by"].get("y", 0), cur[2] * A["by"].get("scale", 1)]
        if "exit" in A: tgt = [-cur[2] - 60 if A["exit"] == "left" else 1140, cur[1], cur[2]]
        if tgt:
            dur = A.get("dur", max(.3, line_end(j) - ta))
            dx = tgt[0] - cur[0]; g = ch.get("gait", g_now)
            if g in ("idle", "crouch") and "gait" not in A and not A.get("hop"): g = ch["gait"] = "walk"
            if "face" not in A and abs(dx) > 4:
                ch["dir"] = (1 if dx > 0 else -1) * (-1 if g == "backstep" else 1); ch["back"] = False; ch["turn"] = None
            ease = A.get("ease", "power1.in" if "exit" in A else "sine.inOut")
            J.append(f'tl.fromTo("#{cid}",{{x:{fx(cur[0] - x0)},y:{fx(cur[1] - y0)},scale:{fx(cur[2] / w0)},transformOrigin:"0px 0px"}},'
                     f'{{x:{fx(tgt[0] - x0)},y:{fx(tgt[1] - y0)},scale:{fx(tgt[2] / w0)},duration:{dur:.3f},ease:"{ease}",immediateRender:false}},{ta:.3f});')
            if A.get("hop"):  # กระโดดโค้งระหว่างเคลื่อนที่ (ขึ้นหลังคา/ข้ามของ)
                hp = A["hop"]
                J.append(f'tl.fromTo("#{cid}h",{{y:0}},{{y:{-hp},duration:{dur / 2:.3f},ease:"power2.out",immediateRender:false}},{ta:.3f});'
                         f'tl.to("#{cid}h",{{y:0,duration:{dur / 2:.3f},ease:"power2.in"}},{ta + dur / 2:.3f});'
                         f'tl.fromTo("#{cid}b",{{scaleY:.86,scaleX:1.08}},{{scaleY:1,scaleX:1,duration:.22,ease:"back.out(3)",transformOrigin:"50% 100%",immediateRender:false}},{ta + dur:.3f});')
                over.append((ta, ta + dur, "air"))
            stop = A.get("stop", (not track) and "exit" not in A)
            if stop and ta + dur < nxt - .05: changes.append((ta + dur, {"gait": "crouch" if g == "crouch" else "idle"}))
            cur = tgt
        d_now = ch.get("dir", d_now)
        look = A.get("look")
        if A.get("react") == "look": look = "around"
        if look is not None:
            ch["look"] = look == "around"
            if look != "around": ch["turn"] = {"back": -d_now if d_now else 0, "front": 0, "left": -1, "right": 1}.get(look, look)
        elif k: ch["look"] = False
        r = A.get("react")
        if r == "jump":  # สะดุ้งกระโดด: ลอยขึ้น ขาพับ แล้วลงยุบตัว
            J.append(f'tl.fromTo("#{cid}r",{{y:0}},{{y:{fx(-.2 * h0)},duration:.16,ease:"power2.out",immediateRender:false}},{ta:.3f});'
                     f'tl.to("#{cid}r",{{y:0,duration:.22,ease:"power2.in"}},{ta + .16:.3f});'
                     f'tl.fromTo("#{cid}b",{{scaleY:.86,scaleX:1.08}},{{scaleY:1,scaleX:1,duration:.25,ease:"back.out(3)",transformOrigin:"50% 100%",immediateRender:false}},{ta + .38:.3f});')
            over.append((ta, ta + .38, "air"))
        elif r == "trip":  # สะดุดล้มไปข้างหน้า (ค้างจนมี act ถัดไป -> ลุกขึ้นเอง)
            rot = (d_now or 1) * 80
            J.append(f'tl.fromTo("#{cid}r",{{rotation:0,x:0}},{{rotation:{rot},x:{fx((d_now or 1) * .25 * w0)},duration:.36,ease:"power2.in",transformOrigin:"50% 96%",immediateRender:false}},{ta:.3f});'
                     f'tl.fromTo("#{cid}b",{{scaleY:1}},{{scaleY:.9,duration:.08,yoyo:true,repeat:1,ease:"power1.out",transformOrigin:"50% 100%",immediateRender:false}},{ta + .36:.3f});')
            ch.setdefault("gait", "idle")
        elif rot and k:  # ลุกขึ้นหลังล้ม
            J.append(f'tl.fromTo("#{cid}r",{{rotation:{rot},x:{fx((1 if rot > 0 else -1) * .25 * w0)}}},{{rotation:0,x:0,duration:.4,ease:"back.out(1.6)",transformOrigin:"50% 96%",immediateRender:false}},{ta:.3f});')
            rot = 0
        if r == "pant": ch["pant"] = True
        if r == "tilt": ch["tilt"] = True
        elif k: ch["tilt"] = False
        g_now = ch.get("gait", g_now)
        changes.append((ta, ch))
    # ---- ตัดเป็นช่วงท่า (segment) ----
    changes.sort(key=lambda z: z[0])
    bounds = sorted({a, b} | {t for t, _ in changes if a < t < b} | {t for o in over for t in o[:2] if a < t < b})
    base = {"gait": c.get("gait", "idle"), "dir": FACE.get(c.get("face"), 0), "back": c.get("face") == "back", "turn": None,
            "pose": {}, "sp": c.get("speed", 1), "pant": bool(c.get("pant")), "look": False, "tilt": False, "watch": None}
    segs, ci = [], 0
    for n in range(len(bounds) - 1):
        t0, t1 = bounds[n], bounds[n + 1]
        while ci < len(changes) and changes[ci][0] <= t0 + 1e-6:
            for kk, v in changes[ci][1].items():
                if kk == "pose": base["pose"] = {**base["pose"], **v}
                else: base[kk] = v
            ci += 1
        g = next((o[2] for o in over if o[0] <= t0 < o[1]), base["gait"])
        o = {**opts, **base["pose"], "gait": g}
        if base["dir"]: o["dir"] = base["dir"]
        if base["back"]: o["back"] = True
        if base["pant"]: o["pant"] = True
        if base["turn"] is not None: o["turn"] = base["turn"]
        if c.get("kind"): o["kind"] = c["kind"]
        sg = {"t0": fx(t0), "t1": fx(t1), "o": o, "sp": base["sp"]}
        if base["look"]: sg["look"] = 1
        if base["tilt"]: sg["tilt"] = 1
        if base["watch"] and g != "air": sg["watch"] = base["watch"]
        if still and g == "idle": sg["still"] = 1
        if not c.get("blink", True) or still: sg["nb"] = 1
        segs.append(sg)
    J.append(f'motion("#{cid}",{json.dumps(segs, ensure_ascii=False)});')
    w, h = w0, round(w0 * 400 / 260)
    return (f'<div class="ch" id="{cid}" style="left:{x0}px;top:{y0}px;width:{w}px;height:{h}px;transform-origin:0 0">'
            f'<div class="hp" id="{cid}h"><div class="br" id="{cid}b"><div class="rx" id="{cid}r"><div class="wk" id="{cid}w"></div></div></div></div>'
            + (STRAIN.format(id=cid) if c.get("struggle") else "") + '</div>')

def track_keys(sc, i, j1, a, b, ramp=.5):
    """ความเร็วฉากเลื่อน (px/วิ ของพื้น) -> ช่วง [t0,t1,D0,D1,v0,v1] (เร่ง/ผ่อนความเร็วเป็นเส้นตรงใน ramp วิ)"""
    chg = [(a, float(sc.get("track", 0)))] + [(T[j], float(L[j]["track"])) for j in range(i + 1, j1) if "track" in L[j]]
    keys, D, v, t = [], 0.0, chg[0][1], a
    for tc, vn in chg[1:]:
        if tc > t: keys.append([t, tc, D, D + v * (tc - t), v, v]); D += v * (tc - t); t = tc
        parts = [(v, 0.0), (0.0, vn)] if v * vn < 0 else [(v, vn)]
        for (va, vb) in parts:
            r = ramp * (abs(vb - va) / (abs(v - vn) or 1)); r = max(.05, r)
            keys.append([t, t + r, D, D + (va + vb) / 2 * r, va, vb]); D += (va + vb) / 2 * r; t += r
        v = vn
    if b > t: keys.append([t, b, D, D + v * (b - t), v, v])
    return [[fx(x) for x in k_] for k_ in keys]

# ---------- ช็อต 3D (bg3d) — เพิ่ม 2026-12-08 ดูสคีมาใน docstring หัวข้อ "ช็อต 3D" ----------
D3 = f"{OUT}/3d"
if os.path.isdir(D3):  # สเปกเก่า (mp4 เก่าเก็บไว้เป็นแคช make.sh เทียบ hash เอง)
    for f in os.listdir(D3):
        if f.endswith(".json"): os.remove(f"{D3}/{f}")
SHOTS3 = []
def shot3d(name, a, b2, bg3d, chars, props, cams, events):
    """เขียนสเปกช็อต 3D -> video/3d/<name>.json (make.sh เรนเดอร์เป็น assets/3d/<name>.mp4) คืน <video> ที่วางแทนฉาก 2.5D"""
    os.makedirs(D3, exist_ok=True); os.makedirs(f"{A}/3d", exist_ok=True)
    spec = {"bg3d": bg3d, "dur": fx(b2 - a), "cast": CAST, "chars": chars, "props": props, "cams": cams, "events": events}
    json.dump(spec, open(f"{D3}/{name}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    SHOTS3.append(name)
    return (f'<video id="{name}v" class="clip v3" src="assets/3d/{name}.mp4" data-start="{a:.3f}" data-duration="{b2 - a:.3f}" '
            f'data-track-index="1" muted playsinline></video>')
def scene3d(sid, sc, i, j1, a, b):
    """ฉาก bg3d: ตัวละคร (scene.chars) + act/cam ทุกบรรทัดในฉาก -> เหตุการณ์ในช็อต 3D (เวลาเทียบต้นฉาก)"""
    cams = ([{**sc["cam"], "t": 0}] if sc.get("cam") else [])
    ev = []
    for jj in range(i, j1):
        if jj > i and "cam" in L[jj]: cams.append({**L[jj]["cam"], "t": fx(T[jj] - a)})
        for key, A_ in (L[jj].get("act") or {}).items():
            ev.append({"t": fx(max(0, T[jj] - a) + A_.get("delay", 0)), "key": key, "act": A_, "tend": fx(line_end(jj) - a)})
    nxt_fade = 0.35 if any(scn[0] == j1 and scn[1].get("trans") == "fade" for scn in scenes) else 0
    b2 = min(END, b + nxt_fade + .25)  # เผื่อช่วงซ้อนตอนเปลี่ยนช็อต
    oi_ = next((jj for jj, ln in enumerate(L) if ln.get("outro")), None)
    if oi_ is not None and i < oi_: b2 = min(b2, T[oi_] + .3)  # ท่าปิดทับเต็มจอ -> ไม่ต้องเรนเดอร์ 3D ใต้ท่าปิด
    return shot3d(sid, a, b2, sc["bg3d"], sc.get("chars", []), sc.get("props", []), cams, ev)

# ---------- ฉาก ----------
scenes = []  # (sid, start_line, scene)
for i, ln in enumerate(L):
    if "scene" in ln or i == 0: scenes.append([i, ln.get("scene", {"bg": "cream"})])
# ไฟกะพริบ: {ลำดับฉาก: [บรรทัดที่เริ่มกะพริบ, ค่า flicker]}
FLK = {}
for k, (i, sc) in enumerate(scenes):
    j1 = scenes[k + 1][0] if k + 1 < len(scenes) else len(L)
    for j in range(i, j1):
        v = sc.get("flicker") if j == i and sc.get("flicker") else L[j].get("flicker")
        if v: FLK.setdefault(k, []).append((j, v))
for k, (i, sc) in enumerate(scenes):
    a = 0 if k == 0 else T[i] - .05
    b = (T[scenes[k + 1][0]] - .05) if k + 1 < len(scenes) else END
    sid = f"sc{k + 1}"
    figs = ""; figs_g = ""  # figs_g = ตัวละครหลังกระจก (behind_glass)
    j1 = scenes[k + 1][0] if k + 1 < len(scenes) else len(L)
    is3 = bool(sc.get("bg3d"))
    if is3:  # ช็อต 3D: วิดีโอแทนฉาก+ตัวละคร · ซับ/การ์ด/ป้าย/นาฬิกา/flicker/trans/shake ของ 2.5D ทำงานตามเดิม
        v3 = scene3d(sid, sc, i, j1, a, b)
        sc = {"bg": "__3d__", "push": sc.get("push", 1.0), **{kk: sc[kk] for kk in ("trans", "shake", "flicker") if kk in sc}}
    TRK = track_keys(sc, i, j1, a, b) if not is3 and (sc.get("track") or any("track" in L[jj] for jj in range(i + 1, j1))) else None
    props_b, props_f = "", ""
    for pi_, pr in enumerate(sc.get("props", [])):  # พร็อพ (PROPS ใน scenes.js)
        MOTION["used"] = True
        ph = (f'<div class="prop{" pl" if pr.get("scroll") else ""}"{" data-pf=1" if pr.get("scroll") else ""} data-prop="{esc(pr["p"])}" '
              f'style="left:{pr.get("x", 400)}px;top:{pr.get("y", 1100)}px;width:{pr.get("w", 220)}px{";transform:scaleX(-1)" if pr.get("flip") else ""}"></div>')
        if pr.get("front"): props_f += ph
        else: props_b += ph
    SCN["ids"] = {}; _gn = {}
    for j, c in enumerate(sc.get("chars", [])):
        SCN["ids"].setdefault(c.get("who", "N"), f"#{sid}c{j}")
        if c.get("id"): SCN["ids"][c["id"]] = f"#{sid}c{j}"
    for j, c in enumerate(sc.get("chars", [])):
        if is_anim(c, i, j1, sc):
            c = {**c, "_gi": _gn.get(c.get("who", "N"), 0)}; _gn[c.get("who", "N")] = c["_gi"] + 1
            opts = dict(CAST.get(c.get("who", "N"), {})); opts.update(c.get("pose", {}))
            cid = f"{sid}c{j}"; mh = motion_char(cid, c, opts, i, j1, a, b, bool(TRK))
            figs += f'<div class="pl" data-pf="1">{mh}</div>' if c.get("scroll") and TRK else mh
            if c.get("enter") == "fade":
                J.append(f'tl.fromTo("#{cid}",{{opacity:0}},{{opacity:1,duration:.7,ease:"power1.in",immediateRender:false}},{max(a, T[i]):.3f});')
            continue
        bgl = c.get("behind_glass"); still = False
        op = (bgl if isinstance(bgl, (int, float)) and not isinstance(bgl, bool) else .85) if bgl else 1
        opts = dict(CAST.get(c.get("who", "N"), {})); opts.update(c.get("pose", {}))
        cid = f"{sid}c{j}"; still = bool(opts.get("mannequin") or opts.get("silhouette"))  # หุ่น/เงา: ไม่กะพริบ ไม่หายใจ
        if still: c = {**c, "blink": False}
        n0 = len(figs)
        if c.get("peek"):
            ph, off = peek_html(cid, c, opts, c.get("blink", True)); figs += ph
            if c.get("enter", "slide") == "slide":
                J.append(f'tl.fromTo("#{cid}",{{y:{off}}},{{y:0,duration:.45,ease:"power2.out",immediateRender:false}},{max(a, T[i]):.3f});')
        elif c.get("lying"):
            box = 'left:140px;top:735px;width:400px;height:616px;transform:rotate(-90deg)'
        else:
            w = c.get("w", 420); box = f'left:{c.get("x", 330)}px;top:{c.get("y", 700)}px;width:{w}px;height:{round(w * 400 / 260)}px'
        if not c.get("peek"): figs += (f'<div class="ch" id="{cid}" style="{box}"><div class="br" id="{cid}b">'
                 f'<div class="k" data-kid="{esc(json.dumps(opts, ensure_ascii=False))}"></div>'
                 + (f'<div class="k bl" id="{cid}x" data-kid="{esc(json.dumps(blink_opts(opts), ensure_ascii=False))}"></div>' if c.get("blink", True) and opts.get("eye", "norm") not in ("sleep", "blink", "creepy", "laugh", "cool") else "")
                 + '</div>' + (STRAIN.format(id=cid) if c.get("struggle") else "") + '</div>')
        if bgl:  # ย้ายไปชั้นหลังกระจก: หรี่ + เบลอเล็กน้อย + จาง
            figs_g += figs[n0:].replace('<div class="ch" ', f'<div class="ch" data-glassy="{op}" ', 1); figs = figs[:n0]
        if not still: J.append(f'tl.fromTo("#{cid}b",{{scaleY:1}},{{scaleY:1.02,duration:1.2,yoyo:true,repeat:{max(0, int((b - a) / 1.2))},ease:"sine.inOut",transformOrigin:"50% 100%",immediateRender:false}},{a:.3f});')
        if c.get("struggle"):  # ดิ้นเป็นจังหวะ: สั่น 0.6 วิ พัก 0.35 วิ + เส้นเกร็งกะพริบ
            t = max(a, T[i]) + .1
            while t < b - .4:
                J.append(f'tl.fromTo("#{cid}b",{{x:-5,rotation:-1.2}},{{x:5,rotation:1.2,duration:.05,yoyo:true,repeat:11,ease:"none",immediateRender:false}},{t:.3f});'
                         f'tl.set("#{cid}s",{{opacity:1}},{t:.3f});tl.set("#{cid}s",{{opacity:.25}},{t + .6:.3f});')
                t += .95
        if c.get("enter") == "fade":
            J.append(f'tl.fromTo("#{cid}",{{opacity:0}},{{opacity:{op},duration:.7,ease:"power1.in",immediateRender:false}},{max(a, T[i]):.3f});')
        t = a + .9
        while t < b - .3:
            J.append(f'blink("#{cid}x",{t:.3f});'); t += 2.9
    bgn = sc.get("bg", "cream")
    if figs_g: figs_g = f'<div class="glass" data-glass="{bgn}">{figs_g}</div>'
    if figs_g or bgn in FG_BGS: figs = f'{figs_g}<div class="fgw" data-fg="{bgn}"></div>{figs}'
    blanket = '<div class="blanket"></div>' if any(c.get("lying") for c in sc.get("chars", [])) else ""
    dim = f'<div class="dim" id="{sid}d"></div>' if k in FLK else ""
    if TRK or props_b or props_f or sc.get("cam") or (not is3 and any("cam" in L[jj] for jj in range(i + 1, j1))) or sc.get("trans"):
        MOTION["used"] = True
        dmin = min(min(x[2], x[3]) for x in TRK) if TRK else 0; dmax = max(max(x[2], x[3]) for x in TRK) if TRK else 0
        fast = bool(TRK) and max(abs(x[5]) for x in TRK) >= 350
        if TRK and bgn in PAR_BGS:
            bgh = f'<div class="bgw" data-parbg="{bgn}" data-par="{dmin:.0f},{dmax:.0f}"></div>'
            fr = f'<div class="fgw" data-parf="{bgn}" data-par="{dmin:.0f},{dmax:.0f}"{" data-spd=1" if fast else ""}></div>'
        else:
            bgh = f'<div class="bgw" data-bg="{bgn}"></div>'; fr = ""
        H.append(f'<div class="L" id="{sid}"><div class="hh"><div class="cam">{bgh}{props_b}{figs}{props_f}{fr}{blanket}</div></div>{dim}</div>')
        if TRK:
            J.append(f'track("#{sid}",{json.dumps(TRK)});')
            for t0, t1, D0, D1, v0, v1 in TRK:  # กล้องโยกตามจังหวะวิ่ง + เส้นความเร็วตามความเร็ว
                spd = min(.9, max(0, (max(abs(v0), abs(v1)) - 350) / 350))
                if fast: J.append(f'tl.to("#{sid} .spd",{{opacity:{spd:.2f},duration:{min(.3, t1 - t0):.3f}}},{t0:.3f});')
                if max(abs(v0), abs(v1)) >= 350 and t1 - t0 > .3:
                    n = max(1, int((t1 - t0) / .26))
                    J.append(f'tl.fromTo("#{sid} .hh",{{y:-5,rotation:-.35}},{{y:5,rotation:.35,duration:.26,yoyo:true,repeat:{n - 1},ease:"sine.inOut",immediateRender:false}},{t0:.3f});'
                             f'tl.to("#{sid} .hh",{{y:0,rotation:0,duration:.2}},{t0 + n * .26:.3f});')
    else:
        H.append(f'<div class="L" id="{sid}"><div class="cam"><div class="bgw" data-bg="{sc.get("bg", "cream")}"></div>{figs}{blanket}</div>{dim}</div>')
    if is3: H[-1] = H[-1].replace('<div class="bgw" data-bg="__3d__"></div>', v3, 1)
    for n, (j, v) in enumerate(FLK.get(k, [])):
        nj = FLK[k][n + 1][0] if n + 1 < len(FLK[k]) else None  # บรรทัด flicker ถัดไปในฉากเดียวกันมาแทนที่
        ev = FL.events(T[j], T[nj] - .05 if nj is not None else b, FL.opts(v, j))
        J.append(f'flk("#{sid}",{json.dumps([list(e) for e in ev])});')
    J.append(f'pulse("#{sid}",{a:.3f},{b:.3f});')
    tr = sc.get("trans") if k else None; b_ext = .35 if (k + 1 < len(scenes) and scenes[k + 1][1].get("trans") == "fade") else 0
    cams = ([(a, sc["cam"])] if sc.get("cam") else []) + ([] if is3 else [(T[jj], L[jj]["cam"]) for jj in range(i + 1, j1) if "cam" in L[jj]])
    if cams:  # กล้อง: ซูม/แพนไปที่จุด (x,y) ของฉาก ให้จุดนั้นอยู่กลางจอ
        J.append(f'show("#{sid}",{a:.3f},{b + b_ext:.3f});')
        cz = [1.0, 540.0, 960.0]
        for tc, cm in cams:
            fr_ = cm.get("from"); 
            if fr_: cz = [fr_.get("z", cz[0]), fr_.get("x", cz[1]), fr_.get("y", cz[2])]
            nz = [cm.get("z", cz[0]), cm.get("x", cz[1]), cm.get("y", cz[2])]
            tf = lambda z: (min(0, max(1080 * (1 - z[0]), 540 - z[0] * z[1])), min(0, max(1920 * (1 - z[0]), 960 - z[0] * z[2])))
            (ax, ay), (bx, by_) = tf(cz), tf(nz)
            J.append(f'tl.fromTo("#{sid} .cam",{{scale:{cz[0]},x:{ax:.1f},y:{ay:.1f},transformOrigin:"0px 0px"}},{{scale:{nz[0]},x:{bx:.1f},y:{by_:.1f},duration:{cm.get("dur", .6)},ease:"{cm.get("ease", "power2.inOut")}",immediateRender:false}},{tc + cm.get("delay", 0):.3f});')
            cz = nz
    elif b_ext:
        J.append(f'show("#{sid}",{a:.3f},{b + b_ext:.3f});tl.fromTo("#{sid} .cam",{{scale:1}},{{scale:{sc.get("push", 1.06)},duration:{b - a:.3f},ease:"none",immediateRender:false}},{a:.3f});')
    else:
        J.append(f'show("#{sid}",{a:.3f},{b:.3f});tl.fromTo("#{sid} .cam",{{scale:1}},{{scale:{sc.get("push", 1.06)},duration:{b - a:.3f},ease:"none",immediateRender:false}},{a:.3f});')
    if tr:  # การเปลี่ยนช็อต: whip (แพนเร็ว+เบลอ) / punch (ซูมกระแทกเข้า) / fade (ซ้อนจาง)
        MOTION["used"] = True; prev = f"#sc{k}"
        if tr in ("whip", "whip_left", "whip_right"):
            MOTION["whip"] = True; dw = 1 if tr == "whip_right" else -1
            J.append(f'tl.fromTo("{prev}",{{x:0}},{{x:{dw * 760},duration:.14,ease:"power2.in",immediateRender:false}},{a - .14:.3f});tl.set("{prev}",{{filter:"url(#hblur)"}},{a - .14:.3f});'
                     f'tl.fromTo("#{sid}",{{x:{-dw * 760}}},{{x:0,duration:.2,ease:"power2.out",immediateRender:false}},{a:.3f});tl.set("#{sid}",{{filter:"url(#hblur)"}},{a:.3f});tl.set("#{sid}",{{filter:"none"}},{a + .16:.3f});')
        elif tr == "punch":
            J.append(f'tl.fromTo("#{sid}",{{scale:1.35}},{{scale:1,duration:.3,ease:"expo.out",immediateRender:false}},{a:.3f});')
        elif tr == "fade":
            J.append(f'tl.fromTo("#{sid}",{{opacity:0}},{{opacity:1,duration:.35,ease:"power1.inOut",immediateRender:false}},{a:.3f});')
    if sc.get("shake"):
        J.append(f'tl.fromTo("#{sid} .cam",{{x:-12}},{{x:12,duration:.05,yoyo:true,repeat:9,ease:"none",immediateRender:false}},{T[i]:.3f});')

# ---------- ท่าปิด: น้องสงสัยดันแว่น (ภาพทีละ 1/15 วิ) ----------
oi = next((i for i, ln in enumerate(L) if ln.get("outro")), None)
if oi is not None and (L[oi].get("outro3d") or S.get("outro3d")):  # ท่าปิดแบบ 3D: ดันแว่นในสตูดิโอครีม กล้องค่อยๆ ดันเข้า
    t0 = T[oi]; OC = L[oi].get("outro_cam") or S.get("outro_cam") or {}
    ov = shot3d("outro", t0 - .05, END, L[oi].get("outro_bg3d", "cream"),
                [{"who": "N", "x": 0, "z": 0, "face": "front"}], [],
                [{"t": 0, "shot": "medium", "follow": None, "pos": OC.get("from", {}).get("pos", [0.5, 2.1, 4.4]), "look": OC.get("from", {}).get("look", [0, 1.25, 0])},
                 {"t": .05, "shot": "medium", "follow": None, "pos": OC.get("pos", [0.25, 2.1, 3.7]), "look": OC.get("look", [0, 1.45, 0]), "dur": 3.0, "ease": "sine.inOut"}],
                [{"t": .05, "key": "N", "act": {"anim": "push_glasses"}}])
    H.append(f'<div class="L" id="outro"><div class="cam">{ov}</div></div>')
    J.append(f'show("#outro",{t0 - .05:.3f},{END:.3f});')
elif oi is not None:
    t0 = T[oi]
    H.append(f'<div class="L" id="outro"><div class="bgw" data-bg="{L[oi].get("outro_bg", "cream")}"></div>'
             f'<div class="ch" id="op" style="left:250px;top:560px;width:580px;height:{round(580 * 400 / 260)}px"></div></div>')
    J.append(f'show("#outro",{t0 - .05:.3f},{END:.3f});')
    J.append(f'buildPush("#op",{t0:.3f},{END - t0:.3f});')

# ---------- ตุ้งแช่ (jumpscare): ตัวละครพุ่งเต็มจอ + แฟลช + จอสั่น ----------
for i, ln in enumerate(L):
    js = ln.get("jumpscare")
    if not js: continue
    who = js if isinstance(js, str) else js.get("who", "G")
    opts = dict(CAST.get(who, {})); opts.update({} if isinstance(js, str) else js.get("pose", {}))
    jid = f"js{i + 1}"; a = T[i] - .05; b = (T[i + 1] - .05) if i + 1 < len(L) else END
    if not isinstance(js, str) and js.get("peek"):  # หัวโผล่จากช่อง แล้วกล้องพุ่งเข้าหาช่อง
        ph, off = peek_html(f"{jid}c", js, opts, False)
        hx, hy, hw, hh = js.get("hole", [390, 400, 300, 300]); z = js.get("zoom", 2.6); ox, oy = hx + hw / 2, hy + hh / 2
        H.append(f'<div class="L js" id="{jid}"><div class="cam" id="{jid}m"><div class="bgw" data-bg="{js.get("bg", "elevator_hatch_up_open")}"></div>{ph}</div>'
                 f'<div class="redtint"></div><div class="flash" id="{jid}f"></div></div>')
        J.append(f'show("#{jid}",{a:.3f},{b:.3f});'
                 f'tl.fromTo("#{jid}c",{{y:{off}}},{{y:0,duration:.16,ease:"expo.out",immediateRender:false}},{T[i]:.3f});'
                 f'tl.fromTo("#{jid}m",{{scale:1,transformOrigin:"{ox:.0f}px {oy:.0f}px"}},{{scale:{z},duration:.24,ease:"expo.out",immediateRender:false}},{T[i]:.3f});'
                 f'tl.to("#{jid}m",{{scale:{z * 1.08:.2f},duration:{max(.3, b - T[i] - .24):.3f},ease:"none"}},{T[i] + .24:.3f});'
                 f'tl.fromTo("#{jid}f",{{opacity:1}},{{opacity:0,duration:.3,immediateRender:false}},{T[i]:.3f});'
                 f'tl.fromTo("#{jid}m",{{x:-16}},{{x:16,duration:.04,yoyo:true,repeat:9,ease:"none",immediateRender:false}},{T[i]:.3f});')
        continue
    H.append(f'<div class="L js" id="{jid}"><div class="bgw" data-bg="dark"></div>'
             f'<div class="ch" id="{jid}c" style="left:40px;top:80px;width:1000px;height:{round(1000 * 400 / 260)}px">'
             f'<div class="k" data-kid="{esc(json.dumps(opts, ensure_ascii=False))}"></div></div>'
             f'<div class="redtint"></div><div class="flash" id="{jid}f"></div></div>')
    J.append(f'show("#{jid}",{a:.3f},{b:.3f});'
             f'tl.fromTo("#{jid}c",{{scale:.35,y:300}},{{scale:1.12,y:0,duration:.22,ease:"expo.out",immediateRender:false}},{T[i]:.3f});'
             f'tl.to("#{jid}c",{{scale:1.2,duration:{max(.3, b - T[i] - .22):.3f},ease:"none"}},{T[i] + .22:.3f});'
             f'tl.fromTo("#{jid}f",{{opacity:1}},{{opacity:0,duration:.3,immediateRender:false}},{T[i]:.3f});'
             f'tl.fromTo("#{jid}c",{{x:-16}},{{x:16,duration:.04,yoyo:true,repeat:9,ease:"none",immediateRender:false}},{T[i]:.3f});')

# ---------- การ์ดตัวเลข / นาฬิกา / ซับ ----------
for i, ln in enumerate(L):
    nxt = T[i + 1] - .05 if i + 1 < len(L) else END
    cd = ln.get("card")
    if cd:
        cid = f"cd{i + 1}"; ca = T[i] + .25; cb = min(max(E[i] + .9, ca + 2.2), END)  # ค้าง ≥ ~2 วิ
        H.append(f'<div class="card" id="{cid}"><div class="ck">{esc(cd["k"])}</div><div class="cn">{esc(cd["n"])}<small>{esc(cd.get("u", ""))}</small></div>'
                 f'<div class="cs">{esc(cd["src"])}</div></div>')
        J.append(f'card("#{cid}",{ca:.3f},{cb:.3f});')
    ck = ln.get("clock")
    if ck:
        kid_ = f"ck{i + 1}"
        H.append(f'<div class="chip" id="{kid_}"><b>{esc(ck["t"])}</b><span>{esc(ck.get("s", ""))}</span></div>')
        J.append(f'chip("#{kid_}",{T[i]:.3f},{min(max(E[i] + .5, T[i] + 2.2), END):.3f});')
    capH = words(ln["cap"])
    rule = ln.get("rule")
    H.append(f'<div class="cap{" rule" if rule else ""}" id="cp{i + 1}"><div>{capH}</div></div>')
    J.append(f'show("#cp{i + 1}",{T[i] - .05:.3f},{min(nxt, E[i] + .5):.3f});')
    if rule:  # ป้ายแดง: เด้งเข้า (scale + หมุนนิดๆ) แล้วสั่นซ้ายขวาเล็กน้อย 0.4 วิ
        J.append(f'tl.fromTo("#cp{i + 1}>div",{{scale:.4,rotation:-6}},{{scale:1,rotation:0,duration:.35,ease:"back.out(2.2)",immediateRender:false}},{T[i] - .05:.3f});'
                 f'tl.fromTo("#cp{i + 1}>div",{{x:-7}},{{x:7,duration:.05,yoyo:true,repeat:7,ease:"none",immediateRender:false}},{T[i] + .3:.3f});'
                 f'tl.set("#cp{i + 1}>div",{{x:0}},{T[i] + .71:.3f});')

if S.get("next"):
    H.append(f'<div class="card next" id="nextc"{f' style="top:{int(S["next_top"])}px"' if S.get("next_top") else ""}><div class="ck">{S.get("next_label","ตอนหน้า")}</div><div class="nx">{words(S["next"], hl=False)}</div></div>')
    J.append(f'card("#nextc",{E[-1] + .2:.3f},{END:.3f});')

CSS = """
@font-face{font-family:"NST";font-weight:700;src:url("assets/fonts/noto-sans-thai-thai-700-normal.woff2") format("woff2")}
@font-face{font-family:"NST";font-weight:900;src:url("assets/fonts/noto-sans-thai-thai-900-normal.woff2") format("woff2")}
@font-face{font-family:"NS";font-weight:700;src:url("assets/fonts/noto-sans-latin-700-normal.woff2") format("woff2")}
@font-face{font-family:"NS";font-weight:900;src:url("assets/fonts/noto-sans-latin-900-normal.woff2") format("woff2")}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#1B1E2E}
#root{position:absolute;inset:0;overflow:hidden;font-family:"NST","NS",sans-serif;color:#2B2B2B}
.L{position:absolute;inset:0;visibility:hidden;overflow:hidden}.cam{position:absolute;inset:0;transform-origin:50% 55%}
.bgw{position:absolute;inset:0}.ch{position:absolute}.br{position:absolute;inset:0}.k{position:absolute;inset:0}.k svg{width:100%;height:100%}
.glass,.fgw{position:absolute;inset:0}[data-glassy]{filter:brightness(.62) saturate(.7) blur(1.2px)}
.bl{visibility:hidden}.dim{position:absolute;inset:0;background:#05060E;opacity:0;pointer-events:none}.js{z-index:10}.flash{position:absolute;inset:0;background:#fff;opacity:0}.redtint{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(0,0,0,0) 35%,rgba(120,10,20,.55) 100%)}.blanket{position:absolute;inset:0}
.card{position:absolute;left:90px;top:230px;width:900px;padding:28px 40px 24px;border-radius:28px;background:#FFF8EC;border:6px solid #2B2B2B;box-shadow:10px 10px 0 #2B2B2B;opacity:0;z-index:15}
.card .ck{font-weight:700;font-size:38px}.card .cn{font-weight:900;font-size:130px;line-height:1.05;font-family:"NS","NST"}
.card .cn small{font-size:54px;margin-left:12px}.card .cs{font-weight:700;font-size:26px;color:#7a6f60;margin-top:6px;font-family:"NS","NST"}
.card.next{top:300px}.card .nx{font-weight:900;font-size:60px;line-height:1.35;margin-top:6px}
.chip{position:absolute;left:70px;top:230px;padding:12px 26px;border-radius:18px;background:#FFF8EC;border:5px solid #2B2B2B;box-shadow:6px 6px 0 #2B2B2B;display:flex;gap:14px;align-items:center;opacity:0;z-index:16}
.chip b{font-weight:900;font-size:50px;font-family:"NS","NST"}.chip span{font-weight:700;font-size:32px}
.cap{position:absolute;left:60px;right:140px;top:1440px;text-align:center;visibility:hidden;z-index:20}
.cap div{display:inline-block;background:#fff;border:6px solid #2B2B2B;border-radius:24px;padding:18px 30px 12px;font-weight:900;font-size:72px;line-height:1.42;box-shadow:8px 8px 0 #2B2B2B}
.cap .y{color:#E0704F}
.cap.rule div{background:#E23B3B;color:#fff;font-size:78px;border-width:7px;box-shadow:10px 10px 0 #2B2B2B}.cap.rule .y{color:#FFD84D}
.w{white-space:nowrap}
"""
if SHOTS3: CSS += ".v3{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover}\n"

MCSS = """.hh{position:absolute;inset:0}.hp,.rx,.wk{position:absolute;inset:0}.wk>.k{display:none}.wk>.k svg{overflow:visible}
.pl{position:absolute;inset:0}.prop{position:absolute}.prop svg{width:100%;height:auto;overflow:visible}.spd{opacity:0}"""
MJS = """
// ---- motion runtime (build.py) ----
const ACTOR=o=>((typeof ACTORS!=="undefined"&&o.kind&&ACTORS[o.kind])||kid)(o);
const MFPS=30, MPH=16; let _mN=0; const _mW=[];
function motion(sel,segs){
  const box=document.querySelector(sel+"w"), fr=new Map(); let last=-1, ph=0, turnPrev=null, tT=0;
  const get=o=>{const k=JSON.stringify(o); if(!fr.has(k)){const d=document.createElement("div");d.className="k";d.innerHTML=ACTOR(o);box.appendChild(d);fr.set(k,fr.size);} return fr.get(k);};
  const W=segs.some(s=>s.watch), plan=[];
  segs.forEach((s,n)=>{
    const g=GAIT[s.o.gait]||GAIT.idle, P=g.P/(s.sp||1), cyc=g.S>0, side=!!s.o.dir;
    const baseTurn=s.o.turn!==undefined?s.o.turn:(cyc&&side?s.o.dir*.55:0);
    const from=turnPrev===null?baseTurn:turnPrev;
    for(let f=Math.ceil(s.t0*MFPS-1e-6); f/MFPS<s.t1-1e-6; f++){
      const t=f/MFPS, dt=t-s.t0;
      const p=s.still?0:Math.floor((((ph+dt/P)%1)+1)%1*MPH)/MPH;
      let tu=baseTurn;
      if(s.look) tu=Math.round(.9*Math.sin(dt/1.5*Math.PI*2)*4)/4;
      else if(dt<.18&&from!==baseTurn) tu=Math.round((from+(baseTurn-from)*dt/.18)*4)/4;
      const o={...s.o, phase:p, turn:tu};
      if(!s.nb&&!cyc&&s.o.gait!=="air"&&["norm","up","side","shock","sad","worry",undefined].includes(s.o.eye)&&((t+1.3)%2.9)<.12){o.eye="blink"; if(o.lamp===true)o.lamp="lens";}
      if(o.back) delete o.turn;
      if(s.tilt) o.htilt=Math.round(Math.min(1,dt/.3)*(o.kind==="monkey"?6:4))*3; // เอียงหัวงงๆ ค่อยๆ เอียงใน 0.3 วิ
      if(W){plan.push([t,o,s.watch||null]);continue;}
      const idx=get(o); if(idx!==last){tl.set(box,{attr:{"data-f":idx}},t);last=idx;}
    }
    ph+=(s.t1-s.t0)/P; turnPrev=baseTurn; if(segs[n+1]&&segs[n+1].look)turnPrev=0;
  });
  if(W){_mW.push({sel,box,get,plan});return;}
  if(!box.hasAttribute("data-f"))box.setAttribute("data-f",0);
  _mN=Math.max(_mN,fr.size);
}
// "watch": หันหัวตามเป้า (ถุง .kbag ในเฟรมที่เห็นอยู่ของเป้า หรือกลางตัวเป้า) — เลื่อน timeline ไปทีละ 1/15 วิ วัดตำแหน่งจริงบนจอ
// (รวมกล้อง/ฉากเลื่อน/การเดิน) แล้วสร้างเฟรมหัวหันตามมุม (ปัดทีละ 10°) — ทำครั้งเดียวตอนโหลดหน้า ผลเหมือนเดิมทุกครั้ง
function motionWatch(){
  if(!_mW.length) return;
  motionCss();
  const Q=t=>Math.round(t*15)/15, need=new Map();
  _mW.forEach(w=>w.plan.forEach(p=>{if(p[2]){const q=Q(p[0]);if(!need.has(q))need.set(q,new Set());need.get(q).add(w);}}));
  const tc=(tsel)=>{const ch=document.querySelector(tsel), bx=document.querySelector(tsel+"w");
    const fr=bx&&bx.children[+(bx.getAttribute("data-f")||0)], bag=fr&&fr.querySelector(".kbag");
    const r=(bag||ch).getBoundingClientRect(); return bag?[r.x+r.width/2,r.y+r.height/2]:[r.x+r.width/2,r.y+r.height*.8];};
  [...need.keys()].sort((a,b)=>a-b).forEach(q=>{ tl.seek(q,false);
    need.get(q).forEach(w=>{ const p=w.plan.find(p=>p[2]&&Q(p[0])===q), o=p[1], r=document.querySelector(w.sel).getBoundingClientRect();
      const sit=!(GAIT[o.gait]&&GAIT[o.gait].S>0)&&o.gait!=="air", d=o.dir<0?-1:1;
      let fx=o.kind==="monkey"?((sit?170:228)-20)/260:.5, fy=o.kind==="monkey"?((sit?212:240)+40)/400:.45; if(o.kind==="monkey"&&d<0)fx=1-fx;
      const [tx,ty]=tc(p[2]), a=Math.atan2(ty-(r.y+r.height*fy), tx-(r.x+r.width*fx))*180/Math.PI;
      (w.ang||(w.ang=new Map())).set(q,Math.round(a/10)*10); }); });
  tl.seek(0,false);
  _mW.forEach(w=>{let last=-1;
    w.plan.forEach(([t,o,ws])=>{ if(ws&&w.ang&&w.ang.has(Q(t))){const a=w.ang.get(Q(t));
        if(o.kind==="monkey"){o.gaze=a; delete o.turn;} else {o.turn=Math.round(Math.cos(a*Math.PI/180)*4)/4;}}
      const idx=w.get(o); if(idx!==last){tl.set(w.box,{attr:{"data-f":idx}},t);last=idx;} });
    if(!w.box.hasAttribute("data-f"))w.box.setAttribute("data-f",0);
    _mN=Math.max(_mN,w.box.children.length); });
}
function motionCss(){let c="";for(let i=0;i<_mN;i++)c+=`.wk[data-f="${i}"]>.k:nth-child(${i+1}){display:block}`;const st=document.createElement("style");st.textContent=c;document.head.appendChild(st);}
function parBuild(e,front){
  const P=PAR[e.dataset.parbg||e.dataset.parf], [d0,d1]=e.dataset.par.split(",").map(Number);
  const lay=(L,cls)=>{const a=Math.min(L.f*d0,L.f*d1), b=Math.max(L.f*d0,L.f*d1)+1080;
    return `<div class="pl ${cls||""}" data-pf="${L.f}">${_tileUse(L.tile(),L.w,Math.floor(a/L.w),Math.floor(b/L.w))}</div>`;};
  let h=front?"":P.sky(); for(const L of P.layers) if(!!L.front===!!front) h+=lay(L);
  if(front){ if(e.dataset.spd) h+=lay({f:2.6,w:1600,tile:_speedLines},"spd"); if(P.over) h+=P.over(); }
  e.innerHTML=h;
}
function track(sel,keys){
  const r=document.querySelector(sel), ls=r.querySelectorAll("[data-pf]");
  ls.forEach(el=>{const f=+el.dataset.pf; keys.forEach(([t0,t1,D0,D1,v0,v1])=>{ if(D0===D1) return;
    const e=(v0===v1)?"none":(u=>(v0*u+(v1-v0)*u*u/2)/((v0+v1)/2));
    tl.fromTo(el,{x:-f*D0},{x:-f*D1,duration:t1-t0,ease:e,immediateRender:false},t0);});
    tl.set(el,{x:-f*keys[0][2]},keys[0][0]);});
}
document.querySelectorAll("[data-parbg]").forEach(e=>parBuild(e,false));
document.querySelectorAll("[data-parf]").forEach(e=>parBuild(e,true));
document.querySelectorAll("[data-prop]").forEach(e=>{const P=PROPS[e.dataset.prop];if(P)e.innerHTML=`<svg viewBox="0 0 ${P.w} ${P.h}">${P.svg()}</svg>`;});
"""
if MOTION["used"]:
    CSS += MCSS
    J.append("motionWatch();motionCss();")
page = f"""<!doctype html><html lang="th"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<!-- สร้างโดย tools/story/build.py จาก story.json — แก้ที่ story.json แทน -->
<script src="assets/lib/gsap.min.js"></script><script src="assets/lib/kid.js"></script><script src="assets/lib/scenes.js"></script>
<style>{CSS}</style></head><body>
{'<svg width="0" height="0" style="position:absolute"><filter id="hblur" x="-10%" width="120%"><feGaussianBlur stdDeviation="34 0"/></filter></svg>' if MOTION["whip"] else ""}<div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1080" data-height="1920">
<audio id="vo" src="assets/audio/mix.wav" data-start="0" data-duration="{END}" data-volume="1"></audio>
{chr(10).join(H)}
</div>
<script>
document.querySelectorAll("[data-kid]").forEach(e=>e.innerHTML=kid(JSON.parse(e.dataset.kid)));
document.querySelectorAll("[data-bg]").forEach(e=>e.innerHTML=(BG[e.dataset.bg]||BG.cream)());
document.querySelectorAll("[data-fg]").forEach(e=>e.innerHTML=(typeof FG!=="undefined"&&FG[e.dataset.fg])?FG[e.dataset.fg]():"");
document.querySelectorAll("[data-glass]").forEach(e=>{{const g=typeof GLASS!=="undefined"&&GLASS[e.dataset.glass];if(g)e.style.clipPath=`inset(${{g[1]}}px ${{1080-g[0]-g[2]}}px ${{1920-g[1]-g[3]}}px ${{g[0]}}px)`;}});
document.querySelectorAll("[data-glassy]").forEach(e=>e.style.opacity=e.dataset.glassy);
document.querySelectorAll(".blanket").forEach(e=>e.innerHTML=BLANKET);
{MJS if MOTION["used"] else ""}window.__timelines=window.__timelines||{{}};
const tl=gsap.timeline({{paused:true}});window.__timelines["main"]=tl;
const show=(e,a,b)=>{{tl.set(e,{{visibility:"visible"}},a);if(b!==undefined)tl.set(e,{{visibility:"hidden"}},b);}};
const blink=(e,a)=>{{tl.set(e,{{visibility:"visible"}},a);tl.set(e,{{visibility:"hidden"}},a+.12);}};
const card=(e,a,b)=>{{tl.fromTo(e,{{opacity:0,scale:1.12}},{{opacity:1,scale:1,duration:.35,ease:"back.out(1.7)",immediateRender:false}},a);tl.to(e,{{opacity:0,duration:.2}},b-.2);}};
const chip=(e,a,b)=>{{tl.fromTo(e,{{opacity:0,y:-30}},{{opacity:1,y:0,duration:.3,ease:"back.out(1.6)",immediateRender:false}},a);tl.to(e,{{opacity:0,duration:.2}},b-.2);}};
function flk(s,ev){{const r=document.querySelector(s),d=r.querySelector(".dim"),lm=r.querySelectorAll(".el-emlight"),gl=r.querySelectorAll(".el-emglow");
  ev.forEach(([a,b,v])=>{{tl.fromTo(d,{{opacity:0}},{{opacity:v,duration:.03,ease:"none",immediateRender:false}},a);
    tl.fromTo(d,{{opacity:v}},{{opacity:0,duration:.06,ease:"none",immediateRender:false}},b);
    if(lm.length){{tl.set(lm,{{fill:v>.5?"#4F4A3A":"#A89C72"}},a);tl.set(lm,{{fill:"#FFE9A8"}},b);}}
    if(gl.length){{tl.set(gl,{{opacity:Math.max(0,1-v*1.4)}},a);tl.set(gl,{{opacity:1}},b);}}}});
}}
function pulse(s,a,b){{const r=document.querySelector(s),pa=r.querySelectorAll(".fx-pulse-a"),pb=r.querySelectorAll(".fx-pulse-b");
  if(!pa.length&&!pb.length)return;const n=Math.max(0,Math.ceil((b-a)/.6));
  if(pa.length)tl.fromTo(pa,{{opacity:.15}},{{opacity:1,duration:.6,yoyo:true,repeat:n,ease:"sine.inOut",immediateRender:false}},a);
  if(pb.length)tl.fromTo(pb,{{opacity:1}},{{opacity:.15,duration:.6,yoyo:true,repeat:n,ease:"sine.inOut",immediateRender:false}},a);
}}
function buildPush(sel,t0,dur){{
  const box=document.querySelector(sel); const n=Math.ceil(Math.min(dur,4.0)*15);
  for(let f=0;f<=n;f++){{const d=document.createElement("div");d.className="k";d.style.visibility="hidden";
    d.innerHTML=kid(pushGlassesPose(Math.min(f/15,3.3)));box.appendChild(d);
    tl.set(d,{{visibility:"visible"}},t0+f/15); if(f<n) tl.set(d,{{visibility:"hidden"}},t0+(f+1)/15);}}
}}
{chr(10).join(J)}
tl.set({{}},{{}},{END});
</script></body></html>"""
open(f"{OUT}/index.html", "w", encoding="utf-8").write(page)
print(f"build ok: {len(scenes)} ฉาก, {len(L)} บรรทัด, {END:.2f}s -> {OUT}/index.html" + (f" · ช็อต 3D {len(SHOTS3)}: {' '.join(SHOTS3)}" if SHOTS3 else ""))
