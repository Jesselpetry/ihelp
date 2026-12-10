"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { BookOpen, Calendar, LayoutGrid, type LucideIcon } from "lucide-react";
import { useLocale, t, type LText } from "@/lib/i18n";
import { TrendingCourses } from "@/components/home/trending-courses";
import { SkyClouds } from "@/components/home/cloud-bank";
import { HeroBuilding } from "@/components/home/hero-building";
import { HERO_DECOR_UNIT, HERO_UNIT } from "@/components/home/hero-geometry";

/*
 * Home page hero, from Figma "MacBook Pro 14\" - 5" (node 702:166).
 *
 * Two kinds of sizing live here:
 * - The decorative layers keep the Figma composition and scale with the hero's
 *   width (see hero-geometry.ts), so they fill a 2560px monitor and a phone alike.
 * - Text and pills use clamp() and breakpoints, tuned a little below the Figma
 *   sizes so the first screen of a 1280–1512px laptop shows the wordmark, the
 *   pills and the วิชามาแรง cards together.
 *
 * The blue sky is the same in light and dark mode: it is a branded block, not
 * a themed surface. Only the dome under วิชามาแรง follows the theme.
 */

const TAGLINE: LText = {
  th: "สื่อกลางความรู้ สู่เพื่อนและน้องไอที สจล.",
  en: "Sharing what we learn with friends and juniors at IT KMITL",
};

const PILLS: { href: string; label: LText; icon: LucideIcon; badge?: LText }[] = [
  { href: "/schedule", label: { th: "ตารางเรียน", en: "Schedule" }, icon: Calendar, badge: { th: "ใหม่", en: "New" } },
  { href: "#courses", label: { th: "รายวิชา", en: "Courses" }, icon: BookOpen },
  { href: "/library", label: { th: "ดูทั้งหมด", en: "View all" }, icon: LayoutGrid },
];

/** Soft drop under the white text and pills, as in Figma (0 2.4 1.2 25%). */
const TEXT_SHADOW = "[text-shadow:0_2px_1px_rgba(0,0,0,0.25)]";

export function LandingHero() {
  const { locale } = useLocale();

  return (
    <section
      style={{ "--hero-u": HERO_UNIT, "--hero-d": HERO_DECOR_UNIT } as CSSProperties}
      className="@container relative isolate overflow-hidden bg-[#0768ea] text-[#fcfcfc]"
    >
      {/* A few faint clouds behind the building; the bottom group and the dome are in <TrendingCourses>. */}
      <SkyClouds />

      {/* IT building and its light sweep (hero-building.tsx). */}
      <HeroBuilding />

      {/* Wordmark, tagline and pills (Figma 706:818) */}
      <div className="relative flex flex-col items-center px-4 pt-[clamp(108px,11.5cqw,196px)] text-center sm:px-6">
        {/* The underline is sized in em of the wordmark, so the pair scales together. */}
        <div className="flex flex-col items-center text-[clamp(52px,7.4cqw,112px)]">
          <h1 className={`font-plex-mono font-bold leading-[1.1] tracking-[-0.02em] ${TEXT_SHADOW}`}>
            {"<i>Help"}
          </h1>
          <span
            aria-hidden
            className="mt-[0.08em] h-[max(3px,0.042em)] w-[3.38em] rounded-full bg-[#fcfcfc] shadow-[0_2px_1px_rgba(0,0,0,0.2)]"
          />
        </div>
        <p
          className={`mt-[clamp(12px,1.1cqw,18px)] max-w-[22em] text-[clamp(17px,1.85cqw,28px)] font-semibold leading-snug text-balance ${TEXT_SHADOW}`}
        >
          {t(TAGLINE, locale)}
        </p>
        <nav
          aria-label={t({ th: "ทางลัด", en: "Shortcuts" }, locale)}
          className="mt-[clamp(20px,1.9cqw,30px)] flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
        >
          {PILLS.map(({ href, label, icon: Icon, badge }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex h-8.5 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#f4f4f5] px-3 text-[13px] font-semibold leading-none text-[#070707] shadow-[0_1px_2px_rgba(0,0,0,0.12),0_4px_12px_rgba(0,0,0,0.12)] transition-[translate,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_2px_4px_rgba(0,0,0,0.12),0_10px_24px_rgba(0,0,0,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0768ea] active:translate-y-0 motion-reduce:transition-none sm:h-9 sm:px-3.5 sm:text-sm lg:h-9.5 lg:px-4 lg:text-[15px]"
            >
              <Icon className="size-3.5 shrink-0 text-[#070707]/80 sm:size-4" strokeWidth={2.2} aria-hidden="true" />
              <span>{t(label, locale)}</span>
              {badge && (
                <span className="rounded-full bg-[#ede42f] px-1.5 py-[3px] text-[10px] leading-none sm:text-[11px]">
                  {t(badge, locale)}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>

      <TrendingCourses />
    </section>
  );
}
