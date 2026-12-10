/**
 * วิชามาแรง on the home page: which courses this browser opens most.
 *
 * Visits are counted in localStorage only. Nothing leaves the device and
 * nothing is stored on the server, in line with the site's rule of not
 * tracking anyone across days (see lib/analytics.ts). Until a browser has
 * history, the home page shows DEFAULT_TRENDING_CODES.
 */

const STORAGE_KEY = "ihelp:course-visits:v1";
/** Fired on window when this tab records a visit ("storage" only fires in other tabs). */
const CHANGE_EVENT = "ihelp:course-visits";

export const DEFAULT_TRENDING_CODES = ["PSTAT", "OOP", "BFIT"] as const;
export const TRENDING_COUNT = 3;

type VisitRecord = { count: number; last: number };
export type CourseVisits = Record<string, VisitRecord>;

export interface TrendingCourseEntry {
  code: string;
  visits: number;
  lastVisited: number | null;
}

export function parseCourseVisits(raw: string | null): CourseVisits {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const out: CourseVisits = {};
    for (const [code, v] of Object.entries(data as Record<string, unknown>)) {
      const rec = v as Partial<VisitRecord> | null;
      if (rec && typeof rec.count === "number" && typeof rec.last === "number") {
        out[code] = { count: rec.count, last: rec.last };
      }
    }
    return out;
  } catch {
    return {};
  }
}

/** Raw stored string, or null. Stable between calls, so safe as a useSyncExternalStore snapshot. */
export function readCourseVisitsRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function subscribeCourseVisits(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Counts one visit to a course page, by catalog code (e.g. "PSTAT"). */
export function recordCourseVisit(code: string): void {
  try {
    const visits = parseCourseVisits(readCourseVisitsRaw());
    const prev = visits[code];
    visits[code] = { count: (prev?.count ?? 0) + 1, last: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(visits));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Private mode or storage full: the home page falls back to the defaults.
  }
}

/** Returns how many times `code` has been visited in the given snapshot. */
export function getCourseVisitCount(raw: string | null, code: string): number {
  return parseCourseVisits(raw)[code]?.count ?? 0;
}

/**
 * The top `count` courses with their recorded visit stats: most visited first
 * (ties go to the most recent), topped up from the defaults so there are
 * always `count` entries.
 */
export function trendingCourseEntries(
  raw: string | null,
  isKnown: (code: string) => boolean,
  count: number = TRENDING_COUNT,
): TrendingCourseEntry[] {
  const visits = parseCourseVisits(raw);
  const ranked: TrendingCourseEntry[] = Object.entries(visits)
    .filter(([code]) => isKnown(code))
    .sort(([, a], [, b]) => b.count - a.count || b.last - a.last)
    .map(([code, rec]) => ({
      code,
      visits: rec.count,
      lastVisited: rec.last,
    }));

  const picked = ranked.slice(0, count);
  for (const code of DEFAULT_TRENDING_CODES) {
    if (picked.length >= count) break;
    if (!picked.some((entry) => entry.code === code)) {
      picked.push({ code, visits: 0, lastVisited: null });
    }
  }
  return picked;
}

/**
 * The codes to show: most visited first (ties go to the most recent), topped
 * up from the defaults so there are always `count` cards.
 */
export function trendingCourseCodes(
  raw: string | null,
  isKnown: (code: string) => boolean,
  count: number = TRENDING_COUNT,
): string[] {
  return trendingCourseEntries(raw, isKnown, count).map((entry) => entry.code);
}
