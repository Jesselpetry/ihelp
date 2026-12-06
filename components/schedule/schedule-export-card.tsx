"use client";

import { useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileCode2,
  FileSpreadsheet,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { t, useLocale, type LText } from "@/lib/i18n";
import {
  exportScheduleAsCsv,
  exportScheduleAsJson,
} from "@/lib/schedule/y1s2-data";
import { exportScheduleAsIcs } from "@/lib/schedule/ics-export";
import type {
  SemesterTermInfo,
  TimetableCourse,
  UserScheduleSelection,
} from "@/lib/schedule/types";

type Format = "ics" | "csv" | "json";

const FORMATS: {
  id: Format;
  icon: LucideIcon;
  name: LText;
  hint: LText;
  mime: string;
}[] = [
  {
    id: "ics",
    icon: CalendarDays,
    name: { th: "ปฏิทิน", en: "Calendar" },
    hint: { th: "Apple · Google · Outlook", en: "Apple · Google · Outlook" },
    mime: "text/calendar;charset=utf-8",
  },
  {
    id: "csv",
    icon: FileSpreadsheet,
    name: { th: "ตาราง", en: "Spreadsheet" },
    hint: { th: "Excel · Google Sheets", en: "Excel · Google Sheets" },
    mime: "text/csv;charset=utf-8",
  },
  {
    id: "json",
    icon: FileCode2,
    name: { th: "ข้อมูล", en: "Data" },
    hint: { th: "สำหรับนักพัฒนา", en: "For developers" },
    mime: "application/json",
  },
];

const L = {
  description: {
    th: "ส่งออกตารางตาม section ที่เลือกอยู่ตอนนี้",
    en: "Exports the sections you have picked right now.",
  },
  icsNote: {
    th: "ตัดวันหยุดราชการและสัปดาห์สอบกลางภาคออกแล้ว แจ้งเตือนก่อนเรียน 15 นาที และก่อนสอบ 1 วัน",
    en: "Public holidays and midterm week are left out. Reminders 15 minutes before class and 1 day before exams.",
  },
  csvNote: {
    th: "หนึ่งแถวต่อหนึ่ง section — วัน เวลา ห้อง อาคาร และผู้สอน",
    en: "One row per section — day, time, room, building and instructors.",
  },
  jsonNote: {
    th: "รายวิชา หน่วยกิต สถิติเวลาเรียน และรายการเวลาชน",
    en: "Courses, credits, schedule stats and clashes.",
  },
  classes: { th: "คาบเรียน", en: "classes" },
  exams: { th: "วันสอบ", en: "exams" },
  holidays: { th: "วันหยุด", en: "holidays" },
  rows: { th: "แถว", en: "rows" },
  courses: { th: "รายวิชา", en: "courses" },
  preview: { th: "ดูตัวอย่างไฟล์", en: "Preview file" },
  hidePreview: { th: "ซ่อนตัวอย่าง", en: "Hide preview" },
  copy: { th: "คัดลอก", en: "Copy" },
  copied: { th: "คัดลอกแล้ว", en: "Copied" },
  download: { th: "ดาวน์โหลด", en: "Download" },
} satisfies Record<string, LText>;

function formatSize(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}

function icsSummaries(ics: string): string[] {
  return ics
    .split(/\r?\n/)
    .filter((line) => line.startsWith("SUMMARY:"))
    .map((line) => line.slice("SUMMARY:".length));
}

export function ScheduleExportCard({
  selection,
  courses,
  termInfo,
}: {
  selection: UserScheduleSelection;
  courses?: TimetableCourse[];
  termInfo?: SemesterTermInfo;
}) {
  const { locale } = useLocale();
  const [format, setFormat] = useState<Format>("ics");
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const content =
    format === "ics"
      ? exportScheduleAsIcs(selection, courses, termInfo)
      : format === "json"
        ? exportScheduleAsJson(selection, courses, termInfo)
        : exportScheduleAsCsv(selection, courses);

  const termSuffix = termInfo
    ? `${termInfo.academicYear}-${termInfo.semester}`
    : "2569-2";
  const fileName = `ihelp-timetable-${termSuffix}.${format}`;
  const size = new TextEncoder().encode(content).length;

  const stats: { value: number; label: LText }[] = (() => {
    if (format === "ics") {
      const summaries = icsSummaries(content);
      const holidays = summaries.filter((s) => s.startsWith("วันหยุดราชการ")).length;
      const exams = summaries.filter(
        (s) => s.startsWith("สอบกลางภาค:") || s.startsWith("สอบไล่ประจำภาค:"),
      ).length;
      const classes = summaries.filter(
        (s) => !s.startsWith("วันหยุดราชการ") && !s.startsWith("สอบ") && !s.startsWith("สัปดาห์สอบ"),
      ).length;
      return [
        { value: classes, label: L.classes },
        { value: exams, label: L.exams },
        { value: holidays, label: L.holidays },
      ];
    }
    if (format === "csv") {
      return [{ value: Math.max(0, content.trim().split("\n").length - 1), label: L.rows }];
    }
    try {
      const parsed = JSON.parse(content) as { registeredClasses?: { courseCode?: string }[] };
      const codes = new Set((parsed.registeredClasses ?? []).map((c) => c.courseCode));
      return [{ value: codes.size, label: L.courses }];
    } catch {
      return [];
    }
  })();

  const note = format === "ics" ? L.icsNote : format === "csv" ? L.csvNote : L.jsonNote;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: nothing to do
    }
  }

  function handleDownload() {
    const active = FORMATS.find((f) => f.id === format)!;
    const url = URL.createObjectURL(new Blob([content], { type: active.mime }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{t(L.description, locale)}</p>

      {/* Format picker */}
      <div role="radiogroup" className="grid grid-cols-3 gap-2">
        {FORMATS.map((f) => {
          const Icon = f.icon;
          const active = f.id === format;
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setFormat(f.id);
                setCopied(false);
              }}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col items-start gap-1 rounded-xl border px-3 py-2.5 text-left transition-colors",
                active
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40",
              )}
            >
              <span className="flex items-center gap-1.5">
                <Icon
                  className={cn(
                    "size-4",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                />
                <span className="text-sm font-semibold text-foreground">
                  {t(f.name, locale)}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  .{f.id}
                </span>
              </span>
              <span className="hidden truncate text-[11px] text-muted-foreground sm:block">
                {t(f.hint, locale)}
              </span>
            </button>
          );
        })}
      </div>

      {/* What the file holds */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-border px-3 py-2.5">
        <div className="min-w-0 space-y-0.5">
          <p className="flex flex-wrap items-baseline gap-x-3 text-xs text-foreground">
            {stats.map((s) => (
              <span key={s.label.th}>
                <span className="text-sm font-semibold tabular-nums">{s.value}</span>{" "}
                <span className="text-muted-foreground">{t(s.label, locale)}</span>
              </span>
            ))}
          </p>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {t(note, locale)}
          </p>
        </div>
        <p className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
          {fileName} · {formatSize(size)}
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          size="xs"
          variant="ghost"
          aria-expanded={showPreview}
          onClick={() => setShowPreview((v) => !v)}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          <ChevronDown
            className={cn("size-3.5 transition-transform", showPreview && "rotate-180")}
          />
          {t(showPreview ? L.hidePreview : L.preview, locale)}
        </Button>
        <div className="flex items-center gap-1.5">
          <Button type="button" size="sm" variant="outline" onClick={() => void handleCopy()}>
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {t(copied ? L.copied : L.copy, locale)}
          </Button>
          <Button type="button" size="sm" onClick={handleDownload}>
            <Download className="size-3.5" />
            {t(L.download, locale)}
          </Button>
        </div>
      </div>

      {/* Rendered only on demand: the .ics carries a DTSTAMP of "now", which
          would differ between the server render and hydration. */}
      {showPreview && (
        <pre className="max-h-64 overflow-auto rounded-xl border border-border bg-muted/30 p-3 font-mono text-[11px] leading-relaxed text-foreground">
          {content}
        </pre>
      )}
    </div>
  );
}
