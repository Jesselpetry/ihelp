"use client";

import { useRef, useState } from "react";
import { Check, ImageDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { t, useLocale, type LText } from "@/lib/i18n";
import type { DayOfWeek } from "@/lib/schedule/types";
import {
  DAYS_OF_WEEK,
  type ScheduledClassSlot,
} from "@/lib/schedule/y1s2-data";

/**
 * Weekly timetable on a fixed grid.
 *
 * Every hour column is the same width and every day row the same height, no
 * matter how long a class runs; a class covers as many 30-minute tracks as it
 * lasts. The hour range follows the data: earliest start to latest end
 * (rounded out to whole hours), so a term with an 08:00 or 17:00 class grows
 * the grid without anyone editing this file.
 */

const HOUR_WIDTH = 88; // px per hour → 44 px per 30-minute track
const ROW_HEIGHT = 84; // px per day row
const DAY_COL_WIDTH = 64; // px
const HEADER_HEIGHT = 32; // px
const LUNCH_HOUR = 12;

const DAY_LABEL: Record<DayOfWeek, LText> = {
  จันทร์: { th: "จ.", en: "Mon" },
  อังคาร: { th: "อ.", en: "Tue" },
  พุธ: { th: "พ.", en: "Wed" },
  พฤหัสบดี: { th: "พฤ.", en: "Thu" },
  ศุกร์: { th: "ศ.", en: "Fri" },
};

const TYPE_LABEL: Record<ScheduledClassSlot["type"], LText> = {
  ทฤษฎี: { th: "ทฤษฎี", en: "Lecture" },
  ปฏิบัติ: { th: "ปฏิบัติ", en: "Lab" },
};

const L = {
  empty: {
    th: "ยังไม่ได้เลือก section — เลือกด้านบนหรือนำเข้าจากสำนักทะเบียน",
    en: "No sections picked yet — pick them above or import from the registrar.",
  },
  savePng: { th: "บันทึกเป็นรูป", en: "Save as image" },
  saving: { th: "กำลังบันทึก…", en: "Saving…" },
  saved: { th: "บันทึกแล้ว", en: "Saved" },
  lunch: { th: "พัก", en: "Break" },
  clash: { th: "เวลาชน", en: "Clash" },
  gridLabel: { th: "ตารางเรียนรายสัปดาห์", en: "Weekly timetable" },
} satisfies Record<string, LText>;

function minutes(h: number, m: number): number {
  return h * 60 + m;
}

export function getGridHourRange(slots: ScheduledClassSlot[]): {
  startHour: number;
  endHour: number;
} {
  if (slots.length === 0) return { startHour: 9, endHour: 16 };
  const start = Math.min(...slots.map((s) => s.startHour));
  const end = Math.max(
    ...slots.map((s) => (s.endMinute > 0 ? s.endHour + 1 : s.endHour)),
  );
  return { startHour: start, endHour: Math.max(end, start + 1) };
}

function slotKey(s: ScheduledClassSlot): string {
  return `${s.courseCode}-${s.type}-${s.section}`;
}

export function TimetableGrid({
  slots,
  onSelectSlot,
  activeCourseCode,
  fileName = "ihelp-timetable.png",
}: {
  slots: ScheduledClassSlot[];
  onSelectSlot?: (slot: ScheduledClassSlot) => void;
  activeCourseCode?: string | null;
  fileName?: string;
}) {
  const { locale } = useLocale();
  const gridRef = useRef<HTMLDivElement>(null);
  const [exportState, setExportState] = useState<"idle" | "saving" | "saved">(
    "idle",
  );

  const { startHour, endHour } = getGridHourRange(slots);
  const hours = Array.from(
    { length: endHour - startHour },
    (_, i) => startHour + i,
  );
  const tracks = hours.length * 2;
  const gridWidth = DAY_COL_WIDTH + hours.length * HOUR_WIDTH;

  // Slots that overlap another slot on the same day get a clash marker.
  const clashing = new Set<string>();
  for (const a of slots) {
    for (const b of slots) {
      if (a === b || a.day !== b.day) continue;
      const overlap =
        Math.max(minutes(a.startHour, a.startMinute), minutes(b.startHour, b.startMinute)) <
        Math.min(minutes(a.endHour, a.endMinute), minutes(b.endHour, b.endMinute));
      if (overlap) clashing.add(slotKey(a));
    }
  }

  async function handleSavePng() {
    if (!gridRef.current || exportState === "saving") return;
    setExportState("saving");
    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(gridRef.current, {
        scale: 2,
        backgroundColor: getComputedStyle(document.body).backgroundColor || "#141416",
        width: gridRef.current.scrollWidth,
        windowWidth: gridRef.current.scrollWidth,
      });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = fileName;
      a.click();
      setExportState("saved");
      setTimeout(() => setExportState("idle"), 2000);
    } catch {
      setExportState("idle");
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <Button
          type="button"
          size="xs"
          variant="ghost"
          onClick={handleSavePng}
          disabled={exportState === "saving" || slots.length === 0}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          {exportState === "saved" ? (
            <Check className="size-3.5" />
          ) : (
            <ImageDown className="size-3.5" />
          )}
          {t(
            exportState === "saving"
              ? L.saving
              : exportState === "saved"
                ? L.saved
                : L.savePng,
            locale,
          )}
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <div
          ref={gridRef}
          role="grid"
          aria-label={t(L.gridLabel, locale)}
          className="relative grid bg-card text-xs"
          style={{
            width: gridWidth,
            minWidth: "100%",
            gridTemplateColumns: `${DAY_COL_WIDTH}px repeat(${tracks}, minmax(${HOUR_WIDTH / 2}px, 1fr))`,
            gridTemplateRows: `${HEADER_HEIGHT}px repeat(${DAYS_OF_WEEK.length}, ${ROW_HEIGHT}px)`,
          }}
        >
          {/* Corner */}
          <div
            className="sticky left-0 z-20 border-r border-b border-border bg-card"
            style={{ gridColumn: 1, gridRow: 1 }}
          />

          {/* Hour header */}
          {hours.map((h, i) => (
            <div
              key={`h-${h}`}
              role="columnheader"
              className={cn(
                "flex items-center border-b border-border px-2 text-[11px] tabular-nums text-muted-foreground",
                i > 0 && "border-l",
                h === LUNCH_HOUR && "bg-muted/30",
              )}
              style={{ gridColumn: `${2 + i * 2} / span 2`, gridRow: 1 }}
            >
              {String(h).padStart(2, "0")}:00
              {h === LUNCH_HOUR && (
                <span className="ml-auto text-[10px] text-muted-foreground/70">
                  {t(L.lunch, locale)}
                </span>
              )}
            </div>
          ))}

          {/* Day rows: label + empty hour cells */}
          {DAYS_OF_WEEK.map((day, d) => (
            <div key={`row-${day}`} role="row" className="contents">
              <div
                role="rowheader"
                className={cn(
                  "sticky left-0 z-20 flex items-center justify-center border-r border-border bg-card text-xs font-semibold text-foreground",
                  d > 0 && "border-t",
                )}
                style={{ gridColumn: 1, gridRow: d + 2 }}
              >
                {t(DAY_LABEL[day], locale)}
              </div>
              {hours.map((h, i) => (
                <div
                  key={`cell-${day}-${h}`}
                  aria-hidden
                  className={cn(
                    "border-border",
                    d > 0 && "border-t",
                    i > 0 && "border-l",
                    h === LUNCH_HOUR && "bg-muted/30",
                  )}
                  style={{ gridColumn: `${2 + i * 2} / span 2`, gridRow: d + 2 }}
                />
              ))}
            </div>
          ))}

          {/* Class blocks */}
          {slots.map((s) => {
            const row = DAYS_OF_WEEK.indexOf(s.day) + 2;
            if (row < 2) return null;
            const startTrack =
              (minutes(s.startHour, s.startMinute) - startHour * 60) / 30;
            const span = Math.max(
              1,
              (minutes(s.endHour, s.endMinute) - minutes(s.startHour, s.startMinute)) / 30,
            );
            const key = slotKey(s);
            const isClash = clashing.has(key);
            const isActive = activeCourseCode === s.courseCode;
            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                onClick={() => onSelectSlot?.(s)}
                aria-label={`${s.abbr || s.courseCode} ${t(TYPE_LABEL[s.type], locale)} sec ${s.section}, ${s.timeStr}, ${s.room}`}
                className={cn(
                  "z-10 m-1 flex min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-lg border bg-background px-2 py-1.5 text-left transition-colors",
                  "border-border hover:border-primary/60 focus-visible:border-primary focus-visible:outline-none",
                  isActive && "border-primary",
                  isClash && "border-destructive/70",
                )}
                style={{
                  gridColumn: `${2 + Math.round(startTrack)} / span ${Math.round(span)}`,
                  gridRow: row,
                }}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-[12px] font-bold text-foreground">
                    {s.abbr || s.courseCode}
                  </span>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {t(TYPE_LABEL[s.type], locale)} · {s.section}
                  </span>
                  {isClash && (
                    <span className="ml-auto shrink-0 text-[10px] font-semibold text-destructive">
                      {t(L.clash, locale)}
                    </span>
                  )}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {locale === "th" ? s.courseNameTh : s.courseNameEn}
                </span>
                <span className="flex min-w-0 items-center justify-between gap-2 text-[10px] tabular-nums text-muted-foreground">
                  <span className="truncate">{s.timeStr}</span>
                  <span className="truncate">{s.room}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {slots.length === 0 && (
        <p className="text-xs text-muted-foreground">{t(L.empty, locale)}</p>
      )}
    </div>
  );
}
