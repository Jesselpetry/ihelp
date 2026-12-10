import type { LText } from "@/lib/i18n";
import { SITE } from "@/lib/site";

/**
 * owner/repo on GitHub. Derived from SITE.repo so the repository is named in
 * one place; the contributors listed per release below stay literal, because
 * they record who did the work and must not follow the site's owner.
 */
export const GITHUB_REPO = `${SITE.repo.owner}/${SITE.repo.name}`;

export interface Contributor {
  name: string;
  github: string; // handle, no @
  instagram?: string; // handle, no @
}

export const CONTRIBUTORS = {
  chatan: {
    name: "Chatan Petry",
    github: "Jesselpetry",
    instagram: "chatann_",
  },
  phuPunnavit: {
    name: "Punnavit Tangkolchan",
    github: "PhuPunnavit",
    instagram: "priiu_i",
  },
  pgthegod: {
    name: "Akarapach Yootsukprasert",
    github: "PGTHEGOD",
    instagram: "pgthegod_x",
  },
  meaookung: {
    name: "Kittinan Atthasiri",
    github: "Meaookung144",
    instagram: "meaookung144",
  },
  tammadon: {
    name: "Tammadon Suksa",
    github: "tammadon",
  },
} as const satisfies Record<string, Contributor>;

export type ChangeKind = "added" | "changed" | "fixed" | "security";

export interface ChangeEntry {
  kind: ChangeKind;
  text: LText;
}

export interface VersionEntry {
  version: string; // e.g. "1.0.0", "0.9.0"
  date: string | null; // ISO date "YYYY-MM-DD", null for Unreleased
  /**
   * The commit that marks this entry, short SHA.
   */
  commit?: string;
  contributors: Contributor[];
  changes: ChangeEntry[];
}

export interface EvolutionMilestone {
  version: string;
  summary: LText;
  highlight?: boolean;
}

/**
 * การนับลำดับวิวัฒนาการหลักของ <i>Help (Major Evolution Milestones)
 */
export const MAJOR_EVOLUTION_MILESTONES: EvolutionMilestone[] = [
  {
    version: "v2.0.0",
    highlight: true,
    summary: {
      th: "iHelp 2.0 โฉมใหม่ทั้งหน้าแรก: ฮีโร่ตึกไอทีพร้อมก้อนเมฆและแสงที่เคลื่อนไหว การ์ดโน้ตวิชามาแรงที่ดึงเล่นได้ และชุด UI เครื่องเขียนที่ใช้ซ้ำได้ทั้งเว็บ",
      en: "iHelp 2.0, a redesigned home page: an IT-building hero with drifting clouds and a light sweep, pullable top-course sticky notes, and a reusable stationery UI kit",
    },
  },
  {
    version: "v1.8.0",
    highlight: true,
    summary: {
      th: "บันทึกตารางเรียนเป็น PNG/PDF (16:9, A4) หน้าตาเดียวกับบนจอ แถบหัว gradient พร้อม badge ผู้ใช้ และ QR Code สแกนดูตารางเรียน",
      en: "Save the timetable as PNG/PDF (16:9, A4) matching the on-screen grid, with a gradient band, user badge and a scan-to-view QR code",
    },
  },
  {
    version: "v1.7.0",
    highlight: true,
    summary: {
      th: "ตารางเรียนตรงกับสำนักทะเบียน: ตารางรายสัปดาห์ fixed-size, Drawer รายละเอียดวิชา, นำเข้าตารางจาก regis.reg.kmitl.ac.th และการ์ดส่งออกปฏิทินโฉมใหม่",
      en: "Registrar-verified timetable: fixed-size weekly grid, course detail drawer, import from regis.reg.kmitl.ac.th, and a redesigned export card",
    },
  },
  {
    version: "v1.6.0",
    highlight: true,
    summary: {
      th: "Academic Command Center: ยกเครื่องหน้าแรก Index โฉมใหม่, PSCP Specialized Portal, ปรับปรุงหลักสูตรศึกษาทั่วไป (GenEd KMITL 2568) และระบบส่งออกปฏิทิน .ics สำหรับตารางเรียน",
      en: "Academic Command Center: Homepage Index Overhaul, PSCP Specialized Portal, KMITL 2025 GenEd Curriculum Updates, and Timetable .ics Calendar Export",
    },
  },
  {
    version: "v1.5.0",
    highlight: true,
    summary: {
      th: "Super Library คลังเอกสารนักพัฒนาและสถาปัตยกรรมระบบ 12 ส่วน (docs/README.md), หน้าพอร์ทัล /docs และปรับปรุงหน้าตารางเรียน /schedule",
      en: "Super Library Developer Documentation Hub covering 12 core subsystems (docs/README.md), in-app /docs reader portal, and schedule page overhaul",
    },
  },
  {
    version: "v1.4.0",
    highlight: true,
    summary: {
      th: "Brand Identity Overhaul, สถาปัตยกรรมเอกสาร data/ และ scripts/, ระบบตรวจสอบตารางเรียนแบบไดนามิก (Multi-Term Schedule Audit), และแนวทางมาตรฐานสำหรับ AI Agent",
      en: "Brand Identity Overhaul, scripts/ & data/ architecture, Multi-Term Schedule Audit, and AI Agent Standardization Guidelines",
    },
  },
  {
    version: "v0.1.x",
    summary: {
      th: "จุดเริ่มต้น PSCP Learning-Log Maker & AI Guidelines",
      en: "Origins: PSCP Learning-Log Maker & AI Guidelines",
    },
  },
  {
    version: "v0.4.x",
    summary: {
      th: "การเชื่อมต่อ GitHub OAuth โดย Meaookung144 และหน้า /pro โดย PGTHEGOD",
      en: "GitHub OAuth integration by Meaookung144 & /pro landing page by PGTHEGOD",
    },
  },
  {
    version: "v0.5.x",
    summary: {
      th: "ห้องแลปโจทย์แนะนำ, Client-Side WASM Grader, Technique Quiz และการขยายสู่ 11 โมดูล (Spine)",
      en: "Curated Problem Labs, Client-Side WASM Grader, Technique Quiz & 11-module Spine expansion",
    },
  },
  {
    version: "v0.6.x",
    summary: {
      th: "ระบบสมาชิกไอที (@kmitl.ac.th), ย้ายสื่อขึ้น Supabase Storage และรีแบรนด์สู่ iHelp",
      en: "IT KMITL Member Auth (@kmitl.ac.th), Supabase Storage migration & rebrand to iHelp",
    },
  },
  {
    version: "v0.7.x",
    summary: {
      th: "PWA ออฟไลน์ และคาบเรียนรายสัปดาห์ ICS พร้อมวิดีโอ YouTube",
      en: "Offline PWA & ICS Weekly Sessions with integrated YouTube lectures",
    },
  },
  {
    version: "v0.8.x",
    summary: {
      th: "คลังสื่อเปิดเต็มรูปแบบ, ตารางสอบผังที่นั่ง, Help-Desk Chat โดย PhuPunnavit, สไลด์แปลไทย และเครื่องคิดเกรด",
      en: "Open Media Library, Exam Seating Locator, Help-Desk Chat by PhuPunnavit, Thai slides & Grade Calculator",
    },
  },
  {
    version: "v0.9.x",
    summary: {
      th: "REST API คลังสื่อสาธารณะ, ยกเครื่อง Grade Calculator 3 แผง และหน้ารวมผู้พัฒนา",
      en: "Public Catalog REST API, 3-panel Grade Calculator overhaul & Version/Contributors page",
    },
  },
  {
    version: "v1.0.0",
    highlight: true,
    summary: {
      th: "Production Release: สถาปัตยกรรม Weekly Learning Path, ICS Track A และระบบ Contributor Credit System สมบูรณ์แบบ",
      en: "Production Release: Weekly Learning Path architecture, ICS Track A & Full Contributor Credit System",
    },
  },
  {
    version: "v1.1.0",
    highlight: true,
    summary: {
      th: "Final Exam War Room & Grades Hub: ศูนย์รวมผลการเรียน /grades, ห้องติวสอบ MFIT 5 เสาหลัก, แพ็กดาวน์โหลด ZIP และ PSCP CodeMirror IDE",
      en: "Final Exam War Room & Grades Hub: /grades GPA Hub, 5-Pillar MFIT War Room, ZIP Resource Packs & PSCP CodeMirror IDE",
    },
  },
  {
    version: "v1.2.0",
    highlight: true,
    summary: {
      th: "Semester 2 Kickoff: เตรียมความพร้อม 6 รายวิชาปี 1 เทอม 2, บรรจุคำอธิบายรายวิชาและผู้สอนทางการ สจล. 2565 พร้อมระบบคะแนนสะสมและคำนวณ GPA",
      en: "Semester 2 Kickoff: Year 1 Semester 2 preparation for 6 subjects, official 2022 KMITL syllabus & faculty cataloging, alongside GPA & score hub",
    },
  },
  {
    version: "v1.4.0",
    highlight: true,
    summary: {
      th: "Brand Identity Unification & Zero-Friction Entry: ปรับมาตรฐานอัตลักษณ์แบรนด์ <i>Help และเครื่องหมาย < > ครอบเฉพาะตัว i, ถอดป๊อปอัปต้อนรับ/ข้อกำหนดตอนเข้าเว็บออกทั้งหมด, เพิ่ม Brand Components Library (@/components/brand), จัดระเบียบ Metadata ป้องกันชื่อซ้ำซ้อน และวางรากฐาน Multi-Term Dynamic Schedule Registry",
      en: "Brand Identity Unification & Zero-Friction Entry: Unified <i>Help code syntax branding with angle brackets enclosing letter i, removed entry modal popups, added brand components library, standardized metadata, and built multi-term dynamic schedule registry",
    },
  },
  {
    version: "v1.3.0",
    highlight: true,
    summary: {
      th: "Timetable Planner & Pre-Registration: ระบบจัดตารางเรียนส่วนตัวล่วงหน้า ภาคเรียนที่ 2/2569 (/schedule), ตารางเรียน Fixed-Size, สลับมุมมองรายสัปดาห์/รายวัน, Auto-Hide Accordion, และส่งออกภาพถ่าย PNG/PDF",
      en: "Timetable Planner & Pre-Registration: Y1-S2 personal schedule planner (/schedule), fixed-size timetable, weekly grid & daily view switcher, auto-hide course accordions, and PNG/PDF export",
    },
  },
];

/**
 * คืนค่าหมุดหมายวิวัฒนาการหลัก (Major Evolution Milestone) ที่ตรงกับเลขเวอร์ชัน
 */
export function getEvolutionMilestone(version: string): EvolutionMilestone | null {
  if (version === "2.0.0" || version.startsWith("2.0.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v2.0.0") ?? null;
  }
  if (version === "1.8.0" || version.startsWith("1.8.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.8.0") ?? null;
  }
  if (version === "1.7.0" || version.startsWith("1.7.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.7.0") ?? null;
  }
  if (version === "1.6.0" || version.startsWith("1.6.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.6.0") ?? null;
  }
  if (version === "1.5.0" || version.startsWith("1.5.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.5.0") ?? null;
  }
  if (version === "1.4.0" || version.startsWith("1.4.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.4.0") ?? null;
  }
  if (version === "1.3.0" || version.startsWith("1.3.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.3.0") ?? null;
  }
  if (version === "1.2.0" || version.startsWith("1.2.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.2.0") ?? null;
  }
  if (version === "1.1.0" || version.startsWith("1.1.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.1.0") ?? null;
  }
  if (version === "1.0.0" || version.startsWith("1.0.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v1.0.0") ?? null;
  }
  if (version.startsWith("0.9.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v0.9.x") ?? null;
  }
  if (version.startsWith("0.8.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v0.8.x") ?? null;
  }
  if (version.startsWith("0.7.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v0.7.x") ?? null;
  }
  if (version.startsWith("0.6.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v0.6.x") ?? null;
  }
  if (version.startsWith("0.5.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v0.5.x") ?? null;
  }
  if (version.startsWith("0.4.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v0.4.x") ?? null;
  }
  if (version.startsWith("0.1.")) {
    return MAJOR_EVOLUTION_MILESTONES.find((m) => m.version === "v0.1.x") ?? null;
  }
  return null;
}

// Mirrors CHANGELOG.md at the repo root — keep both in sync when releasing.
export const CHANGELOG: VersionEntry[] = [
  {
    version: "2.0.0",
    date: "2026-12-10",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "หน้าแรกโฉมใหม่ตามดีไซน์ Figma: ฮีโร่ฟ้าน้ำเงินลายเส้นตึกไอที โลโก้ <i>Help คำโปรย และปุ่มลัด แถบนำทางคู่แท็บโลโก้คณะไอทีที่เลื่อนหายเมื่อเลื่อนหน้า ใช้ได้ตั้งแต่มือถือ 360px ถึงจอ 2560px (โดย @Jesselpetry & Claude)",
          en: "Redesigned home page from Figma: a blue hero with the IT building line art, the <i>Help wordmark, tagline and shortcut pills, and a navbar paired with an IT KMITL tab that slides away on scroll; fits phones at 360px up to 2560px screens (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ก้อนเมฆสร้างในเว็บจากรูปเมฆก้อนเดียว ซ้าย-ขวาเป็นภาพสะท้อนกัน ลอยเป็นวงรีช้า ๆ ตึกจางที่ขอบและมีแถบแสงวิ่งผ่านเส้นตึก หยุดเคลื่อนไหวเมื่อตั้งค่าลดการเคลื่อนไหว (โดย @Jesselpetry & Claude)",
          en: "Clouds built in the page from one cloud shape, mirrored left and right and drifting on slow ellipses; the building fades at the sides with a light sweep across its lines; all motion stops for reduced-motion users (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "added",
        text: {
          th: "วิชามาแรง: การ์ดโน้ตกระดาษ 3 วิชาที่เปิดบ่อยที่สุดในเบราว์เซอร์นี้ พร้อมจำนวนครั้งที่เข้าชม (นับในเครื่องเท่านั้น) และดึงการ์ดเล่นได้ กระดาษแกว่งจากเทปแล้วเด้งกลับ (โดย @Jesselpetry & Claude)",
          en: "Top courses: sticky notes for the three courses this browser opens most, with visit counts kept on the device only; grab a note and it swings from its tape, then springs back (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ชุด UI เครื่องเขียนใช้ซ้ำได้: โพสต์อิทพร้อมเทปกาว 6 สี และหัวข้อแบบสติกเกอร์ขอบขาว ไอคอนไฟเคลื่อนไหว (โดย @Jesselpetry & Claude)",
          en: "Reusable stationery UI kit: post-it notes with masking tape in six colours, and sticker-style section headings with an animated fire icon (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ทางลัดเครื่องมือเป็นปุ่มขาวบนแผ่นรองตัดสีเขียว คลังรายวิชาหน้าแรกจัดเป็นชั้นหนังสือรายภาคเรียน การ์ดวิชาเรียง 3 คอลัมน์ ช่องค้นหาและตัวกรองโฉมใหม่ (โดย @Jesselpetry & Claude)",
          en: "Tool shortcuts sit as white pills on a green cutting mat; the home course library shows each semester as a shelf of three-column course cards, with a new search box and filter dock (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "added",
        text: {
          th: "PSTAT ภาคเรียน 2/2569: หน้าสัปดาห์เรียน 15 หน้า ไฟล์สัปดาห์ที่ 1 จาก Google Classroom (มีเฉลยแบบฝึกหัด) คู่มือทบทวนรายบท และคู่มือเพิ่มสัปดาห์ใหม่สำหรับผู้พัฒนา (โดย @Jesselpetry & Claude)",
          en: "PSTAT for 2/2569: 15 weekly pages, week-1 files from Google Classroom (with exercise answers), a chapter study guide, and a developer guide for adding each new week (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "added",
        text: {
          th: "วิดีโอบรรยายที่ iHelp โฮสต์เอง: คลิป PSTAT สัปดาห์ที่ 1 ทั้ง 14 คลิป บีบอัดเหลือ 21 MB เล่นต่อกันอัตโนมัติ ปรับความเร็วได้ พร้อมตารางอธิบายแต่ละคลิป (โดย @Jesselpetry & Claude)",
          en: "Self-hosted lecture videos: all 14 PSTAT week-1 clips compressed to 21 MB, with autoplay to the next clip, adjustable speed and a table describing each clip (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ทะเบียนชื่อห้องและอาคาร แปลงข้อความสำนักทะเบียนเป็นชื่อที่อ่านง่าย ใช้ในตาราง ไฟล์ที่บันทึก และปฏิทิน .ics (โดย @Jesselpetry & Claude)",
          en: "A room and building registry that turns registrar codes into readable names across the timetable, saved files and .ics calendar (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "คลัง BFIT จัดเป็นรายสัปดาห์ 1–14 ทุกไฟล์มีชื่อและคำอธิบาย แยกสไลด์ · สมุดจด · ชีทสรุป · แบบฝึกหัด · ควิซ และถอดไฟล์ซ้ำ (โดย @Jesselpetry & Claude)",
          en: "The BFIT library is organised by week 1–14, every file named and described and sorted into slides, notes, summaries, exercises and quizzes, with duplicates removed (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "การ์ดสัปดาห์บอกประเภทเนื้อหาแทนจำนวนไฟล์ และวิชาเทอมนี้แสดงวันเรียนและสัปดาห์ปัจจุบัน · ตารางเรียนมีสีประจำวัน แถวห้อง โลโก้ IT และ badge iHelp (โดย @Jesselpetry & Claude)",
          en: "Week cards show what kind of content they hold instead of a file count, and this term's course shows class dates and the current week; the timetable gets day colours, a room row, the IT logo and an iHelp badge (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "หน่วยกิตและจำนวนวิชานับเฉพาะวิชาที่เลือก บรรทัดเวลาไม่ถูกตัดในไฟล์ 16:9 สถานที่ใน .ics ใช้อาคารจริง ชื่อเรื่องสไลด์ PSTAT สัปดาห์ 11–14 ถูกต้อง และไฟล์ใน Storage ถูก cache ในเบราว์เซอร์ (โดย @Jesselpetry & Claude)",
          en: "Credits and course counts follow the current selection, time lines no longer clip in 16:9 files, .ics locations use the real building, PSTAT week 11–14 slide titles are correct, and Storage files now cache in the browser (by @Jesselpetry & Claude)",
        },
      },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-12-06",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "บันทึกตารางเรียนเป็น PNG/PDF เลือกขนาด 16:9, A4 แนวนอน หรือ A4 แนวตั้ง พร้อมตัวอย่างก่อนบันทึก หน้าตาเดียวกับตารางบนจอ: แถบหัว gradient ของ iHelp และ badge รูปโปรไฟล์ + ชื่อจริงของผู้ที่ล็อกอิน (โดย @Jesselpetry & Claude)",
          en: "Save the timetable as PNG/PDF in 16:9, A4 landscape or A4 portrait with a live preview, matching the on-screen grid: iHelp gradient band and a badge with the signed-in student's photo and full name (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "added",
        text: {
          th: "QR Code มุมขวาล่างของไฟล์ที่บันทึก (ติ๊กเลือกได้) การ์ดสีขาวมีเงา สแกนดูตารางเรียนหรือเข้าเว็บ iHelp (โดย @Jesselpetry & Claude)",
          en: "Optional QR code in the saved file's bottom-right corner: a white card with a soft shadow to scan the timetable or open iHelp (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ตารางรายสัปดาห์บนหน้าเว็บมีแถบหัว gradient + badge ผู้ใช้อยู่บนสุด บล็อกวิชาใช้ชื่อภาษาอังกฤษเต็ม (ชื่อยาวแบ่ง 2 บรรทัด บรรทัดสองน้ำหนักเบากว่า) Section ชิดขวา ตัดตัวย่อ สีฟ้า และป้าย \"พัก\" ออก (โดย @Jesselpetry & Claude)",
          en: "The on-screen weekly grid gets the gradient band and user badge on top; class blocks show full English names (long ones on two lines, the second lighter), sections right-aligned, no abbreviations, blue text or lunch label (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "ปุ่มบันทึกตารางเป็นรูปไม่ทำงาน (html2canvas อ่านสี oklch ไม่ได้) เปลี่ยนเป็น html-to-image + jsPDF และแสดงชื่อวิชา BFIT เต็มแทนชื่อที่สำนักทะเบียนตัดไว้ (โดย @Jesselpetry & Claude)",
          en: "Saving the timetable as an image produced nothing (html2canvas can't read oklch colours); now html-to-image + jsPDF. BFIT's registrar-truncated name is shown in full (by @Jesselpetry & Claude)",
        },
      },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-12-06",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "ตารางรายสัปดาห์แบบ fixed-size บนหน้า /schedule: ช่องชั่วโมงกว้างเท่ากัน ช่วงเวลาปรับตามข้อมูล ไม่มีเงา กดที่วิชาเพื่อเปิด Drawer รายละเอียด (section, ห้อง, อาจารย์, วันสอบ, วันเรียนทั้งเทอม) (โดย @Jesselpetry & Claude)",
          en: "Fixed-size weekly timetable on /schedule: equal hour columns, data-driven hour range, no shadows; click a class for a detail drawer with sections, rooms, instructors, exams and every class date (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "added",
        text: {
          th: "นำเข้าตารางจากสำนักทะเบียน: วาง JSON get-regis-result เพื่อเลือก section ตามที่ลงทะเบียนจริง ประมวลผลในเบราว์เซอร์เท่านั้น และ schedule:audit --regis สำหรับผู้ดูแลข้อมูล (โดย @Jesselpetry & Claude)",
          en: "Registrar import: paste the get-regis-result JSON to pick your real sections, processed in the browser only, plus schedule:audit --regis for maintainers (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "จัดหน้า /schedule ใหม่: ตารางรายสัปดาห์อยู่บนสุด ตารางเลือก Section อยู่ด้านล่าง ตัดป้ายกลุ่มออกจากแบนเนอร์ และการ์ดส่งออก .ics / .csv / .json โฉมใหม่พร้อมสรุปเนื้อหาไฟล์ (โดย @Jesselpetry & Claude)",
          en: "Reorganised /schedule: weekly grid on top, section picker below, group pill removed from the banner, and a redesigned .ics / .csv / .json export card with a file summary (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "ตัวเลือก Section กลุ่มเขียนรหัสวิชาผิด ทำให้เปลี่ยนได้แค่ OOP ทฤษฎี, ข้อมูล 2/2569 ตรงกับสำนักทะเบียน (อาจารย์ FE2 sec 922, จำนวนผู้ลงทะเบียน) และ hydration warning บนหน้าตารางเรียน (โดย @Jesselpetry & Claude)",
          en: "Group section picker used wrong course codes and only changed OOP lecture; 2/2569 data now matches the registrar (FE2 sec 922 instructor, enrolment counts); fixed hydration warnings on /schedule (by @Jesselpetry & Claude)",
        },
      },
      {
        kind: "security",
        text: {
          th: "ตัวนำเข้าตารางปฏิเสธไฟล์ HAR ซึ่งมี cookie และ token ของบัญชี SSO (โดย @Jesselpetry & Claude)",
          en: "The timetable importer refuses HAR exports, which carry SSO cookies and tokens (by @Jesselpetry & Claude)",
        },
      },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-11-23",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "หน้าแรก Index โฉมใหม่ (Academic Command Center): Hero Carousel, Quick Navigation Pills 5 บริการด่วนรูปแบบ 2 บรรทัดพร้อมไอคอน ArrowUpRight, แบดจ์โปรไฟล์นักศึกษาคลีน 2 บรรทัด และคลังรายวิชา Card Accordion ครบทุกเทอม (โดย @Jesselpetry & Antigravity)",
          en: "Homepage Index Overhaul (Academic Command Center): Hero Carousel, 2-line Quick Nav Pills with ArrowUpRight icon, 2-line clean Student Profile Capsule, and Card-based Accordion Library for all semesters (by @Jesselpetry & Antigravity)",
        },
      },
      {
        kind: "added",
        text: {
          th: "PSCP Specialized Portal: ทางลัดสู่คลังโจทย์ 100+ ข้อ, 14 โจทย์เตรียมสอบแนะนำ และ Modal ติดตั้ง PG IJUDGE Pro VS Code Extension (โดย @Jesselpetry & Antigravity)",
          en: "PSCP Specialized Portal: Direct access to 100+ problem workspace, 14 recommended problems, and PG IJUDGE Pro VS Code modal (by @Jesselpetry & Antigravity)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบส่งออกปฏิทินตารางเรียนไฟล์ .ics สำหรับ Apple Calendar, Google Calendar และ Modal แสดงตารางวันเรียนจริง 15 สัปดาห์ (โดย @Jesselpetry)",
          en: "Timetable .ics calendar export with holiday detection and 15-week class session modal (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุงหลักสูตรศึกษาทั่วไป (GenEd KMITL 2568): CHARM School เป็น 3 หน่วยกิต, ปลดวิชา SPORT ออก และเปลี่ยนผ่าน Digital Literacy สู่ Digital Citizen (DC · 90641007) (โดย @Jesselpetry & Antigravity)",
          en: "KMITL 2025 GenEd updates: CHARM School to 3 credits, removed SPORT, and transitioned Digital Literacy to Digital Citizen (DC · 90641007) (by @Jesselpetry & Antigravity)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "จัดมาตรฐานชื่อรายวิชาให้ภาษาไทยอยู่ด้านบน ภาษาอังกฤษอยู่ด้านล่างอย่างสม่ำเสมอ และปลดเมนูรายวิชาซ้ำซ้อนใน Navbar (โดย @Jesselpetry & Antigravity)",
          en: "Standardized course title ordering (Thai top, English below) and removed redundant courses link in Navbar (by @Jesselpetry & Antigravity)",
        },
      },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-11-23",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "จัดทำ Super Library คลังเอกสารนักพัฒนาและสถาปัตยกรรมระบบทั้ง 12 ส่วน (docs/README.md) พร้อมพอร์ทัล /docs และตัวอ่าน Markdown สไตล์หน้ารายวิชา (โดย @Jesselpetry)",
          en: "Super Library Developer Documentation Hub covering all 12 core subsystems (docs/README.md) with course-styled /docs hub and reader portal (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "เพิ่มปุ่ม 'คลังเอกสารนักพัฒนา' ในหน้า /version และเชื่อมโยงเข้าสู่ศูนย์กลางเอกสาร (โดย @Jesselpetry)",
          en: "Added Developer Docs button and links on /version page and navigation (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "เพิ่มกฎข้อบังคับข้อที่ 13 ใน AGENTS.md บังคับให้อัปเดตเอกสารใน docs/ ทุกครั้งที่มีการพัฒนาฟังก์ชันใหม่ (โดย @Jesselpetry)",
          en: "Added Rule 13 to AGENTS.md mandating developer documentation updates for all architectural and feature changes (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ยกระดับหน้าตารางเรียน (/schedule): แยก Section วิชา GenEd, รองรับการเลือก Section อิสระสำหรับผู้ใช้ทั่วไป, และปรับปรุง Navbar (โดย @Jesselpetry)",
          en: "Enhanced Schedule Page (/schedule): decoupled GenEd sections, supported guest section selection, and refined navigation bar (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-11-23",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "จัดทำแผนผังนำทางสถาปัตยกรรมข้อมูล data/ และ 6 แนวทางมาตรฐานสำหรับ AI Agent (data/README.md) (โดย @Jesselpetry)",
          en: "Data architecture navigation map and 6 AI Agent Standardization Guidelines in data/README.md (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "จัดทำคู่มือและสารบัญสคริปต์ทั้งระบบ 23 สคริปต์ พร้อม Pipeline การทำงาน (scripts/README.md) (โดย @Jesselpetry)",
          en: "Comprehensive scripts directory reference for all 23 scripts and build pipelines in scripts/README.md (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ยกระดับระบบอัตลักษณ์แบรนด์ <i>Help: คอมโพเนนต์ <Wordmark />, Brand Banner, Brand Badge และถอดโมดัลเก่าที่ซ้ำซ้อน (โดย @Jesselpetry)",
          en: "Brand identity overhaul: unified <Wordmark /> component, Brand Banner, Brand Badge, and deprecated modal pruning (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "จัดระเบียบชุดข้อมูลโจทย์วิชา PSCP ทั้งหมดเข้าสู่ data/it-kmitl/pscp/ อย่างเป็นเอกภาพ (โดย @Jesselpetry)",
          en: "Consolidated all PSCP problem datasets into data/it-kmitl/pscp/ under the IT faculty domain (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "1.3.1",
    date: "2026-11-23",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "สถาปัตยกรรมตารางเรียนแบบ Multi-term Dynamic Registry (lib/schedule/registry.ts) สลับภาคเรียนแบบ White-label พร้อมชุดคำสั่งตรวจสอบข้อมูลอัตโนมัติ bun run schedule:audit และคู่มือการดูแลส่งต่อระบบ docs/SCHEDULE_DATA_GUIDE.md (โดย @Jesselpetry)",
          en: "Multi-term Dynamic Registry for timetables (lib/schedule/registry.ts) with white-label semester switching, automated audit suite (bun run schedule:audit), and maintainer guide docs/SCHEDULE_DATA_GUIDE.md (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "บรรจุชุดข้อมูลวัน-เวลาเรียนจริง 118 คาบเรียนตลอดเทอม 2/2569 (data/schedule/y1s2-meeting-dates.json, lib/schedule/semester-dates.ts) และมาตรฐานชื่อย่อรายวิชาทางการ (Course Abbreviations) (โดย @Jesselpetry)",
          en: "Enriched with 118 official class meeting dates for semester 2/2569 and canonical course identity abbreviations (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับฟอนต์ตารางและส่วนหัวทั้งหมดเป็น IBM Plex Sans Thai สม่ำเสมอ นำ font-mono ออก และจัดขนาด Badge กลุ่มเรียนให้เท่ากันสม่ำเสมอ (โดย @Jesselpetry)",
          en: "Standardized all timetable fonts to IBM Plex Sans Thai, removed font-mono from headers, and balanced category/section badges to equal sizing (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-11-23",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "ระบบจัดตารางเรียนส่วนตัวล่วงหน้า ภาคเรียนที่ 2/2569 (/schedule) เลือก Section วิชาบังคับคณะและ GenEd อิสระ ตรวจจับเวลาเรียนชนกัน พร้อมตาราง Fixed-Size สลับมุมมองรายสัปดาห์/รายวัน และเซฟรูปภาพ PNG / พิมพ์ PDF (โดย @Jesselpetry)",
          en: "Year 1 Semester 2 Timetable Planner & Pre-Registration (/schedule) with independent core/GenEd section selection, clash detection, fixed-size grid, daily view switcher, and PNG/PDF export (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุง Accordion รายวิชาเป็นแบบ Auto-Hide พับซ่อนอัตโนมัติเมื่อเปิดวิชาอื่น พร้อมแสดง Badge Section ที่เลือก และแยกชื่ออาจารย์ผู้สอน 2 บรรทัด (โดย @Jesselpetry)",
          en: "Enhanced course accordions with Auto-Hide behavior on selection, selected section badge on closed headers, and multi-line instructor display (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-11-21",
    contributors: [
      CONTRIBUTORS.chatan,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "เตรียมความพร้อม 6 รายวิชาชั้นปีที่ 1 เทอม 2 (BFIT, DSA, OOP, PSTAT, FE2, DL) บรรจุคำอธิบายรายวิชาทางการทั้งภาษาไทยและอังกฤษตามหลักสูตร สจล. ปรับปรุง 2565 พร้อมอัปเดตผู้สอนและจัดหมวดหมู่หน้าแรกชูเทอม 2 เป็นภาคเรียนปัจจุบัน (โดย @Jesselpetry)",
          en: "Prepared all 6 Year 1 Semester 2 courses (BFIT, DSA, OOP, PSTAT, FE2, DL) with official bilingual 2022 KMITL course descriptions and instructors, reordering directory to feature Semester 2 as current (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "จัดระเบียบคลังสื่อการเรียนรู้วิชาความน่าจะเป็นและสถิติ (06066001 PSTAT) ครบ 117 สื่อ พร้อมสร้างทะเบียนคลังสื่อถาวร (RESOURCES_MANIFEST.md) และผสานแผนการสอนรายสัปดาห์ (โดย @Jesselpetry)",
          en: "Curated all 117 learning resources for Probability & Statistics (06066001 PSTAT) with permanent resource manifest (RESOURCES_MANIFEST.md) and weekly schedule integration (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบดึงข้อมูลคะแนนประกาศจริงผ่าน Supabase Storage ส่วนตัว (ihelp-scores) บน API /api/scores/overview และ /api/scores/[course]/hub พร้อมคำสั่ง bun run scores:sync สำหรับล็อกอิน @kmitl.ac.th อย่างปลอดภัย (โดย @Jesselpetry)",
          en: "Secure grade score synchronization via private Supabase Storage (ihelp-scores) on /api/scores/overview & /api/scores/[course]/hub with bun run scores:sync for authenticated @kmitl.ac.th students (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบกรอกคะแนน Manual ผสานคะแนนประกาศจริงบนสเกล /100 คำนวณเกรดและ GPA อัตโนมัติใน /grades และการ์ดคะแนนหน้ารายวิชา พร้อมโครงสร้างเฉพาะทางของ ICS, MFIT, PSCP, ITF (โดย @Jesselpetry)",
          en: "Manual score input merged with published scores on a /100 scale, automatic grade and GPA calculation in /grades and course hubs with custom schemas for ICS, MFIT, PSCP, ITF (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับแต่งหน้า /grades และ Accordion ตารางคะแนนเป็นโครงสร้าง 2 ฝั่งมาตรฐาน พร้อมเปลี่ยนตัวเลือกเกรดเป็น shadcn Select โทน Dark Charcoal (โดย @Jesselpetry)",
          en: "Refined /grades hub and score accordions with a standardized 2-column layout and shadcn Select dropdowns in dark charcoal palette (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-11-11",
    contributors: [
      CONTRIBUTORS.chatan,
      CONTRIBUTORS.phuPunnavit,
      CONTRIBUTORS.tammadon,
    ],
    changes: [
      {
        kind: "added",
        text: {
          th: "ศูนย์รวมผลการเรียน /grades (Grades & Scores Hub) พร้อมแถบข้างชื่อวิชาภาษาไทย, ตารางภาพรวมเลือกเกรดและโทกเกิล S/U สำหรับ FE/CHARM/SPORT, คำนวณ GPA พร้อมเตือนเกรดต่ำกว่า 1.90, จัดเก็บตารางสอบ 1/2569 ไว้ที่ /exam-schedule/archive, ยุบเมนู Navbar และลบ /grade-calculator เดิม (โดย @Jesselpetry)",
          en: "Launched /grades (Grades & Scores Hub) with Thai course names in sidebar, overview grade selectors & S/U toggles for FE/CHARM/SPORT, live GPA calculation with < 1.90 probation alert, archived 1/2569 exam schedule at /exam-schedule/archive, trimmed navbar, and removed /grade-calculator (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ส่วนแสดงผลคะแนนรายวิชา (CourseScoreSection) ด้านบนสุดของหน้ารายวิชาแบบ Accordion รายบุคคลและโหมดดูทั้งหมด (ค้นหา-เรียงตามรหัส ชื่อจริง ชื่อเล่น) สำหรับ @kmitl.ac.th พร้อมแสดงชื่อจริง-ชื่อเล่นใน /api/me และหน้าตารางสอบ (โดย @Jesselpetry)",
          en: "Added CourseScoreSection accordion at the top of course hubs with personal breakdown & searchable View All table (ID, full name, nickname) for @kmitl.ac.th members, plus full name & nickname display in /api/me and exam seating chart (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ศูนย์บัญชาการสอบปลายภาค MFIT Final Exam War Room พร้อมข้อสอบจำลองแคลคูลัส 25 ข้อ (5 เสาหลัก), คลังข้อสอบเก่าจริง 7 ชุด, การ์ดจุดพักสอบปลายภาคสีแดง, ตารางเอกสารสัปดาห์ที่ 08–15 และคัมภีร์แก้โจทย์ 5 เสาหลัก (เสาที่ 1, 2, 4 ครบพร้อมโจทย์ตัวอย่าง) (โดย @Jesselpetry)",
          en: "Launched MFIT Final Exam War Room featuring 25-item Calculus Final Mock Exam across 5 pillars, 7 signed past papers, red gradient Final milestone card, Weeks 08–15 material decks, and interactive Step-by-Step 5-Pillar Calculus Cheatsheets for Pillars 1, 2, and 4 (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบดาวน์โหลดแพ็กทรัพยากรรวมเป็นไฟล์ .ZIP (PackDownloadModal & PackDownloadButton) ทั้งในคลังเรียนรู้รายวิชา (โหลดรวมตามหมวดหรือตามตัวกรองพร้อม README.txt) และหน้า MFIT War Room (โหลดรวมข้อสอบเก่า 7 ฉบับ / ชีทสรุปสูตร 6 ฉบับ) (โดย @Jesselpetry)",
          en: "Added client-side ZIP Resource Pack download system (PackDownloadModal & PackDownloadButton) in course libraries (category/filtered packs with generated README.txt) and MFIT Final War Room (past papers & official sheets bundles) (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "คลังสื่อสไลด์สรุปเนื้อหาแปลไทยวิชา ICS ครึ่งหลัง บทที่ 1–7 จาก Figma พร้อมแนวข้อสอบปลายภาคและเฉลยข้อเขียน (โดย @PhuPunnavit)",
          en: "Added Thai-translated ICS Part 2 summary slides (Ch. 1–7) and final exam written guide with worked solutions (by @PhuPunnavit)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ชีตสรุปแคลคูลัสเตรียมสอบปลายภาค MFIT Holy Shit Final Part 1 ฉบับจดละเอียด 21 หน้า พร้อมลงทะเบียนเครดิตในหน้าวิชา Math for IT (โดย @tammadon)",
          en: "Added MFIT Holy Shit Final Part 1 handwritten calculus cheatsheet (21 pages) with contributor attribution on Math for IT (by @tammadon)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ยกเครื่อง PSCP Workspace IDE ด้วย CodeMirror 6 Python Editor, Tabbed Test Case Runner (ปุ่มวงกลมและ Custom Input), คู่มือรายสัปดาห์ 14 สัปดาห์ (WeeklyGuidePanel & OjProblemsDeck), แบนเนอร์ 8 โจทย์แนะนำจากพี่ TA (TA Recommend), และคลังโจทย์อ้างอิง 273 ข้อจาก branch OP (โดย @Jesselpetry)",
          en: "Overhauled PSCP Workspace IDE with dark CodeMirror 6 Python editor, fixed 2-column circular TestCaseNavigator with custom input, 14 weekly guides (WeeklyGuidePanel & OjProblemsDeck), 8-problem TA Recommend banner & filter, and 273 verified OP-branch problems (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "อัปเกรดเอนจินแสดงผลคณิตศาสตร์สู่ MathJax v3 SVG (rehype-mathjax/svg) ทั้งในตัวอ่าน Markdown และแบบทดสอบ TechniqueQuiz, ปรับความกว้างตัวอ่านมาตรฐานกลาง (max-w-5xl / max-w-3xl), และจัดวางหัวข้อ TopicHeader ของ War Room และรายวิชาให้กระชับเท่ากัน (โดย @Jesselpetry)",
          en: "Upgraded math rendering to MathJax v3 SVG engine across Markdown Reader & TechniqueQuiz, standardized ModuleReader/LibraryReader widths, and unified TopicHeader and single-row card layouts across MFIT War Room and Course Hubs (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับหน้าต่างพรีวิว PDF/เอกสาร (PreviewModal) สู่ Bottom Sheet Drawer เลื่อนขึ้นจากขอบล่าง, ทำ ResourceItemCard ให้คลิกพรีวิวได้ทั้งการ์ดพร้อมแบดจ์ผู้จัดทำ, และปรับการ์ดผู้จัดทำ (CourseContributors) ให้พับผลงานเป็นค่าเริ่มต้นแบบมินิมอล (โดย @Jesselpetry)",
          en: "Redesigned PreviewModal as a mobile-friendly bottom sheet drawer, made ResourceItemCard full-card clickable with creator badges, and streamlined CourseContributors into compact collapsible credit cards (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "แก้ไขปัญหา 404/401 การเปิดชีทสรุปและข้อสอบเก่า 7 ชุดบน Production ผ่าน Public Supabase Storage URL และ Signed URL อายุ 2 ชั่วโมงแบบ On-demand ใน /api/library/assets (โดย @Jesselpetry)",
          en: "Fixed 404/401 production errors when accessing MFIT official formula sheets and 7 past exam papers via public Supabase Storage URLs and 2-hour on-demand signed URLs in /api/library/assets (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "แก้ไข KaTeX Parse Error (อักขระ escape \\ ใน template literal), ปัญหา Indented Code Block ในคัมภีร์ MFIT เสา 1–2–4, สมการซ้อนทับ, สระไทยลอยในบล็อกสูตรคณิตศาสตร์, ไอคอน Notion SVG และบล็อกตาราง ASCII ในวิชา MFIT/ITF/Business/Chem (โดย @Jesselpetry)",
          en: "Fixed KaTeX backslash escape parse errors, CommonMark indented code block traps in MFIT Pillars 1–2–4, overlapping display equations, floating Thai vowels inside math blocks, Notion SVG path, and ASCII code blocks across MFIT/ITF/Business/Chem guides (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-11-08",
    commit: "08aafdc",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ปรับโครงสร้างหน้าหลักรายวิชาสู่ระบบเส้นทางการเรียนรู้รายสัปดาห์ (Weekly Learning Path) แยกเนื้อหาครึ่งแรก/ครึ่งหลัง คั่นด้วยจุดพักสอบ (Isolated Exam Milestones) พร้อมช่องค้นหาแคปซูลแบบ Real-time (โดย @Jesselpetry)",
          en: "Restructured course hub to Weekly Learning Path with isolated exam milestones, real-time search, and exam period filters (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "จัดทำเอกสารและหน้ารายสัปดาห์สำหรับวิชา ICS ครึ่งแรก (Track A: Digital Logic สัปดาห์ที่ 1–7) ครบ 7 บท พร้อมตารางเชื่อมโยงสไลด์และแล็บ Logisim (โดย @Jesselpetry)",
          en: "Authored 7 weekly docs and lab mappings for ICS Track A (Digital Logic weeks 1-7) covering gates, canonical forms, and MUX/DEMUX (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบ Contributor Credit และโปรไฟล์ผู้ร่วมแบ่งปันเนื้อหาท้ายหน้ารายวิชา (/courses/[dir]) รวมศูนย์ข้อมูลผู้ร่วมพัฒนาและผู้แบ่งปันเนื้อหา พร้อมระบบคำนวณและเลื่อนชั้นปีอัตโนมัติตามรหัสนักศึกษา (โดย @Jesselpetry)",
          en: "Contributor credit & profile showcase at course hub footers with automated student academic year advancement engine (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบตรวจสอบความถูกต้องของรุ่นนักศึกษาไอที (KMITL IT Cohort Formula & Auditing Rule: IT<yy-45>) ตรวจสอบความถูกต้องของเลขรุ่นกับรหัสนักศึกษา (รหัส 69 = IT24, 68 = IT23, 67 = IT22) เชื่อมต่อกระบวนการตรวจสอบ content:check (โดย @Jesselpetry)",
          en: "Automated KMITL IT cohort calculation and auditing rule (IT<yy-45>) verifying student IDs (69 -> IT24, 68 -> IT23) integrated with content:check (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "รวมศูนย์มาตรฐานสัญลักษณ์และธีมแบนเนอร์รายวิชา (Unified Course Watermark & Gradient Banner System) ผ่าน CourseWatermark และ course-theme.ts เชื่อมโยงแบนเนอร์และภาพย่อการ์ดให้สอดคล้องกัน (โดย @Jesselpetry)",
          en: "Standardized course watermark and gradient banner system via CourseWatermark and course-theme.ts, aligning course hub banners with catalog cards (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุงโครงสร้าง Contributor Profile Modal ให้ Responsive 100% ไม่โดนแบนเนอร์บดบัง ปรับ Avatar เป็น rounded-full จัดลำดับข้อมูล คณะ > สาขา > ชั้นปี > รหัสนักศึกษา > รุ่น IT พร้อมระบบ Accordion พับ-ขยายสำหรับผลงานรายวิชาและประวัติ Commit (โดย @Jesselpetry)",
          en: "Redesigned Contributor Profile Modal for full mobile responsiveness without banner clipping, rounded-full avatar, hierarchical credentials, and interactive accordions for course materials and commit history (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุงการ์ดเครดิตผู้จัดทำและร่วมแบ่งปันเนื้อหาท้ายหน้ารายวิชาสู่ดีไซน์แนวนอนแบบกว้าง พร้อมไอคอน Dev/Terminal สำหรับ Lead Maintainer และปุ่มโซเชียลแบดจ์เต็ม (โดย @Jesselpetry)",
          en: "Redesigned course contributor cards to wide horizontal layout with Terminal/Dev role icons and full channel badges (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุงระบบเลย์เอาต์หน้ารายวิชา (/courses/[dir]) คืนสู่ระบบการเลื่อนหน้าแบบธรรมชาติ (Natural Page Scroll) พร้อมแถบข้าง Sticky นุ่มนวล (โดย @Jesselpetry)",
          en: "Restored natural whole-page scrolling layout on course hubs with smooth sticky navigation sidebar (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุงแถบค้นหารายวิชาและการ์ดรายวิชากะทัดรัด แนวนอน สไตล์ MIT OpenCourseWare (/) พร้อมคู่มือมาตรฐานแบรนด์ docs/BRANDING.md (โดย @Jesselpetry)",
          en: "Redesigned course search bar and compact horizontal cards (/) inspired by MIT OpenCourseWare with brand guide docs/BRANDING.md (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับเปลี่ยนลายน้ำตราสัญลักษณ์บนการ์ดรายวิชา Charm School และ Foundation English เป็นตรา GE สีขาว และวิชา EN-KMITL เป็นตราสถาบัน (โดย @Jesselpetry)",
          en: "Updated course card watermarks for Charm School & FE to white GE logo and EN-KMITL to official KMITL seal (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "แก้ไขปัญหาลิงก์สัปดาห์ที่ 7 (MUX/DEMUX) ของวิชา ICS จับคู่ผิดสโคปไปยังครึ่งหลัง (ALU/CPU) และแก้ไขลิงก์สัปดาห์ที่ 0 404 (โดย @Jesselpetry)",
          en: "Fixed week 7 MUX/DEMUX routing to final exam scope and resolved week 0 course intro 404 links (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.9.0",
    date: "2026-11-07",
    commit: "2d88966",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "Public API คลังสื่อการเรียนรู้ /api/library/catalog ค้นหาและกรอง Dictionary สื่อ 570 รายการ ปลอดภัยด้วย Zero-Trust ตัดเอกสารลับ 100% (โดย @Jesselpetry)",
          en: "High-speed public REST API /api/library/catalog indexing 570 public learning assets with zero-trust defense (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "จัดทำเอกสารสถาปัตยกรรมคลังสื่อ docs/LIBRARY_ARCHITECTURE_AND_WORKFLOW.md และคู่มือการจัดการเวอร์ชัน docs/VERSION_CONTROL_GUIDE.md (โดย @Jesselpetry)",
          en: "Published comprehensive library architecture docs and version control guidelines (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ยกเครื่องระบบคำนวณคะแนนและตัดเกรด /grade-calculator สู่สถาปัตยกรรม 3 แผง พร้อมแผนที่เป้าหมาย Final และ GPS Simulator (โดย @Jesselpetry)",
          en: "Overhauled grade calculator to 3-panel architecture with final target roadmap, GPS simulator, and Excel paste (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับโฉมหน้าประวัติเวอร์ชันและผู้ร่วมพัฒนา /version สไตล์ GitHub Releases แบ่ง 2 แผง พร้อมป้ายระบุเวอร์ชันปัจจุบัน และการ์ดผู้ร่วมพัฒนาแบบคลีน (โดย @Jesselpetry)",
          en: "GitHub Releases-inspired 2-panel /version redesign with current version pill and clean borderless contributor cards (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ยกเครื่อง Contributor Profile Modal ให้ Responsive ปรับปุ่มโซเชียลเป็นทรงมน (rounded-full) เงา shadow-sm/md และแจกแจงประวัติการพัฒนาละเอียด (โดย @Jesselpetry)",
          en: "Contributor Profile Modal overhaul — responsive dialog, rounded-full social buttons, subtle shadow tokens, and rich version history (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "นำจุดเขียว AvatarBadge (online status indicator) ออกจาก Avatar ผู้ร่วมพัฒนาทั้งหมด เพื่อไม่ให้บดบังรูปโปรไฟล์ (โดย @Jesselpetry)",
          en: "Removed overlapping online status AvatarBadge dot from contributor avatars to prevent profile image obstruction (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.8.5",
    date: "2026-11-03",
    commit: "b993e25",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ระบบคำนวณคะแนนและตัดเกรดรุ่นแรก (/grade-calculator) รองรับสัดส่วนวิชา ปี 1 เทอม 1 IT KMITL, คิดเลขสดในช่อง, ตัดเกรด A-F และ S/U (โดย @Jesselpetry)",
          en: "First-generation exam score & grade calculator with Y1-S1 presets, safe arithmetic parser, and Excel paste support (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ITF ชุดเตรียมสอบปลายภาค Week 08–15 คู่มือคำนวณ IP Subnet ละเอียด และแนวข้อสอบ 60 ข้อพร้อมเฉลย (โดย @Jesselpetry)",
          en: "ITF final exam prep kit (Weeks 08–15) — subnetting calculation guides, 60-question drill with answer explanations (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ITF โน้ตสรุปจาก Notion ของ Tammadon Suksa (IT24) 79 ภาพสไลด์พร้อมจดโน้ตทับ ในหน้า Week 08-15 (โดย @Jesselpetry)",
          en: "ITF Notion study notes by Tammadon Suksa (IT24) for Weeks 08–15 — 79 annotated slide images embedded on weekly pages (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ลิงก์สไลด์เสริม Infraclover ITCAMP20 สำหรับสัปดาห์เน็ตเวิร์ก (โดย @Jesselpetry)",
          en: "Linked Infraclover ITCAMP20 slides on network weeks (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ยกเครื่องพาเลทสีโหมดมืดสู่ Neutral Charcoal สไตล์ Figma (#141416, #1c1c1f, #222226) เพิ่มความลึก คมชัด และสบายตา (โดย @Jesselpetry)",
          en: "Overhauled dark theme with Figma-inspired neutral gray palette (#141416, #1c1c1f, #222226) with refined depth (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.8.4",
    date: "2026-10-30",
    commit: "faa09ef",
    contributors: [CONTRIBUTORS.phuPunnavit, CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ฟีเจอร์ Chat Help-Desk มุมขวาล่าง — ผู้ช่วยตอบคำถามการใช้งานทันใจด้วย FAQ กว่า 75 ข้อ ค้นหาไฟล์ในคลังรายวิชาแบบเรียลไทม์ และระบบ AI สตรีมมิ่ง พร้อม Guard Rails เข้มงวด (โดย @PhuPunnavit)",
          en: "Help-Desk Chat Widget — instant how-to answers with 75+ FAQs, real-time course file search with direct previews, and guarded streaming AI fallback (by @PhuPunnavit)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ITF สไลด์บรรยายฉบับสรุปแปลไทย Week 08–15 — เลกเชอร์ครึ่งหลังแปลไทยย่อจบใน 1 หน้า ออกแบบใน Figma บรรจุในคลังเอกสารและหน้าสัปดาห์เรียน พร้อมคำค้นหา 'แปลไทย' (โดย @PhuPunnavit)",
          en: "ITF Thai lecture summaries for Weeks 08–15 — one-page condensed sheets in Figma, filed under library cheatsheets and linked on weekly pages (by @PhuPunnavit)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "เชื่อมโยงสไลด์แปลไทยเข้ากับระบบค้นหาของ Help-Desk Chat และหน้าสารบัญสัปดาห์เรียน (โดย @PhuPunnavit)",
          en: "Connected Thai lecture summaries to Help-Desk Chat instant search and weekly syllabus pages (by @PhuPunnavit)",
        },
      },
    ],
  },
  {
    version: "0.8.3",
    date: "2026-10-22",
    commit: "ed1d38a",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ตารางสอบและผังที่นั่งสอบรายบุคคล (/exam-schedule) ค้นหากำหนดการสอบ ห้องสอบ และเลขที่นั่งสอบด้วยรหัสนักศึกษา 8 หลัก พร้อมผังที่นั่ง Interactive Seating Map ในห้องเรียน และส่งออกปฏิทิน .ics (โดย @Jesselpetry)",
          en: "Exam schedule & interactive seating map (/exam-schedule) — individual exam dates, rooms, and seat finder with .ics export (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ตัวนับถอยหลังพร้อมเสียงเตือนขอยกเลิกสอบ (Resign countdown sound & loud-mode config) (โดย @Jesselpetry)",
          en: "Resign countdown timer with sound alert and loud-mode confirmation modal (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "พื้นที่อ่านหนังสือสอบปลายภาค (/profile/<รหัส>/study) หน้าโฟกัสพร้อมตัวจับเวลา Standby โควตา 112 ชั่วโมง และบันทึกเวลาในเครื่อง (โดย @Jesselpetry)",
          en: "Personal study space (/profile/<id>/study) with standby focus timer, 112-hour 22-day quota tracker, and Khan Academy calculus links (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบภาพแชร์ OpenGraph Card (/og/*.png) และคำอธิบาย Meta อัตโนมัติทุกหน้ารายวิชา โมดูล คลังเอกสาร และตารางสอบ (โดย @Jesselpetry)",
          en: "Automated OpenGraph social preview cards and rich metadata across courses, modules, map, library, and exam schedule (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.8.2",
    date: "2026-10-17",
    commit: "ba39a96",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ดัชนีคลังรวมศูนย์ resource-index.json และชุดคำสั่ง CLI ตรวจสอบคลัง library:audit และค้นหาคลัง library:find (โดย @Jesselpetry)",
          en: "Unified resource-index.json manifest with library:audit and library:find CLI utilities (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ซิงก์เนื้อหา OnLearn ITF Week 11-15 ใบงานแล็บ 04, 05, 12, 13 และฝังวิดีโอบันทึกการสอน Lab 13-14 บนหน้าสัปดาห์ (โดย @Jesselpetry)",
          en: "Synced ITF Weeks 11-15 with OnLearn, added lab sheets 04, 05, 12, 13 and embedded lecture recordings (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับเลย์เอาต์แบนเนอร์รายวิชาสไตล์ Google Classroom พร้อมลายน้ำรหัสวิชาโปร่งแสง (โดย @Jesselpetry)",
          en: "Laid out course hubs like Google Classroom with course code watermark banners (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "แยกโครงสร้างเนื้อหาและข้อสอบครึ่งแรก/ครึ่งหลังของวิชา ICS ออกจากกันชัดเจน (โดย @Jesselpetry)",
          en: "Separated first and second half of ICS curriculum into distinct tracks (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.8.1",
    date: "2026-09-27",
    commit: "d74328a",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "มุมมองคลังทรัพยากรรายสัปดาห์แบบเดียวกันทั้ง ITF และ ICS จัดกลุ่มตามสัปดาห์และช่วงสอบ พร้อมลิงก์ต้นทาง OnLearn (โดย @Jesselpetry)",
          en: "Unified week-grouped library view for ITF and ICS with semester-half segmentation and OnLearn source links (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "หน้าคาบเรียนรายสัปดาห์วิชา ITF (/courses/06016402-IT-Fundamentals/map) ครบ 15 สัปดาห์ พร้อมสรุปอ่านสอบและแบบทดสอบ (โดย @Jesselpetry)",
          en: "ITF weekly sessions and exam notes mapped across 15 weeks with summaries and quizzes (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "มาตรฐานภาพรวมรายวิชา summary.md โครงสร้างเดียวกัน 6 หัวข้อสำหรับทุกรายวิชา ตรวจสอบผ่าน content:check (โดย @Jesselpetry)",
          en: "Standardised 6-section course overview format for every course in summary.md (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "ปรับปรุงการจัดหน้าตารางกว้างในตัวอ่าน Markdown ไม่ให้ล้นการ์ดบนสมาร์ตโฟน (โดย @Jesselpetry)",
          en: "Kept wide markdown tables within card bounds on mobile phones (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.8.0",
    date: "2026-09-22",
    commit: "adec45a",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "สื่อแต่ละชิ้นมีข้อมูลกำกับรุ่นและสัปดาห์ (edition, week, isCurrentYear) จับคู่สไลด์กับแล็บและซ่อนไฟล์เก่าอัตโนมัติ (โดย @Jesselpetry)",
          en: "Asset versioning and week metadata tagging to pair slides with labs and hide superseded assets (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ทำเนียบอาจารย์ผู้สอนคณะ IT KMITL และจัดมาตรฐานชื่ออาจารย์ผู้สอน (โดย @Jesselpetry)",
          en: "Added IT KMITL academic roster and standardised instructor names (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ฟอนต์ TH Sarabun New สำหรับตัวอ่านเอกสาร Markdown พร้อมชุดแต่งสมุดบันทึกเส้นแดง (Red Ink Notebook variant) (โดย @Jesselpetry)",
          en: "Render markdown in THSarabunNew webfont with red-ink notebook styling for course overviews (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับโครงสร้างหน้ารายวิชาสู่ 4 หมวดตามจุดประสงค์ (ปูพื้นฐาน, ย่อสอบ, ตะลุยโจทย์, จำลองสอบ) (โดย @Jesselpetry)",
          en: "Restructured course hub into 4 learning objective categories instead of rigid sequential steps (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "เปิดให้บริการคลังทรัพยากร /library อย่างเป็นทางการเต็มรูปแบบ นำหน้า Coming Soon ออก (โดย @Jesselpetry)",
          en: "Officially opened the /library catalog and removed the temporary coming-soon veil (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.7.0",
    date: "2026-09-22",
    commit: "83ec90e",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ติดตั้งเป็น Progressive Web App (PWA) พร้อม Service Worker (sw.js) แคชเฉพาะไฟล์จำเป็น และหน้าออฟไลน์ภาษาไทย (โดย @Jesselpetry)",
          en: "PWA installable app with content-hashed caching service worker and Thai offline fallback (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "หน้ารวมเอกสารก่อนเข้าอ่าน (Module Index) พร้อมตรวจจับจำนวนไฟล์จริงจาก Markdown และจำสถานะการเปิดอ่านในเครื่อง (โดย @Jesselpetry)",
          en: "Module Index view counting assets directly from markdown and tracking read status locally (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "หน้าคาบเรียนรายสัปดาห์ ICS พร้อมเครื่องเล่นวิดีโอ YouTube ฝังในตัว 35 คลิป และทะเบียนถาวร RESOURCES_MANIFEST.md (โดย @Jesselpetry)",
          en: "ICS weekly map sessions with 35 embedded YouTube videos and permanent asset manifest (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบเปิดดูตัวอย่างไฟล์ PDF/รูปภาพ (Preview) ได้ทันทีจากในหน้าเว็บ (โดย @Jesselpetry)",
          en: "In-page media previews for PDFs and images directly from course session tables (by @Jesselpetry)",
        },
      },
      {
        kind: "security",
        text: {
          th: "ลบประวัติและข้อมูลรหัสนักศึกษาอื่น (PII) ออกจาก Storage และป้องกันข้อมูลสื่อรั่วไหลเข้า Bundle (โดย @Jesselpetry)",
          en: "Purged leaked student PII from storage and separated client-safe library tokens to avoid JS bundle leak (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.6.2",
    date: "2026-09-15",
    commit: "e9cded1",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "changed",
        text: {
          th: "ย้ายโดเมนหลักอย่างเป็นทางการสู่ ihelp.chatan.in.th (โดย @Jesselpetry)",
          en: "Migrated production domain to ihelp.chatan.in.th (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "รีแบรนด์ Site Metadata จาก PSCP สู่ศูนย์กลางการเรียนรู้คณะ IT KMITL (iHelp) ครบวงจร (โดย @Jesselpetry)",
          en: "Rebranded site metadata from PSCP-specific tool to comprehensive IT KMITL Learning Hub (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.6.1",
    date: "2026-09-10",
    commit: "1f6d236",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "โจทย์สัปดาห์ 8–9 เข้าสู่ระบบการเรียนรู้ครบวงจร พร้อมเฉลยอ้างอิงและ Concept Tags จากโค้ดจริง 27 ข้อ (โดย @Jesselpetry)",
          en: "Integrated PSCP Week 8-9 problems with verified reference solutions and AST concept tags (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "โจทย์แนะนำเพิ่มเป็น 14 ข้อ (BigFrame, Left Arrow, กองชาม, Shorten) พร้อมคู่มือ 2 ภาษา (โดย @Jesselpetry)",
          en: "Added 4 new recommended problems (BigFrame, Left Arrow, Bowl Stack, Shorten) with bilingual guides (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "สคริปต์ตรวจความถูกต้องของเฉลยอ้างอิงทั้งคลัง scripts/verify_solutions.py (โดย @Jesselpetry)",
          en: "Generalised solution verifier script across entire problem registry (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "หน้ารายการโจทย์ PSCP แสดงผลแบบตาราง (Table View) เป็นค่าเริ่มต้น พร้อมมาตรวัดความยากดาว 5 ดวง (โดย @Jesselpetry)",
          en: "Reworked PSCP problem list with table view default, concept badges, and 5-star difficulty (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.6.0",
    date: "2026-08-30",
    commit: "e0f09e9",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ระบบบัญชีผู้ใช้และยืนยันตัวตนด้วย Google @kmitl.ac.th ตรวจรหัสคณะ IT 8 หลัก (โดย @Jesselpetry)",
          en: "User accounts and authentication enforcing @kmitl.ac.th 8-digit IT student ID verification (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "หน้าโปรไฟล์นักศึกษาสาธารณะ /profile/[รหัส] พร้อมตัวนับผู้เข้าชมที่เคารพความเป็นส่วนตัวที่ Footer (โดย @Jesselpetry)",
          en: "Public student profiles (/profile/[id]) and privacy-preserving visitor counter in footer (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ย้ายสื่อการเรียนรู้ทั้งหมดออกจาก Git ไปเก็บยัง Supabase Storage แยก Bucket สาธารณะและ Bucket ข้อสอบลับ (โดย @Jesselpetry)",
          en: "Migrated all learning media from Git to Supabase Storage with public and restricted exam buckets (by @Jesselpetry)",
        },
      },
      {
        kind: "security",
        text: {
          th: "กั้นสิทธิ์คลังทรัพยากรเฉพาะนักศึกษาคณะ IT ที่ล็อกอิน และกั้นข้อสอบเก่าเฉพาะ Insider (โดย @Jesselpetry)",
          en: "Restricted resource library to authenticated IT students and past exam papers to insiders only (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.5.2",
    date: "2026-08-26",
    commit: "1b82b9b",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "รวมเส้นทางรายวิชาทั้งหมดเป็นต้นไม้เดียว /courses/[dir] และฮับห้องแลป /pscp (โดย @Jesselpetry)",
          en: "Unified /courses/[dir] route tree for all courses and dedicated /pscp lab hub (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "พิมพ์เขียวการเรียนรู้ 11 โมดูลมาตรฐาน (lib/spine.ts) เชื่อมโยงทุกรายวิชาเข้าด้วยกัน (โดย @Jesselpetry)",
          en: "Standardised 11-module learning spine (lib/spine.ts) binding every course to the same contract (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "นำเข้าชุดสื่อการเรียนปี 1 จากคลัง kmitl-archive (662 ไฟล์) และเวิร์กโฟลว์จัดการไฟล์ _dropzone/ (โดย @Jesselpetry)",
          en: "Ingested Year-1 media archive (662 files) and introduced agent-driven _dropzone/ file intake workflow (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "บีบอัดเอกสาร PDF ทั้งหมดผ่าน Visual Regression Gate ลดขนาดลง 32% (โดย @Jesselpetry)",
          en: "Recompressed PDFs behind visual regression gate reducing total size by 32% (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับชื่อไฟล์สื่อการสอนทั้งหมดเป็นรูปแบบมาตรฐาน kebab-case (โดย @Jesselpetry)",
          en: "Sanitised all asset filenames to standard kebab-case across public/assets/ (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "แก้ไขปัญหาสูตรคณิตศาสตร์ $$...$$ หลายบรรทัดกลืนเนื้อหาในตัวอ่าน Markdown (โดย @Jesselpetry)",
          en: "Fixed multi-line KaTeX display math swallowing following document text in MdView (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.5.1",
    date: "2026-08-22",
    commit: "319b244",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ขยายฮับสู่หลายรายวิชา — CE-KMITL, EN-KMITL (ข้อสอบเคมี 60 ข้อ และคอมโปร), ICS Digital Logic และ MFIT Linear Algebra (โดย @Jesselpetry)",
          en: "Expanded course hubs to CE, EN-KMITL (Chem 60-q mock & ComPro), ICS Digital Logic, and MFIT (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "แผนอ่านติวเข้ม MFIT 6 ชั่วโมง พร้อมชุดฝึกจับเวลา และสรุปตามพิมพ์เขียวข้อสอบจริง (โดย @Jesselpetry)",
          en: "MFIT cram summary, 6-hour study plan, timed drill, and 20-question blueprint quiz (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "สารบัญด้านข้างแบบโต้ตอบ (Interactive Real-Time TOC) พร้อม Scroll Spy ในหน้าอ่านเอกสาร (โดย @Jesselpetry)",
          en: "Interactive real-time TOC side panel with scroll spy, reading progress, and search filter (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.5.0",
    date: "2026-08-17",
    commit: "6cac82c",
    contributors: [CONTRIBUTORS.chatan, CONTRIBUTORS.pgthegod],
    changes: [
      {
        kind: "added",
        text: {
          th: "ฮับโจทย์แนะนำ 10 ข้อหลัก (/recommended) พร้อมบทวิเคราะห์จุดสำคัญและสถิติจริงจาก iJudge (โดย @Jesselpetry)",
          en: "Recommended problems hub (/recommended) with 10 core pattern problems and scraped iJudge stats (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบ Client-Side Python Grader ตรวจโค้ดในเบราว์เซอร์ 100% ด้วย WebAssembly (Pyodide in Web Worker) (โดย @Jesselpetry)",
          en: "Client-side Python grader running in Web Worker via WebAssembly Pyodide (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบ Technique Quiz Active-Recall 60 ข้อ พร้อมคำอธิบาย 2 ภาษา (โดย @Jesselpetry)",
          en: "Active-recall technique quiz bank with 60 questions and bilingual explanations (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "หน้าจอ Splitter Panel Workspace ลากปรับขนาดได้ พร้อม Foldable Expected I/O และ Diff View (โดย @Jesselpetry)",
          en: "Resizable splitter panel workspace with foldable test cases and expected I/O diff view (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบตรวจสอบสไตล์โค้ด PEP-8 & PSCP Rules และคีย์ลัดสั่งรันโค้ดทันที (โดย @Jesselpetry)",
          en: "PEP-8 and PSCP rule style checker with Cmd+Enter keyboard shortcut execution (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ยกระดับ UI มือถือเต็มรูปแบบ แท็บปรับตามความกว้างจอ และตัวแปร CSS สำหรับ Split Layout (โดย @Jesselpetry)",
          en: "Polished mobile responsiveness with adaptive tabs and fluid responsive CSS split variables (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "แก้ไขการ Hydrate ข้อมูล Primitive String ใน useDraft ป้องกันข้อผิดพลาด [object Object] (โดย @Jesselpetry)",
          en: "Fixed useDraft primitive string hydration issue preventing [object Object] serialization (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.4.2",
    date: "2026-08-13",
    commit: "de8ce4b",
    contributors: [CONTRIBUTORS.pgthegod, CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "หน้า Landing Page /pro สำหรับ PG IJUDGE · VS Code Extension แนะนำส่วนขยายส่งโค้ดตรงเข้า iJudge, รันเทสต์ในเครื่อง, เทสต์เคสซ่อน, ทำงานออฟไลน์ และขอรับ License Key ผ่าน IG @pgthegod_x (โดย @PGTHEGOD)",
          en: "PG IJUDGE VS Code Extension landing page (/pro) showcasing direct submissions, local sample runner, hidden test cases, and license requests via IG @pgthegod_x (by @PGTHEGOD)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ผูก Metadata SEO และโครงสร้างเส้นทางสำหรับส่วนขยายเครื่องมือช่วยเขียนโค้ด (โดย @PGTHEGOD)",
          en: "Integrated SEO metadata, Open Graph cards, and top-level route routing for PG IJUDGE (by @PGTHEGOD)",
        },
      },
    ],
  },
  {
    version: "0.4.1",
    date: "2026-07-31",
    commit: "22c4528",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "แบนเนอร์ประกาศเตรียมตัวสอบสัมภาษณ์โค้ด (Code Interview) (โดย @Jesselpetry)",
          en: "Announcement banner for upcoming PSCP Code Interview (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "เพิ่มชุดโจทย์ OJ Week 4 และ Week 5 (รหัส 3101–3116) พร้อมตรวจสถานะซิงก์ (โดย @Jesselpetry)",
          en: "Added OJ problems for Week 4 and Week 5 (ids 3101-3116) with sync verification (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "แผงพรีวิวไฟล์เลื่อนไปยังไฟล์ที่รอ Push อัตโนมัติ (Auto-scroll target preview) (โดย @Jesselpetry)",
          en: "Auto-scrolled target preview panel to pending unpushed file (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.4.0",
    date: "2026-07-21",
    commit: "0f7b7ce",
    contributors: [CONTRIBUTORS.meaookung, CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ระบบเชื่อมต่อ GitHub OAuth และ Push ไฟล์ submission.md / ai_reflection.md เข้า Repository โดยตรง (โดย @Meaookung144)",
          en: "Direct edit submission and push to GitHub repository via OAuth integration (by @Meaookung144)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ตัวแก้ไขไฟล์ออนไลน์ (/repo) ตรวจทานและแก้ไขโค้ดใน Repo ก่อนกด Push (โดย @Meaookung144)",
          en: "Online repository file viewer and editor before committing to GitHub (by @Meaookung144)",
        },
      },
      {
        kind: "added",
        text: {
          th: "หน้าประวัติเวอร์ชันและผู้ร่วมพัฒนา (/version) พร้อม Changelog workflow (โดย @Jesselpetry)",
          en: "Version history page (/version) and standardized changelog release workflow (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุง Navbar รองรับ Mobile Responsive พร้อมเมนู Hamburger และ Contributor Avatars (โดย @Jesselpetry)",
          en: "Mobile-responsive navbar with hamburger drawer and contributor avatar showcases (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "ปรับปรุงการทำงานของ Folder Component ในหน้าจัดการ Repo (โดย @Meaookung144)",
          en: "Fixed folder tree component rendering in repository explorer (by @Meaookung144)",
        },
      },
    ],
  },
  {
    version: "0.3.0",
    date: "2026-07-20",
    commit: "e2f4b32",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ระบบสลับธีม Light / Dark Mode พร้อมปุ่ม Toggle แอนิเมชันนุ่มนวล (โดย @Jesselpetry)",
          en: "Theme system (light/dark) with animated toggle button (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.2.0",
    date: "2026-07-18",
    commit: "9f653a5",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ประกาศเปิดโจทย์ Week 3 (โดย @Jesselpetry)",
          en: "Announced Week 3 problems opening (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุงการจัดเรียงโจทย์และเพิ่มคีย์ลัดประจำสัปดาห์ lib/shortcuts.ts (โดย @Jesselpetry)",
          en: "Updated problem sorting and weekly shortcuts in lib/shortcuts.ts (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "อัปเดตข้อมูลโจทย์ใน data/oj_problems.json (โดย @Jesselpetry)",
          en: "Refreshed problem list in data/oj_problems.json (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.1.1",
    date: "2026-07-13",
    commit: "1c1136f",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "changed",
        text: {
          th: "บังคับยืนยันว่าอ่านเงื่อนไขและแนวปฏิบัติ AI ของวิชาก่อนดาวน์โหลดไฟล์ ป้องกันการส่งงานโดยไม่อ่านกติกา (โดย @Jesselpetry)",
          en: "Gate downloads behind read confirmation to ensure students review AI guidelines first (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "แก้ไข Path การสร้างไฟล์ของโจทย์ Week 2 (โดย @Jesselpetry)",
          en: "Fixed file generation path for Week 2 problems (by @Jesselpetry)",
        },
      },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-07-12",
    commit: "c288176",
    contributors: [CONTRIBUTORS.chatan],
    changes: [
      {
        kind: "added",
        text: {
          th: "ระบบสร้าง submission.md และ ai_reflection.md สำหรับวิชา PSCP ทีละขั้นตอน (Wizard) (โดย @Jesselpetry)",
          en: "Step-by-step wizard for generating submission.md and ai_reflection.md for PSCP (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "รายการโจทย์พร้อมระดับความยาก วันหมดเขต และแท็บกรองรายสัปดาห์ (โดย @Jesselpetry)",
          en: "Problem registry with difficulty, deadlines, and weekly filter tabs (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "หน้า /library อ่านเอกสารแนวปฏิบัติการใช้ AI ของวิชา PSCP (โดย @Jesselpetry)",
          en: "/library page for reading the official AI Guidelines for PSCP (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "หน้า /history จัดเก็บประวัติไฟล์ที่เคยสร้างไว้ในเครื่อง (โดย @Jesselpetry)",
          en: "/history page storing previously generated files locally (by @Jesselpetry)",
        },
      },
      {
        kind: "added",
        text: {
          th: "ระบบบันทึกแบบร่างอัตโนมัติแยกตามโจทย์ และหน้า Splash Screen (โดย @Jesselpetry)",
          en: "Auto-saved drafts per problem, plus a welcoming splash screen (by @Jesselpetry)",
        },
      },
      {
        kind: "changed",
        text: {
          th: "ปรับปรุงสีทั่วทั้งเว็บไซต์ให้ผ่านมาตรฐานความคมชัด WCAG AA (โดย @Jesselpetry)",
          en: "Adjusted site-wide color contrast to comply with WCAG AA accessibility standards (by @Jesselpetry)",
        },
      },
      {
        kind: "fixed",
        text: {
          th: "ปรับแก้ไอคอน Instagram และ case ของข้อความบางจุด (โดย @Jesselpetry)",
          en: "Fixed Instagram icon rendering and casing in multiple headings (by @Jesselpetry)",
        },
      },
    ],
  },
];

/** Get the latest stable release or current version */
export function getCurrentVersion(): VersionEntry {
  return CHANGELOG[0];
}
