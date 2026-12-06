/**
 * Layout math shared by the on-screen weekly grid (`timetable-grid.tsx`) and
 * the export poster (`timetable-poster.tsx`), so both place a class the same
 * way: one column per 30 minutes, one row per weekday, hour range taken from
 * the data.
 */
import type { LText } from "@/lib/ltext";
import { formatRoom } from "@/lib/schedule/rooms";
import type { DayOfWeek } from "@/lib/schedule/types";
import {
  DAYS_OF_WEEK,
  type ScheduledClassSlot,
} from "@/lib/schedule/y1s2-data";

export const DAY_LABEL_SHORT: Record<DayOfWeek, LText> = {
  จันทร์: { th: "จ.", en: "Mon" },
  อังคาร: { th: "อ.", en: "Tue" },
  พุธ: { th: "พ.", en: "Wed" },
  พฤหัสบดี: { th: "พฤ.", en: "Thu" },
  ศุกร์: { th: "ศ.", en: "Fri" },
};

export const DAY_LABEL_LONG: Record<DayOfWeek, LText> = {
  จันทร์: { th: "จันทร์", en: "Monday" },
  อังคาร: { th: "อังคาร", en: "Tuesday" },
  พุธ: { th: "พุธ", en: "Wednesday" },
  พฤหัสบดี: { th: "พฤหัสบดี", en: "Thursday" },
  ศุกร์: { th: "ศุกร์", en: "Friday" },
};

/**
 * Thai day colours (สีประจำวัน) in pastel: Monday yellow, Tuesday pink,
 * Wednesday green, Thursday orange, Friday blue. `hex` is for the saved file
 * (fixed colours, white paper); `className` is for the on-screen grid, with a
 * faint tint in dark mode so the charcoal theme stays neutral.
 */
export const DAY_TONE: Record<
  DayOfWeek,
  {
    hex: { bg: string; line: string; label: string; labelText: string };
    className: { block: string; label: string };
  }
> = {
  จันทร์: {
    hex: { bg: "#fffbe6", line: "#f3e3a1", label: "#fdf1bf", labelText: "#7a5d00" },
    className: {
      block: "bg-yellow-50 border-yellow-200 dark:bg-yellow-300/[0.07] dark:border-yellow-300/20",
      label: "bg-yellow-100 text-yellow-800 dark:bg-yellow-300/15 dark:text-yellow-200",
    },
  },
  อังคาร: {
    hex: { bg: "#fdf0f5", line: "#f2c9da", label: "#fbdbe8", labelText: "#9d2a5a" },
    className: {
      block: "bg-pink-50 border-pink-200 dark:bg-pink-300/[0.07] dark:border-pink-300/20",
      label: "bg-pink-100 text-pink-800 dark:bg-pink-300/15 dark:text-pink-200",
    },
  },
  พุธ: {
    hex: { bg: "#ecf8f0", line: "#bfe3cb", label: "#d3efdc", labelText: "#1f6b3a" },
    className: {
      block: "bg-green-50 border-green-200 dark:bg-green-300/[0.07] dark:border-green-300/20",
      label: "bg-green-100 text-green-800 dark:bg-green-300/15 dark:text-green-200",
    },
  },
  พฤหัสบดี: {
    hex: { bg: "#fff3e8", line: "#f6d1ad", label: "#fde1c7", labelText: "#9a4a0c" },
    className: {
      block: "bg-orange-50 border-orange-200 dark:bg-orange-300/[0.07] dark:border-orange-300/20",
      label: "bg-orange-100 text-orange-800 dark:bg-orange-300/15 dark:text-orange-200",
    },
  },
  ศุกร์: {
    hex: { bg: "#ebf4fd", line: "#bcd8f2", label: "#d6e8fa", labelText: "#1d4f86" },
    className: {
      block: "bg-sky-50 border-sky-200 dark:bg-sky-300/[0.07] dark:border-sky-300/20",
      label: "bg-sky-100 text-sky-800 dark:bg-sky-300/15 dark:text-sky-200",
    },
  },
};

export const TYPE_LABEL: Record<ScheduledClassSlot["type"], LText> = {
  ทฤษฎี: { th: "ทฤษฎี", en: "Lecture" },
  ปฏิบัติ: { th: "ปฏิบัติ", en: "Lab" },
};

export function minutesOf(h: number, m: number): number {
  return h * 60 + m;
}

/** Earliest start to latest end, rounded out to whole hours (9–16 when empty). */
export function getGridHourRange(slots: ScheduledClassSlot[]): {
  startHour: number;
  endHour: number;
  hours: number[];
} {
  let startHour = 9;
  let endHour = 16;
  if (slots.length > 0) {
    startHour = Math.min(...slots.map((s) => s.startHour));
    endHour = Math.max(
      startHour + 1,
      ...slots.map((s) => (s.endMinute > 0 ? s.endHour + 1 : s.endHour)),
    );
  }
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  return { startHour, endHour, hours };
}

export function slotKey(s: ScheduledClassSlot): string {
  return `${s.courseCode}-${s.type}-${s.section}`;
}

/** Keys of slots that overlap another slot on the same day. */
export function findClashingSlots(slots: ScheduledClassSlot[]): Set<string> {
  const clashing = new Set<string>();
  for (const a of slots) {
    for (const b of slots) {
      if (a === b || a.day !== b.day) continue;
      const overlap =
        Math.max(minutesOf(a.startHour, a.startMinute), minutesOf(b.startHour, b.startMinute)) <
        Math.min(minutesOf(a.endHour, a.endMinute), minutesOf(b.endHour, b.endMinute));
      if (overlap) clashing.add(slotKey(a));
    }
  }
  return clashing;
}

/**
 * CSS grid placement for a class. Column 1 is the day label, row 1 the hour
 * header; each hour spans two 30-minute tracks.
 */
export function placeSlot(
  s: ScheduledClassSlot,
  startHour: number,
): { gridColumn: string; gridRow: number } | null {
  const dayIndex = DAYS_OF_WEEK.indexOf(s.day);
  if (dayIndex < 0) return null;
  const startTrack = (minutesOf(s.startHour, s.startMinute) - startHour * 60) / 30;
  const span = Math.max(
    1,
    (minutesOf(s.endHour, s.endMinute) - minutesOf(s.startHour, s.startMinute)) / 30,
  );
  return {
    gridColumn: `${2 + Math.round(startTrack)} / span ${Math.round(span)}`,
    gridRow: dayIndex + 2,
  };
}

export function hourLabel(h: number): string {
  return `${String(h).padStart(2, "0")}:00`;
}

/**
 * The registrar cuts English names at 37 characters; the course data keeps
 * the registrar's text (so `schedule:audit --regis` still matches) and the
 * full name is shown from here. Confirmed by the Thai name.
 */
const COURSE_TITLE_OVERRIDES: Record<string, string> = {
  "06066101": "Business Fundamentals for Information Technology",
};

/** Duration of a class slot in hours (e.g. 2 or 3). */
export function slotDurationHours(s: ScheduledClassSlot): number {
  return (minutesOf(s.endHour, s.endMinute) - minutesOf(s.startHour, s.startMinute)) / 60;
}

/**
 * A block's place line: the room ("M22", "D304A", "Slope") and where it is
 * ("คณะไอที", "ตึกพระเทพ", plus the floor when known). Names come from
 * `lib/schedule/rooms.ts`.
 */
export function slotPlace(s: ScheduledClassSlot): { room: string; place: LText } {
  const { room, floor, building } = formatRoom(s.room, s.building);
  if (floor === null) return { room, place: building.name };
  return {
    room,
    place: {
      th: `${building.name.th} ชั้น ${floor}`,
      en: `${building.name.en ?? building.name.th}, floor ${floor}`,
    },
  };
}

/** "Sec 1" for a lecture, "Lab · Sec 4" for a lab — short enough for a 2-hour block. */
export function sectionLabel(s: ScheduledClassSlot): string {
  return s.type === "ปฏิบัติ" ? `Lab · Sec ${s.section}` : `Sec ${s.section}`;
}

/** "09:00 - 11:00" → "09:00–11:00" for tight spaces. */
export function compactTime(timeStr: string): string {
  return timeStr.replace(/\s*-\s*/, "–");
}

const MINOR_WORDS = new Set(["a", "an", "and", "as", "at", "for", "in", "of", "on", "or", "the", "to", "with"]);
const BREAK_BEFORE_WORDS = new Set(["and", "by", "for", "from", "in", "of", "on", "or", "to", "with"]);

/**
 * Registrar names are ALL CAPS ("DATA STRUCTURES AND ALGORITHMS"); blocks show
 * them in title case ("Data Structures and Algorithms"). Hyphenated parts are
 * capitalised separately ("Object-Oriented").
 */
export function courseTitle(courseCode: string, nameEn: string): string {
  const override = COURSE_TITLE_OVERRIDES[courseCode];
  if (override) return override;
  return nameEn
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, i) =>
      i > 0 && MINOR_WORDS.has(word)
        ? word
        : word
            .split("-")
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join("-"),
    )
    .join(" ");
}

/**
 * A course title as 1 or 2 display lines: the head (set heavier) and an
 * optional tail (set lighter). Short titles that fit comfortably on one line
 * (e.g. "Digital Citizen", "Foundation English 2") stay on a single line;
 * longer titles break before a joining word when well-balanced ("Data
 * Structures / and Algorithms", "Business Fundamentals / for Information
 * Technology") or at the most balanced word boundary ("Object-Oriented /
 * Programming") without stranding minor words or orphaning trailing numbers.
 */
export function courseTitleLines(
  courseCode: string,
  nameEn: string,
  durationHours = 2,
): [string, string | null] {
  const full = courseTitle(courseCode, nameEn).trim();
  const words = full.split(/\s+/).filter(Boolean);
  if (words.length < 2) return [full, null];

  const maxSingleLine = durationHours >= 3 ? 22 : durationHours >= 2 ? 20 : 12;
  if (full.length <= maxSingleLine) return [full, null];

  let bestIndex = 1;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 1; i < words.length; i++) {
    const line1 = words.slice(0, i).join(" ");
    const line2 = words.slice(i).join(" ");
    const firstOfLine2 = words[i].toLowerCase();
    const lastOfLine1 = words[i - 1].toLowerCase();

    let score = Math.abs(line1.length - line2.length) / full.length;

    // Prefer breaking right before a connector ("Probability / and Statistics",
    // "Business Fundamentals / for Information Technology").
    if (BREAK_BEFORE_WORDS.has(firstOfLine2) && line1.length >= 5 && line2.length >= 6) {
      score -= 0.45;
    }

    // Avoid stranding a connector or article at the end of line 1.
    if (MINOR_WORDS.has(lastOfLine1)) {
      score += 0.6;
    }

    // Avoid orphaning a short trailing number or numeral ("Foundation English / 2").
    if (words.length - i === 1 && words[i].length <= 3) {
      score += 0.8;
    }

    // Avoid a tiny single-word first line when a cleaner break exists.
    if (i === 1 && words[0].length <= 3) {
      score += 0.35;
    }

    // Slight poise preference for a steady or slightly wider first line on ties.
    if (line1.length >= line2.length) {
      score -= 0.03;
    }

    if (score < bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  return [words.slice(0, bestIndex).join(" "), words.slice(bestIndex).join(" ")];
}
