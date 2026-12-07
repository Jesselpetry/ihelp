"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  BookOpenText,
  ChevronRight,
  CirclePlay,
  ListChecks,
  NotebookPen,
  PencilLine,
  Presentation,
  type LucideIcon,
} from "lucide-react";
import { SURFACE } from "@/components/course-hub-shared";
import { useLocale, t, type LText } from "@/lib/i18n";
import type { CourseWeekCardData } from "@/lib/courses/course-timeline-types";

export interface CourseWeekCardProps {
  week: CourseWeekCardData;
  libraryHref: string;
}

const L = {
  reader: { th: "บทเรียน", en: "Lesson" },
  slides: { th: "สไลด์", en: "Slides" },
  summary: { th: "สรุป", en: "Recap" },
  exercise: { th: "แบบฝึก", en: "Practice" },
  video: { th: "วิดีโอ", en: "Video" },
  quiz: { th: "โจทย์", en: "Quiz" },
  thisWeek: { th: "สัปดาห์นี้", en: "This week" },
  notYet: { th: "ยังไม่เปิด", en: "Not yet" },
  opens: { th: "เรียน", en: "Class" },
  lastYear: { th: "มีชุดปีก่อน", en: "Last year's set" },
  lastYearTip: {
    th: "สัปดาห์นี้ยังไม่เปิดในเทอมนี้ ไฟล์ที่มีเป็นฉบับปีก่อน อ่านล่วงหน้าได้",
    en: "Not released this term yet; the files here are last year's edition, fine for reading ahead",
  },
} satisfies Record<string, LText>;

interface Chip {
  key: string;
  icon: LucideIcon;
  label: LText;
  /** Shown in the tooltip only: the count is detail, the kind is the point. */
  count?: number;
}

/** What a student can actually open for this week, in study order. */
function materialChips(week: CourseWeekCardData): Chip[] {
  const chips: Chip[] = [];
  if (week.hasDoc) chips.push({ key: "reader", icon: BookOpenText, label: L.reader });
  if (week.slidesCount > 0)
    chips.push({ key: "slides", icon: Presentation, label: L.slides, count: week.slidesCount });
  if (week.videoUrl) chips.push({ key: "video", icon: CirclePlay, label: L.video });
  if (week.summaryCount > 0)
    chips.push({ key: "summary", icon: NotebookPen, label: L.summary, count: week.summaryCount });
  if (week.handoutsCount > 0)
    chips.push({ key: "exercise", icon: PencilLine, label: L.exercise, count: week.handoutsCount });
  if (week.quizCount > 0)
    chips.push({ key: "quiz", icon: ListChecks, label: L.quiz, count: week.quizCount });
  return chips;
}

const DAY_MS = 86_400_000;

/** Local calendar day as YYYY-MM-DD; changes at most once a day, so it is a stable snapshot. */
function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const noopSubscribe = () => () => {};

/**
 * The class falls inside "this week" when today is in the Monday-to-Sunday
 * span around it. Read on the client only (null on the server), so a static
 * page never bakes in the build day.
 */
function useIsThisWeek(date?: string): boolean {
  const today = useSyncExternalStore(noopSubscribe, todayIso, () => null);
  if (!date || !today) return false;
  const cls = new Date(`${date}T00:00:00`);
  const monday = cls.getTime() - ((cls.getDay() + 6) % 7) * DAY_MS;
  const now = new Date(`${today}T00:00:00`).getTime();
  return now >= monday && now < monday + 7 * DAY_MS;
}

function formatClassDate(iso: string, locale: "th" | "en"): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(locale === "th" ? "th-TH" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function CourseWeekCard({ week, libraryHref }: CourseWeekCardProps) {
  const { locale } = useLocale();
  const isThisWeek = useIsThisWeek(week.date);

  const targetHref = week.readerHref ?? (week.totalFiles > 0 ? libraryHref : null);
  const chips = week.upcoming ? [] : materialChips(week);

  const content = (
    <div
      className={`group flex items-center gap-2.5 px-3.5 py-2.5 transition-[box-shadow,background-color] hover:bg-primary/[0.03] hover:shadow-md dark:hover:bg-primary/10 ${SURFACE} ${
        isThisWeek ? "ring-1 ring-primary/40" : ""
      }`}
    >
      {/* Circular icon with week number */}
      <span
        className={`flex size-8.5 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
          week.upcoming ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"
        }`}
      >
        {String(week.weekNumber).padStart(2, "0")}
      </span>

      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={`min-w-0 truncate text-xs sm:text-sm font-medium ${
              week.upcoming ? "text-muted-foreground" : "text-foreground"
            }`}
          >
            {t(week.title, locale)}
          </span>
          {isThisWeek && (
            <span className="shrink-0 rounded-full bg-primary/15 px-1.5 py-px text-[10px] font-semibold text-primary">
              {t(L.thisWeek, locale)}
            </span>
          )}
        </span>
        {week.description && (
          <p className="truncate text-xs text-muted-foreground/80 mt-0.5">
            {t(week.description, locale)}
          </p>
        )}
      </div>

      {/* What this week offers — or when it opens */}
      {week.upcoming ? (
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground/80">
          {week.totalFiles > 0 && (
            <span
              title={t(L.lastYearTip, locale)}
              className="hidden rounded-md border border-dashed border-border/80 px-1.5 py-0.5 text-[10px] sm:inline dark:border-white/15"
            >
              {t(L.lastYear, locale)}
            </span>
          )}
          <span>
            {week.date ? (
              <>
                <span className="hidden sm:inline">{t(L.opens, locale)} </span>
                {formatClassDate(week.date, locale)}
              </>
            ) : (
              t(L.notYet, locale)
            )}
          </span>
        </span>
      ) : (
        (chips.length > 0 || week.date) && (
          <span className="hidden shrink-0 items-center gap-1 sm:flex">
            {week.date && (
              <span className="mr-1 text-[11px] tabular-nums text-muted-foreground/80">
                {formatClassDate(week.date, locale)}
              </span>
            )}
            {chips.map(({ key, icon: Icon, label, count }) => {
              const name = t(label, locale);
              const tip = count ? `${name} ${count} ${locale === "th" ? "รายการ" : "items"}` : name;
              return (
                <span
                  key={key}
                  title={tip}
                  aria-label={tip}
                  className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground dark:border-white/10"
                >
                  <Icon className="size-3" aria-hidden />
                  <span className="hidden lg:inline">{name}</span>
                </span>
              );
            })}
          </span>
        )
      )}

      {targetHref && (
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      )}
    </div>
  );

  if (targetHref) {
    return (
      <Link href={targetHref} className="block no-underline">
        {content}
      </Link>
    );
  }

  return content;
}
