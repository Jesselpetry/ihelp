"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { CourseCodeBadge } from "@/components/grades/course-code-badge";
import { cn } from "@/lib/utils";
import { t, useLocale, type LText } from "@/lib/i18n";
import { courseHref, resolveCourse } from "@/lib/courses/catalog";
import { getCourseSectionMeetingTimeline } from "@/lib/schedule/ics-export";
import { formatRoom } from "@/lib/schedule/rooms";
import type {
  SectionEntry,
  SectionType,
  TimetableCourse,
  UserScheduleSelection,
} from "@/lib/schedule/types";

const L = {
  yourSections: { th: "Section ที่เลือก", en: "Your sections" },
  exams: { th: "วันสอบ", en: "Exams" },
  midterm: { th: "กลางภาค", en: "Midterm" },
  final: { th: "ปลายภาค", en: "Final" },
  selfArranged: { th: "ผู้สอนจัดสอบเอง", en: "Arranged by the instructor" },
  meetings: { th: "วันเรียนทั้งเทอม", en: "Class dates this term" },
  sessions: { th: "คาบ", en: "sessions" },
  holiday: { th: "วันหยุด", en: "Holiday" },
  midtermWeek: { th: "สัปดาห์สอบกลางภาค", en: "Midterm week" },
  room: { th: "ห้อง", en: "Room" },
  instructors: { th: "ผู้สอน", en: "Instructors" },
  seats: { th: "ที่นั่ง", en: "Seats" },
  credits: { th: "หน่วยกิต", en: "Credits" },
  courseHub: { th: "ไปหน้ารายวิชา", en: "Open course hub" },
  notPicked: { th: "ยังไม่ได้เลือก", en: "Not picked" },
} satisfies Record<string, LText>;

const TYPE_LABEL: Record<SectionType, LText> = {
  ทฤษฎี: { th: "ทฤษฎี", en: "Lecture" },
  ปฏิบัติ: { th: "ปฏิบัติ", en: "Lab" },
};

const DAY_LABEL: Record<string, LText> = {
  จันทร์: { th: "จันทร์", en: "Monday" },
  อังคาร: { th: "อังคาร", en: "Tuesday" },
  พุธ: { th: "พุธ", en: "Wednesday" },
  พฤหัสบดี: { th: "พฤหัสบดี", en: "Thursday" },
  ศุกร์: { th: "ศุกร์", en: "Friday" },
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-2 py-1.5 text-xs">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-foreground">{children}</dd>
    </div>
  );
}

function SectionBlock({ sec }: { sec: SectionEntry }) {
  const { locale } = useLocale();
  const ts = sec.timeSlot;
  return (
    <dl className="divide-y divide-border">
      <Row label={t(TYPE_LABEL[sec.type], locale)}>
        <span className="font-semibold">Sec {sec.section}</span>
        <span className="text-muted-foreground">
          {" · "}
          {t(DAY_LABEL[ts.day] ?? { th: ts.day }, locale)} {ts.timeStr}
        </span>
      </Row>
      <Row label={t(L.room, locale)}>
        {(() => {
          const where = formatRoom(ts.room, ts.building);
          return (
            <>
              <span className="font-semibold">{where.room}</span>
              <span className="text-muted-foreground">
                {" · "}
                {t(where.building.fullName, locale)}
                {where.floor !== null && ` ${locale === "th" ? "ชั้น" : "floor"} ${where.floor}`}
              </span>
            </>
          );
        })()}
      </Row>
      <Row label={t(L.instructors, locale)}>
        <ul className="space-y-0.5">
          {sec.instructors.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </Row>
      <Row label={t(L.seats, locale)}>
        <span className="tabular-nums">
          {sec.seats.used}/{sec.seats.total}
        </span>
      </Row>
    </dl>
  );
}

export function CourseDetailDrawer({
  course,
  selection,
  initialType = "ทฤษฎี",
  onOpenChange,
}: {
  course: TimetableCourse | null;
  selection: UserScheduleSelection;
  initialType?: SectionType;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(course)} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "top-0 right-0 left-auto h-dvh max-h-dvh w-full max-w-full translate-x-0 translate-y-0 content-start gap-0 overflow-y-auto rounded-none p-0 ring-0 sm:max-w-md",
          "border-l border-border",
          "data-open:zoom-in-100 data-closed:zoom-out-100 data-open:slide-in-from-right data-closed:slide-out-to-right",
        )}
      >
        {course && (
          <DrawerBody
            key={`${course.code}-${initialType}`}
            course={course}
            selection={selection}
            initialType={initialType}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DrawerBody({
  course,
  selection,
  initialType,
}: {
  course: TimetableCourse;
  selection: UserScheduleSelection;
  initialType: SectionType;
}) {
  const { locale } = useLocale();
  const theorySec = course.sections.find(
    (s) => s.type === "ทฤษฎี" && s.section === selection.theory[course.code],
  );
  const labSec = course.hasLab
    ? course.sections.find(
        (s) => s.type === "ปฏิบัติ" && s.section === selection.lab[course.code],
      )
    : undefined;

  const picked = [theorySec, labSec].filter(Boolean) as SectionEntry[];
  const [timelineType, setTimelineType] = useState<SectionType>(
    initialType === "ปฏิบัติ" && labSec ? "ปฏิบัติ" : "ทฤษฎี",
  );
  const timelineSec = timelineType === "ปฏิบัติ" ? labSec : theorySec;
  const timeline = timelineSec ? getCourseSectionMeetingTimeline(timelineSec) : [];
  const sessionCount = timeline.filter((m) => m.type === "class").length;

  const hubCourse = resolveCourse(course.code);
  const hubHref = hubCourse ? courseHref(hubCourse) : null;

  return (
    <div className="flex min-h-full flex-col">
      {/* Header */}
      <div className="space-y-2 border-b border-border p-5 pr-12">
        <div className="flex items-center gap-2">
          <CourseCodeBadge code={course.abbr || course.code} />
          <span className="text-xs text-muted-foreground">
            {course.code}
          </span>
        </div>
        <DialogTitle className="text-base leading-snug font-semibold">
          {locale === "th" ? course.nameTh : course.nameEn}
        </DialogTitle>
        <DialogDescription className="text-xs">
          {locale === "th" ? course.nameEn : course.nameTh} ·{" "}
          {t(L.credits, locale)} {course.credits}
        </DialogDescription>
        {hubHref && (
          <Link
            href={hubHref}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            {t(L.courseHub, locale)}
            <ArrowUpRight className="size-3.5" />
          </Link>
        )}
      </div>

      {/* Picked sections */}
      <section className="space-y-2 border-b border-border p-5">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {t(L.yourSections, locale)}
        </h3>
        {picked.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t(L.notPicked, locale)}</p>
        ) : (
          <div className="space-y-3">
            {picked.map((sec) => (
              <SectionBlock key={`${sec.type}-${sec.section}`} sec={sec} />
            ))}
          </div>
        )}
      </section>

      {/* Exams */}
      <section className="space-y-2 border-b border-border p-5">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {t(L.exams, locale)}
        </h3>
        <dl className="divide-y divide-border">
          {(
            [
              [L.midterm, course.midterm],
              [L.final, course.final],
            ] as const
          ).map(([label, examInfo]) => (
            <Row key={label.en} label={t(label, locale)}>
              {examInfo.isSelfArranged ? (
                <span className="text-muted-foreground">
                  {t(L.selfArranged, locale)}
                </span>
              ) : (
                <>
                  {examInfo.date}{" "}
                  <span className="tabular-nums text-muted-foreground">
                    {examInfo.time}
                  </span>
                </>
              )}
            </Row>
          ))}
        </dl>
      </section>

      {/* Meeting timeline */}
      {timelineSec && (
        <section className="space-y-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t(L.meetings, locale)}{" "}
              <span className="normal-case tabular-nums">
                ({sessionCount} {t(L.sessions, locale)})
              </span>
            </h3>
            {labSec && theorySec && (
              <div className="flex rounded-md border border-border p-0.5 text-[11px]">
                {(["ทฤษฎี", "ปฏิบัติ"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTimelineType(type)}
                    className={cn(
                      "cursor-pointer rounded px-2 py-0.5 transition-colors",
                      timelineType === type
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {t(TYPE_LABEL[type], locale)}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ol className="divide-y divide-border rounded-lg border border-border">
            {timeline.map((m) => (
              <li
                key={m.dateIso}
                className={cn(
                  "grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-2 px-3 py-1.5 text-xs",
                  m.type !== "class" && "bg-muted/30 text-muted-foreground",
                )}
              >
                <span className="tabular-nums text-muted-foreground">
                  {m.type === "class" ? m.sessionNumber : "–"}
                </span>
                <span className="truncate">{m.dateTh}</span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {m.type === "class"
                    ? m.timeStr
                    : m.type === "midterm_break"
                      ? t(L.midtermWeek, locale)
                      : locale === "th"
                        ? m.note.replace(/^วันหยุดราชการ: /, "").replace(/ \(งดการเรียนการสอน\)$/, "")
                        : t(L.holiday, locale)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
