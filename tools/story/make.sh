#!/bin/bash
# คำสั่งเดียว: เสียง (ที่พากย์แล้ว) -> เสียงประกอบ + ซาวด์คลอ -> หน้า HyperFrames -> lint -> render -> contact sheet
# ใช้: bash tools/story/make.sh episodes/<EP>
# ก่อนรัน: พากย์ด้วย tools/audio/tts_elevenlabs.py <EP>/script.tts.txt <EP>/audio/raw  (ทำครั้งเดียว ประหยัดเครดิต)
set -e
R="$(cd "$(dirname "$0")/../.." && pwd)"; EP="$(cd "$1" && pwd)"; cd "$R"
TEMPO=$(python3 -c "import json;print(json.load(open('tools/audio/voice.json'))['tempo'])")
MOOD=$(python3 -c "import json;print(json.load(open('$EP/story.json')).get('mood','dark'))")
TAIL=$(python3 -c "import json;s=json.load(open('$EP/story.json'));print(4.0 if any(l.get('outro') for l in s['lines']) else 1.5)")
python3 tools/audio/assemble.py "$EP/audio/raw" "$EP/audio" --script "$EP/script.tts.txt" --tempo "$TEMPO" --gap-min 0.2 --gap-max 0.22 --max-line 4.5 || echo "⚠️ มีประโยคเกิน 4.5 วิ (ดูด้านบน)"
python3 tools/story/cues.py "$EP"
python3 tools/audio/mix.py "$EP/audio/voice.wav" "$EP/audio/sfx_cues.json" "$EP/audio/mix.wav" --tail "$TAIL" --bed "sfx/bed_$MOOD.wav"
python3 tools/story/build.py "$EP"
# ช็อต 3D (ฉาก "bg3d"): build.py เขียนสเปกไว้ที่ video/3d/*.json -> เรนเดอร์เป็น video/assets/3d/*.mp4 (ข้ามถ้า hash เดิม)
if ls "$EP"/video/3d/*.json >/dev/null 2>&1; then
  for SP in "$EP"/video/3d/*.json; do
    N3=$(basename "$SP" .json); MP="$EP/video/assets/3d/$N3.mp4"
    H3=$(cat "$SP" tools/story3d/*.js character/kid.js | sha1sum | cut -c1-16)
    if [ -f "$MP" ] && [ "$(cat "$EP/video/3d/$N3.hash" 2>/dev/null)" = "$H3" ]; then echo "3D $N3: ใช้ไฟล์เดิม"; continue; fi
    S0=$(date +%s.%N)
    node tools/story3d/render.mjs --spec "$SP" --out "$MP" 2>&1 | grep -E "^done|pageerror|Error" || true
    [ -f "$MP" ] || { echo "❌ เรนเดอร์ 3D $N3 ไม่สำเร็จ"; exit 1; }
    echo "$H3" > "$EP/video/3d/$N3.hash"
    python3 -c "import json;d=json.load(open('$SP'))['dur'];e=$(date +%s.%N)-$S0;print(f'3D $N3: {d:.2f} วิคลิป ใช้ {e:.0f} วิ ({e/d:.1f} วิ/วิคลิป)')"
  done
fi
cd "$EP/video"
[ -f hyperframes.json ] || cp "$R/episodes/EP002-own-voice/video/hyperframes.json" .
hyperframes lint . | tail -3
mkdir -p renders
NAME=$(basename "$EP")
hyperframes render . -o "renders/$NAME.mp4" > render.log 2>&1 || { tail -20 render.log; exit 1; }
OUT="renders/$NAME.mp4"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
mkdir -p frames
for i in $(seq 0 13); do
  ffmpeg -nostdin -v error -y -ss "$(python3 -c "print(round($D*($i+.5)/14,2))")" -i "$OUT" -frames:v 1 -vf scale=216:-1 "frames/s_$(printf %02d $i).png"
done
python3 -c "
from PIL import Image;import glob
fs=sorted(glob.glob('frames/s_*.png'));ims=[Image.open(f) for f in fs];w,h=ims[0].size
o=Image.new('RGB',(w*7,h*2),'white')
for k,im in enumerate(ims): o.paste(im,((k%7)*w,(k//7)*h))
o.save('frames/sheet.png')"
rm -f frames/s_*.png
ffmpeg -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
echo "DONE: $EP/video/$OUT  (ตรวจ $EP/video/frames/sheet.png)"
