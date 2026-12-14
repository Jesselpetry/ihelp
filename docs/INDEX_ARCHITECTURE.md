# สถาปัตยกรรมหน้า Index โฉมใหม่ (Academic Command Center Architecture)

> **ศูนย์กลางการนำทาง การเรียนรู้ และการอำนวยความสะดวกสำหรับนักศึกษา IT KMITL**  
> สถานะเอกสาร: แม่บทระบบ (Architecture Blueprint) · กิ่งพัฒนา: `staging`  
> ปรับปรุงล่าสุด: 23 พฤศจิกายน 2569 | คณะเทคโนโลยีสารสนเทศ สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง

---

## 1. บทนำและวิสัยทัศน์ (Overview & Vision)

หน้าแรกของ iHelp (`app/page.tsx`) ได้รับการออกแบบและพัฒนาขึ้นใหม่ในรูปแบบ **Academic Command Center** เพื่อทำหน้าที่เป็นประตูทางเข้าหลักแบบเบ็ดเสร็จ (Single Entrypoint) สำหรับนักศึกษาคณะเทคโนโลยีสารสนเทศ สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง (IT KMITL) โดยรวมศูนย์บริการเครื่องมือด่วน ไฮไลต์ภาคการศึกษาปัจจุบัน คลังเนื้อหารายวิชา และสถานะโปรไฟล์นักศึกษาไว้บนหน้าจอเดียวอย่างเป็นระเบียบ สวยงาม และรวดเร็ว

---

## 2. แผนผังโครงสร้างคอมโพเนนต์ (Component Hierarchy)

```
app/page.tsx (Server Component Entrypoint with ItemList JSON-LD)
│
├── components/navbar.tsx variant="landing" (fixed; pill on the left + IT KMITL tab on the right,
│      the tab slides away after 48px of scroll and the pill widens back to the centered bar)
│
├── 1. components/home/landing-hero.tsx (Figma 702:166, full-bleed blue hero)
│      ├── components/home/hero-geometry.ts (--hero-u / --hero-d: Figma px scaled by the hero width)
│      ├── public/home/it-building.svg (decor, ~78% of Figma scale, soft side fade, light sweep `building-light` masked to the drawing; components/home/hero-building.tsx)
│      ├── <i>Help wordmark (IBM Plex Mono), tagline, 3 pills: /schedule · #courses · /library
│      └── components/home/trending-courses.tsx (วิชามาแรง)
│             ├── components/home/cloud-bank.tsx (CloudBank bottom group + SkyClouds upper group, one public/home/cloud.svg as a CSS mask, cloud-sway animation) + CSS dome (border-radius, no SVG)
│             ├── components/ui/section-title.tsx (curved sticker heading riding the dome rim) + components/ui/post-it.tsx (notes)
│             ├── 3 notes: snap carousel below md, a row from md up; scale via container units
│             └── lib/home/course-visits.ts (per-browser visit counts in localStorage;
│                    written by components/home/course-visit-tracker.tsx in app/courses/[dir]/layout.tsx;
│                    default PSTAT · OOP · BFIT)
│
└── main.mx-auto.max-w-6xl (Single Vertical Rail Standard)
    │
    ├── 2. components/home/quick-nav-pills.tsx (Quick Navigation & Services)
    │      ├── components/ui/section-title.tsx (size="lg", align="center", no curve)
    │      ├── StudentProfileCapsule (2-line Student Identity or Google Sign-In button)
    │      └── QuickNavPill[] (compact centered emerald cutting-mat tray with white icon+text pills)
    │
    └── 3. components/home/learning-library.tsx (Interactive Course Library)
           ├── components/home/library-header.tsx (Centered SectionTitle size="lg" + Search Bar)
           ├── components/home/library-toolbar.tsx (Term Filter Pills & Sorting Select)
           ├── components/home/semester-group.tsx[] (Open Collapsible Semester Shelves)
           │      ├── SemesterCalendar (Y-S Badge)
           │      ├── Current Term Live Badge
           │      └── components/course-book-card.tsx[] (3-Col Vertical Course Cards: blue cover, official tag, 11-module readiness & visits)
           └── LibraryEmptyState (Zero-match fallback with filter reset)
```

---

## 3. เจาะลึกคอมโพเนนต์หลัก (Core Subsystem Components)

### 3.0 Landing hero และวิชามาแรง (`components/home/landing-hero.tsx`, `trending-courses.tsx`)
- แปลงจาก Figma "Personal Space" เฟรม `MacBook Pro 14" - 5` (node `702:166`) ไฟล์ภาพทั้งหมดอยู่ที่ `public/home/` (ส่งออกจาก Figma ตรง ๆ ห้ามแก้มือ) ยกเว้นก้อนเมฆและโค้งขาว · **ก้อนเมฆ** (`components/home/cloud-bank.tsx`) สร้างจากเมฆก้อนเดียว `public/home/cloud.svg` (1000×416) ใช้เป็น CSS `mask` แล้วเติมสีด้วย gradient แต่ละก้อนเป็น element ของตัวเอง กำหนดตำแหน่ง/ขนาด/กลับด้าน/ชั้นหน้า-หลังในอาร์เรย์ `BANK` และ `SKY` โดยเขียนเฉพาะฝั่งซ้าย ฝั่งขวาเป็นภาพสะท้อนเสมอ (ตำแหน่งเดียวกัน กลับด้าน แกว่งสวนทางในจังหวะเดียวกัน; `from: "middle"` วัดจากเส้นกลางจอ) (ชั้นหลังจางและค่อย ๆ หายลงด้านล่าง ชั้นหน้าขาวสว่าง) มีแสงเรือง radial gradient ด้านหลังเฉพาะฝั่งซ้าย-ขวา (ไม่มีตรงกลาง) · แบ่ง 2 กลุ่ม: `<CloudBank>` กลุ่มล่างบนไหล่โค้ง (ใน `trending-courses.tsx` มุมซ้าย-ขวาล่างไล่เป็นขาว 80% เข้าแผงขาว) และ `<SkyClouds>` กลุ่มบนไม่กี่ก้อน จางมาก อยู่หลังภาพตึกและชิดขอบ ให้สายตาอยู่ตรงกลาง (ใน `landing-hero.tsx`) · ทุกก้อนแกว่งซ้าย-ขวาช้า ๆ ด้วย `@keyframes cloud-sway` ใน `app/styles/landing.css` (ขยับเฉพาะ `translate` ชั้นหลังแกว่งน้อยและช้ากว่า) หยุดเมื่อผู้ใช้ตั้ง prefers-reduced-motion แทนไฟล์ Figma `clouds.svg` เดิม (681KB) · **แสงวิ่งบนตึก**: แถบแสงขาวเฉียงวิ่งจากซ้ายไปขวาทุก 9 วินาที (`@keyframes building-light` ใน `app/styles/landing.css`) ใช้ภาพตึกเป็น CSS `mask` เส้นตึกจึงสว่างขึ้นตามแสง และจางซ้าย-ขวาไปพร้อมตึก (`components/home/hero-building.tsx`) ปิดเมื่อ prefers-reduced-motion · โค้งขาว (Figma `702:537`) ที่วาดด้วย CSS (`border-radius` แบบวงรีด้านบน + `box-shadow` เป็นขอบขาว 25%) ไม่ใช้ไฟล์ SVG
- พื้นหลังฮีโร่เป็นสีแบรนด์ของดีไซน์ `#0768ea` ทั้งโหมดสว่างและมืด (เป็นบล็อกแบรนด์ ไม่ใช่พื้นผิวตามธีม) โค้งใต้วิชามาแรงเป็นสีขาวในโหมดสว่าง (ไล่สีเข้า `--background`) และเป็น `--background` ในโหมดมืด
- **ย่อขยายตามจอ (`components/home/hero-geometry.ts`)**: ของตกแต่งวางด้วยหน่วยพิกเซล Figma คูณความกว้างฮีโร่ (`cqw`) ไม่ใช่ขนาดตายตัว 1512px · `--hero-u` = `100cqw / 1512` ใช้กับโค้ง · `--hero-d` = `100cqw / 1940` ใช้กับตึกและเมฆ (เล็กกว่า Figma ราว 78% เพราะที่ซูม 100% บังข้อความ) · ทั้งคู่ไม่ต่ำกว่า 0.42px ให้มือถือยังเห็นตึกและเมฆ · เมฆยึดกับขอบบนของโค้ง จึงอยู่บนไหล่โค้งเสมอไม่ว่าข้อความจะตัดกี่บรรทัด · ตัวอักษรและปุ่มใช้ `clamp()` และ breakpoint แยกต่างหาก (โลโก้สูงสุด 112px, คำโปรย 28px, ปุ่ม 34/36/38px พร้อมไอคอน)
- **การ์ดวิชามาแรง**: กว้าง 224–264px ตามจอ (สัดส่วน `250/230`) ข้างในใช้หน่วย `cqw` ของการ์ด จึงย่อทั้งใบพร้อมกัน · ต่ำกว่า `md` เป็น carousel เลื่อนแนวนอนที่การ์ดแรกอยู่กึ่งกลาง · ตั้งแต่ `md` เรียง 3 ใบ · **ดึงโพสต์อิท** (`components/home/post-it-pull.ts`): ใช้เมาส์กดลากการ์ด กระดาษแกว่งจากเทป (เทปอยู่กับที่) ยิ่งลากยิ่งตึง ปล่อยแล้วเด้งกลับและโยกจนนิ่ง ชี้เมาส์แล้วการ์ดไหวเล็กน้อย · คลิกปกติยังเปิดวิชา (กดแล้วลากเกิน 5px จึงนับเป็นการดึงและไม่เปิดลิงก์) · จอสัมผัสไม่ใช้ เพื่อให้ปัด carousel ได้ · CSS `.post-it-pull` ใน `app/styles/landing.css` ปิดเมื่อ prefers-reduced-motion
- **แท็บโลโก้ IT KMITL ใน navbar**: 248px ที่ 1024–1279px (กันลิงก์ในแถบตัดบรรทัด) และ 344px ตั้งแต่ `xl` · ต้องแก้ `lg:pr-*`/`xl:pr-*` ของแถบให้ตรงกับความกว้างแท็บ
- ฟอนต์เฉพาะหน้านี้: IBM Plex Mono 700 (`font-plex-mono`) และ Kodchasan 400/700 (`font-kodchasan`) โหลดผ่าน `next/font` ใน `app/layout.tsx`
- **ชุดสติกเกอร์ตกแต่ง (`components/ui/sticker-pack.tsx`, `/stickers`)**: สติกเกอร์ไดคัตสไตล์เรโทรการ์ตูนยาง (`IHelpLogoSticker`, `IHelpOvalSticker`, `ThaiPhraChomSticker` ท้ายพระจอม, `ThaiItSticker` ท้ายไอที, `LarbKrabangSticker` ลาบกระบัง, `ItKmitlStampSticker`, `StudyFuelSticker` และคอมโพเนนต์รวม `<Sticker id="..." />` + `STICKER_PACK`) พร้อมคลาส `.sticker-diecut` ใน `app/styles/stationery.css` และหน้าพรีวิว `/stickers` (`app/stickers/page.tsx`, `components/stickers/sticker-gallery.tsx`) สำหรับนำไปตกแต่งหรือทำโลโก้ได้ทุกหน้า
- **วิชามาแรง** เรียงตามจำนวนครั้งที่เบราว์เซอร์นี้เปิดหน้ารายวิชา (`/courses/*`) เก็บใน `localStorage` คีย์ `ihelp:course-visits:v1` เท่านั้น ไม่ส่งขึ้นเซิร์ฟเวอร์ ถ้ายังไม่มีประวัติจะเติมด้วย PSTAT, OOP, BFIT ให้ครบ 3 ใบ และแสดงจำนวนครั้งที่เข้าชมผ่านคอมโพเนนต์ `<PostItViews>` มุมขวาล่างของการ์ด (ข้อมูลจาก `trendingCourseEntries()` ใน `lib/home/course-visits.ts`)
- การ์ดใบที่ 1–3 ใช้สี/องศาเอียงตามลำดับ (เหลือง ฟ้า เขียว) ไม่ผูกกับรายวิชา

### 3.1 Hero Highlights Carousel (`components/home/hero-carousel.tsx`) — ไม่ได้ใช้แล้วในหน้าแรก (เก็บไว้เผื่อย้อนกลับ)
- **ความสูงกระชับ (Compact Viewport)**: ออกแบบความสูงให้เหมาะสม (`min-h-[200px] md:h-[205px]`) เพื่อไม่ให้ดันเนื้อหาสำคัญด้านล่างหลุดจากหน้าจอ (First Fold)
- **อัตลักษณ์แบรนด์**: ใช้พื้นหลังการ์เดียนท์หลัก `IHELP_GRADIENT_CSS` (`linear-gradient(135deg, #184282, #2357A5 45%, #3b82f6)`) พร้อมขยายโลโก้ไอทีลายน้ำมุมขวาล่าง (`scale-125 sm:scale-150 origin-bottom-right`)
- **สไลด์และการควบคุม**:
  - สไลด์ 1: Welcome & Active Term Y1-S2 Study Portal
  - สไลด์ 2: Grade & Exam Score Calculator
  - สไลด์ 3: Class Timetable & Exam Room Seating
  - มีระบบสลับสไลด์อัตโนมัติ (Autoplay 6,000ms), หยุดชั่วคราวเมื่อเมาส์ชี้ (Hover Pause), รองรับการปัดหน้าจอบนอุปกรณ์สัมผัส (Touch Swipe) และคีย์บอร์ด (ArrowLeft / ArrowRight)
  - แอนิเมชัน Fade-in เมื่อสลับสไลด์ (`animate-in fade-in-50 duration-300`)

### 3.2 แถบทางลัดบริการด่วน (`components/home/quick-nav-pills.tsx`)
- รวบรวม 5 เครื่องมือที่มีการใช้งานสูงสุดสำหรับนักศึกษา:
  1. **คำนวณเกรด & GPAX** (`/grades`)
  2. **จำลอง & จัดตารางเรียน** (`/schedule`)
  3. **คลังโจทย์ PSCP Lab** (`/pscp`)
  4. **ผังที่นั่งสอบรายบุคคล** (`/exam-schedule/archive`)
  5. **Developer Docs** (`/docs`)
- ส่วนหัวใช้ `<SectionTitle align="center" size="lg">` คู่กับ `<StudentProfileCapsule />` จัดกึ่งกลาง · ตัวปุ่มวางอยู่บนถาด **แผ่นรองตัดสีเขียว (`.cutting-mat` ใน `app/styles/stationery.css`, `#127647`, `max-w-[740px]`)** จัดกึ่งกลางแบบ 2 แถวสมดุล (3 + 2) พร้อมกรอบเส้นขาว ตาราง 12/48px สเกลไม้บรรทัด `cm` ด้านบน/ซ้าย-ขวา และ `SELF-HEALING MAT` ด้านล่าง · แคปซูลด้านในเป็นสีขาวล้วนมีเฉพาะไอคอนและข้อความสีดำ (`QuickNavPill`)

### 3.3 แบดจ์โปรไฟล์นักศึกษา (`components/home/student-profile-capsule.tsx`)
- **กรณีเข้าสู่ระบบแล้ว (Authenticated)**:
  - แสดงผลเป็นแคปซูลมนกลม 2 บรรทัด (`rounded-full border bg-card`)
  - ด้านซ้าย: รูปประจำตัว Avatar (หรือชื่อย่อตัวอักษรแรก)
  - บรรทัดบน: ชื่อ-นามสกุลของนักศึกษา
  - บรรทัดล่าง: รหัสประจำตัวนักศึกษา 8 หลัก (`font-mono font-semibold`)
  - คลิกลิงก์ไปยังหน้าโปรไฟล์ส่วนบุคคล `/profile/<studentId>`
- **กรณียังไม่ได้เข้าสู่ระบบ (Guest)**:
  - แสดงปุ่ม "เข้าสู่ระบบด้วย @kmitl.ac.th" พร้อมไอคอน GoogleMark อย่างสุภาพและชัดเจน

### 3.4 ส่วนหัวหมวดหมู่หน้าแรก (`components/ui/section-title.tsx`, `library-header.tsx`)
- ใช้ `<SectionTitle align="center" size="lg">` (ฟอนต์ Kodchasan พร้อมขอบสติกเกอร์ขาว `.section-title-stroke-sm` และเงา) ร่วมกันทั้งส่วน **บริการและเครื่องมือด่วน** และ **คลังเรียนรู้ IT KMITL** เพื่อให้อัตลักษณ์และจังหวะการจัดกึ่งกลางสอดคล้องกันทั้งหน้า
- `LibraryHeader` วางช่องค้นหาทรงแคปซูล (`max-w-md rounded-full`) จัดกึ่งกลางใต้หัวข้อและคำอธิบายย่อยทันที

### 3.5 คลังรายวิชาและการจัดกลุ่ม Accordion (`components/home/learning-library.tsx`, `semester-group.tsx`)
- **Filter Bar & Sorting**:
  - ตัวกรองรายวิชาแบบSegmented Pill Dock (`role="tablist"`) แสดงจำนวนรายวิชาที่ตรงกับคำค้นหาในแต่ละกลุ่ม พร้อมจุดสถานะสดสำหรับเทอมปัจจุบัน (`Y1-S2`)
  - เมนูจัดเรียง: เทอมปัจจุบันก่อน (Current semester first), ตามลำดับเทอม, รหัสวิชา ก-ฮ, ชื่อวิชา
  - ช่องค้นหาอัจฉริยะ (Search Bar): ค้นหารหัสวิชาหรือชื่อวิชาได้ทั้งสองภาษา
- **Open Semester Shelves & Mobile Carousel**:
  - หัวข้อภาคเรียนใช้ไอคอนปฏิทินแบบสะอาดขนาด `size-11 sm:size-12` (`SemesterCalendar`) คั่นด้วยเส้นตรงกลางและปุ่มแคปซูลเปิด-ปิดจำนวนวิชา พร้อมแบดจ์ `ภาคเรียนปัจจุบัน` สไตล์ `.bg-ihelp-gradient`
  - ต่ำกว่า `sm` เลื่อนแนวนอนแบบ Snap Carousel (`82vw` ต่อใบ) และตั้งแต่ `sm` ขึ้นไปแสดงเป็นตาราง 2–3 คอลัมน์ (`CourseBookCard`) โดยตรง
  - ภาคเรียนปัจจุบัน (`Y1-S2`) กางออกเป็นค่าเริ่มต้น พร้อมแสดงแบดจ์ "ภาคเรียนปัจจุบัน"
  - รองรับการกางออกอัตโนมัติทุกกลุ่มทันทีเมื่อผู้ใช้พิมพ์คำค้นหาใน Search Bar (โดยไม่ก่อให้เกิด State Re-render Loop)
  - แอนิเมชันเปิด-ปิดด้วย CSS Grid Zero-layout-shift (`grid-rows-[1fr]` สลับกับ `grid-rows-[0fr]`)

---

## 4. มาตรฐานการออกแบบและการเข้าถึง (Design & Accessibility Standards)

1. **Brand Colors Only**: ยึดสีประจำแบรนด์ iHelp (`#2357A5` Light / `#4c93ff` Dark) และพาเลตต์ชาร์โคล (`--background: #141416`, `--card: #1c1c1f`, `--popover: #222226`)
2. **Zero Emojis**: ใช้เฉพาะไอคอน SVG จากชุด Lucide React เท่านั้น
3. **White Icon Container Standard**: ไอคอนหลักบนพื้นแบรนด์ต้องเป็นสีขาว `text-white` เสมอ
4. **Single Rail Width**: ทุกส่วนในหน้าแรก ยกเว้นฮีโร่เต็มความกว้าง จัดเรียงอยู่ภายในรางแนวตั้งเดี่ยว `max-w-6xl px-3 sm:px-6`
5. **SEO & Structured Data**: มีการแนบ ItemList Schema.org JSON-LD สำหรับรายวิชาทั้งหมดที่แคตตาล็อกไว้ในระบบ
