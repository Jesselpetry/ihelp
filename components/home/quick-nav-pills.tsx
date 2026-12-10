"use client";

import Link from "next/link";
import {
  Compass,
  Calculator,
  CalendarClock,
  Terminal,
  Cpu,
  type LucideIcon,
} from "lucide-react";
import { useLocale, t } from "@/lib/i18n";
import {
  QUICK_NAV_PILL_ITEMS,
  QUICK_NAV_SUBTITLE,
  QUICK_NAV_TITLE,
  type QuickNavPillItem,
  type QuickNavIconName,
} from "@/lib/home/quick-nav-data";
import { StudentProfileCapsule } from "./student-profile-capsule";
import { SectionTitle } from "@/components/ui/section-title";
import { cn } from "@/lib/utils";

const PILL_ICON_MAP: Record<QuickNavIconName, LucideIcon> = {
  calculator: Calculator,
  "calendar-clock": CalendarClock,
  terminal: Terminal,
  compass: Compass,
  cpu: Cpu,
};

const RULER_TOP = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const;
const RULER_SIDE = [1, 2, 3, 4] as const;

export function QuickNavPill({ item }: { item: QuickNavPillItem }) {
  const { locale } = useLocale();
  const Icon = PILL_ICON_MAP[item.icon] ?? Compass;

  return (
    <Link
      href={item.href}
      className="inline-flex h-10 sm:h-10.5 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 text-xs sm:text-sm font-semibold text-black shadow-[0_2px_0_rgba(0,0,0,0.18),0_4px_10px_rgba(0,0,0,0.16)] transition-[translate,box-shadow,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#f4f4f5] hover:shadow-[0_3px_0_rgba(0,0,0,0.2),0_8px_16px_rgba(0,0,0,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#127647] active:translate-y-0"
    >
      <Icon className="size-4 shrink-0 text-black" strokeWidth={2.2} aria-hidden="true" />
      <span>{t(item.label, locale)}</span>
    </Link>
  );
}

export function QuickNavPillsSection({
  items = QUICK_NAV_PILL_ITEMS,
  className,
}: {
  items?: QuickNavPillItem[];
  className?: string;
}) {
  const { locale } = useLocale();

  return (
    <section
      aria-label={t(QUICK_NAV_TITLE, locale)}
      className={cn("w-full space-y-5", className)}
    >
      {/* Centered Section Header + Student Profile Capsule */}
      <div className="flex flex-col items-center gap-3">
        <SectionTitle
          icon={<Compass className="size-full" strokeWidth={2.1} />}
          align="center"
          size="lg"
          subtitle={t(QUICK_NAV_SUBTITLE, locale)}
        >
          {t(QUICK_NAV_TITLE, locale)}
        </SectionTitle>

        <StudentProfileCapsule />
      </div>

      {/* Centered Emerald Cutting Mat — 2-row balanced craft board */}
      <div className="mx-auto w-full max-w-[740px] rounded-2xl border border-[#0b4e2f]/40 bg-[#127647] p-2.5 sm:p-3.5 shadow-[0_12px_28px_-10px_rgba(6,46,26,0.48)] dark:border-white/15 dark:bg-[#0e633b]">
        {/* Top ruler tick strip */}
        <div
          aria-hidden="true"
          className="mb-1.5 flex items-end justify-between px-4 sm:px-6 font-mono text-[8px] leading-none text-white/75 select-none"
        >
          <span className="mr-3 uppercase tracking-wider">cm</span>
          <span className="flex flex-1 items-end justify-between gap-2">
            {RULER_TOP.map((n) => (
              <span
                key={n}
                className={cn(
                  "flex flex-col items-center gap-0.5",
                  n > 7 && "hidden sm:flex",
                )}
              >
                <span>{n}</span>
                <span className="h-1.5 w-px bg-white/60" />
              </span>
            ))}
          </span>
        </div>

        {/* Middle band: left ruler + framed cutting grid + right ruler */}
        <div className="flex items-stretch gap-1.5 sm:gap-2">
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col justify-between py-4 font-mono text-[8px] leading-none text-white/70 select-none"
          >
            {RULER_SIDE.map((n) => (
              <span key={n} className="flex items-center gap-0.5">
                <span>{n}</span>
                <span className="h-px w-1.5 bg-white/55" />
              </span>
            ))}
          </div>

          <div className="cutting-mat flex-1 rounded-xl border border-white/70 px-4 py-6 sm:px-7 sm:py-8">
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {items.map((item) => (
                <QuickNavPill key={item.id} item={item} />
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col justify-between py-4 font-mono text-[8px] leading-none text-white/70 select-none"
          >
            {RULER_SIDE.map((n) => (
              <span key={n} className="flex items-center gap-0.5">
                <span className="h-px w-1.5 bg-white/55" />
                <span>{n}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Bottom self-healing mat label */}
        <div
          aria-hidden="true"
          className="mt-1.5 flex items-center justify-between px-4 sm:px-6 font-mono text-[8px] leading-none text-white/70 select-none"
        >
          <span>IT KMITL</span>
          <span className="uppercase tracking-wider">Self-Healing Mat</span>
        </div>
      </div>
    </section>
  );
}
