"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ItKmitlLogoSvg } from "@/components/it-kmitl-badge";
import { IHELP_GRADIENT_CSS } from "@/lib/courses/course-theme";
import { cn } from "@/lib/utils";
import { t, useLocale, type LText } from "@/lib/i18n";
import {
  DAYS_OF_WEEK,
  type ScheduledClassSlot,
} from "@/lib/schedule/y1s2-data";
import {
  DAY_LABEL_SHORT,
  DAY_TONE,
  compactTime,
  courseTitle,
  courseTitleLines,
  sectionLabel,
  slotPlace,
  findClashingSlots,
  getGridHourRange,
  hourLabel,
  placeSlot,
  slotDurationHours,
  slotKey,
} from "./timetable-layout";
import type { PosterPerson } from "./timetable-poster";

/**
 * Weekly timetable on a fixed grid.
 *
 * Every hour column is the same width and every day row the same height, no
 * matter how long a class runs; a class covers as many 30-minute tracks as it
 * lasts. The hour range follows the data (see `getGridHourRange`), so a term
 * with an 08:00 or 17:00 class grows the grid without anyone editing this file.
 * The printable/downloadable version is `timetable-poster.tsx`.
 */

const HOUR_WIDTH = 88; // px per hour → 44 px per 30-minute track
const ROW_HEIGHT = 96; // px per day row
const DAY_COL_WIDTH = 56; // px
const HEADER_HEIGHT = 32; // px

const L = {
  empty: {
    th: "ยังไม่ได้เลือก section — เลือกด้านล่างหรือนำเข้าจากสำนักทะเบียน",
    en: "No sections picked yet — pick them below or import from the registrar.",
  },
  clash: { th: "เวลาชน", en: "Clash" },
  gridLabel: { th: "ตารางเรียนรายสัปดาห์", en: "Weekly timetable" },
  title: { th: "ตารางเรียน", en: "Timetable" },
} satisfies Record<string, LText>;

/**
 * The gradient band on top of the grid — the same header the saved file
 * (`timetable-poster.tsx`) carries: title, term, and the student's badge.
 */
function TimetableBand({
  termLine,
  person,
}: {
  termLine: string;
  person: PosterPerson | null;
}) {
  const { locale } = useLocale();
  const showBadge = Boolean(person && (person.name || person.studentId));
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 text-white"
      style={{ background: IHELP_GRADIENT_CSS }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <ItKmitlLogoSvg monochrome="#ffffff" className="size-8" />
        <span aria-hidden className="h-8 w-px shrink-0 bg-white/25" />
        <div className="min-w-0">
          <div className="text-base leading-tight font-bold">{t(L.title, locale)}</div>
          <div className="truncate text-[11px] text-white/80">{termLine}</div>
        </div>
      </div>
      {showBadge && person && (
        <div className="flex min-w-0 max-w-full items-center gap-2 rounded-full bg-white py-1 pr-3.5 pl-1 text-slate-900">
          {(person.avatarUrl || person.initial) && (
            <Avatar className="size-7 shrink-0">
              {person.avatarUrl && (
                <AvatarImage src={person.avatarUrl} alt="" className="object-cover" />
              )}
              <AvatarFallback className="bg-slate-100 text-[11px] font-bold text-slate-700">
                {person.initial}
              </AvatarFallback>
            </Avatar>
          )}
          <div className={cn("min-w-0 leading-tight", !(person.avatarUrl || person.initial) && "pl-2.5")}>
            {person.name && (
              <div className="truncate text-xs font-semibold">{person.name}</div>
            )}
            {person.studentId && (
              <div className="text-[10px] text-slate-500 tabular-nums">{person.studentId}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function TimetableGrid({
  slots,
  onSelectSlot,
  activeCourseCode,
  header,
}: {
  slots: ScheduledClassSlot[];
  onSelectSlot?: (slot: ScheduledClassSlot) => void;
  activeCourseCode?: string | null;
  /** Gradient band on top: term line and the student badge. */
  header?: { termLine: string; person: PosterPerson | null };
}) {
  const { locale } = useLocale();
  const { startHour, hours } = getGridHourRange(slots);
  const clashing = findClashingSlots(slots);

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-border">
        {header && <TimetableBand termLine={header.termLine} person={header.person} />}
        <div className="overflow-x-auto">
          <div
            role="grid"
            aria-label={t(L.gridLabel, locale)}
            className="relative grid bg-card text-xs"
            style={{
              width: DAY_COL_WIDTH + hours.length * HOUR_WIDTH,
              minWidth: "100%",
              gridTemplateColumns: `${DAY_COL_WIDTH}px repeat(${hours.length * 2}, minmax(${HOUR_WIDTH / 2}px, 1fr))`,
              gridTemplateRows: `${HEADER_HEIGHT}px repeat(${DAYS_OF_WEEK.length}, ${ROW_HEIGHT}px)`,
            }}
          >
            <div
              className="sticky left-0 z-20 border-r border-b border-border bg-card"
              style={{ gridColumn: 1, gridRow: 1 }}
            />

            {hours.map((h, i) => (
              <div
                key={`h-${h}`}
                role="columnheader"
                className={cn(
                  "flex items-center border-b border-border px-2 text-[11px] tabular-nums text-muted-foreground",
                  i > 0 && "border-l",
                )}
                style={{ gridColumn: `${2 + i * 2} / span 2`, gridRow: 1 }}
              >
                {hourLabel(h)}
              </div>
            ))}

            {DAYS_OF_WEEK.map((day, d) => (
              <div key={`row-${day}`} role="row" className="contents">
                <div
                  role="rowheader"
                  className={cn(
                    "sticky left-0 z-20 flex items-center justify-center border-r border-border bg-card",
                    d > 0 && "border-t",
                  )}
                  style={{ gridColumn: 1, gridRow: d + 2 }}
                >
                  <span
                    className={cn(
                      "inline-flex min-w-8 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold",
                      DAY_TONE[day].className.label,
                    )}
                  >
                    {t(DAY_LABEL_SHORT[day], locale)}
                  </span>
                </div>
                {hours.map((h, i) => (
                  <div
                    key={`cell-${day}-${h}`}
                    aria-hidden
                    className={cn("border-border", d > 0 && "border-t", i > 0 && "border-l")}
                    style={{ gridColumn: `${2 + i * 2} / span 2`, gridRow: d + 2 }}
                  />
                ))}
              </div>
            ))}

            {slots.map((s) => {
              const place = placeSlot(s, startHour);
              if (!place) return null;
              const key = slotKey(s);
              const isClash = clashing.has(key);
              const isActive = activeCourseCode === s.courseCode;
              const name = courseTitle(s.courseCode, s.courseNameEn);
              const where = slotPlace(s);
              const [head, tail] = courseTitleLines(
                s.courseCode,
                s.courseNameEn,
                slotDurationHours(s),
              );
              return (
                <button
                  key={key}
                  type="button"
                  role="gridcell"
                  title={`${name} · ${s.courseNameTh}`}
                  onClick={() => onSelectSlot?.(s)}
                  aria-label={`${name}, ${s.type === "ปฏิบัติ" ? "Lab" : "Lecture"} sec ${s.section}, ${s.timeStr}, ${where.room} ${t(where.place, locale)}`}
                  className={cn(
                    "z-10 m-1 flex min-w-0 cursor-pointer flex-col gap-1 overflow-hidden rounded-lg border px-2.5 py-2 text-left transition-colors",
                    DAY_TONE[s.day].className.block,
                    "hover:border-primary/60 focus-visible:border-primary focus-visible:outline-none dark:hover:border-primary/60",
                    isActive && "border-primary dark:border-primary",
                    isClash && "border-destructive/70 dark:border-destructive/70",
                  )}
                  style={place}
                >
                  <span className="flex w-full min-w-0 flex-col text-[0.75rem] leading-[1.3]">
                    <span
                      className={cn(
                        "font-semibold tracking-[-0.01em] text-foreground",
                        tail ? "truncate" : "line-clamp-2 [text-wrap:balance]",
                      )}
                    >
                      {head}
                    </span>
                    {tail && (
                      <span className="truncate font-normal text-foreground/65">{tail}</span>
                    )}
                  </span>
                  <span className="mt-auto flex w-full min-w-0 flex-col gap-0.5">
                    <span className="flex w-full min-w-0 items-baseline gap-1.5 text-[10.5px] leading-tight">
                      <span className="shrink-0 font-semibold tracking-[-0.01em] text-foreground/85">
                        {where.room}
                      </span>
                      <span className="min-w-0 truncate font-normal text-muted-foreground">
                        {t(where.place, locale)}
                      </span>
                    </span>
                    <span className="flex w-full min-w-0 items-center justify-between gap-2 text-[10px] leading-tight tabular-nums text-muted-foreground/90">
                      <span className="min-w-0 truncate">{compactTime(s.timeStr)}</span>
                      <span
                        className={cn(
                          "shrink-0",
                          isClash && "font-semibold text-destructive",
                        )}
                      >
                        {isClash
                          ? t(L.clash, locale)
                          : sectionLabel(s)}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {slots.length === 0 && (
        <p className="text-xs text-muted-foreground">{t(L.empty, locale)}</p>
      )}
    </div>
  );
}
