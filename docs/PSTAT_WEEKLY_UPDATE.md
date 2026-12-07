# PSTAT — เพิ่มไฟล์สัปดาห์ใหม่จาก Google Classroom (2/2569)

> ขั้นตอนรายสัปดาห์สำหรับ AI agent และเจ้าของ repo · ใช้กับวิชา `06066001` Probability and Statistics
> ปรับปรุงล่าสุด: 7 ธ.ค. 2569 (หลังนำเข้าสัปดาห์ที่ 1)

อาจารย์ (ศ.ดร. สุขสันต์ พาณิชพาพิบูล) ปล่อยไฟล์บน Google Classroom ทีละสัปดาห์ ไฟล์เข้าคลังรอบละ 2 ส่วน:

| ส่วน | ใครทำ | ผลลัพธ์ |
|---|---|---|
| **A** ดาวน์โหลด | Claude in Chrome (เบราว์เซอร์ของเจ้าของที่ล็อกอินบัญชี KMITL แล้ว) | ไฟล์และวิดีโอใน `~/Downloads` + ตาราง manifest |
| **B** จัดเข้าคลัง | AI agent ใน repo นี้ | ไฟล์ใน `public/assets/it-kmitl/pstat/` + การ์ด + week view + หน้าสัปดาห์ |
| **C** วิดีโอ | เจ้าของ (อัปโหลดเอง) → agent | คลิปบน YouTube แบบ unlisted → ```` ```youtube ```` ในหน้าสัปดาห์ เล่นต่อกันอัตโนมัติ |

อ่านเฉพาะเอกสารนี้ก็ทำงานได้ครบ ไม่ต้องไล่ทั้ง Classroom ใหม่ — ดูตาราง §5 ว่าสัปดาห์ไหนเข้าคลังแล้ว
ขั้นตอนทั่วไป (ตั้งชื่อ บีบอัด การ์ด) อ้างอิง [DROPZONE_SOP.md](./DROPZONE_SOP.md)

---

## 1. ข้อมูลตายตัวของ Classroom

- **URL:** `https://classroom.google.com/u/3/c/ODkzOTQ1OTkwMjgy` (บัญชีลำดับ `/u/3/` ในเบราว์เซอร์ของเจ้าของ)
- **Classwork มี 4 Topic** แต่ละ Topic มีโพสต์ละสัปดาห์:

  | Topic | ชื่อโพสต์ | ชื่อไฟล์บน Classroom (เห็นในสัปดาห์ 1) |
  |---|---|---|
  | Lecture Slides | `Lecture Slides NN` | `Lec<N>_Slide.pdf` |
  | Lecture Notes | `Lecture Note NN` | `LNotes<NN>.pdf` |
  | Exercises | `Exercise NN` | `ex<N>.pdf` + `sol_ex<N>.pdf` (เฉลยโพสต์พร้อมโจทย์) |
  | VDO Lectures | `VDO Lecture NN` | วิดีโอ `.m4v` ใน Drive หลายไฟล์ ตัดตามหัวข้อ `<ลำดับ>_Lec<N>_<หัวข้อ>[_<ตอน>].m4v` เช่น `02_Lec1_SampleSpace_01.m4v` (สัปดาห์ 1: 14 คลิป 273 MB ราว 41 นาที) |

- **Stream** มีประกาศ (ประมวลรายวิชา กำหนดการสอบ) — ประกาศใหม่ที่บอกขอบเขต Quiz / สอบ ต้องคัดลอกคำต่อคำ
- ก่อนรันส่วน A ทุกครั้ง: `chrome://settings/downloads` → ปิด **Ask where to save each file before downloading**
  ถ้าเปิดไว้ หน้าต่าง Save as จะบังจน Claude in Chrome ใช้งานไม่ได้ (เกิดจริงในสัปดาห์ 1)
- ให้แท็บอยู่บนหน้าเว็บปกติ (เช่นหน้า Classroom) ก่อนเริ่มดาวน์โหลด — บนหน้า New Tab Claude in Chrome จับภาพหน้าจอไม่ได้
- Claude in Chrome มองไม่เห็น `chrome://downloads` จึงยืนยันไม่ได้ว่าไฟล์เสร็จ — agent ใน repo เช็กด้วย `ls ~/Downloads` (ไม่มี `.crdownload` = เสร็จ) และ `shasum` ไฟล์ที่ซ้ำ `(1)` ก่อนลบ

## 2. ตารางสัปดาห์ ↔ ไฟล์

สไลด์นับตาม **Lecture = สัปดาห์** · Lecture Notes นับตาม **บท** (บท 10 ครอบคลุมสัปดาห์ 10–11, บท 13 ครอบคลุม 14–15)
คอลัมน์สุดท้ายคือการ์ดฉบับปีก่อนที่ต้องติด `status: "legacy"` เมื่อไฟล์ 2569 ชนิดเดียวกันเข้ามา

| สัปดาห์ | วันที่ (อังคาร) | หัวข้อ | scope | บทใน LNotes | การ์ดปีก่อนที่ต้องเป็น legacy |
|---|---|---|---|---|---|
| 1 | 8 ธ.ค. 2569 | Basic concepts of probability | midterm | 1 | `pstat-lec-week01-v2` `pstat-note-lnotes01` `pstat-note-week01` `pstat-ex-set01` ✅ |
| 2 | 15 ธ.ค. | Combinatorial analysis | midterm | 2 | `pstat-lec-week02-v2` `pstat-note-lnotes02` `pstat-note-week02` `pstat-ex-set02` |
| 3 | 22 ธ.ค. | Conditional probability | midterm | 3 | `pstat-lec-week03-v2` `pstat-note-lnotes03` `pstat-note-week03` `pstat-ex-set03` |
| 4 | 29 ธ.ค. | Discrete random variables | midterm | 4 | `pstat-lec-week04-v2` `pstat-note-lnotes04` `pstat-note-week04` `pstat-ex-set04` `pstat-ex-solution-set04` |
| 5 | 5 ม.ค. 2570 | Multiple discrete RVs · **Quiz 1** | midterm | 5 | `…week05-v2` `…lnotes05` `…note-week05` `…ex-set05` `…ex-solution-set05` |
| 6 | 12 ม.ค. | Continuous random variables | midterm | 6 | `…week06-v2` `…lnotes06` `…note-week06` `…ex-set06` `…ex-solution-set06` |
| 7 | 19 ม.ค. | Multiple continuous RVs | midterm | 7 | `pstat-lec-week07` (คลังไม่มี LNotes/แบบฝึกหัดบท 7) |
| 8 | 26 ม.ค. | Basic statistics & visualization | final | 8 | `…week08-v2` `…lnotes08` `…note-week08` `…ex-set08` `…ex-solution-set08` |
| — | 1–6 ก.พ. | สอบกลางภาค (4 ก.พ.) | | | |
| 9 | 9 ก.พ. | Normal distribution | final | 9 | `…week09-v2` `…lnotes09` `…note-week09` `…ex-set09` `…ex-solution-set09` |
| 10 | 16 ก.พ. | Confidence intervals I (large sample) | final | 10 | `…week10-v2` `…lnotes10` `…note-week10` `…ex-set10` `…ex-solution-set10` |
| 11 | 23 ก.พ. | Confidence intervals II (small sample) | final | 10 | `…week11-v2` |
| 12 | 2 มี.ค. | Hypothesis testing I | final | 11 | `…week12-v2` `…lnotes11` `…note-week11` `…ex-set11` `…ex-solution-set11` |
| 13 | 9 มี.ค. | Hypothesis testing II (chi-square) · **Quiz 2** | final | 12 | `…week13-v2` `…lnotes12` `…ex-set12` `…ex-solution-set12` |
| 14 | 16 มี.ค. | Correlation & simple regression | final | 13 | `…week14-v2` `…lnotes13` `…note-week13` `…ex-set13` `…ex-solution-set13` |
| 15 | 23 มี.ค. | Multiple linear regression | final | 13 | — (คลังไม่มีสไลด์ Lecture 15) |

`…` = `pstat-lec-` / `pstat-note-` / `pstat-ex-` ตามตำแหน่ง · กลุ่ม 3 เรียนวันพุธถัดไป
**เลขชุดแบบฝึกหัดปี 2569 อาจไม่ตรงเลขบท** — อ่านหัวกระดาษ (`แบบฝึกหัดชุดที่ N`) และเนื้อหาก่อนเลือกการ์ด legacy
ขอบเขตสัปดาห์ 8 (กลางหรือปลายภาค) และขอบเขต Quiz *ยังไม่ยืนยัน* — ดู `summary.md` §2

## 3. ส่วน A — พรอมต์สำหรับ Claude in Chrome

เปลี่ยน `<NN>` เป็นเลขสัปดาห์สองหลัก และ `<LAST>` เป็นวันที่ของรอบก่อน (จาก §5) แล้วคัดลอกทั้งก้อน:

````text
งาน: ดาวน์โหลดไฟล์สัปดาห์ที่ <NN> ของวิชา Probability and Statistics 2569 จาก Google Classroom

Classroom: https://classroom.google.com/u/3/c/ODkzOTQ1OTkwMjgy
(ล็อกอินไว้แล้ว ถ้าเจอหน้าล็อกอินหรือหน้าขอสิทธิ์ ให้หยุดแล้วถามฉัน)

1. เรียก tabs_context_mcp แล้วเปิดแท็บใหม่ไปที่ Classroom
2. แท็บ Classwork: เปิดเฉพาะโพสต์ของสัปดาห์ <NN> ใน 4 Topic
   - Lecture Slides <NN> · Lecture Note <NN> · Exercise <NN> · VDO Lecture <NN>
   - ถ้ามีโพสต์อื่นที่ใหม่กว่า <LAST> (เช่น ไฟล์เสริม เฉลยที่ตามมาทีหลัง) ให้รวมด้วย
3. แท็บ Stream: อ่านเฉพาะประกาศที่โพสต์หลัง <LAST>
4. ดาวน์โหลดไฟล์แนบทุกไฟล์ที่อาจารย์โพสต์ ด้วย URL ตรง (ไม่ต้องกดปุ่มใน preview):
   - PDF ใน Drive: https://drive.google.com/uc?export=download&id=<FILE_ID>
   - Google Docs: https://docs.google.com/document/d/<ID>/export?format=pdf
   - Google Slides: https://docs.google.com/presentation/d/<ID>/export/pdf
   ไฟล์ลง ~/Downloads ไม่ต้องเปลี่ยนชื่อ ดาวน์โหลดแต่ละไฟล์ครั้งเดียว
5. วิดีโอในโพสต์ VDO Lecture <NN>: ดาวน์โหลดทุกคลิปด้วย https://drive.google.com/uc?export=download&id=<FILE_ID>
   ถ้าขึ้นหน้า "Google Drive can't scan this file for viruses" ให้กดปุ่ม Download anyway ในหน้านั้น
   (เป็นปุ่มบนหน้าเว็บ ไม่ใช่ dialog) · ดาวน์โหลดทีละคลิป รอให้เสร็จก่อนเริ่มคลิปถัดไป · ไม่ต้องเปลี่ยนชื่อ
6. ห้าม Turn in / Mark as done / คอมเมนต์ / แก้ไขอะไร ห้ามเปิดงานที่นักศึกษาส่ง คะแนน แท็บ People
   ห้ามเปิดทำหรือส่ง Google Forms ถ้าดาวน์โหลดไฟล์ไหนไม่ได้ 2–3 ครั้ง ให้ข้ามและจดว่า "ล้มเหลว"

ส่งกลับตอนจบ:
- ตาราง: | Topic | ชื่อโพสต์ | วันที่โพสต์ | ชนิด (slides/notes/exercise/solution/video/other) | ชื่อไฟล์ใน ~/Downloads | ลิงก์ Drive (file/d/<ID>/view) | สถานะ |
  (วิดีโอหนึ่งแถวต่อหนึ่งคลิป เรียงตามเลขหน้าชื่อไฟล์ 01, 02, …)
- ลิงก์ของโพสต์ VDO Lecture <NN>
- ข้อความประกาศใหม่ใน Stream ที่เกี่ยวกับขอบเขต Quiz/สอบ วันสอบ กติกาห้องสอบ แบบคำต่อคำ พร้อมวันที่โพสต์
ปิดแท็บที่เปิดเองก่อนจบ
````

## 4. ส่วน B — ขั้นตอนใน repo

เจ้าของวาง manifest จากส่วน A ให้ agent แล้วทำตามลำดับ:

**1. รับไฟล์** — ย้ายไฟล์ตาม manifest จาก `~/Downloads` ไป `~/Downloads/_INBOX/PSTAT/` แล้ว**คัดลอก**เข้า `_dropzone/PSTAT/` พร้อมตั้งชื่อใหม่:

| ไฟล์บน Classroom | ชื่อปลายทาง (ใต้ `public/assets/it-kmitl/pstat/`) |
|---|---|
| `Lec<N>_Slide.pdf` | `lectures/pstat-lec-week<NN>-2569.pdf` |
| `LNotes<CC>.pdf` (CC = บท) | `lectures/pstat-note-lnotes<CC>-2569.pdf` |
| `ex<N>.pdf` | `exercises/pstat-ex-set<NN>-2569.pdf` |
| `sol_ex<N>.pdf` | `exercises/pstat-ex-solution-set<NN>-2569.pdf` |
| เอกสารอื่น / ประกาศ | `references/pstat-ref-<topic>-2569.pdf` หรือตาม SOP |

ต่อท้าย `-2569` ทุกไฟล์ (คลังมีไฟล์ปีก่อนชื่อเดียวกัน — SOP ห้ามเขียนทับ)

**2. เทียบกับไฟล์ปีก่อน** — hash เท่ากันแปลว่าไฟล์ซ้ำ ไม่ต้องเพิ่ม ถ้า hash ต่างกันแต่เนื้อความเหมือนกัน (เช่น สไลด์ Lecture 1) ยังเพิ่มเป็นฉบับ 2569 แล้วติด legacy ให้ฉบับเก่า

```bash
tx(){ gs -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=txtwrite -sOutputFile=- "$1" | tr -s ' '; }
diff <(tx _dropzone/PSTAT/NEW.pdf) <(tx public/assets/it-kmitl/pstat/<dir>/OLD.pdf) | grep -c '^[<>]'
```

**3. บีบอัด** — ตาม [DROPZONE_SOP §3.5](./DROPZONE_SOP.md) ครบ 3 ด่าน: เล็กลงเหลือไม่เกิน ~95% · จำนวนหน้าเท่าเดิม · RMSE หน้าแรกและหน้ากลางต่ำกว่า 6%
ไฟล์ข้อความล้วนของอาจารย์ (แบบฝึกหัด เฉลย LNotes) มักบีบไม่ลง ให้เก็บต้นฉบับไว้ ส่วนสไลด์ลดได้ราว 65%

**4. ย้ายเข้าคลัง** — `_dropzone/PSTAT/*` → `public/assets/it-kmitl/pstat/<lectures|exercises|references>/` ห้ามเขียนทับไฟล์เดิม

**5. การ์ด** — เพิ่มใน `lib/library/subject-library.ts` บล็อก `// ── 2/2569 from Google Classroom` ต้น `PSTAT_ASSETS` คัดลอกรูปแบบการ์ดของสัปดาห์ 1:
`week` และ `chapter` ตาม §2 · `scope` ตาม §2 · `isCurrentYear: true` · `edition: "2569"` · `courseCode: "PSTAT"` ·
`sourceUrl` = ลิงก์ `drive.google.com/file/d/<ID>/view` จาก manifest · `title`/`description` ต้องมีทั้ง th และ en
และเขียนจาก**เนื้อหาจริงของไฟล์** (อ่านด้วย `gs … txtwrite` ก่อน) ห้ามเดาจากชื่อไฟล์

**6. Legacy** — เพิ่ม `status: "legacy",` (ใต้บรรทัด `chapter:`) ให้การ์ดปีก่อนตามคอลัมน์สุดท้ายของ §2 แต่เฉพาะชนิดที่ไฟล์ 2569 เข้ามาแล้ว

**7. เปิดสัปดาห์** — ใน `lib/courses/pstat-weeks.ts` เปลี่ยน `released: false` เป็น `true` ของสัปดาห์นั้น
ไฟล์นี้เป็นแหล่งเดียวของรายการสัปดาห์ ทั้งคลังรายสัปดาห์ (`lib/library/course-weeks.ts`) และหน้าสัปดาห์ (`lib/courses/course-bindings.ts`) อ่านจากที่นี่

**7.5 หน้าสัปดาห์** — เขียน `content/courses/06066001-Probability-and-Statistics/archive/week<NN>.md` ทับโครงเดิม
ใช้ `week01.md` เป็นแบบ: ตารางกลุ่มเรียน `| กลุ่ม | วันเรียน | เวลา | ห้อง |` (วันที่จาก `date` ใน `pstat-weeks.ts` กลุ่ม 3 คือวันพุธถัดไป) · บล็อก **เนื้อหาสัปดาห์นี้** และขอบเขตสอบ · อ่านจบแล้วต้องตอบได้ · วิดีโอบรรยาย (พร้อมตาราง "ในแต่ละคลิปมีอะไร" `| คลิป | ความยาว | เนื้อหา |` เขียนจากสไลด์ที่ปรากฏในคลิป — ดึงภาพด้วย `ffmpeg -ss <วินาที> -i <คลิป> -frames:v 1` แล้วอ่าน) · เอกสารประจำสัปดาห์ (ตาราง `| เอกสาร | หน้า | ไฟล์ในคลัง |` ที่ชื่อไฟล์ตรงกับ `fileName` ของการ์ด) ·
สรุปอ่านสอบ · จุดที่มักพลาด · ทดสอบตัวเอง (เฉลยเป็นบรรทัด **เฉลย** — ตัวอ่านไม่รองรับ `<details>`) · แบบฝึกหัดขอให้ทำอะไร (ย่อโจทย์ ห้ามเขียนเฉลยแบบฝึกหัดเอง)
เนื้อหาต้องมาจากไฟล์จริง (อ่านด้วย `gs -sDEVICE=txtwrite -sOutputFile=out.txt` แล้ว `tr -d '\r'` ก่อน grep เพราะข้อความออกมาเป็น CRLF)

**7.6 วิดีโอ (ส่วน C)** — ดู §4.1 ด้านล่าง

**8. ประกาศใหม่** — ถ้าประกาศบอกขอบเขต Quiz หรือขอบเขตสอบ: แก้ `content/courses/06066001-Probability-and-Statistics/summary.md` §2 / §5 และลบ *ยังไม่ยืนยัน* ที่ตอบได้แล้ว
หน้าภาพรวมเก็บแค่ข้อมูลรายวิชาและขอบเขตเนื้อหา — สรุปรายบทอยู่ใน `study-guide.md` (โมดูล deep_summary `/summary`) สรุปรายสัปดาห์อยู่ในหน้าสัปดาห์
แก้ `updated:` ใน frontmatter และบรรทัด **อัปเดตล่าสุด** พร้อมกัน

**9. ตรวจ**

```bash
bun run library:build
bun run library:audit            # ต้อง 0 errors
npx tsc --noEmit -p .
npx eslint lib/library/subject-library.ts lib/library/course-weeks.ts
bun run content:check            # ถ้าแก้ summary.md
```

**10. บันทึก** — เพิ่มบรรทัดใน `CHANGELOG.md` ใต้ `## [Unreleased]` → `### เพิ่ม` และอัปเดตตาราง §5 ของเอกสารนี้

**11. ถามเจ้าของก่อนทุกครั้ง** → `bun run assets:sync` → `bun run library:audit -- --remote`
commit เฉพาะเมื่อเจ้าของสั่ง: `feat(pstat): add week NN materials from Classroom`

### ข้อห้าม

- ไม่นำเข้างานที่นักศึกษาส่ง คะแนน รายชื่อ หรือ private comment (AGENTS.md ข้อ 6)
- ไม่เขียนเฉลยแบบฝึกหัดเอง — ใช้เฉพาะเฉลยที่อาจารย์โพสต์ (AGENTS.md ข้อ 7)
- วิดีโอไม่เข้า `public/assets/` และไม่ขึ้น Supabase — เก็บใน `~/Downloads/_INBOX/PSTAT/videos/` แล้วเจ้าของอัปโหลดขึ้น YouTube แบบ unlisted เอง (agent ไม่อัปโหลด)

### 4.1 ส่วน C — วิดีโอ

1. **agent** ย้ายคลิปจาก `~/Downloads` ไป `~/Downloads/_INBOX/PSTAT/videos/week<NN>/` ตั้งชื่อ kebab-case `<ลำดับ>-<หัวข้อ>[-<ตอน>].m4v`
   (`02_Lec1_SampleSpace_01.m4v` → `02-sample-space-01.m4v`) เขียน `manifest.tsv` (ชื่อใหม่ · ชื่อเดิม · ลิงก์ Drive) ไว้ในโฟลเดอร์เดียวกัน
   อ่านความยาวด้วย `mdls -raw -name kMDItemDurationSeconds <ไฟล์>` แล้วใส่ตารางคลิปในหน้าสัปดาห์ระหว่างรออัปโหลด จากนั้นรายงานรายการให้เจ้าของ
2. **เจ้าของ** อัปโหลดทั้งโฟลเดอร์ใน YouTube Studio (ลากทีละหลายไฟล์ได้):
   - Visibility **Unlisted** · No, it's not made for kids
   - ชื่อคลิป `PSTAT 2569 · W<NN>-<ลำดับ> · <หัวข้อ>` เช่น `PSTAT 2569 · W01-01 · Intro`
   - ใส่ทุกคลิปของสัปดาห์ในเพลย์ลิสต์ `PSTAT 2569 · Week <NN>` (Unlisted) เรียงตามลำดับ
   - unlisted คือใครมีลิงก์ก็ดูได้ — เป็นการเผยแพร่วิดีโอของอาจารย์ซ้ำ ควรได้รับอนุญาตจากอาจารย์ก่อน
3. **เจ้าของ** ส่งรายการ `ลิงก์ YouTube | ลำดับ · หัวข้อ` กลับมา (คัดลอกจาก YouTube Studio → Content)
4. **agent** ใส่ใต้หัวข้อ `## วิดีโอบรรยาย` ของ `week<NN>.md` แทนบรรทัด *กำลังอัปโหลด* — id คือ 11 ตัวอักษรหลัง `v=` หรือหลัง `youtu.be/`:

   ````text
   ```youtube
   AbCdEfGhIjK | 01 · Intro
   LmNoPqRsTuV | 02 · Random Experiments
   ```
   ````

   ผู้เล่น (`components/media/video-player.tsx`) แสดงปุ่มเลือกคลิป ก่อนหน้า/ถัดไป ตัวนับคลิป และเล่นคลิปถัดไปเองเมื่อคลิปจบ
   (ปิดได้ที่สวิตช์ใต้วิดีโอ ค่านี้จำไว้ทุกหน้า) · ห้ามทิ้ง fence ว่าง — fence ที่ไม่มี id จะแสดงเป็นกล่องโค้ด

## 5. สถานะ

| สัปดาห์ | นำเข้าเมื่อ | สไลด์ | LNotes | แบบฝึกหัด | เฉลย | วิดีโอ | หมายเหตุ |
|---|---|---|---|---|---|---|---|
| — | 7 ธ.ค. 2569 | | | | | | ประมวลรายวิชา `pstat-ref-syllabus-2569.pdf` · ประกาศกำหนดการสอบ (7 ธ.ค.) อยู่ใน `summary.md` แล้ว |
| 1 | 7 ธ.ค. 2569 | ✅ | ✅ บท 1 | ✅ ชุด 1 | ✅ ชุด 1 | 14 คลิปดาวน์โหลดแล้ว (`_INBOX/PSTAT/videos/week01/`) · รออัปโหลด YouTube | หน้าสัปดาห์เขียนแล้ว · หน้า 2–15 เป็นโครงที่แสดงไฟล์ปีก่อน |

รอบถัดไปใช้ `<LAST>` = **7 ธ.ค. 2569**
