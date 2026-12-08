import type { CourseSchedule, CourseWeek } from "@/lib/library/subject-library-ui";
import { PSCP_WEEKS } from "@/lib/pscp/pscp-weeks";
import { PSTAT_WEEKS } from "@/lib/courses/pstat-weeks";

/**
 * Week-by-week schedules for the courses whose library opens on the week view.
 *
 * One shape for every course, so ITF and ICS read the same way: a week is a
 * number, a topic and a half of the term, and the files come from the assets'
 * own `week`/`chapter`. Topics are taken from each course's summary.md (ITF) or
 * its lab handouts (ICS).
 *
 * Served only through /api/library/assets, next to the assets themselves, so the
 * OnLearn links stay behind the same KMITL sign-in as the slides. Import this
 * from server code only.
 */

const ONLEARN = "https://onlearn.it.kmitl.ac.th";
const onlearnVideo = (id: number) => `${ONLEARN}/mod/url/view.php?id=${id}`;

/** A week whose topic is the same English title in both languages. */
const en = (week: number, scope: CourseWeek["scope"], title: string, extra: Partial<CourseWeek> = {}): CourseWeek => ({
  week,
  scope,
  title: { th: title, en: title },
  ...extra,
});

const ITF_SCHEDULE: CourseSchedule = {
  source: `${ONLEARN}/course/view.php?id=1766`,
  parts: {
    midterm: {
      label: { th: "ขอบเขตกลางภาค", en: "Midterm scope" },
      detail: { th: "สอบ อ. 18 ส.ค. 2569", en: "Exam Tue 18 Aug 2026" },
    },
    final: {
      label: { th: "ขอบเขตปลายภาค", en: "Final scope" },
      detail: { th: "สอบ อ. 27 ต.ค. 2569", en: "Exam Tue 27 Oct 2026" },
    },
  },
  weeks: [
    { week: 0, title: { th: "แนะนำรายวิชา", en: "Course orientation" } },
    en(1, "midterm", "Introducing Today's Technology", { video: onlearnVideo(26557) }),
    en(2, "midterm", "Computers", { video: onlearnVideo(26477) }),
    en(3, "midterm", "Computing Components"),
    en(4, "midterm", "Input & Output"),
    en(5, "midterm", "Storage", { video: onlearnVideo(26478) }),
    en(6, "midterm", "Operating System"),
    en(7, "midterm", "Programs and Apps"),
    en(8, "final", "Database"),
    en(9, "final", "Ethical, Social & Legal Aspects of IT", { video: onlearnVideo(27738) }),
    en(10, "final", "Working in the Enterprise", { video: onlearnVideo(27739) }),
    en(11, "final", "Internet & Computer Networks 1"),
    en(12, "final", "Computer Networks 2", { video: onlearnVideo(27575) }),
    en(13, "final", "Wireless Networks", { video: onlearnVideo(27560) }),
    en(14, "final", "Web Technology", { video: onlearnVideo(27632) }),
    en(15, "final", "IT Skills and System"),
  ],
};

/**
 * ICS runs two tracks, each numbered week 1–7: digital logic before the
 * midterm, the hardware bench labs after it. `scope` is what tells the two
 * week 1s apart — it is also what every ICS asset already carries.
 */
const ICS_SCHEDULE: CourseSchedule = {
  parts: {
    midterm: {
      label: {
        th: "ครึ่งแรก · Track A — ตรรกศาสตร์ดิจิทัล & Logisim",
        en: "First half · Track A — Digital Logic & Logisim",
      },
      detail: { th: "ศ.ดร. สุขสันต์ · สอบกลางภาค", en: "Prof. Sooksan · Midterm" },
      short: "A",
      tab: { th: "ครึ่งแรก · ลอจิก", en: "1st half · Logic" },
    },
    final: {
      label: {
        th: "ครึ่งหลัง · Track B — ฮาร์ดแวร์ & แล็บจริง",
        en: "Second half · Track B — Hardware & Bench Labs",
      },
      detail: { th: "ผศ.ดร. สุภกิจ · สอบปลายภาค", en: "Asst. Prof. Supakit · Final" },
      short: "B",
      tab: { th: "ครึ่งหลัง · ฮาร์ดแวร์", en: "2nd half · Hardware" },
    },
  },
  weeks: [
    { week: 1, scope: "midterm", title: { th: "ระบบดิจิทัลเบื้องต้น และโปรแกรม Logisim", en: "Digital Systems Intro & Logisim" } },
    { week: 2, scope: "midterm", title: { th: "พีชคณิตบูลีน ทฤษฎีเดอมอร์แกน และเกตลอจิก", en: "Boolean Algebra & DeMorgan's Theorems" } },
    { week: 3, scope: "midterm", title: { th: "รูปแบบมาตรฐานคาโนนิคอล SOP & POS", en: "Canonical SOP & POS Forms" } },
    { week: 4, scope: "midterm", title: { th: "การลดรูปฟังก์ชันลอจิกด้วย K-map", en: "Logic Minimization via K-map" } },
    { week: 5, scope: "midterm", title: { th: "การตอบสนองเชิงเวลา (Time Response & Delay)", en: "Time Response & Propagation Delay" } },
    { week: 6, scope: "midterm", title: { th: "ระบบเลขฐานและการคำนวณเลขฐานสอง", en: "Number Systems & Binary Arithmetic" } },
    { week: 7, scope: "midterm", title: { th: "มัลติเพล็กเซอร์และดีมัลติเพล็กเซอร์ (MUX/DEMUX)", en: "Multiplexer & Demultiplexer" } },
    { week: 1, scope: "final", title: { th: "ภาพรวมระบบคอมพิวเตอร์ และการใช้มัลติมิเตอร์", en: "Computer Systems Overview & Multimeter" } },
    { week: 2, scope: "final", title: { th: "หน่วยความจำ แอดเดรส I/O และออสซิลโลสโคป", en: "Memory Addressing, I/O & Oscilloscope" } },
    { week: 3, scope: "final", title: { th: "มัลติเพล็กเซอร์ แลตช์ และเบรดบอร์ดเบื้องต้น", en: "MUX, Latch, Buffer & Breadboard Basics" } },
    { week: 4, scope: "final", title: { th: "ฟลิปฟล็อป เคาน์เตอร์ และวงจรออสซิลเลเตอร์", en: "Flip-Flops, Counters & Oscillator" } },
    { week: 5, scope: "final", title: { th: "วงจรแปลงสัญญาณ DAC/ADC และลอจิกเกต", en: "DAC/ADC & Multiplexers via Logic Gates" } },
    { week: 6, scope: "final", title: { th: "วงจรหน่วยความจำ และบอร์ด FPGA Basys2", en: "Memory Circuits & FPGA Basys2" } },
    { week: 7, scope: "final", title: { th: "วงจร ALU และซีพียู 4 บิต (สอบแล็บ)", en: "ALU & 4-bit CPU (lab exam)" } },
  ],
};

const PSCP_SCHEDULE: CourseSchedule = {
  parts: {
    midterm: {
      label: { th: "ขอบเขตกลางภาค (สัปดาห์ 1–7)", en: "Midterm scope (Weeks 1–7)" },
      detail: { th: "พื้นฐาน Python · เงื่อนไข · ลูป · สตริง · ฟังก์ชัน", en: "Python basics · Conditionals · Loops · Strings · Functions" },
    },
    final: {
      label: { th: "ขอบเขตปลายภาค (สัปดาห์ 8–14)", en: "Final scope (Weeks 8–14)" },
      detail: { th: "ลูปซ้อนลูป · ลิสต์ · เมทริกซ์ · ดิกชันนารี · ไฟล์ · Sorting", en: "Nested loops · Lists · Matrices · Dictionaries · Files · Sorting" },
    },
  },
  weeks: PSCP_WEEKS.map(({ week, scope, title }) => ({ week, scope, title })),
};

const MFIT_SCHEDULE: CourseSchedule = {
  parts: {
    midterm: {
      label: {
        th: "ครึ่งแรก · พีชคณิตเชิงเส้น (Linear Algebra)",
        en: "First half · Linear Algebra",
      },
      detail: { th: "อ.ดร. ประพันธ์ · สอบกลางภาค 35%", en: "Dr. Praphan · Midterm 35%" },
      short: "Midterm",
      tab: { th: "ครึ่งแรก · พีชคณิตเชิงเส้น", en: "1st half · Linear Algebra" },
    },
    final: {
      label: {
        th: "ครึ่งหลัง · แคลคูลัส (Calculus)",
        en: "Second half · Calculus",
      },
      detail: { th: "อ.ดร. สมเกียรติ · สอบปลายภาค 35%", en: "Dr. Somkiat · Final 35%" },
      short: "Final",
      tab: { th: "ครึ่งหลัง · แคลคูลัส", en: "2nd half · Calculus" },
    },
  },
  weeks: [
    { week: 1, scope: "midterm", title: { th: "แนะนำรายวิชาและเมทริกซ์", en: "Course Intro & Matrices" } },
    { week: 2, scope: "midterm", title: { th: "เมทริกซ์และดีเทอร์มิแนนต์", en: "Matrices & Determinants" } },
    { week: 3, scope: "midterm", title: { th: "ระบบสมการเชิงเส้น", en: "Systems of Linear Equations" } },
    { week: 4, scope: "midterm", title: { th: "เวกเตอร์ในปริภูมิ Rⁿ", en: "Vectors in Rⁿ" } },
    { week: 5, scope: "midterm", title: { th: "ปริภูมิเวกเตอร์และความเป็นอิสระเชิงเส้น", en: "Vector Spaces & Linear Independence" } },
    { week: 6, scope: "midterm", title: { th: "การแปลงเชิงเส้น", en: "Linear Transformations" } },
    { week: 7, scope: "midterm", title: { th: "ค่าไอเกน เวกเตอร์ไอเกน และเมทริกซ์เชิงตั้งฉาก", en: "Eigenvalues & Orthogonal Matrix" } },
    { week: 8, scope: "final", title: { th: "ฟังก์ชัน, ลิมิต และความต่อเนื่อง", en: "Function, Limit & Continuity" } },
    { week: 9, scope: "final", title: { th: "อนุพันธ์ (I) นิยาม + กฎพื้นฐาน", en: "Differentiation (I) & Basic Rules" } },
    { week: 10, scope: "final", title: { th: "อนุพันธ์ (II) กฎลูกโซ่, ฟังก์ชันแฝง, อัตราสัมพัทธ์", en: "Chain Rule, Implicit & Related Rates" } },
    { week: 11, scope: "final", title: { th: "การประยุกต์อนุพันธ์, วาดกราฟ, ค่าสุดขีด", en: "Applications of Differentiation & Extrema" } },
    { week: 12, scope: "final", title: { th: "ปริพันธ์ (I) ปฏิยานุพันธ์, Riemann Sum, FTC", en: "Integration (I) & FTC" } },
    { week: 13, scope: "final", title: { th: "ปริพันธ์ (II) u-Substitution และสมมาตร", en: "Integration (II) & u-Substitution" } },
    { week: 14, scope: "final", title: { th: "Integration by Parts, พื้นที่ และทรงตันหมุน", en: "Integration by Parts, Area & Volume" } },
    { week: 15, scope: "final", title: { th: "จุดศูนย์กลางมวล, Centroid และอนุพันธ์ย่อย", en: "Centroid & Partial Derivatives" } },
  ],
};

/**
 * PSTAT follows the 2/2569 syllabus handed out on Google Classroom (15 teaching
 * weeks; midterm 4 Feb 2570 after week 8, final 8 Apr 2570). The slide decks are
 * numbered by lecture and already match these weeks; the Lecture Notes and
 * exercise sets are numbered by chapter (ch. 10 spans weeks 10–11, ch. 13 spans
 * weeks 14–15), so their cards carry the week explicitly. The weeks themselves
 * live in lib/courses/pstat-weeks.ts, shared with the weekly pages; a week stays
 * `upcoming` until its `released` flag flips in the weekly import
 * (docs/PSTAT_WEEKLY_UPDATE.md).
 */
const PSTAT_SCHEDULE: CourseSchedule = {
  source: "https://classroom.google.com/c/ODkzOTQ1OTkwMjgy",
  parts: {
    midterm: {
      label: { th: "ขอบเขตกลางภาค", en: "Midterm scope" },
      detail: { th: "สัปดาห์ที่ 1–7 · ความน่าจะเป็นและตัวแปรสุ่ม", en: "Weeks 1–7 · Probability & random variables" },
    },
    final: {
      label: { th: "ขอบเขตปลายภาค", en: "Final scope" },
      detail: { th: "สัปดาห์ที่ 8–15 · สถิติ การอนุมาน และการถดถอย", en: "Weeks 8–15 · Statistics, inference & regression" },
    },
  },
  weeks: PSTAT_WEEKS.map(({ week, scope, title, released, date }) => ({
    week,
    scope,
    title,
    date,
    ...(released ? {} : { upcoming: true }),
  })),
};

/**
 * BFIT runs in two halves with different lecturers' material: a calculation half
 * before the midterm and a theory half (Olarn's chapters 1–6) after it. The
 * second half's weeks are the chapter order of its slides. The first half's
 * weeks come from a past cohort's week-headed notebook
 * (notes/bfit-note-week01-08-weekly-notebook.pdf), because no 2/2569 schedule
 * has been posted yet; the inventory / EOQ deck appears in no week there, so it
 * carries no week. Topics match content/courses/06066101-Business-for-IT/summary.md §2.
 */
const BFIT_SCHEDULE: CourseSchedule = {
  parts: {
    midterm: {
      label: { th: "ครึ่งแรก · เชิงคำนวณ", en: "First half · Calculation" },
      detail: {
        th: "เศรษฐศาสตร์ มูลค่าเงิน งบการเงิน การตลาด · ลำดับสัปดาห์อิงรุ่นก่อน",
        en: "Economics, time value of money, statements, marketing · week order from a past cohort",
      },
      short: "Midterm",
      tab: { th: "ครึ่งแรก · คำนวณ", en: "1st half · Calculation" },
    },
    final: {
      label: { th: "ครึ่งหลัง · เชิงทฤษฎี (บทที่ 1–6)", en: "Second half · Theory (Ch. 1–6)" },
      detail: {
        th: "ธุรกิจ การจัดการ องค์กร HRM ระบบสารสนเทศ จริยธรรม",
        en: "Business, management, organizing, HRM, information systems, ethics",
      },
      short: "Final",
      tab: { th: "ครึ่งหลัง · ทฤษฎี", en: "2nd half · Theory" },
    },
  },
  weeks: [
    { week: 1, scope: "midterm", title: { th: "ตัวชี้วัดเศรษฐกิจ — GDP · GNP · GNI", en: "Economic Indicators — GDP, GNP, GNI" } },
    { week: 2, scope: "midterm", title: { th: "หนี้สาธารณะและระบบเศรษฐกิจ", en: "Public Debt & Economic Systems" } },
    { week: 3, scope: "midterm", title: { th: "นโยบายการคลัง–การเงิน และเงินเฟ้อ", en: "Fiscal & Monetary Policy, Inflation" } },
    { week: 4, scope: "midterm", title: { th: "มูลค่าเงินตามเวลา (FV · PV · Annuity)", en: "Time Value of Money (FV, PV, Annuity)" } },
    { week: 5, scope: "midterm", title: { th: "Flat rate และ Effective rate", en: "Flat Rate & Effective Rate" } },
    { week: 6, scope: "midterm", title: { th: "งบการเงินและค่าเสื่อมราคา", en: "Financial Statements & Depreciation" } },
    { week: 7, scope: "midterm", title: { th: "การตลาด (1) — STP ผลิตภัณฑ์ แบรนด์", en: "Marketing I — STP, Product, Brand" } },
    { week: 8, scope: "midterm", title: { th: "การตลาด (2) — ราคาและการส่งเสริมการตลาด", en: "Marketing II — Price & Promotion" } },
    { week: 9, scope: "final", title: { th: "บทที่ 1 ธุรกิจในโลกของการเปลี่ยนแปลง", en: "Ch. 1 Business in a Changing World" } },
    { week: 10, scope: "final", title: { th: "บทที่ 2 พื้นฐานการจัดการ", en: "Ch. 2 Management Basics" } },
    { week: 11, scope: "final", title: { th: "บทที่ 3 การจัดองค์กร", en: "Ch. 3 Organizing" } },
    { week: 12, scope: "final", title: { th: "บทที่ 4 การจัดการทรัพยากรมนุษย์", en: "Ch. 4 Human Resource Management" } },
    { week: 13, scope: "final", title: { th: "บทที่ 5 ระบบสารสนเทศในธุรกิจ", en: "Ch. 5 Information Systems in Business" } },
    { week: 14, scope: "final", title: { th: "บทที่ 6 จริยธรรมและความรับผิดชอบต่อสังคม", en: "Ch. 6 Ethics & Social Responsibility" } },
  ],
};

export const COURSE_SCHEDULES: Record<string, CourseSchedule> = {
  ITF: ITF_SCHEDULE,
  ICS: ICS_SCHEDULE,
  PSCP: PSCP_SCHEDULE,
  MFIT: MFIT_SCHEDULE,
  PSTAT: PSTAT_SCHEDULE,
  BFIT: BFIT_SCHEDULE,
};

export function scheduleForCourse(code: string): CourseSchedule | undefined {
  return COURSE_SCHEDULES[code.toUpperCase()];
}
