# คู่มือการจัดการข้อมูลตารางเรียนและการส่งต่อระบบ (Schedule & Timetable Data Guide)

เอกสารนี้เป็นคู่มือมาตรฐาน (Standard Operating Procedure) สำหรับการดูแล ปรับปรุง และเพิ่มข้อมูลภาคการศึกษาใหม่ (เช่น ขึ้นปี 2 เทอม 1 หรือส่งต่อให้รุ่นน้องปี 1 ในปีการศึกษาถัดไป 2570, 2571...) ของระบบจำลองตารางเรียนส่วนบุคคล `/schedule` ใน iHelp

---

## 1. โครงสร้างสถาปัตยกรรมข้อมูล (Data Architecture)

ระบบตารางเรียนถูกออกแบบให้เป็น **White-label & Multi-term Dynamic Registry** โดยแยกความรับผิดชอบอย่างชัดเจนระหว่าง ข้อมูลดิบ (Data), ตรรกะแบบมี Type (Logic), และส่วนแสดงผล (UI):

```
├── data/schedule/                         # แหล่งจัดเก็บข้อมูลดิบและ JSON Snapshot
│   ├── teach-table-2569-2.json            # ไฟล์ดิบที่ดึงมาจากสำนักทะเบียน KMITL
│   ├── y1s2-meeting-dates.json            # รายการวัน-เวลาเรียนจริงทั้ง 118 คาบ
│   └── y1s2-student-groups.json           # โควตากลุ่มนักศึกษาตามช่วงรหัส 6907xxxx
│
├── lib/schedule/                          # Business Logic & Single Source of Truth
│   ├── types.ts                           # Interface ทั้งหมด (Term, Course, Section, Slot)
│   ├── registry.ts                        # Central Registry ศูนย์รวมภาคการศึกษาทั้งหมด
│   ├── y1s2-data.ts                       # ข้อมูลรายวิชาและกลุ่มเรียนของปี 1 เทอม 2
│   ├── semester-dates.ts                  # Helper ตรวจสอบปฏิทินวันเรียนจริง 15 สัปดาห์ + วันหยุด (`unverified` = ยังไม่ยืนยัน)
│   ├── regis-import.ts                    # Parser + ตัวเทียบข้อมูล JSON `get-regis-result` ของสำนักทะเบียน
│   ├── rooms.ts                           # ทะเบียนห้อง/อาคาร: ข้อความสำนักทะเบียน → ชื่อแสดงผล ("M 22" → M22 · คณะไอที, "D-304 A" → D304A · ตึกพระเทพ)
│   └── ics-export.ts                      # ฟังก์ชันสร้างไฟล์ปฏิทิน .ics (RFC 5545) พร้อมวันหยุดราชการ
│
├── scripts/                               # เครื่องมือตรวจสอบอัตโนมัติ
│   └── audit-schedule.ts                  # Script ตรวจสอบความถูกต้องของข้อมูล (`bun run schedule:audit`)
│
└── components/schedule/                   # ส่วนแสดงผล UI (Dynamic, Zero-hardcode)
    ├── schedule-hub.tsx                   # State Orchestrator & Auto-hide Accordion
    ├── schedule-banner.tsx                # IT Banner พร้อมป้ายปีการศึกษาอัตโนมัติ
    ├── schedule-sidebar.tsx               # เมนูด้านข้างและ Jump Navigation
    ├── timetable-layout.ts                # คณิตจัดวางที่ใช้ร่วมกัน: ช่วงชั่วโมง, ตำแหน่งบล็อก, เวลาชน, ชื่อวิชา 2 บรรทัด
    ├── timetable-grid.tsx                 # ตารางรายสัปดาห์ Fixed-size (ช่องชั่วโมงกว้างเท่ากัน, ช่วงเวลาปรับตามข้อมูล) มีแถบหัว gradient + badge ผู้ใช้แบบเดียวกับไฟล์ที่บันทึก
    ├── timetable-poster.tsx               # หน้าสำหรับบันทึกเป็นไฟล์ (16:9 / A4 แนวนอน / A4 แนวตั้ง) กรอบเดียวกับหน้าเว็บ: แถบหัว gradient + badge ผู้ใช้ แล้วตาราง และการ์ด QR มุมขวาล่าง (เลือกได้)
    ├── timetable-qr.tsx                   # QR Code แบบ SVG (มุมมน, finder โค้ง) จากแพ็กเกจ `qrcode` จับภาพได้โดยไม่ต้องโหลดอะไรเพิ่ม
    ├── timetable-export-dialog.tsx        # Dialog เลือกขนาด + PNG/PDF พร้อมตัวอย่าง (html-to-image + jsPDF โหลดเมื่อกดบันทึก)
    ├── course-detail-drawer.tsx           # Drawer รายละเอียดวิชาเมื่อกดบล็อกในตาราง (section, วันสอบ, วันเรียนทั้งเทอม)
    ├── regis-import-dialog.tsx            # Dialog วาง JSON จากสำนักทะเบียนเพื่อเลือก section อัตโนมัติ (ทำงานในเบราว์เซอร์เท่านั้น)
    ├── schedule-course-accordion.tsx      # การ์ดรายวิชาและตารางเลือก Section
    ├── course-schedule-modal.tsx          # Dialog แสดงรายการวัน-เวลาเรียนจริงตลอดเทอมรายวิชา
    └── schedule-export-card.tsx           # เครื่องมือส่งออกปฏิทิน ICS / JSON / CSV
```

---

## 2. ขั้นตอนการเพิ่มภาคเรียนใหม่ (SOP: Adding a New Semester)

เมื่อขึ้นชั้นปีใหม่ (เช่น **ปี 2 เทอม 1 / 2570-1**) หรือต้องการเพิ่มตารางสำหรับรุ่นน้องรุ่นถัดไป ให้ปฏิบัติตาม 5 ขั้นตอนนี้:

### ขั้นตอนที่ 1: ดึงข้อมูลจากระบบสำนักทะเบียน KMITL
1. เข้าเว็บไซต์สำนักทะเบียน [regis.reg.kmitl.ac.th](https://regis.reg.kmitl.ac.th) เข้าเมนู **ตารางเรียน - สอบ**
2. เลือกปีการศึกษา ภาคเรียน คณะเทคโนโลยีสารสนเทศ และชั้นปีที่ต้องการ
3. บันทึกข้อมูลออกมาเป็น JSON เก็บไว้ที่ `data/schedule/teach-table-<academicYear>-<semester>.json`

### ขั้นตอนที่ 2: สร้างไฟล์ข้อมูลรายวิชา (Course Dataset)
สร้างไฟล์ข้อมูล เช่น `lib/schedule/y2s1-data.ts` (หรือสำหรับรุ่นน้อง `lib/schedule/y1s2-data.ts`) โดยประกาศโครงสร้างตาม Interface `TimetableCourse[]`:

```typescript
import type { TimetableCourse } from "./types";

export const Y2S1_COURSES: TimetableCourse[] = [
  {
    code: "060164xx",
    nameTh: "ชื่อวิชาภาษาไทย",
    nameEn: "COURSE TITLE IN ENGLISH",
    credits: "3(2-2-5)",
    creditHours: 3,
    category: "วิชาบังคับ", // หรือ "วิชาเลือก / GenEd"
    hasLab: true,
    midterm: {
      date: "จันทร์ 1 กุมภาพันธ์ 2570",
      time: "09:30 - 12:30",
    },
    final: {
      date: "จันทร์ 29 มีนาคม 2570",
      time: "13:30 - 16:30",
    },
    sections: [
      {
        section: 1,
        type: "ทฤษฎี",
        timeSlot: {
          day: "จันทร์",
          startHour: 9,
          startMinute: 0,
          endHour: 11,
          endMinute: 0,
          timeStr: "09:00 - 11:00",
          room: "M 22",
          building: "IT",
        },
        instructors: ["ผศ. ดร. ...", "รศ. ดร. ..."],
        condition: "เฉพาะรหัสนักศึกษา ...",
        seats: { total: 73, used: 70, remain: 3 },
      },
      // ... กลุ่มอื่น ๆ
    ],
  },
];
```

### ขั้นตอนที่ 3: ลงทะเบียนภาคการศึกษาใน Registry
เปิดไฟล์ `lib/schedule/registry.ts` และเพิ่มภาคการศึกษาใหม่:

```typescript
export const Y2S1_TERM_INFO: SemesterTermInfo = {
  id: "2570-1",
  academicYear: "2570",
  semester: 1,
  yearLevel: 2,
  faculty: "เทคโนโลยีสารสนเทศ",
  department: "เทคโนโลยีสารสนเทศ",
  labelTh: "ภาคเรียนที่ 1 / 2570",
  labelEn: "Semester 1 / 2027",
  subtitleTh: "ระดับปริญญาตรี ชั้นปีที่ 2",
  subtitleEn: "Undergraduate Year 2",
  startDateTh: "สิงหาคม 2570",
  endDateTh: "ธันวาคม 2570",
  startIsoDate: "2027-08-01",
  endIsoDate: "2027-12-15",
  isActive: true, // ตั้งเป็นภาคการศึกษาปัจจุบัน
};

export const REGISTERED_TERMS: SemesterTermInfo[] = [
  Y2S1_TERM_INFO,
  Y1S2_TERM_INFO, // ภาคเรียนเดิมยังคงอยู่ให้ย้อนดูได้
];
```

### ขั้นตอนที่ 4: รันการตรวจสอบความสมบูรณ์ของข้อมูล (Automated Audit)
รันคำสั่งตรวจสอบอัตโนมัติ:

```bash
bun run schedule:audit
```

ระบบจะทำการตรวจสอบ 8 หมวดหมู่ (มากกว่า 400 รายการ) โดยอัตโนมัติ:
- ✅ **Term Registry**: มีข้อมูลภาคเรียนครบถ้วน และมี Active Term เพียง 1 รายการ
- ✅ **Course Integrity**: รหัสวิชาไม่ซ้ำ, หน่วยกิตถูกต้อง, แยกกลุ่มทฤษฎีและปฏิบัติครบถ้วน
- ✅ **TimeSlots & Rooms**: ฟอร์แมตเวลาถูกต้อง, ระบุห้องเรียนและอาคารชัดเจน
- ✅ **Capacity**: จำนวนที่นั่งและยอดรับไม่ติดลบ
- ✅ **Presets & Clashes**: สูตรตารางเรียนอ้างอิง Section ที่มีอยู่จริง
- ✅ **Meeting Dates**: วันที่เรียนตรงกับวันในสัปดาห์จริงตามปฏิทินสากล
- ✅ **Student Rosters**: รูปแบบรหัสนักศึกษา 8 หลัก และไม่มีรหัสซ้ำซ้อนข้ามกลุ่ม

#### เทียบกับการลงทะเบียนจริง (Registrar Cross-check)
ถ้ามีตารางเรียนจริงของนักศึกษาสักคน ให้เทียบข้อมูลทั้งชุดกับสำนักทะเบียนก่อนเปิดเทอม:

```bash
bun run schedule:audit -- --regis path/to/get-regis-result.json
```

- ไฟล์ต้องเป็น **เฉพาะ Response** ของคำขอ `api/?function=get-regis-result&student_id=…&year=…&semester=…`
  (DevTools → Network → Response) ห้ามใช้ไฟล์ HAR หรือคัดลอก headers เพราะมี cookie และ Bearer token ของบัญชี SSO
  — `parseRegisPayload()` ปฏิเสธ HAR ให้อยู่แล้ว และอย่า commit ไฟล์นี้ (เก็บใน `_dropzone/` ซึ่งถูก gitignore)
- ตรวจ: วัน/เวลาเรียน, ห้อง, อาคาร, หน่วยกิต, อาจารย์, วันสอบกลาง/ปลายภาค และวันเรียนรายวันเทียบ `y1s2-meeting-dates.json`
  (จำนวนที่นั่งรายงานเป็นคำเตือน เพราะเปลี่ยนตลอดช่วงลงทะเบียน)
- `time_slot` ของสำนักทะเบียน **ไม่ตัดวันหยุดราชการออก** (เช่น 10 ธ.ค., 1 ม.ค.) — วันหยุดจึงต้องมาจาก
  `THAI_PUBLIC_HOLIDAYS_*` ใน `semester-dates.ts` ส่วนที่ยังไม่ได้ตรวจกับประกาศทางการให้ตั้ง `unverified: true`
- `teach_day`: 1 = อาทิตย์ … 7 = เสาร์ · `lect_or_prac`: `ท` = ทฤษฎี, `ป` = ปฏิบัติ · `COUNT` เป็น `"เต็ม/Full"` เมื่อเต็ม

iHelp **ไม่เรียก API ของสำนักทะเบียนเอง** เพราะต้องใช้ token SSO ของนักศึกษา นักศึกษาใช้ปุ่ม
**นำเข้าจากสำนักทะเบียน** บนหน้า `/schedule` แทน: วาง JSON เดียวกันนี้ ระบบเลือก section (รวม GenEd) และแสดงจุดที่ไม่ตรง
โดยประมวลผลในเบราว์เซอร์ทั้งหมด (`regis-import.ts` โหลดแบบ dynamic import เมื่อกดตรวจเท่านั้น)

### ขั้นตอนที่ 5: ตรวจสอบหน้าเว็บและทดสอบ Build
```bash
npx tsc --noEmit -p .
bun run lint
bun run build
```

---

## 3. มาตรฐานการแสดงผลและ Typography (Design System Standard)

1. **ฟอนต์หลัก**: ใช้ฟอนต์ **IBM Plex Sans Thai** สำหรับข้อความภาษาไทยและตัวเลขในตารางทั้งหมด ห้ามใช้ `font-mono` บนหัวตารางหรือเนื้อหาตารางทั่วไป เพื่อความกลมกลืนกับธีมเว็บไซต์
2. **สีและพื้นผิว**:
   - พื้นหลังหลัก: Neutral Charcoal `#141416`
   - พื้นหลังการ์ด: `#1c1c1f`
   - ขอบเส้น: `border-border/40` หรือ subtle white opacity
   - ไอคอน: ใช้สีฟ้า `text-primary` เท่านั้น
3. **ห้ามใช้อีโมจิ (Zero Emojis)**: ในหัวข้อและตารางทั้งหมดตามข้อกำหนดของดีไซน์ระบบ
4. **ตารางรายสัปดาห์ (`TimetableGrid`)**: ทุกชั่วโมงกว้างเท่ากัน (`HOUR_WIDTH`) ทุกวันสูงเท่ากัน (`ROW_HEIGHT`) ไม่มีช่องพักเที่ยง
   แบ่งช่องละ 30 นาที ช่วงเวลาคำนวณจากคาบแรกสุดถึงคาบสุดท้ายของข้อมูล (`getGridHourRange`) ไม่มี shadow ใช้เส้นขอบอย่างเดียว
   บล็อกวิชาใช้ **ชื่อภาษาอังกฤษเต็ม** (ไม่มีตัวย่อ ไม่มีตัวอักษรสีฟ้า) แบบ Title Case จัดบรรทัดด้วย `courseTitleLines()`:
   ชื่อวิชาที่สั้นพอวางได้ในแถวเดียว (เช่น *Digital Citizen*, *Foundation English 2*) คงไว้บรรทัดเดียวโดยไม่ตัดบรรทัด ส่วนชื่อที่ยาวแบ่ง 2 บรรทัดโดยบรรทัดแรกตัวหนา บรรทัดที่สองน้ำหนักเบากว่า ตัดก่อนคำเชื่อม (`and`, `for` …) ถ้าสมดุล ไม่งั้นแบ่งให้ยาวใกล้กันโดยไม่ทิ้งคำเชื่อมหรือเลขท้ายบรรทัดเดี่ยว
   ล่างสุดเป็นเวลา · ห้อง ชิดซ้าย และ `Sec N` / `Lab · Sec N` ชิดขวา กดบล็อกเพื่อเปิด `CourseDetailDrawer`
   ชื่อที่สำนักทะเบียนตัดไว้ (ตัดที่ 37 ตัวอักษร) แก้ที่ `COURSE_TITLE_OVERRIDES` ใน `timetable-layout.ts` — ห้ามแก้ข้อมูลใน `y1s2-data.ts`
   เพราะ `schedule:audit --regis` เทียบกับข้อความของสำนักทะเบียนตรง ๆ
5. **ไฟล์ที่บันทึก (`TimetablePoster`)**: ใช้สี hex คงที่ (ไม่อิงธีม) จึงได้ไฟล์พื้นขาวเหมือนกันทั้งโหมดสว่าง/มืด แนวตั้ง (A4 portrait)
   สลับแกนเป็นวันเรียงแนวนอน เวลาเรียงแนวตั้ง รูปโปรไฟล์ถูกแปลงเป็น data URL ก่อนจับภาพ ถ้าโหลดไม่ได้ภายใน 4 วินาทีจะแสดงอักษรย่อแทน
   (ห้ามกลับไปใช้ `html2canvas` — อ่านสี `oklch` ของ Tailwind 4 ไม่ได้)
   ขนาดตัวอักษรคูณ `k` จากด้านที่แคบกว่า (กว้าง/1600 หรือสูง/1080) เพื่อให้ 16:9 มีที่พอสำหรับทุกบรรทัดของบล็อก
   ซ้ายล่างเป็น badge ขาว `rounded-full` + shadow-sm: favicon iHelp (`/favicon.png`) · iHelp · หน่วยกิต/จำนวนวิชา
   โครงต้องเหมือน `TimetableGrid` บนหน้าเว็บ: แถบหัวกับตารางอยู่ในกรอบเดียวกัน ป้ายวันแบบย่อ (`DAY_LABEL_SHORT`) และบล็อกวิชาแบบเดียวกัน
   การ์ด QR (ติ๊กเลือกใน dialog ค่าเริ่มต้นเปิด) เป็นกรอบขาวมี shadow อยู่ใต้มุมขวาล่างของตาราง ชี้ไปที่ `/schedule?id=<รหัส>`
   เฉพาะเมื่อ section ที่เลือกตรงกับ preset ของรหัสนั้นทุกตัว (สแกนแล้วได้ตารางเดียวกัน) ไม่งั้นชี้ไปที่ `/schedule`
6. **สีประจำวัน (`DAY_TONE` ใน `timetable-layout.ts`)**: บล็อกวิชาและป้ายวันใช้สีประจำวันโทนพาสเทล — จันทร์เหลือง อังคารชมพู
   พุธเขียว พฤหัสบดีส้ม ศุกร์ฟ้า ในโหมดมืดเหลือเป็นสีจาง ๆ (`/[0.07]`) เพื่อไม่ให้ธีม charcoal กลายเป็นสีสด
   ไฟล์ที่บันทึกใช้ค่า `hex` ชุดเดียวกัน แถบหัว gradient มีโลโก้ IT สีขาว (`ItKmitlLogoSvg`) อยู่หน้าหัวข้อทั้งบนจอและในไฟล์
7. **ชื่อห้อง (`lib/schedule/rooms.ts`)**: บล็อกแสดงห้อง (ตัวหนา) + อาคาร (ตัวบาง) ในแถวของตัวเองเหนือแถวเวลา · Section
   ข้อมูลรายวิชาเก็บข้อความสำนักทะเบียนไว้ตรง ๆ (`schedule:audit --regis` เทียบตรง) ส่วนชื่อแสดงผลแก้ที่ `ROOMS` / `BUILDINGS`
   ห้องใหม่ที่ยังไม่อยู่ในรายการจะผ่าน `cleanRoomCode()` (ตัดช่องว่าง/ขีด) และแสดงรหัสอาคารดิบ — เพิ่มลง `ROOMS` เมื่อมีเทอมใหม่
   ปฏิทิน .ics ใช้ชื่อเต็ม (`fullName`) เป็น LOCATION
8. **ความเท่ากันของ Badge**: ป้ายหมวดหมู่วิชาและป้ายระบุกลุ่มเรียนต้องมีขนาดตัวอักษร (`text-xs`), ระยะขอบ (`px-2 py-0.5`), และสไตล์ความสูง (`inline-flex items-center`) เท่ากันสม่ำเสมอ

---

## 4. รายการ Checklist ส่งต่องานให้นักศึกษารุ่นถัดไป (Handoff Checklist)

- [ ] ข้อมูลรายวิชาตรงกับประกาศอย่างเป็นทางการของสำนักทะเบียน KMITL
- [ ] มีตารางสอบกลางภาคและสอบไล่ระบุไว้ในแต่ละรายวิชา
- [ ] ชื่อภาษาไทยตรงกับชื่อในระบบสารสนเทศของสถาบัน
- [ ] ตรวจสอบสูตรจัดตารางล่วงหน้า (Presets) ว่าไม่มีเวลาเรียนชนกัน
- [ ] คำสั่ง `bun run schedule:audit` ผ่าน 100% (0 errors, 0 warnings)
- [ ] คำสั่ง `bun run build` ผ่านการทดสอบระดับ Production
