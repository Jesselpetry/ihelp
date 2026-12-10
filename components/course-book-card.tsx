"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowRight, BookOpenCheck, Eye, User, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/lib/i18n";
import { courseHref, type CatalogCourse } from "@/lib/courses/catalog";
import { STANDARD_SPINE } from "@/lib/courses/spine";
import {
  getCourseVisitCount,
  readCourseVisitsRaw,
  subscribeCourseVisits,
} from "@/lib/home/course-visits";
import { ItKmitlBadge } from "@/components/it-kmitl-badge";
import { CourseWatermark } from "@/components/course-watermark";
import { IHELP_GRADIENT_CSS } from "@/lib/courses/course-theme";

const TOTAL_MODULES = STANDARD_SPINE.length;

/**
 * Clean vertical course card:
 * - Top cover: iHelp signature royal-blue gradient with official code tag,
 *   official KMITL link badge, bold course code, and standardized watermark.
 * - Body: solid `bg-card` surface with full Thai/English titles, instructors,
 *   credits, spine readiness (`readiness / 11`), per-browser visits (`Eye`),
 *   and action pill.
 *
 * @param readiness how many of the eleven spine modules this course fills.
 *   Counted on the server from what each module actually binds, so the number
 *   on the shelf is the same number the hub reports.
 */
export function CourseBookCard({
  course,
  readiness = 0,
}: {
  course: CatalogCourse;
  readiness?: number;
}) {
  const { locale } = useLocale();
  const rawVisits = useSyncExternalStore(
    subscribeCourseVisits,
    readCourseVisitsRaw,
    () => null,
  );
  const visits = getCourseVisitCount(rawVisits, course.code);
  const href = courseHref(course);
  const liveCount = readiness;

  const title = locale === "th" ? course.nameTh : course.nameEn;
  const subtitle = locale === "th" ? course.nameEn : course.nameTh;
  const coverLabel = course.officialCode ?? course.group;

  return (
    <article
      className={
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-primary/45 " +
        (liveCount > 0
          ? "border-border/80 dark:border-white/10"
          : "border-dashed border-border/60 bg-muted/20 opacity-85")
      }
    >
      {/* ── Full Card Navigation Overlay ── */}
      {href && (
        <Link
          href={href}
          aria-label={title}
          className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        />
      )}

      {/* ── Top Course Cover ── */}
      <div
        className="relative h-26 shrink-0 overflow-hidden flex flex-col justify-between p-3.5 select-none border-b border-black/10 dark:border-white/10"
        style={{ background: IHELP_GRADIENT_CSS }}
      >
        {/* Course Logo Watermark — bottom-right, bleeds outside frame */}
        <CourseWatermark code={course.code} course={course} size="thumbnail" />

        {/* Top row: official code pill + official IT link */}
        <div className="relative z-20 flex items-center justify-between gap-2">
          <span className="w-fit rounded-full bg-white/95 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#141416] shadow-2xs">
            {coverLabel}
          </span>
          {course.officialUrl && (
            <ItKmitlBadge
              href={course.officialUrl}
              className="shrink-0 !bg-white/95 !border-white/40 !text-zinc-900 hover:!bg-white"
            />
          )}
        </div>

        {/* Course Code */}
        <span className="relative z-10 font-black text-white leading-none tracking-tighter text-2xl pr-8">
          {course.code}
        </span>
      </div>

      {/* ── Card Details Body ── */}
      <div className="relative flex flex-1 flex-col p-4">

        <h3 className="text-sm sm:text-[15px] font-bold text-foreground group-hover:text-primary transition-colors tracking-tight leading-snug">
          {title}
        </h3>

        <p className="mt-1 text-xs text-muted-foreground font-medium leading-snug">
          {subtitle}
        </p>

        {course.instructors && course.instructors.length > 0 && (
          <div
            className="mt-2 flex min-w-0 items-start gap-1.5 text-[11px] text-muted-foreground/85"
            title={course.instructors.join(" · ")}
            aria-label={`${locale === "th" ? "ผู้สอน: " : "Instructors: "}${course.instructors.join(", ")}`}
          >
            {course.instructors.length > 1 ? (
              <Users
                className="mt-0.5 size-3 shrink-0 text-muted-foreground/60"
                aria-hidden="true"
              />
            ) : (
              <User
                className="mt-0.5 size-3 shrink-0 text-muted-foreground/60"
                aria-hidden="true"
              />
            )}
            <span className="min-w-0 font-normal leading-snug">
              {course.instructors.join(" · ")}
            </span>
          </div>
        )}

        {/* Bottom Metadata + CTA Row */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-border/50">
          <div className="flex flex-wrap items-center gap-1.5">
            {course.credits && (
              <Badge
                variant="outline"
                className="rounded-full bg-background/70 text-[10px] font-medium px-2 py-0.5"
              >
                {locale === "th"
                  ? `${course.credits} หน่วยกิต`
                  : `${course.credits} cr`}
              </Badge>
            )}

            <Badge
              variant="secondary"
              className="rounded-full gap-1 font-mono text-[10px] font-semibold px-2 py-0.5"
            >
              <BookOpenCheck className="size-3 text-primary" aria-hidden="true" />
              <span>
                {liveCount}/{TOTAL_MODULES}
              </span>
            </Badge>

            {visits > 0 && (
              <span
                title={
                  locale === "th"
                    ? `เข้าชมแล้ว ${visits.toLocaleString()} ครั้ง`
                    : `Visited ${visits.toLocaleString()} ${visits === 1 ? "time" : "times"}`
                }
                className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/60 px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-muted-foreground"
              >
                <Eye className="size-3 shrink-0" aria-hidden="true" />
                <span>{visits.toLocaleString()}</span>
              </span>
            )}
          </div>

          {href ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground shadow-[0_2px_0_rgba(0,0,0,0.14)] transition-all duration-200 group-hover:bg-primary/90">
              <span>{locale === "th" ? "เปิดอ่าน" : "Open"}</span>
              <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          ) : (
            <Badge
              variant="outline"
              className="rounded-full text-[11px] text-muted-foreground px-2.5 py-0.5"
            >
              {locale === "th" ? "เร็ว ๆ นี้" : "Soon"}
            </Badge>
          )}
        </div>
      </div>
    </article>
  );
}
