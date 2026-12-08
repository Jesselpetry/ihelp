"use client";

import { useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, t, type LText } from "@/lib/i18n";

/**
 * The playlist chrome both video players share: the clip picker, previous/next
 * with a clip counter, and the "autoplay next clip" switch. The players only
 * differ in how they play a clip (a YouTube iframe or a native <video>).
 */

const L = {
  pick: { th: "เลือกวิดีโอ", en: "Choose a video" },
  clip: { th: "คลิป", en: "Clip" },
  prev: { th: "คลิปก่อนหน้า", en: "Previous clip" },
  next: { th: "คลิปถัดไป", en: "Next clip" },
  autoNext: { th: "เล่นคลิปถัดไปอัตโนมัติ", en: "Autoplay next clip" },
} satisfies Record<string, LText>;

/*
 * The autoplay switch is one preference for every player on the site, kept in
 * localStorage. useSyncExternalStore reads it without a setState-in-effect and
 * renders the default (on) on the server, so hydration never disagrees.
 */
const AUTO_NEXT_KEY = "ihelp:video-auto-next";
const autoNextListeners = new Set<() => void>();

function readAutoNext(): boolean {
  try {
    return window.localStorage.getItem(AUTO_NEXT_KEY) !== "off";
  } catch {
    return true;
  }
}

function writeAutoNext(on: boolean) {
  try {
    window.localStorage.setItem(AUTO_NEXT_KEY, on ? "on" : "off");
  } catch {
    // Private mode or storage disabled: the switch still works for this page.
  }
  autoNextListeners.forEach((listener) => listener());
}

function subscribeAutoNext(listener: () => void) {
  autoNextListeners.add(listener);
  return () => autoNextListeners.delete(listener);
}

export function useAutoNext(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribeAutoNext, readAutoNext, () => true);
  return [on, writeAutoNext];
}

export function ClipPicker({
  labels,
  index,
  onPick,
}: {
  labels: string[];
  index: number;
  onPick: (i: number) => void;
}) {
  const { locale } = useLocale();
  return (
    <nav aria-label={t(L.pick, locale)} className="mb-2 flex flex-wrap gap-1.5">
      {labels.map((label, i) => (
        <button
          key={`${i}-${label}`}
          type="button"
          onClick={() => onPick(i)}
          aria-current={i === index ? "true" : undefined}
          className={
            i === index
              ? "rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              : "rounded-full border px-3 py-1 text-xs text-muted-foreground hover:bg-muted"
          }
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

const NAV_BUTTON =
  "inline-flex size-8 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40";

/** Previous / "Clip i/n" / next, then any extra controls, then the autoplay switch. */
export function ClipNav({
  index,
  count,
  onPick,
  autoNext,
  onAutoNext,
  children,
}: {
  index: number;
  count: number;
  onPick: (i: number) => void;
  autoNext: boolean;
  onAutoNext: (on: boolean) => void;
  children?: React.ReactNode;
}) {
  const { locale } = useLocale();
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onPick(index - 1)}
        disabled={index === 0}
        aria-label={t(L.prev, locale)}
        className={NAV_BUTTON}
      >
        <ChevronLeft className="size-4" />
      </button>
      <span className="min-w-16 text-center text-xs tabular-nums text-muted-foreground">
        {`${t(L.clip, locale)} ${index + 1}/${count}`}
      </span>
      <button
        type="button"
        onClick={() => onPick(index + 1)}
        disabled={index === count - 1}
        aria-label={t(L.next, locale)}
        className={NAV_BUTTON}
      >
        <ChevronRight className="size-4" />
      </button>
      {children}
      <label className="ml-auto inline-flex cursor-pointer select-none items-center gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          checked={autoNext}
          onChange={(event) => onAutoNext(event.target.checked)}
          className="size-3.5 accent-primary"
        />
        {t(L.autoNext, locale)}
      </label>
    </div>
  );
}
