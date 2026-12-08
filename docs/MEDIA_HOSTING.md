# วิดีโอบรรยายที่ iHelp โฮสต์เอง

> คลิปบรรยายที่อาจารย์โพสต์เป็นไฟล์ (เช่น VDO Lectures ของ PSTAT บน Google Classroom) ไม่ต้องอัปขึ้น YouTube —
> บีบอัดเป็น `.mp4` เล็ก ๆ เก็บใน Supabase bucket `ihelp-media` แล้วเล่นด้วย `<video>` ของเบราว์เซอร์เอง

## 1. ภาพรวม

| ส่วน | ที่อยู่ |
|---|---|
| ไฟล์ในเครื่อง (gitignored) | `public/media/<ns>/<subject>/week<NN>/<ลำดับ>-<หัวข้อ>.mp4` เช่น `public/media/it-kmitl/pstat/week01/01-intro.mp4` |
| bucket | `ihelp-media` — public · รับเฉพาะ `video/mp4` · ไฟล์ละไม่เกิน 50 MB (`db/sql/0004_media.sql`) |
| อัปโหลด | `bun run media:sync` (สร้าง bucket ให้เองถ้ายังไม่มี · `-- --dry-run` ดูก่อน) — **ถามเจ้าของก่อนรันทุกครั้ง** |
| URL | `mediaUrl(key)` ใน `lib/media/media-url.ts` → URL ของ bucket หรือ `/media/<key>` ถ้าเครื่องไม่มี Supabase |
| ในหน้าเอกสาร | fence ` ```video ` บรรทัดละคลิป `<key> \| <ป้าย>` — key คือพาธใต้ `public/media/` |
| ตัวเล่น | `components/media/hosted-video-player.tsx` (ปุ่มเลือกคลิป ก่อนหน้า/ถัดไป เล่นต่ออัตโนมัติ ความเร็ว 0.75×–2× จำค่าใน localStorage `ihelp:video-rate`) |

เหตุผลที่โฮสต์เอง: ไม่ต้องรอเจ้าของอัป YouTube ไม่มีโฆษณาหรือตัวติดตาม และคลิปไม่ไปโผล่ในบัญชี YouTube ส่วนตัว
bucket เป็น public แบบเดียวกับ `ihelp-library` ที่เก็บสไลด์ของบรรยายเดียวกัน — ใครมี URL ก็เปิดได้ จึงควรได้รับอนุญาตจากอาจารย์ก่อนเผยแพร่

## 2. บีบอัด

ต้นฉบับจาก Classroom เป็น 1440×1080 30fps เสียงสเตอริโอ 240 kbps (สัปดาห์ 1: 14 คลิป 273 MB) ซึ่งเกินจำเป็นสำหรับสไลด์ + เสียงพูด

```bash
ffmpeg -i <ต้นฉบับ>.m4v \
  -vf "scale=-2:720:flags=lanczos,fps=15" \
  -c:v libx264 -preset slow -crf 28 -tune stillimage -pix_fmt yuv420p \
  -c:a aac -ac 1 -b:a 48k \
  -movflags +faststart \
  public/media/it-kmitl/pstat/week<NN>/<ลำดับ>-<หัวข้อ>.mp4
```

| ตัวเลือก | ทำไม |
|---|---|
| 720p · 15fps | ตัวอักษรบนสไลด์ยังคม ภาพแทบไม่ขยับ |
| `-crf 28 -tune stillimage` | H.264 เล่นได้ทุกเบราว์เซอร์ ภาพนิ่งใช้บิตน้อยมาก |
| AAC mono 48 kbps | เสียงพูดชัดพอ — เสียงคือส่วนที่กินที่มากที่สุดหลังบีบ |
| `+faststart` | ย้าย index ไว้ต้นไฟล์ กดเล่นได้ทันทีไม่ต้องรอโหลดทั้งไฟล์ |

ผลสัปดาห์ 1: **273 MB → 21 MB (−92%)** ความยาวทุกคลิปตรงต้นฉบับ
หลังบีบให้เช็ก: ความยาวเท่าเดิม (`ffprobe -show_entries format=duration`) และดึงภาพหนึ่งเฟรม (`ffmpeg -ss 60 -i <ไฟล์> -frames:v 1 x.png`) ดูว่าตัวอักษรอ่านออก

## 3. ขั้นตอนเพิ่มคลิปของสัปดาห์ใหม่

1. คลิปต้นฉบับอยู่ใน `~/Downloads/_INBOX/<COURSE>/videos/week<NN>/` ชื่อ kebab-case แล้ว (ดู [PSTAT_WEEKLY_UPDATE.md](./PSTAT_WEEKLY_UPDATE.md) §4.1)
2. บีบอัดทุกคลิปตาม §2 ลง `public/media/<ns>/<subject>/week<NN>/` (ชื่อเดิม เปลี่ยนนามสกุลเป็น `.mp4`)
3. `bun run media:sync -- --dry-run` → ถามเจ้าของ → `bun run media:sync`
4. ใส่ fence ใต้ `## วิดีโอบรรยาย` ของหน้าสัปดาห์:

   ````text
   ```video
   it-kmitl/pstat/week01/01-intro.mp4 | 01 · Intro
   it-kmitl/pstat/week01/02-sample-space-01.mp4 | 02 · Sample Space 1
   ```
   ````

5. เปิดหน้าใน Chrome ตรวจว่าเล่นได้และเล่นต่อเองเมื่อคลิปจบ
   (Chromium ที่มากับ Playwright เล่น H.264 ไม่ได้ — ทดสอบอัตโนมัติให้ใช้ `channel: "chrome"`)

## 4. ข้อควรรู้

- key ต้องเป็น lowercase kebab-case ลงท้าย `.mp4` เท่านั้น (`lib/media/media-key.ts`) บรรทัดที่ไม่ผ่านถูกข้าม ถ้าไม่เหลือคลิปเลย fence แสดงเป็นกล่องโค้ด
- คลิปไม่ถูกแก้ทับ — ตัดใหม่ให้ตั้งชื่อใหม่ (CDN cache ไว้ 1 ปี)
- โควตา: Supabase คิด egress ตามการดู คลิปสัปดาห์ละ ~20 MB × นักศึกษาราว 300 คน ≈ 6 GB ต่อสัปดาห์ถ้าทุกคนดูครบ — ดู Usage ใน Supabase dashboard แผน Free มีโควตา egress ต่อเดือนจำกัด (เช็กหน้า pricing) อาจเกินได้
- `library:audit` ไม่ตรวจ bucket นี้ — คลิปไม่ใช่การ์ดในคลัง
