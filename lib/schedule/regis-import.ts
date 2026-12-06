/**
 * Parser for the KMITL registrar's timetable payload.
 *
 * The registrar page (regis.reg.kmitl.ac.th → ตารางเรียน) loads
 * `api/?function=get-regis-result&student_id=…&year=…&semester=…` and gets back
 * a JSON array with one row per registered section. This module turns that
 * array into an iHelp `UserScheduleSelection` and compares every row against
 * the term's curated course data.
 *
 * It runs in two places:
 * - the browser (`components/schedule/regis-import-dialog.tsx`): a student
 *   pastes the JSON and gets their sections picked; nothing leaves the page.
 * - `scripts/audit-schedule.ts --regis <file>`: a maintainer checks the
 *   curated data against a real registration before a term opens.
 *
 * iHelp never calls the registrar API itself: that API needs the student's
 * SSO token, and iHelp does not handle anyone's registrar credentials.
 */
import { z } from "zod";
import type { LText } from "@/lib/ltext";
import { parseThaiDateToIso } from "./ics-export";
import type {
  DayOfWeek,
  SectionType,
  TimetableCourse,
  UserScheduleSelection,
} from "./types";

/** Registrar `teach_day`: 1 = Sunday … 7 = Saturday. */
const REGIS_DAY: Record<string, DayOfWeek> = {
  "2": "จันทร์",
  "3": "อังคาร",
  "4": "พุธ",
  "5": "พฤหัสบดี",
  "6": "ศุกร์",
};

const regisRowSchema = z.object({
  year: z.string(),
  semester: z.string(),
  subject_id: z.string(),
  section: z.union([z.string(), z.number()]).transform(String),
  lect_or_prac: z.string(),
  teach_day: z.union([z.string(), z.number()]).transform(String),
  teach_time: z.string(),
  teach_time2: z.string(),
  classroom: z.string().nullish(),
  classbuilding: z.string().nullish(),
  subject_tname: z.string().nullish(),
  subject_ename: z.string().nullish(),
  credit: z.union([z.string(), z.number()]).transform(String).nullish(),
  lect_hr: z.union([z.string(), z.number()]).transform(String).nullish(),
  prac_hr: z.union([z.string(), z.number()]).transform(String).nullish(),
  self_hr: z.union([z.string(), z.number()]).transform(String).nullish(),
  teacher_list_th: z.string().nullish(),
  mexam_date: z.string().nullish(),
  mexam_time: z.string().nullish(),
  mexam_time2: z.string().nullish(),
  exam_date: z.string().nullish(),
  exam_time: z.string().nullish(),
  exam_time2: z.string().nullish(),
  LIMIT: z.union([z.string(), z.number()]).nullish(),
  COUNT: z.union([z.string(), z.number()]).nullish(),
  time_slot: z
    .array(z.object({ START_DATE_TIME: z.string(), END_DATE_TIME: z.string() }))
    .nullish(),
});

type RawRegisRow = z.infer<typeof regisRowSchema>;

export interface RegisExam {
  isoDate: string;
  time: string;
}

/** One registered section, normalised. */
export interface RegisRow {
  courseCode: string;
  section: number;
  type: SectionType;
  /** null when the registrar puts the class on a weekend (iHelp grid is Mon–Fri). */
  day: DayOfWeek | null;
  timeStr: string;
  room: string;
  building: string;
  nameTh: string;
  nameEn: string;
  credits: string | null;
  instructors: string[];
  seats: { total: number; used: number | null };
  midterm: RegisExam | null;
  final: RegisExam | null;
  /** ISO dates of every class meeting the registrar lists. */
  meetingDates: string[];
}

export type RegisIssueLevel = "error" | "warning" | "info";

export interface RegisIssue {
  level: RegisIssueLevel;
  courseCode?: string;
  section?: number;
  message: LText;
}

export type RegisParseResult =
  | {
      ok: true;
      year: string;
      semester: string;
      rows: RegisRow[];
    }
  | { ok: false; error: LText };

function hhmm(time: string | null | undefined): string {
  return (time ?? "").slice(0, 5);
}

function stripHtmlList(html: string | null | undefined): string[] {
  if (!html) return [];
  return html
    .split(/<[^>]+>/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function exam(
  date: string | null | undefined,
  t1: string | null | undefined,
  t2: string | null | undefined,
): RegisExam | null {
  if (!date || date.startsWith("0000")) return null;
  return { isoDate: date, time: `${hhmm(t1)} - ${hhmm(t2)}` };
}

function toNumber(v: string | number | null | undefined): number | null {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function normalise(raw: RawRegisRow): RegisRow {
  const total = toNumber(raw.LIMIT) ?? 0;
  // The registrar writes "เต็ม/Full" in COUNT once a section is full.
  const used =
    typeof raw.COUNT === "string" && /เต็ม|full/i.test(raw.COUNT)
      ? total
      : toNumber(raw.COUNT);
  const credits =
    raw.credit && raw.lect_hr != null && raw.prac_hr != null && raw.self_hr != null
      ? `${raw.credit}(${raw.lect_hr}-${raw.prac_hr}-${raw.self_hr})`
      : null;
  return {
    courseCode: raw.subject_id.trim(),
    section: Number(raw.section),
    type: raw.lect_or_prac.trim() === "ป" ? "ปฏิบัติ" : "ทฤษฎี",
    day: REGIS_DAY[raw.teach_day] ?? null,
    timeStr: `${hhmm(raw.teach_time)} - ${hhmm(raw.teach_time2)}`,
    room: (raw.classroom ?? "").trim(),
    building: (raw.classbuilding ?? "").trim(),
    nameTh: (raw.subject_tname ?? "").trim(),
    nameEn: (raw.subject_ename ?? "").trim(),
    credits,
    instructors: stripHtmlList(raw.teacher_list_th),
    seats: { total, used },
    midterm: exam(raw.mexam_date, raw.mexam_time, raw.mexam_time2),
    final: exam(raw.exam_date, raw.exam_time, raw.exam_time2),
    meetingDates: (raw.time_slot ?? []).map((s) => s.START_DATE_TIME.slice(0, 10)),
  };
}

/**
 * Parses the text a student pasted. Refuses a browser HAR export, because a
 * HAR carries the session cookies and bearer token of the registrar login.
 */
export function parseRegisPayload(text: string): RegisParseResult {
  let data: unknown;
  try {
    data = JSON.parse(text.trim());
  } catch {
    return {
      ok: false,
      error: {
        th: "อ่าน JSON ไม่ได้ — คัดลอกเฉพาะ Response ของ get-regis-result มาวาง",
        en: "Not valid JSON — copy only the get-regis-result response.",
      },
    };
  }

  if (data && typeof data === "object" && "log" in data) {
    return {
      ok: false,
      error: {
        th: "นี่คือไฟล์ HAR ซึ่งมี cookie และ token ของบัญชีคุณอยู่ — อย่าแชร์ไฟล์นี้ ให้คัดลอกเฉพาะ Response ของ get-regis-result",
        en: "This is a HAR export, which contains your session cookies and token — don't share it. Copy only the get-regis-result response.",
      },
    };
  }

  const parsed = z.array(regisRowSchema).min(1).safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        th: "รูปแบบข้อมูลไม่ตรงกับตารางเรียนของสำนักทะเบียน (ต้องเป็น array ของรายวิชา)",
        en: "This doesn't look like the registrar timetable (expected an array of sections).",
      },
    };
  }

  const rows = parsed.data.map(normalise);
  return {
    ok: true,
    year: parsed.data[0].year,
    semester: parsed.data[0].semester,
    rows,
  };
}

/** The sections a registration picks, keyed the way the schedule hub stores them. */
export function regisRowsToSelection(
  rows: RegisRow[],
  courses: TimetableCourse[],
): UserScheduleSelection {
  const selection: UserScheduleSelection = { theory: {}, lab: {} };
  for (const row of rows) {
    const course = courses.find((c) => c.code === row.courseCode);
    const exists = course?.sections.some(
      (s) => s.section === row.section && s.type === row.type,
    );
    if (!course || !exists) continue;
    if (row.type === "ปฏิบัติ") selection.lab[row.courseCode] = row.section;
    else selection.theory[row.courseCode] = row.section;
  }
  return selection;
}

function sameList(a: string[], b: string[]): boolean {
  const norm = (xs: string[]) => xs.map((x) => x.replace(/\s+/g, " ").trim()).sort().join("|");
  return norm(a) === norm(b);
}

/**
 * Compares registrar rows with the curated term data. `meetingDates`, when
 * given, is the curated per-section list of class dates (ISO) to diff against
 * the registrar's `time_slot`.
 */
export function compareRegisRows(
  rows: RegisRow[],
  courses: TimetableCourse[],
  options: {
    meetingDates?: (courseCode: string, section: number) => string[];
  } = {},
): RegisIssue[] {
  const issues: RegisIssue[] = [];

  for (const row of rows) {
    const where = { courseCode: row.courseCode, section: row.section };
    const label = `${row.courseCode} sec ${row.section}`;
    const course = courses.find((c) => c.code === row.courseCode);
    if (!course) {
      issues.push({
        level: "error",
        ...where,
        message: {
          th: `${label}: ไม่มีวิชานี้ในข้อมูลของ iHelp`,
          en: `${label}: course is not in iHelp's data`,
        },
      });
      continue;
    }
    const sec = course.sections.find(
      (s) => s.section === row.section && s.type === row.type,
    );
    if (!sec) {
      issues.push({
        level: "error",
        ...where,
        message: {
          th: `${label}: ไม่มี section นี้ (${row.type}) ในข้อมูลของ iHelp`,
          en: `${label}: section (${row.type}) is not in iHelp's data`,
        },
      });
      continue;
    }

    const mismatch = (fieldTh: string, fieldEn: string, ours: string, theirs: string) =>
      issues.push({
        level: "error",
        ...where,
        message: {
          th: `${label}: ${fieldTh} ไม่ตรง — iHelp "${ours}" / สำนักทะเบียน "${theirs}"`,
          en: `${label}: ${fieldEn} differs — iHelp "${ours}" / registrar "${theirs}"`,
        },
      });

    const ts = sec.timeSlot;
    if (row.day === null) {
      issues.push({
        level: "warning",
        ...where,
        message: {
          th: `${label}: สำนักทะเบียนจัดเรียนวันเสาร์/อาทิตย์ ซึ่งตาราง iHelp ยังไม่รองรับ`,
          en: `${label}: registrar puts this on a weekend, which the iHelp grid does not show`,
        },
      });
    } else if (row.day !== ts.day) {
      mismatch("วันเรียน", "day", ts.day, row.day);
    }
    if (row.timeStr !== ts.timeStr) mismatch("เวลาเรียน", "time", ts.timeStr, row.timeStr);
    if (row.room && row.room !== ts.room) mismatch("ห้อง", "room", ts.room, row.room);
    if (row.building && row.building !== ts.building)
      mismatch("อาคาร", "building", ts.building, row.building);
    if (row.credits && row.credits !== course.credits)
      mismatch("หน่วยกิต", "credits", course.credits, row.credits);
    if (row.instructors.length && !sameList(row.instructors, sec.instructors))
      mismatch(
        "อาจารย์ผู้สอน",
        "instructors",
        sec.instructors.join(", "),
        row.instructors.join(", "),
      );

    const examCheck = (
      kindTh: string,
      kindEn: string,
      ours: { date: string; time: string; isSelfArranged?: boolean },
      theirs: RegisExam | null,
    ) => {
      if (!theirs) {
        if (!ours.isSelfArranged)
          issues.push({
            level: "warning",
            ...where,
            message: {
              th: `${label}: สำนักทะเบียนไม่มีวัน${kindTh} แต่ iHelp ระบุ "${ours.date}"`,
              en: `${label}: registrar has no ${kindEn} date, iHelp says "${ours.date}"`,
            },
          });
        return;
      }
      const ourIso = parseThaiDateToIso(ours.date);
      if (ourIso !== theirs.isoDate || ours.time !== theirs.time)
        mismatch(
          `วัน${kindTh}`,
          `${kindEn} date`,
          `${ours.date} ${ours.time}`,
          `${theirs.isoDate} ${theirs.time}`,
        );
    };
    examCheck("สอบกลางภาค", "midterm", course.midterm, row.midterm);
    examCheck("สอบปลายภาค", "final", course.final, row.final);

    if (row.seats.total && row.seats.total !== sec.seats.total)
      issues.push({
        level: "info",
        ...where,
        message: {
          th: `${label}: จำนวนที่นั่ง iHelp ${sec.seats.total} / สำนักทะเบียน ${row.seats.total}`,
          en: `${label}: seat limit iHelp ${sec.seats.total} / registrar ${row.seats.total}`,
        },
      });
    if (row.seats.used !== null && row.seats.used !== sec.seats.used)
      issues.push({
        level: "info",
        ...where,
        message: {
          th: `${label}: ลงทะเบียนแล้ว iHelp ${sec.seats.used} / สำนักทะเบียน ${row.seats.used} คน`,
          en: `${label}: enrolled iHelp ${sec.seats.used} / registrar ${row.seats.used}`,
        },
      });

    if (options.meetingDates && row.meetingDates.length) {
      const ours = options.meetingDates(row.courseCode, row.section);
      const onlyOurs = ours.filter((d) => !row.meetingDates.includes(d));
      const onlyTheirs = row.meetingDates.filter((d) => !ours.includes(d));
      if (onlyOurs.length || onlyTheirs.length)
        issues.push({
          level: "error",
          ...where,
          message: {
            th: `${label}: วันเรียนไม่ตรง — มีแค่ใน iHelp [${onlyOurs.join(", ")}] / มีแค่ในสำนักทะเบียน [${onlyTheirs.join(", ")}]`,
            en: `${label}: meeting dates differ — iHelp only [${onlyOurs.join(", ")}] / registrar only [${onlyTheirs.join(", ")}]`,
          },
        });
    }
  }

  return issues;
}
