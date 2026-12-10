"use client";

import { BookOpen, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SectionTitle } from "@/components/ui/section-title";
import { useLocale, t, type LText } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const L: Record<string, LText> = {
  sectionTitle: {
    th: "คลังเรียนรู้ IT KMITL",
    en: "IT KMITL Learning Library",
  },
  sectionSubtitle: {
    th: "สรุปเนื้อหา แบบทดสอบ คลังโจทย์ และสไลด์เลกเชอร์ ชั้นปีที่ 1 ครบทุกวิชา",
    en: "Summaries, quizzes, problem banks, and lecture slides for all Year 1 courses",
  },
  searchPlaceholder: {
    th: "ค้นหารหัสวิชา หรือชื่อวิชา...",
    en: "Search course code or name...",
  },
  clearSearch: { th: "ล้างการค้นหา", en: "Clear search" },
};

export interface LibraryHeaderProps {
  query: string;
  onQueryChange: (query: string) => void;
  className?: string;
}

export function LibraryHeader({
  query,
  onQueryChange,
  className,
}: LibraryHeaderProps) {
  const { locale } = useLocale();

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <SectionTitle
        icon={<BookOpen className="size-full" strokeWidth={2} />}
        align="center"
        size="lg"
        subtitle={t(L.sectionSubtitle, locale)}
      >
        {t(L.sectionTitle, locale)}
      </SectionTitle>

      {/* Centered Search Input */}
      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t(L.searchPlaceholder, locale)}
          aria-label={t(L.searchPlaceholder, locale)}
          className="h-10 rounded-full border-border/80 bg-card pl-10 pr-9 text-xs sm:text-sm shadow-xs transition-colors focus-visible:ring-2 focus-visible:ring-primary/20 dark:border-white/10 dark:bg-card placeholder:text-muted-foreground/70"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            title={t(L.clearSearch, locale)}
            aria-label={t(L.clearSearch, locale)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
