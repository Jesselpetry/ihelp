import type { LText } from "@/lib/i18n";

/**
 * PSTAT's fifteen teaching weeks for 2/2569, as the syllabus on Google Classroom
 * lists them — the one place both the library's week view
 * (lib/library/course-weeks.ts) and the weekly pages (lib/courses/course-bindings.ts)
 * read them from, so the two never drift the way ITF's and ICS's double
 * declarations can.
 *
 * `released` flips to true in the weekly import (docs/PSTAT_WEEKLY_UPDATE.md)
 * once that week's 2569 files are in the library. `date` is the Tuesday class
 * (sections 1–2); section 3 meets the next day. `chapter` is the Lecture Notes
 * chapter the week reads from — chapter 10 spans weeks 10–11 and chapter 13
 * spans weeks 14–15, so it is not the week number.
 *
 * Pure data with no imports beyond types: safe for server code, client
 * components and scripts.
 */
export interface PstatWeek {
  week: number;
  scope: "midterm" | "final";
  /** ISO date of the Tuesday class. */
  date: string;
  chapter: number;
  title: LText;
  released: boolean;
}

export const PSTAT_WEEKS: readonly PstatWeek[] = [
  { week: 1, scope: "midterm", date: "2026-12-08", chapter: 1, released: true, title: { th: "แนวคิดพื้นฐานของความน่าจะเป็น", en: "Basic Concepts of Probability" } },
  { week: 2, scope: "midterm", date: "2026-12-15", chapter: 2, released: false, title: { th: "การนับและการคำนวณความน่าจะเป็นด้วยการนับ", en: "Combinatorial Analysis" } },
  { week: 3, scope: "midterm", date: "2026-12-22", chapter: 3, released: false, title: { th: "ความน่าจะเป็นแบบมีเงื่อนไข กฎของเบส์ และความเป็นอิสระ", en: "Conditional Probability, Bayes' Rule & Independence" } },
  { week: 4, scope: "midterm", date: "2026-12-29", chapter: 4, released: false, title: { th: "ตัวแปรสุ่มไม่ต่อเนื่อง", en: "Discrete Random Variables" } },
  { week: 5, scope: "midterm", date: "2027-01-05", chapter: 5, released: false, title: { th: "ตัวแปรสุ่มไม่ต่อเนื่องหลายตัว", en: "Multiple Discrete Random Variables" } },
  { week: 6, scope: "midterm", date: "2027-01-12", chapter: 6, released: false, title: { th: "ตัวแปรสุ่มต่อเนื่อง", en: "Continuous Random Variables" } },
  { week: 7, scope: "midterm", date: "2027-01-19", chapter: 7, released: false, title: { th: "ตัวแปรสุ่มต่อเนื่องหลายตัว", en: "Multiple Continuous Random Variables" } },
  { week: 8, scope: "final", date: "2027-01-26", chapter: 8, released: false, title: { th: "สถิติเบื้องต้นและการนำเสนอข้อมูล", en: "Basic Statistics & Data Visualization" } },
  { week: 9, scope: "final", date: "2027-02-09", chapter: 9, released: false, title: { th: "การแจกแจงแบบปกติ", en: "Normal Distribution" } },
  { week: 10, scope: "final", date: "2027-02-16", chapter: 10, released: false, title: { th: "ช่วงความเชื่อมั่น I — ตัวอย่างขนาดใหญ่", en: "Confidence Intervals I (Large Sample)" } },
  { week: 11, scope: "final", date: "2027-02-23", chapter: 10, released: false, title: { th: "ช่วงความเชื่อมั่น II — ตัวอย่างขนาดเล็ก", en: "Confidence Intervals II (Small Sample)" } },
  { week: 12, scope: "final", date: "2027-03-02", chapter: 11, released: false, title: { th: "การทดสอบสมมติฐาน I — ค่าเฉลี่ยประชากร", en: "Hypothesis Testing I" } },
  { week: 13, scope: "final", date: "2027-03-09", chapter: 12, released: false, title: { th: "การทดสอบสมมติฐาน II — ไคสแควร์", en: "Hypothesis Testing II (Chi-Square)" } },
  { week: 14, scope: "final", date: "2027-03-16", chapter: 13, released: false, title: { th: "สหสัมพันธ์และการถดถอยเชิงเส้นอย่างง่าย", en: "Correlation & Simple Linear Regression" } },
  { week: 15, scope: "final", date: "2027-03-23", chapter: 13, released: false, title: { th: "การถดถอยเชิงเส้นพหุคูณ", en: "Multiple Linear Regression" } },
];
