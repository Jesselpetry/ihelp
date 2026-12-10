"use client";

import { useState } from "react";
import { ChevronDown, BookOpen } from "lucide-react";
import type { CatalogCourse, CourseGroup } from "@/lib/courses/catalog";
import { CourseBookCard } from "@/components/course-book-card";
import { useLocale, t, type LText } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const GROUP_CAL: Record<CourseGroup, { year: string; sem: string; shortTh: string; shortEn: string }> = {
  "Y1-S1": { year: "1", sem: "1", shortTh: "ปี 1 · เทอม 1", shortEn: "Y1 · S1" },
  "Y1-S2": { year: "1", sem: "2", shortTh: "ปี 1 · เทอม 2", shortEn: "Y1 · S2" },
  "EN-KMITL": { year: "—", sem: "—", shortTh: "EN-KMITL", shortEn: "EN-KMITL" },
};

function SemesterCalendar({
  groupId,
  isCurrent,
}: {
  groupId: CourseGroup;
  isCurrent?: boolean;
}) {
  const cal = GROUP_CAL[groupId];
  if (!cal || groupId === "EN-KMITL") {
    return (
      <div className="flex size-11 sm:size-12 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-card shadow-[0_2px_0_rgba(0,0,0,0.06)] dark:border-white/15">
        <BookOpen className="size-5 text-primary" />
      </div>
    );
  }

  return (
    <div className="flex size-11 sm:size-12 shrink-0 flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_2px_0_rgba(0,0,0,0.06)] dark:border-white/15">
      {/* Top bar — year */}
      <div
        className={cn(
          "flex h-4 sm:h-4.5 items-center justify-center text-[9px] sm:text-[10px] font-bold leading-none tracking-wider select-none",
          isCurrent
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        )}
      >
        Y{cal.year}
      </div>
      {/* Body — semester number */}
      <div className="flex flex-1 items-center justify-center text-base sm:text-lg font-black leading-none text-foreground tabular-nums select-none">
        S{cal.sem}
      </div>
    </div>
  );
}

export interface SemesterGroupProps {
  groupId: CourseGroup;
  groupLabel: LText;
  groupNote?: LText;
  courses: CatalogCourse[];
  readiness: Record<string, number>;
  isCurrent?: boolean;
  defaultOpen?: boolean;
  searchQuery?: string;
  className?: string;
}

export function SemesterGroup({
  groupId,
  groupLabel,
  groupNote,
  courses,
  readiness,
  isCurrent = false,
  defaultOpen = isCurrent,
  searchQuery = "",
  className,
}: SemesterGroupProps) {
  const { locale } = useLocale();
  const [userOpen, setUserOpen] = useState<boolean | null>(null);

  // Derived state: Auto-expand when a search query is active, otherwise respect user toggle or default
  const isSearching = searchQuery.trim().length > 0;
  const isOpen = isSearching ? true : (userOpen ?? defaultOpen);

  if (courses.length === 0) return null;

  return (
    <section
      id={`semester-${groupId.toLowerCase()}`}
      className={cn("transition-all duration-200", className)}
    >
      {/* ── Desk-Calendar Shelf Header Strip ── */}
      <button
        type="button"
        onClick={() => setUserOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={`semester-content-${groupId.toLowerCase()}`}
        className="group/hdr flex w-full items-center gap-3.5 text-left cursor-pointer select-none"
      >
        {/* Left: Calendar badge + Title + Current Term badge */}
        <div className="flex items-center gap-3.5 min-w-0 shrink-0">
          <SemesterCalendar groupId={groupId} isCurrent={isCurrent} />

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-foreground group-hover/hdr:text-primary transition-colors">
                {t(groupLabel, locale)}
              </h3>

              {isCurrent && (
                <span className="bg-ihelp-gradient inline-flex items-center rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold leading-none text-white shadow-2xs">
                  {locale === "th" ? "ภาคเรียนปัจจุบัน" : "Current Term"}
                </span>
              )}
            </div>

            {groupNote && (
              <p className="mt-0.5 text-[11px] text-muted-foreground/80">
                {t(groupNote, locale)}
              </p>
            )}
          </div>
        </div>

        {/* Clean connecting rule */}
        <span
          aria-hidden="true"
          className="hidden sm:block h-px flex-1 bg-border/80 transition-colors group-hover/hdr:bg-primary/30 dark:bg-white/10"
        />

        {/* Right slot: Tactile count + toggle pill */}
        <span className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1.5 text-[11px] font-semibold text-muted-foreground shadow-2xs transition-all group-hover/hdr:border-primary/40 group-hover/hdr:text-foreground dark:border-white/10">
          <span className="font-mono tabular-nums">
            {courses.length} {locale === "th" ? "วิชา" : "courses"}
          </span>
          <ChevronDown
            className={cn(
              "size-3.5 transition-transform duration-300",
              isOpen ? "rotate-180" : "rotate-0"
            )}
          />
        </span>
      </button>

      {/* ── Collapsible Shelf: Snap Carousel on mobile, 3-Col Grid from sm up ── */}
      <div
        id={`semester-content-${groupId.toLowerCase()}`}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto overscroll-x-contain -mx-3 px-3 pt-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0 sm:pb-1 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
            {courses.map((course) => (
              <div
                key={course.code}
                className="w-[82vw] max-w-[320px] shrink-0 snap-center sm:w-auto sm:max-w-none"
              >
                <CourseBookCard
                  course={course}
                  readiness={readiness[course.code] ?? 0}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
