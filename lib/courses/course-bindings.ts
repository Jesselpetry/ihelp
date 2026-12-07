import type { LText } from "@/lib/i18n";
import type { QuizQuestion } from "@/lib/quiz/quiz";
import type { ModuleId, ModuleScope } from "@/lib/courses/spine";
import { loadCourseDoc, loadCourseOverview } from "@/lib/courses/course-content";
import { loadIcs, loadItf, loadMfit } from "@/lib/courses/it-kmitl";
import { loadChem, loadEnKmitl } from "@/lib/courses/en-kmitl";

import { ITF_QUIZ, ITF_QUIZ_ID } from "@/lib/quiz/itf-quiz";
import { ITF_FINAL_MOCK_EXAM } from "@/lib/quiz/itf-final-mock-exam";
import { ICS_QUIZ, ICS_QUIZ_ID } from "@/lib/quiz/ics-quiz";
import { MFIT_BLUEPRINT_QUIZ, MFIT_QUIZ, MFIT_QUIZ_ID } from "@/lib/quiz/mfit-quiz";
import { MFIT_FINAL_MOCK_EXAM, MFIT_FINAL_MOCK_QUIZ_ID } from "@/lib/quiz/mfit-final-mock-exam";
import { EN_KMITL_CURATED_QUIZ, EN_KMITL_QUIZ_ID } from "@/lib/quiz/en-kmitl-quiz";
import { EN_KMITL_MOCK_EXAM } from "@/lib/quiz/en-kmitl-mock-exam";
import { CHEM_QUIZ, CHEM_QUIZ_ID } from "@/lib/quiz/chem-quiz";
import { COMPRO_PROBLEMS } from "@/lib/pscp/compro-labs";
import { PSTAT_WEEKS } from "@/lib/courses/pstat-weeks";

/**
 * Progress key for COMPRO's mock paper, now that it is its own module.
 *
 * Progress is keyed by a number because the store predates subject banks and
 * keys on iJudge problem ids; the synthetic 9000xx range exists so a subject
 * bank cannot collide with a real four-digit OJ id. A new module needs a new
 * id rather than sharing the drill's, or sixty summative answers would be
 * folded into the practice score.
 */
const COMPRO_MOCK_QUIZ_ID = 900006;

/**
 * Progress key for ITF's final practice bank. Its own id for the same reason
 * as COMPRO's mock: sixty final-scope answers must not fold into the midterm
 * drill's score.
 */
const ITF_FINAL_MOCK_QUIZ_ID = 900007;

const COMPRO_PROBLEM_COUNT = COMPRO_PROBLEMS.length;

/**
 * What each course can actually fill, module by module.
 *
 * This is the whole of a course's configuration. Everything that used to be
 * spread across a `hubFor()` switch, an `extraHrefs` bag, a `questionCounts`
 * map and four separate `if (course.code === ...)` chains in the route layer
 * now lives here as one record per course, and lib/spine.ts joins it to the
 * standard eleven modules.
 *
 * A course lists only what it has. Modules it omits still render — as locked
 * slots naming what is missing — so the roadmap stays visible and the gap stays
 * honest.
 */

/** One document a module renders. */
export interface ModuleDoc {
  /** Stable id within the module, used for anchors and prev/next. */
  slug: string;
  title: LText;
  /** Reads the Markdown. Returns null when the file is not on disk. */
  load: () => string | null;
  /** Which chapter or week this document covers. */
  chapter?: number;
  /** Which exam it is studied for. Absent = spans the term. */
  scope?: Exclude<ModuleScope, "all">;
}

export interface ModuleBinding {
  /** Documents this module renders, in order. */
  docs?: ModuleDoc[];
  /** Question bank feeding this module. */
  bank?: () => QuizQuestion[];
  /** Progress-store key for that bank. Required whenever `bank` is set. */
  quizId?: number;
  /**
   * Escape hatch for a module whose content lives in a registry rather than in
   * documents or a bank — the asset library, the lab JSON. Without it those
   * modules would read as empty and render as locked slots beside the content
   * they actually have.
   */
  filled?: () => boolean;
  /**
   * Route override, for a module that lives outside /courses/<dir>/<segment>.
   * Only PSCP needs one: its problem bank predates the course hub and keeps
   * its own top-level URL, which students already have bookmarked.
   */
  href?: string;
  /** Per-course copy, when the standard wording undersells what is here. */
  title?: LText;
  subtitle?: LText;
  scope?: ModuleScope;
  /** Caveat printed under the module, e.g. that a bank is not the real paper. */
  note?: LText;
}

export type CourseBinding = Partial<Record<ModuleId, ModuleBinding>>;

// ── Shared helpers ───────────────────────────────────────────────────────────

/** The course-overview document every catalogued course ships. */
function overview(dir: string): ModuleDoc {
  return {
    slug: "overview",
    title: { th: "ภาพรวมรายวิชา", en: "Course Overview" },
    load: () => loadCourseOverview(dir),
  };
}

/**
 * The default binding: a course overview standing in for both orientation and
 * study notes, plus whatever the asset registry holds.
 *
 * Nine of fifteen courses have only this. That is not a template being lazy —
 * it is the true state of those courses, and the eight empty slots the spine
 * renders beside it are the point.
 */
function baseline(dir: string, opts: { archive?: boolean } = {}): CourseBinding {
  const binding: CourseBinding = {
    orientation: { docs: [overview(dir)] },
    deep_summary: { docs: [overview(dir)] },
  };
  if (opts.archive !== false) binding.archive = {};
  return binding;
}

/** MFIT's weeks 8-15: eight summaries and eight quizzes, paired, final scope. */
const MFIT_FINAL_WEEKS = [8, 9, 10, 11, 12, 13, 14, 15] as const;

function mfitWeekDocs(kind: "summary" | "quiz"): ModuleDoc[] {
  return MFIT_FINAL_WEEKS.map((week) => {
    const padded = String(week).padStart(2, "0");
    return {
      slug: `week${padded}-${kind}`,
      title:
        kind === "summary"
          ? { th: `สัปดาห์ที่ ${week} — สรุป`, en: `Week ${week} — Summary` }
          : { th: `สัปดาห์ที่ ${week} — แบบทดสอบ`, en: `Week ${week} — Quiz` },
      load: () =>
        loadCourseDoc("06016401", `archive/study-guide-week${padded}-${kind}.md`),
      chapter: week,
      scope: "final" as const,
    };
  });
}

const ICS_LOGIC_WEEKS = [
  { week: 1, th: "ระบบดิจิทัลเบื้องต้น และโปรแกรม Logisim", en: "Digital Systems Intro & Logisim" },
  { week: 2, th: "พีชคณิตบูลีน ทฤษฎีเดอมอร์แกน และเกตลอจิก", en: "Boolean Algebra & DeMorgan's Theorems" },
  { week: 3, th: "รูปแบบมาตรฐานคาโนนิคอล SOP & POS", en: "Canonical SOP & POS Forms" },
  { week: 4, th: "การลดรูปฟังก์ชันลอจิกด้วย K-map", en: "Logic Minimization via K-map" },
  { week: 5, th: "การตอบสนองเชิงเวลา (Time Response & Delay)", en: "Time Response & Propagation Delay" },
  { week: 6, th: "ระบบเลขฐานและการคำนวณเลขฐานสอง", en: "Number Systems & Binary Arithmetic" },
  { week: 7, th: "มัลติเพล็กเซอร์และดีมัลติเพล็กเซอร์ (MUX/DEMUX)", en: "Multiplexer & Demultiplexer" },
] as const;

function icsLogicDocs(): ModuleDoc[] {
  return ICS_LOGIC_WEEKS.map(({ week, th, en }) => {
    const padded = String(week).padStart(2, "0");
    return {
      slug: `logic-week${padded}`,
      title: { th: `สัปดาห์ที่ ${week} — ${th}`, en: `Week ${week} — ${en}` },
      load: () => loadCourseDoc("06016411", `archive/logic-week${padded}.md`),
      scope: "midterm" as const,
    };
  });
}

/**
 * ICS's second half: one page per session, lecture and lab and videos together.
 *
 * Same shape as mfitWeekDocs() above — a doc per week, read off disk — because
 * the reader already gives a doc-chip row, a live outline and a Previous/Next
 * footer once a module binds more than one document. That is the whole of the
 * "weekly page" UI; nothing here needs a route of its own.
 *
 * Deliberately no `chapter`. These are Asst. Prof. Supakit's session numbers 1-7, which are
 * sessions 8-15 of the syllabus — they do NOT line up with the chapter numbers
 * the ICS drill bank uses, where chapter 2 means Boolean algebra. Tagging them
 * 1-7 would make the map claim an agreement with the quiz bank that does not
 * hold, and the repo's rule is that a wrong chapter is worse than none.
 */
const ICS_SESSIONS = [
  { week: 1, th: "ระบบคอมพิวเตอร์ · มัลติมิเตอร์", en: "Computer Systems · Multimeter" },
  { week: 2, th: "หน่วยความจำและการระบุตำแหน่ง · ออสซิลโลสโคป", en: "Memory & I/O Addressing · Oscilloscope" },
  { week: 3, th: "MUX, Latch, Buffer · สวิตช์กับ LED", en: "MUX, Latch, Buffer · Switches & LEDs" },
  { week: 4, th: "ฟลิปฟลอปและวงจรนับ · ออสซิลเลเตอร์", en: "Flip-flops & Counters · Oscillator" },
  { week: 5, th: "DAC และ ADC · มัลติเพล็กเซอร์จาก NAND", en: "DAC & ADC · MUX from NAND" },
  { week: 6, th: "วงจรหน่วยความจำ · FPGA", en: "Memory Circuits · FPGA" },
  { week: 7, th: "ALU และการสร้างซีพียู", en: "ALU & Building a CPU" },
] as const;

function icsSessionDocs(): ModuleDoc[] {
  return ICS_SESSIONS.map(({ week, th, en }) => {
    const padded = String(week).padStart(2, "0");
    return {
      slug: `week${padded}`,
      title: { th: `คาบที่ ${week} — ${th}`, en: `Session ${week} — ${en}` },
      load: () => loadCourseDoc("06016411", `archive/week${padded}.md`),
      scope: "final" as const,
    };
  });
}

/**
 * ITF's fifteen weeks, one page each: the week's documents, an exam-reading
 * summary, the traps, a self-check and what the lab sheet asks for.
 *
 * Same shape as icsSessionDocs(), but here `chapter` is set: ITF's week number,
 * lecture number, asset `chapter` and drill-bank chapter are all the same
 * number, so the tag makes a claim that holds. Weeks 12–15 summarise the
 * previous year's decks until this year's reach the library.
 */
const ITF_WEEKS: ReadonlyArray<{ week: number; scope: "midterm" | "final"; title: string | LText }> = [
  { week: 1, scope: "midterm", title: "Introducing Today's Technology" },
  { week: 2, scope: "midterm", title: "Computers" },
  { week: 3, scope: "midterm", title: "Computing Components" },
  { week: 4, scope: "midterm", title: "Input & Output" },
  { week: 5, scope: "midterm", title: "Storage" },
  { week: 6, scope: "midterm", title: "Operating System" },
  { week: 7, scope: "midterm", title: "Programs and Apps" },
  { week: 8, scope: "final", title: "Database" },
  { week: 9, scope: "final", title: "Ethical, Social & Legal Aspects of IT" },
  { week: 10, scope: "final", title: "Working in the Enterprise" },
  { week: 11, scope: "final", title: "Internet & Computer Networks 1" },
  { week: 12, scope: "final", title: "Computer Networks 2" },
  { week: 13, scope: "final", title: "Wireless Networks" },
  { week: 14, scope: "final", title: "Web Technology" },
  { week: 15, scope: "final", title: "IT Skills and System" },
];

function itfWeekDocs(): ModuleDoc[] {
  return ITF_WEEKS.map(({ week, scope, title }) => {
    const padded = String(week).padStart(2, "0");
    const topic = typeof title === "string" ? { th: title, en: title } : title;
    return {
      slug: `week${padded}`,
      title: { th: `สัปดาห์ที่ ${week} — ${topic.th}`, en: `Week ${week} — ${topic.en}` },
      load: () => loadCourseDoc("06016402", `archive/week${padded}.md`),
      chapter: week,
      scope,
    };
  });
}

/**
 * PSTAT's fifteen weeks, one page each: the lecture clips, the week's files,
 * exam notes, traps and what the exercise set asks. The weeks come from
 * lib/courses/pstat-weeks.ts, shared with the library's week view.
 *
 * `chapter` is the Lecture Notes chapter, which is not the week number from
 * week 11 on (chapter 10 spans weeks 10–11, chapter 13 spans 14–15). Weeks not
 * yet released on Classroom are skeleton pages that list last year's files.
 */
function pstatWeekDocs(): ModuleDoc[] {
  return PSTAT_WEEKS.map(({ week, scope, chapter, title }) => {
    const padded = String(week).padStart(2, "0");
    return {
      slug: `week${padded}`,
      title: { th: `สัปดาห์ที่ ${week} — ${title.th}`, en: `Week ${week} — ${title.en}` },
      load: () => loadCourseDoc("06066001", `archive/week${padded}.md`),
      chapter,
      scope,
    };
  });
}

/**
 * PSCP's fourteen weeks, one page each: weekly concepts, lecture & quiz PDF decks,
 * traps, self-check and the weekly iJudge problems.
 */
export const PSCP_WEEKS: ReadonlyArray<{ week: number; scope: "midterm" | "final"; title: LText }> = [
  { week: 1, scope: "midterm", title: { th: "การแก้ปัญหาและผังงาน", en: "Problem Solving & Flowcharts" } },
  { week: 2, scope: "midterm", title: { th: "พื้นฐาน Python ตัวแปร และการจัดรูปแบบ", en: "Python Basics, Variables & Formatting" } },
  { week: 3, scope: "midterm", title: { th: "การทำงานแบบมีเงื่อนไข", en: "Conditionals & Boolean Logic" } },
  { week: 4, scope: "midterm", title: { th: "การทำงานซ้ำ ลูป และตัวสะสมค่า", en: "Loops, While, For & Range" } },
  { week: 5, scope: "midterm", title: { th: "สตริงและการแบ่งส่วน", en: "Strings, Slicing & Methods" } },
  { week: 6, scope: "midterm", title: { th: "ฟังก์ชันและขอบเขตตัวแปร", en: "Functions, Parameters & Scope" } },
  { week: 7, scope: "midterm", title: { th: "ทบทวนสอบกลางภาคและการไล่โค้ด", en: "Midterm Review & Code Tracing" } },
  { week: 8, scope: "final", title: { th: "ลูปซ้อนลูปและพิมพ์ลวดลาย 2 มิติ", en: "Nested Loops & Pattern Printing" } },
  { week: 9, scope: "final", title: { th: "ลิสต์และการจำลองระบบ", en: "Lists, Slicing & Simulation" } },
  { week: 10, scope: "final", title: { th: "ทูเพิลและการกรองความถี่", en: "Tuples, Duplication & Filtering" } },
  { week: 11, scope: "final", title: { th: "ลิสต์ 2 มิติและเมทริกซ์", en: "2D Lists & Matrices" } },
  { week: 12, scope: "final", title: { th: "ดิกชันนารีและเซต", en: "Dictionaries & Sets" } },
  { week: 13, scope: "final", title: { th: "การเรียกซ้ำและจัดการไฟล์", en: "Recursion & File I/O" } },
  { week: 14, scope: "final", title: { th: "อัลกอริทึมเรียงลำดับและการค้นหา", en: "Sorting & Searching Algorithms" } },
];

function pscpWeekDocs(): ModuleDoc[] {
  return PSCP_WEEKS.map(({ week, scope, title }) => {
    const padded = String(week).padStart(2, "0");
    return {
      slug: `week${padded}`,
      title: { th: `สัปดาห์ที่ ${week} — ${title.th}`, en: `Week ${week} — ${title.en}` },
      load: () => loadCourseDoc("06066303", `archive/week${padded}.md`),
      chapter: week,
      scope,
    };
  });
}

// ── Per-course bindings ──────────────────────────────────────────────────────

export const COURSE_BINDINGS: Record<string, CourseBinding> = {
  // ── ปี 1 เทอม 1 ───────────────────────────────────────────────────────────
  ITF: {
    orientation: {
      docs: [
        overview("06016402-IT-Fundamentals"),
        {
          slug: "final-shortcuts",
          title: { th: "ทางลัดเตรียมสอบปลายภาค", en: "Final Exam Shortcuts" },
          load: () => loadCourseDoc("06016402", "final-shortcuts.md"),
          scope: "final",
        },
      ],
    },
    syllabus_map: {
      title: { th: "สัปดาห์เรียน + สรุปอ่านสอบ", en: "Weekly Sessions + Exam Notes" },
      subtitle: {
        th: "หนึ่งหน้าต่อหนึ่งสัปดาห์ — เอกสารประจำสัปดาห์ สรุปอ่านสอบ จุดที่มักพลาด คำถามทดสอบตัวเอง และสรุปว่าใบงานแล็บสั่งทำอะไร",
        en: "One page per week — the week's documents, exam notes, common traps, a self-check, and what the lab sheet asks for",
      },
      docs: [
        {
          slug: "course-materials-2569",
          title: {
            th: "ภาพรวมและตารางเรียน ภาค 1/2569",
            en: "Overview & Schedule, 1/2569",
          },
          load: () => loadCourseDoc("06016402", "archive/course-materials-2569.md"),
        },
        ...itfWeekDocs(),
      ],
    },
    deep_summary: {
      title: { th: "คู่มือทบทวน", en: "Study Guide" },
      subtitle: {
        th: "คู่มือทบทวนกลางภาค Lecture 01–07 และคู่มือทบทวนปลายภาค Week 08–15 พร้อมวิธีคำนวณ IP / Subnet ตารางเปรียบเทียบ และเช็กลิสต์ก่อนสอบ",
        en: "The midterm guide for lectures 01–07 and the final guide for weeks 08–15, with IP/subnet calculation, comparison tables and a night-before checklist",
      },
      scope: "all",
      docs: [
        {
          slug: "final-study-guide",
          title: { th: "คู่มือทบทวนปลายภาค Week 08–15", en: "Final Study Guide, Weeks 08–15" },
          load: () => loadCourseDoc("06016402", "final-study-guide.md"),
          scope: "final",
        },
        {
          slug: "study-guide",
          title: { th: "คู่มือทบทวน Lecture 01–07", en: "Study Guide, Lectures 01–07" },
          load: () => loadItf().summaryMd,
          scope: "midterm",
        },
        {
          slug: "midterm-study-guide",
          title: { th: "คู่มือทบทวนกลางภาค (ฉบับย่อ)", en: "Midterm Study Guide (condensed)" },
          load: () => loadCourseDoc("06016402", "midterm-study-guide.md"),
          scope: "midterm",
        },
      ],
    },
    drill: {
      subtitle: {
        th: "ปรนัย ถูก/ผิด และอัตนัยพร้อมเฉลยให้ตรวจเอง ครอบคลุม Lecture 01–07",
        en: "Multiple choice, true/false, and self-marked written answers across lectures 01–07",
      },
      scope: "midterm",
      bank: () => ITF_QUIZ,
      quizId: ITF_QUIZ_ID,
      note: {
        th: "คลังข้อสอบสร้างจากคู่มือทบทวนกลางภาค ไม่ใช่ข้อสอบจริง — ใช้ทบทวนความเข้าใจ ไม่ใช่เดาแนวข้อสอบ",
        en: "Derived from the midterm review guide, not the real paper — for reinforcing concepts, not predicting questions",
      },
    },
    mock_exam: {
      title: { th: "แนวข้อสอบปลายภาค 60 ข้อ", en: "Final Practice Exam, 60 Items" },
      subtitle: {
        th: "ปรนัย 60 ข้อ แยกตาม Week 08–15 พร้อมคำอธิบายทุกตัวเลือก · เน้น Week 11–13 และโจทย์คำนวณ IP / Subnet",
        en: "Sixty multiple-choice items across weeks 08–15, each option explained · weighted towards weeks 11–13 and IP/subnet calculation",
      },
      scope: "final",
      bank: () => ITF_FINAL_MOCK_EXAM,
      quizId: ITF_FINAL_MOCK_QUIZ_ID,
      note: {
        th: "เขียนจากสรุปรายสัปดาห์และสไลด์ฉบับแปลไทย ไม่ใช่ข้อสอบจริง — สัดส่วนข้อต่อสัปดาห์ตามที่เพื่อนร่วมรุ่นสรุปว่าเน้น ไม่ใช่ประกาศของผู้สอน",
        en: "Written from the weekly notes and the Thai lecture summaries, not the real paper — the per-week weighting follows a classmate's emphasis notes, not an instructor's announcement",
      },
    },
    archive: {},
  },

  ICS: {
    orientation: {
      subtitle: {
        th: "ภาพรวมรายวิชา และบทวิเคราะห์ข้อสอบ 1/2564: น้ำหนักคะแนน กับดักที่พบบ่อย และแผนจัดสรรเวลา 3 ชั่วโมง",
        en: "The course overview plus the 1/2564 paper taken apart: mark weights, recurring traps, and a three-hour plan",
      },
      docs: [
        overview("06016411-Intro-to-Computer-Systems"),
        {
          slug: "exam-analysis",
          title: { th: "วิเคราะห์ข้อสอบ 1/2564", en: "Exam Analysis, 1/2564" },
          load: () => loadIcs().analysisMd,
          scope: "midterm",
        },
      ],
    },
    /**
     * The half of ICS the rest of this binding does not cover.
     *
     * Everything else bound here is midterm-scoped: the notes stop at chapter
     * 6, the drill and the practice paper are both built on the 1/2564 midterm.
     * The 1/2569 syllabus splits the course between two instructors — sessions
     * 1-7 digital logic, sessions 8-15 computer hardware — so binding this doc
     * is what makes the second instructor's half reachable at all, together
     * with the 35 lecture and lab videos that only exist on his channel.
     */
    syllabus_map: {
      title: { th: "คาบเรียนรายสัปดาห์ + วิดีโอ", en: "Weekly Sessions + Videos" },
      subtitle: {
        th: "หนึ่งหน้าต่อหนึ่งคาบ — เป้าหมาย วิดีโอบรรยายและสาธิตแล็บ เอกสาร อุปกรณ์ที่ต้องเตรียม และสรุปว่าใบงานสั่งทำอะไร",
        en: "One page per session — objectives, lecture and lab videos, documents, the parts to bring, and what the lab sheet actually asks for",
      },
      docs: [
        {
          slug: "course-materials-2569",
          title: {
            th: "ภาพรวมและตารางเรียน ภาค 1/2569",
            en: "Overview & Schedule, 1/2569",
          },
          load: () =>
            loadCourseDoc("06016411", "archive/course-materials-2569.md"),
        },
        ...icsLogicDocs(),
        ...icsSessionDocs(),
      ],
    },
    deep_summary: {
      scope: "midterm",
      docs: [
        {
          slug: "notes",
          title: { th: "สรุปเนื้อหา บทที่ 1–6", en: "Study Notes, Chapters 1–6" },
          load: () => loadIcs().summaryMd,
          scope: "midterm",
        },
      ],
    },
    drill: { scope: "midterm", bank: () => ICS_QUIZ, quizId: ICS_QUIZ_ID },
    mock_exam: {
      title: { th: "ข้อสอบชุดฝึก + เฉลย", en: "Practice Exam + Key" },
      subtitle: {
        th: "ข้อสอบอัตนัยตามพิมพ์เขียวข้อสอบจริง พร้อมเฉลยแสดงวิธีทำทีละขั้น",
        en: "Constructed-response questions on the real blueprint, with step-by-step solutions",
      },
      scope: "midterm",
      docs: [
        {
          slug: "practice-paper",
          title: { th: "ข้อสอบชุดฝึกพร้อมเฉลย", en: "Practice paper with key" },
          load: () => loadIcs().examMd,
          scope: "midterm",
        },
      ],
      note: {
        th: "ข้อสอบเป็นอัตนัยทั้งฉบับ — ต้องแสดงวิธีทำทุกข้อ คะแนนกระจุกที่พีชคณิตบูลีน + K-Map + ออกแบบวงจร รวม 90 จาก 120 คะแนน (75%)",
        en: "The paper is constructed-response throughout — Boolean algebra, K-maps and circuit design carry 90 of 120 marks (75%)",
      },
    },
    archive: {},
  },

  MFIT: {
    orientation: { docs: [overview("06016401-Math-for-IT")] },
    syllabus_map: {
      subtitle: {
        th: "แผนที่ 8 สัปดาห์ของขอบเขตปลายภาค พร้อมเสาหลักและสไลด์ต้นทางของแต่ละสัปดาห์",
        en: "The eight weeks of the final-exam scope, with each week's pillar and source deck",
      },
      scope: "final",
      docs: [
        {
          slug: "syllabus",
          title: { th: "แผนที่เนื้อหาปลายภาค", en: "Final-scope syllabus map" },
          load: () => loadCourseDoc("06016401", "archive/study-guide-syllabus.md"),
          scope: "final",
        },
      ],
    },
    deep_summary: {
      subtitle: {
        th: "กลางภาค 7 สัปดาห์ (พีชคณิตเชิงเส้น) และปลายภาค 8 สัปดาห์ (แคลคูลัส) แยกตามสัปดาห์",
        en: "Seven midterm weeks of linear algebra and eight final weeks of calculus, split by week",
      },
      docs: [
        {
          slug: "linear-algebra",
          title: { th: "พีชคณิตเชิงเส้น สัปดาห์ที่ 1–7", en: "Linear Algebra, Weeks 1–7" },
          load: () => loadMfit().summaryMd,
          scope: "midterm",
        },
        {
          slug: "final-war-room",
          title: { th: "⚔️ Final Exam War Room (คลังข้อสอบเก่า & แผน 35 คะแนน)", en: "⚔️ Final Exam War Room & 35-Pt Blueprint" },
          load: () => loadCourseDoc("06016401", "archive/study-guide-final-war-room.md"),
          scope: "final",
        },
        ...mfitWeekDocs("summary"),
      ],
    },
    cram_sheet: {
      title: { th: "สรุปเร่งด่วน + แผนอ่าน", en: "Crash Summary + Study Plan" },
      subtitle: {
        th: "เรียงตามโครงข้อสอบจริง ไม่ใช่ตามบท · สูตร → ขั้นตอน → ตารางกับดัก และแผนอ่าน 6 บล็อก",
        en: "Ordered by the real blueprint, not by chapter: formula, steps, trap table, plus a six-block plan",
      },
      scope: "midterm",
      docs: [
        {
          slug: "crash-summary",
          title: { th: "สรุปเร่งด่วน (ตามข้อสอบ 1–10)", en: "Crash Summary (Q1–Q10)" },
          load: () => loadMfit().cramMd,
          scope: "midterm",
        },
        {
          slug: "study-plan",
          title: { th: "แผนอ่าน 6 ชั่วโมง", en: "6-Hour Study Plan" },
          load: () => loadMfit().learningPathMd,
          scope: "midterm",
        },
      ],
    },
    drill: {
      subtitle: {
        th: "คลังข้อสอบรวมชุดซ้อมตามโครงข้อสอบจริง พร้อมคำอธิบายว่าทำไมตัวเลือกอื่นถึงผิด",
        en: "The bank plus a blueprint-shaped drill, each item explaining why the other options fail",
      },
      // One order, declared once. The hub and the quiz page used to concatenate
      // these two arrays in opposite orders, so the hub described a sequence the
      // quiz did not run.
      bank: () => [...MFIT_QUIZ, ...MFIT_BLUEPRINT_QUIZ],
      quizId: MFIT_QUIZ_ID,
      docs: mfitWeekDocs("quiz"),
      note: {
        th: "โครงข้อสอบจากสไลด์ Q&A ของอาจารย์: 10 ข้อ · 180 นาที · ตอบเป็นตัวเลข · มีเครื่องคิดเลขให้",
        en: "Blueprint from the instructor's Q&A slides: 10 questions, 180 minutes, numeric answers, calculators allowed",
      },
    },
    speed_quiz: {
      title: { th: "ชุดซ้อมด่วน + เฉลย", en: "Timed Drill + Key" },
      subtitle: {
        th: "ปรนัย 20 ข้อ 15 นาที + ข้อคำนวณ 5 ข้อที่แมปตรงกับข้อสอบจริงทั้ง 10 ช่อง",
        en: "20 multiple choice in 15 minutes, plus 5 calculations mapped onto all ten exam slots",
      },
      scope: "midterm",
      docs: [
        {
          slug: "timed-drill",
          title: { th: "ชุดซ้อมด่วนพร้อมเฉลย", en: "Timed drill with key" },
          load: () => loadMfit().mockExamMd,
          scope: "midterm",
        },
      ],
    },
    mock_exam: {
      title: { th: "แนวข้อสอบจำลองปลายภาค (25 ข้อ)", en: "Final Practice Mock Exam (25 Items)" },
      subtitle: {
        th: "ปรนัย 25 ข้อ ครอบคลุม 5 เสาหลักแคลคูลัส (Week 08–15) พร้อมเฉลยละเอียดและวิเคราะห์ตัวเลือก",
        en: "Twenty-five items across the 5 pillars of calculus (weeks 08–15), fully worked",
      },
      scope: "final",
      bank: () => MFIT_FINAL_MOCK_EXAM,
      quizId: MFIT_FINAL_MOCK_QUIZ_ID,
      note: {
        th: "อ้างอิงจากโครงสร้างข้อสอบจริงปลายภาค 2559–2561 และสถิติแนวข้อสอบ 1/2569 (35 คะแนน)",
        en: "Referenced from actual past final exams 2016-2018 and 1/2569 blueprint statistics (35 points)",
      },
      docs: [
        {
          slug: "midterm-paper",
          title: { th: "ข้อสอบจำลองกลางภาค", en: "Midterm mock paper" },
          load: () => loadMfit().examMd,
          scope: "midterm",
        },
        {
          slug: "final-paper",
          title: { th: "ข้อสอบจำลองปลายภาค", en: "Final mock paper" },
          load: () => loadCourseDoc("06016401", "archive/study-guide-mock-exam.md"),
          scope: "final",
        },
      ],
    },
    archive: {},
  },

  PSCP: {
    orientation: {
      docs: [overview("06066303-Problem-Solving-and-Computer-Programming")],
    },
    syllabus_map: {
      title: { th: "สัปดาห์เรียน + สรุปอ่านสอบ", en: "Weekly Sessions + Exam Notes" },
      subtitle: {
        th: "หนึ่งหน้าต่อหนึ่งสัปดาห์ — สรุปเนื้อหา จุดที่มักพลาด สไลด์ PDF และรายการโจทย์ iJudge ประจำสัปดาห์",
        en: "One page per week — weekly notes, common traps, PDF lecture slides, and iJudge problem sets",
      },
      docs: pscpWeekDocs(),
    },
    deep_summary: {
      // Used to point at /recommended — a problem hub in a different information
      // architecture, reached by clicking "Study Notes". The course has real
      // notes; this now opens them.
      docs: [overview("06066303-Problem-Solving-and-Computer-Programming")],
    },
    applied: {
      title: { th: "คลังโจทย์ iJudge", en: "iJudge Problems" },
      subtitle: {
        th: "คลังโจทย์ 235 ข้อ สัปดาห์ที่ 1–14 พร้อมตัวตรวจโค้ดในเบราว์เซอร์ และตัวช่วยสร้าง submission.md สำหรับ Learning Logs",
        en: "235 problems spanning Weeks 1–14 with an in-browser Python grader and submission.md maker for Learning Logs",
      },
      href: "/pscp",
    },
    archive: {},
  },

  CHARM: baseline("90642999-Charm-School"),
  FE: baseline("90644007-Foundation-English"),

  // ── ปี 1 เทอม 2 ───────────────────────────────────────────────────────────
  BFIT: baseline("06066101-Business-for-IT"),
  DSA: baseline("06066301-Data-Structures-and-Algorithms"),
  OOP: baseline("06016408-Object-Oriented-Programming"),
  PSTAT: {
    ...baseline("06066001-Probability-and-Statistics"),
    syllabus_map: {
      title: { th: "สัปดาห์เรียน + วิดีโอบรรยาย", en: "Weekly Sessions + Lecture Videos" },
      subtitle: {
        th: "หนึ่งหน้าต่อหนึ่งสัปดาห์ — คลิปบรรยายเล่นต่อกันอัตโนมัติ เอกสารประจำสัปดาห์ สรุปอ่านสอบ จุดที่มักพลาด และแบบฝึกหัดสั่งทำอะไร",
        en: "One page per week — lecture clips that play straight through, the week's files, exam notes, common traps, and what the exercise set asks",
      },
      docs: pstatWeekDocs(),
    },
    // The overview stops at the scope (§1–2); chapter notes live here.
    deep_summary: {
      title: { th: "คู่มือทบทวน", en: "Study Guide" },
      subtitle: {
        th: "สรุป Lecture Notes บทที่ 1–13 สิ่งที่ต้องจำ หัวข้อที่ออกบ่อย และจุดที่มักพลาด",
        en: "Lecture Notes chapters 1–13 in brief, what to memorise, frequent exam topics and common traps",
      },
      scope: "all",
      docs: [
        {
          slug: "study-guide",
          title: { th: "คู่มือทบทวนรายบท", en: "Chapter Study Guide" },
          load: () => loadCourseDoc("06066001", "study-guide.md"),
        },
      ],
    },
  },
  FE2: baseline("90644008-Foundation-English-II"),
  DC: baseline("90641007-Digital-Citizen"),
  DL: baseline("90641007-Digital-Citizen"),

  // ── EN-KMITL ──────────────────────────────────────────────────────────────
  COMPRO: {
    // The standard overview (docs/COURSE_OVERVIEW_STANDARD.md). The 1,500-line
    // study notes it used to load here are the deep summary below.
    orientation: { docs: [overview("01006012-Computer-Programming")] },
    deep_summary: {
      subtitle: {
        th: "สรุปครบทุกบท: พื้นฐานคอมพิวเตอร์ ตัวแปร/นิพจน์ เงื่อนไข while for และภาคผนวก",
        en: "Every chapter: computer basics, variables, conditionals, while, for, and the appendix",
      },
      docs: [
        {
          slug: "notes",
          title: { th: "สรุปเนื้อหา บทที่ 1–5", en: "Study Notes, Chapters 1–5" },
          load: () => loadEnKmitl().summaryMd,
          scope: "midterm",
        },
      ],
    },
    drill: {
      subtitle: {
        th: "ทดสอบความเข้าใจจุดที่ข้อสอบชอบออก บทที่ 1–5",
        en: "Drills on the traps the paper keeps setting, chapters 1–5",
      },
      scope: "midterm",
      // The 60-item mock paper used to be concatenated onto this bank, so a
      // student who pressed "practice quiz" was handed 70 questions with no
      // sign that 60 of them were a different instrument. It is its own module.
      bank: () => EN_KMITL_CURATED_QUIZ,
      quizId: EN_KMITL_QUIZ_ID,
    },
    applied: {
      title: { th: "ห้องแลป Python สัปดาห์ 1–5", en: "Python Labs, Weeks 1–5" },
      subtitle: {
        th: "25 โจทย์จากพอร์ทัลรายวิชา เขียนโค้ด กดตรวจ เห็นผลทันทีในเบราว์เซอร์",
        en: "25 problems from the course portal — write, run, and check in the browser",
      },
      scope: "all",
      filled: () => COMPRO_PROBLEM_COUNT > 0,
    },
    mock_exam: {
      subtitle: {
        th: "ข้อสอบจำลองกลางภาค 60 ข้อ 5 ตัวเลือก ครอบคลุมบทที่ 1–5",
        en: "A 60-question, five-option midterm mock across chapters 1–5",
      },
      scope: "midterm",
      bank: () => EN_KMITL_MOCK_EXAM,
      quizId: COMPRO_MOCK_QUIZ_ID,
    },
    archive: {},
  },

  CHEM: {
    orientation: { docs: [overview("General-Chemistry")] },
    deep_summary: {
      subtitle: {
        th: "สรุปครบทุกบท: อะตอม ตารางธาตุ พันธะ สโตอิชิโอเมตรี และสารละลาย",
        en: "Every chapter: atoms, the periodic table, bonding, stoichiometry, and solutions",
      },
      docs: [
        {
          slug: "notes",
          title: { th: "สรุปเนื้อหา บทที่ 1–5", en: "Study Notes, Chapters 1–5" },
          load: () => loadChem().summaryMd,
          scope: "midterm",
        },
      ],
    },
    drill: {
      subtitle: {
        th: "ครอบคลุมทุกบท พร้อมคำอธิบายและ feedback ทันที",
        en: "Across every chapter, with explanations and instant feedback",
      },
      scope: "midterm",
      bank: () => CHEM_QUIZ,
      quizId: CHEM_QUIZ_ID,
    },
    archive: {},
  },
};
