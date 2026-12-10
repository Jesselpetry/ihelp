"use client";

import Link from "next/link";
import { Flame } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import { useLocale, t, type LText } from "@/lib/i18n";
import { courseHref, findCourseByCode, type CatalogCourse } from "@/lib/courses/catalog";
import {
  readCourseVisitsRaw,
  subscribeCourseVisits,
  trendingCourseEntries,
} from "@/lib/home/course-visits";
import {
  PostIt,
  PostItAction,
  PostItViews,
  type PostItColor,
} from "@/components/ui/post-it";
import { SectionTitle } from "@/components/ui/section-title";
import { fig } from "@/components/home/hero-geometry";
import { CloudBank } from "@/components/home/cloud-bank";
import { usePostItPull } from "@/components/home/post-it-pull";

const HEADING: LText = { th: "วิชามาแรง", en: "Your top courses" };
const OPEN: LText = { th: "เปิด", en: "Open" };

/*
 * The three sticky-note looks from Figma (702:380, 702:191, 702:389): color,
 * tilt, and where the tape strip sits relative to the card. Slots go by rank,
 * so the most visited course is always the yellow one on the left.
 */
const SLOTS: readonly {
  color: PostItColor;
  tilt: number;
  drop: number;
  tape: { offsetX: number; offsetY: number; rotate: number };
}[] = [
  { color: "yellow", tilt: -1.86, drop: 7, tape: { offsetX: -15, offsetY: -16, rotate: -1.19 } },
  { color: "blue", tilt: -0.14, drop: 0, tape: { offsetX: -2, offsetY: -19, rotate: -0.42 } },
  { color: "green", tilt: 2.13, drop: 0, tape: { offsetX: -14, offsetY: -16, rotate: -0.11 } },
];

/** Width of a note in the Figma frame; `drop` and `tape` above are Figma px on it. */
const NOTE_WIDTH = 250;
/** A Figma length on the note as container units of the note. */
const noteUnit = (px: number) => `${+((px / NOTE_WIDTH) * 100).toFixed(2)}cqw`;

const isKnown = (code: string) => Boolean(findCourseByCode(code));

export function TrendingCourses() {
  const { locale } = useLocale();
  // Server render and first paint use the defaults; the browser's own history replaces them after hydration.
  const raw = useSyncExternalStore(subscribeCourseVisits, readCourseVisitsRaw, () => null);
  const items = useMemo(
    () =>
      trendingCourseEntries(raw, isKnown)
        .map((entry) => {
          const course = findCourseByCode(entry.code);
          return course ? { course, visits: entry.visits } : null;
        })
        .filter((item): item is { course: CatalogCourse; visits: number } => Boolean(item)),
    [raw],
  );

  return (
    <div className="relative mt-[clamp(72px,8.2cqw,128px)] flow-root">
      {/* Clouds on the dome's shoulders; its box starts at the dome's top edge. */}
      <CloudBank />

      {/*
       * The dome (Figma 702:537): a 2307 × 1245 ellipse with a 10px white rim at
       * 25%. Plain CSS: elliptical top corners, a box-shadow spread for the rim,
       * and a solid body below the curve, so it never shows blue at the sides on
       * narrow screens. White in light mode; the page background in dark mode, so
       * the hero runs straight into the rest of the page.
       */}
      <div
        aria-hidden
        style={{
          width: fig(2307),
          height: `max(100%, ${fig(1245)})`,
          borderRadius: `50% 50% 0 0 / ${fig(622.5)} ${fig(622.5)} 0 0`,
          boxShadow: `0 0 0 ${fig(10)} rgb(255 255 255 / 0.25)`,
        }}
        className="pointer-events-none absolute left-1/2 top-0 -z-10 -translate-x-1/2 bg-white dark:bg-background"
      />

      {/* Straddles the upper edge of the dome: flow-root stops margin collapse so it rises above y=0. */}
      <SectionTitle
        icon={<Flame className="size-full fill-current" strokeWidth={1.75} />}
        iconTone="fire"
        curve
        className="relative -mt-[clamp(26px,2.8vw,44px)] px-4"
      >
        {t(HEADING, locale)}
      </SectionTitle>

      {/*
       * Phones: a snap carousel whose side padding centers the first and last
       * note (112px = half the narrowest note). From md up all three fit in a row.
       */}
      <ul className="flex snap-x snap-mandatory gap-[clamp(20px,2.6cqw,40px)] overflow-x-auto overscroll-x-contain px-[calc(50%_-_112px)] pb-9 pt-10 [scrollbar-width:none] md:justify-center md:overflow-visible md:px-6 md:pb-10 [&::-webkit-scrollbar]:hidden">
        {items.map(({ course, visits }, i) => (
          <li key={course.code} className="shrink-0 snap-center">
            <StickyNoteCard
              course={course}
              visits={visits}
              slot={SLOTS[i % SLOTS.length]}
              openLabel={t(OPEN, locale)}
              locale={locale}
            />
          </li>
        ))}
      </ul>
      {/* Fades the white dome into the grey page background; in dark mode both are the background already. */}
      <div aria-hidden className="h-12 bg-gradient-to-b from-white to-background dark:from-background sm:h-16" />
    </div>
  );
}

function formatVisitLabel(visits: number, locale: "th" | "en"): string {
  if (visits === 0) {
    return locale === "th" ? "ยังไม่เคยเข้าชม" : "Not visited yet";
  }
  const formatted = visits.toLocaleString();
  return locale === "th"
    ? `เข้าชมแล้ว ${formatted} ครั้ง`
    : `Visited ${formatted} ${visits === 1 ? "time" : "times"}`;
}

function StickyNoteCard({
  course,
  visits,
  slot,
  openLabel,
  locale,
}: {
  course: CatalogCourse;
  visits: number;
  slot: (typeof SLOTS)[number];
  openLabel: string;
  locale: "th" | "en";
}) {
  const href = courseHref(course) ?? "#courses";
  const name = locale === "en" ? course.nameEn : course.nameTh;
  const visitLabel = formatVisitLabel(visits, locale);
  // Grab and tug the note: it swings from its tape and springs back (post-it-pull.ts).
  const pull = usePostItPull<HTMLAnchorElement>();

  return (
    <Link
      href={href}
      {...pull}
      className="group block w-[clamp(224px,148px_+_8.8cqw,264px)] focus-visible:outline-none"
    >
      {/* The note is a container: everything inside is in cqw of its width, so it scales as one piece. */}
      <PostIt
        color={slot.color}
        tilt={slot.tilt}
        drop={slot.drop}
        tape={{
          ...slot.tape,
          offsetX: noteUnit(slot.tape.offsetX),
          offsetY: noteUnit(slot.tape.offsetY),
          width: noteUnit(116),
          height: noteUnit(32),
        }}
        className="@container transition-[translate] duration-200 group-hover:-translate-y-1.5 motion-reduce:transition-none"
        surfaceClassName="post-it-pull flex aspect-[250/230] flex-col p-[6.4cqw] group-hover:shadow-[0_14px_24px_-6px_rgba(0,0,0,0.35)] group-focus-visible:ring-[3px] group-focus-visible:ring-[#0768ea] group-focus-visible:ring-offset-2"
      >
        <div className="flex items-center justify-between gap-[2cqw]">
          <span className="text-[6cqw] leading-none text-black/80">{course.officialCode}</span>
          <img src="/home/star.svg" alt="" aria-hidden width={24} height={23} className="h-auto w-[8.4cqw] shrink-0" />
        </div>
        <span className="mt-[3.6cqw] text-[13.5cqw] font-bold leading-none tracking-tight">{course.code}</span>
        <p className="mt-[2.4cqw] text-[5.8cqw] leading-[1.32] text-black/85">{name}</p>
        <div className="mt-auto flex items-center justify-between gap-[2.4cqw]">
          <PostItAction
            color={slot.color}
            className="w-fit gap-[2.6cqw] px-[6.4cqw] py-[3.2cqw] text-[6.8cqw] [&>svg]:h-auto [&>svg]:w-[3.8cqw]"
          >
            {openLabel}
          </PostItAction>
          <PostItViews
            count={visits}
            label={visitLabel}
            className="gap-[2cqw] px-[4.4cqw] py-[3.2cqw] text-[6.8cqw] [&>svg]:size-[6cqw]"
          />
        </div>
      </PostIt>
    </Link>
  );
}
