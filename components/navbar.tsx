"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  Calendar,
  GraduationCap,
  Menu,
  Tag,
  X,
} from "lucide-react";
import { useLocale, t, type LText } from "@/lib/i18n";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccountMenu } from "@/components/account/account-menu";
import { Wordmark } from "@/components/brand/wordmark";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const NAV_LINKS: { href: string; label: LText; icon: typeof GraduationCap }[] = [
  {
    href: "/grades",
    label: { th: "ผลการเรียน", en: "Grades" },
    icon: GraduationCap,
  },
  {
    href: "/schedule",
    label: { th: "ตารางเรียน", en: "Schedule" },
    icon: Calendar,
  },
  { href: "/version", label: { th: "เวอร์ชัน", en: "Version" }, icon: Tag },
];

// "/" is an exact match only — otherwise the home link lights up everywhere.
function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/version" && (pathname === "/docs" || pathname.startsWith("/docs/"))) {
    return true;
  }
  return pathname === href || pathname.startsWith(href + "/");
}

/** Scroll distance (px) after which the landing logo tab hides. */
const LOGO_TAB_HIDE_AT = 48;

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** True once the page is scrolled past `px`. Always false on the server. */
function useScrolledPast(px: number): boolean {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > px,
    () => false,
  );
}

/**
 * The white IT KMITL tab that hangs from the top edge on the landing page
 * (Figma "Frame 3", node 702:545). Decoupled from flex flow (`absolute right-0 top-0`)
 * so it slides purely vertically up/down via compositor-only `translate` (no opacity
 * fade and no horizontal clipping) while the navbar pill smoothly centers underneath.
 *
 * 248px wide on 1024–1279px screens, where the full 344px Figma tab would squeeze
 * the pill until its links wrap; the full size from xl up. Keep the widths in step
 * with the pill's `lg:pr-*` in <Navbar> (tab width + 16px).
 */
function LogoTab({ hidden }: { hidden: boolean }) {
  const { locale } = useLocale();
  return (
    <div
      aria-hidden={hidden}
      className={cn(
        "hidden w-[248px] pb-3 lg:absolute lg:right-0 lg:top-0 lg:block xl:w-[344px]",
        hidden && "pointer-events-none",
      )}
    >
      <a
        href={SITE.org.url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={hidden ? -1 : undefined}
        className={cn(
          "flex w-full items-center justify-center rounded-b-[20px] border-[3px] border-t-0 border-[#fcfcfc]/50 bg-[#fcfcfc] px-6 py-[14px] shadow-[0_4px_4px_rgba(0,0,0,0.25)] will-change-[translate] motion-safe:transition-[translate] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 xl:rounded-b-[25px] xl:px-8 xl:py-[18px]",
          hidden
            ? "-translate-y-[120%] motion-safe:duration-500 motion-safe:delay-0"
            : "translate-y-0 motion-safe:duration-[650ms] motion-safe:delay-150",
        )}
      >
        <Image
          src="/home/it-kmitl-lockup.png"
          alt={t(SITE.org.name, locale)}
          width={800}
          height={152}
          sizes="(min-width: 1280px) 274px, 196px"
          className="h-auto w-[196px] xl:w-[274px]"
        />
      </a>
    </div>
  );
}

/**
 * `variant="landing"` (home page only): the pill sits on the left with the
 * IT KMITL tab on the right. Once the page scrolls, the tab slides away and
 * the pill widens back to the centered bar every other page uses.
 */
export function Navbar({ variant = "default" }: { variant?: "default" | "landing" }) {
  const { locale, setLocale } = useLocale();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const landing = variant === "landing";
  const scrolled = useScrolledPast(LOGO_TAB_HIDE_AT);

  const bar = (
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-[#fcfcfc]/50 bg-[#fcfcfc] pl-5 pr-3 shadow-[0_4px_4px_rgba(0,0,0,0.25)] dark:border-border dark:bg-card dark:shadow-[0_4px_12px_rgba(0,0,0,0.4)] sm:pl-6 sm:pr-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="font-mono text-xl font-bold flex items-center shrink-0"
          >
            <Wordmark />
          </Link>
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors " +
                    (active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted")
                  }
                >
                  <Icon className="size-4" />
                  <span>{t(label, locale)}</span>
                </Link>
              );
            })}
          </div>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <div className="flex rounded-full border overflow-hidden text-xs font-semibold">
            {(["th", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={
                  "px-3 py-1.5 transition-colors " +
                  (locale === l
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground")
                }
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <ThemeToggle />
          <AccountMenu />
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <AccountMenu />
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
  );

  const menu = isOpen && (
        <div className="mt-2 rounded-2xl border border-[#fcfcfc]/50 bg-[#fcfcfc] p-4 shadow-[0_4px_12px_rgba(0,0,0,0.2)] dark:border-border dark:bg-card md:hidden animate-in fade-in-0 slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium " +
                    (active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground")
                  }
                >
                  <Icon className="size-4" />
                  <span>{t(label, locale)}</span>
                </Link>
              );
            })}
            <div className="my-2 border-t" />
            <div className="flex items-center justify-between px-2">
              <span className="text-xs text-muted-foreground">ภาษา / Language</span>
              <div className="flex rounded-lg border overflow-hidden text-xs font-medium">
                {(["th", "en"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => {
                      setLocale(l);
                      setIsOpen(false);
                    }}
                    className={
                      "px-2.5 py-1 transition-colors " +
                      (locale === l
                        ? "bg-primary text-primary-foreground"
                        : "bg-card text-muted-foreground")
                    }
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
  );

  if (landing) {
    return (
      <nav className="fixed inset-x-0 top-0 z-30 px-3 sm:px-6">
        <div className="relative mx-auto max-w-6xl">
          <div
            className={cn(
              "pt-3 motion-safe:transition-[padding] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
              scrolled
                ? "lg:pr-0 motion-safe:delay-150"
                : "lg:pr-[264px] xl:pr-[360px] motion-safe:delay-0",
            )}
          >
            {bar}
            {menu}
          </div>
          <LogoTab hidden={scrolled} />
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-3 z-30 px-3 pt-3 sm:px-6">
      {bar}
      {menu}
    </nav>
  );
}
