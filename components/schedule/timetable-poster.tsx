"use client";

import { forwardRef } from "react";
import { IHELP_GRADIENT_CSS } from "@/lib/courses/course-theme";
import { t, type Locale } from "@/lib/i18n";
import {
  DAYS_OF_WEEK,
  type ScheduledClassSlot,
} from "@/lib/schedule/y1s2-data";
import { QrMark } from "./timetable-qr";
import {
  DAY_LABEL_SHORT,
  compactTime,
  courseTitleLines,
  getGridHourRange,
  hourLabel,
  placeSlot,
  sectionLabel,
  slotDurationHours,
  slotKey,
} from "./timetable-layout";

/**
 * The timetable as an image/PDF page: fixed pixel size per paper format. It
 * mirrors the on-screen grid (`timetable-grid.tsx`) — one frame with the
 * gradient band and the student's badge on top and the weekly grid below —
 * then a footer with the summary and an optional QR card.
 *
 * Colours are literal hex values, not theme tokens, so the export looks the
 * same in light and dark mode and prints well on white paper.
 */

export type PosterSizeId = "16x9" | "a4-landscape" | "a4-portrait";

export const POSTER_SIZES: Record<
  PosterSizeId,
  { width: number; height: number; label: { th: string; en: string } }
> = {
  "16x9": { width: 1920, height: 1080, label: { th: "16:9", en: "16:9" } },
  "a4-landscape": { width: 1754, height: 1240, label: { th: "A4 แนวนอน", en: "A4 landscape" } },
  "a4-portrait": { width: 1240, height: 1754, label: { th: "A4 แนวตั้ง", en: "A4 portrait" } },
};

export interface PosterPerson {
  name: string | null;
  studentId: string | null;
  avatarUrl: string | null;
  initial: string;
}

const C = {
  ink: "#101828",
  inkSoft: "#475467",
  muted: "#667085",
  line: "#e4e7ec",
  surface: "#ffffff",
  page: "#f5f7fb",
  blockBg: "#f7f8fa",
  blockLine: "#e1e4ea",
};

export const TimetablePoster = forwardRef<
  HTMLDivElement,
  {
    size: PosterSizeId;
    slots: ScheduledClassSlot[];
    locale: Locale;
    termLabel: string;
    subtitle: string;
    person: PosterPerson | null;
    summary: string;
    siteLabel: string;
    /** QR card in the bottom-right corner; null hides it. */
    qr?: { url: string } | null;
  }
>(function TimetablePoster(
  { size, slots, locale, termLabel, subtitle, person, summary, siteLabel, qr = null },
  ref,
) {
  const { width, height } = POSTER_SIZES[size];
  // Type scale: 1 at 1600 px wide, so A4 portrait stays legible when printed.
  const k = Math.min(1.2, Math.max(0.8, width / 1600));
  const px = (n: number) => Math.round(n * k);
  const pad = px(48);
  const { startHour, hours } = getGridHourRange(slots);
  const vertical = height > width;
  const tracks = hours.length * 2;
  const line = `1px solid ${C.line}`;
  const ellipsis = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } as const;

  const qrCard = qr && (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: px(16),
        background: "#ffffff",
        border: `1px solid ${C.line}`,
        borderRadius: px(18),
        padding: `${px(12)}px ${px(24)}px ${px(12)}px ${px(12)}px`,
        boxShadow: "0 12px 32px -12px rgba(16, 24, 40, 0.22), 0 2px 6px rgba(16, 24, 40, 0.06)",
        flexShrink: 0,
        color: C.ink,
      }}
    >
      <QrMark value={qr.url} size={px(104)} color={C.ink} />
      <div style={{ lineHeight: 1.3 }}>
        <div style={{ fontSize: px(17), fontWeight: 700 }}>
          {locale === "th" ? "สแกนดูตารางเรียน" : "Scan to view timetable"}
        </div>
        <div style={{ fontSize: px(14), color: C.muted, marginTop: px(2) }}>
          {locale === "th" ? "หรือเข้าเว็บ iHelp" : "or visit iHelp"}
        </div>
        <div style={{ fontSize: px(13), fontWeight: 600, color: C.inkSoft, marginTop: px(8) }}>
          {siteLabel}
        </div>
      </div>
    </div>
  );

  return (
    <div
      ref={ref}
      style={{
        width,
        height,
        padding: pad,
        background: C.page,
        color: C.ink,
        display: "flex",
        flexDirection: "column",
        gap: px(20),
        boxSizing: "border-box",
        fontFamily: "inherit",
      }}
    >
      {/* One frame, like the on-screen grid: gradient band on top, grid below. */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          background: C.surface,
          border: `1px solid ${C.line}`,
          borderRadius: px(20),
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: IHELP_GRADIENT_CSS,
            padding: `${px(24)}px ${px(32)}px`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: px(24),
            color: "#ffffff",
            flexShrink: 0,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: px(34), fontWeight: 700, lineHeight: 1.15 }}>
              {locale === "th" ? "ตารางเรียน" : "Timetable"}
            </div>
            <div style={{ fontSize: px(16), opacity: 0.8, marginTop: px(4), ...ellipsis }}>
              {termLabel} · {subtitle}
            </div>
          </div>

          {person && (person.name || person.studentId) && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: px(12),
                background: "#ffffff",
                color: C.ink,
                borderRadius: 999,
                padding: `${px(6)}px ${px(24)}px ${px(6)}px ${px(6)}px`,
                flexShrink: 0,
                maxWidth: "55%",
              }}
            >
              {(person.avatarUrl || person.initial) && (
                <div
                  style={{
                    position: "relative",
                    width: px(48),
                    height: px(48),
                    borderRadius: 999,
                    background: "#eef0f4",
                    color: C.ink,
                    fontSize: px(19),
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    flexShrink: 0,
                  }}
                >
                  {person.initial}
                  {person.avatarUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- captured by html-to-image, which needs a plain <img>
                    <img
                      src={person.avatarUrl}
                      alt=""
                      crossOrigin="anonymous"
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  )}
                </div>
              )}
              <div style={{ minWidth: 0, lineHeight: 1.25, paddingLeft: person.avatarUrl || person.initial ? 0 : px(18) }}>
                {person.name && (
                  <div style={{ fontSize: px(18), fontWeight: 600, ...ellipsis }}>{person.name}</div>
                )}
                {person.studentId && (
                  <div style={{ fontSize: px(13), color: C.muted, fontVariantNumeric: "tabular-nums" }}>
                    {person.studentId}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Grid — landscape: days down, hours across (as on screen);
            portrait: days across, hours down, so an A4 portrait page isn't
            mostly empty rows. */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: vertical
              ? `${px(72)}px repeat(${DAYS_OF_WEEK.length}, minmax(0, 1fr))`
              : `${px(80)}px repeat(${tracks}, minmax(0, 1fr))`,
            gridTemplateRows: vertical
              ? `${px(48)}px repeat(${tracks}, minmax(0, 1fr))`
              : `${px(44)}px repeat(${DAYS_OF_WEEK.length}, minmax(0, 1fr))`,
          }}
        >
          <div style={{ gridColumn: 1, gridRow: 1, borderRight: line, borderBottom: line }} />
          {hours.map((h, i) => (
            <div
              key={`h-${h}`}
              style={{
                ...(vertical
                  ? { gridColumn: 1, gridRow: `${2 + i * 2} / span 2`, borderRight: line, borderTop: i > 0 ? line : undefined, justifyContent: "center", paddingTop: px(10) }
                  : { gridColumn: `${2 + i * 2} / span 2`, gridRow: 1, borderBottom: line, borderLeft: i > 0 ? line : undefined, alignItems: "center", paddingLeft: px(12) }),
                display: "flex",
                fontSize: px(14),
                color: C.muted,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {hourLabel(h)}
            </div>
          ))}

          {DAYS_OF_WEEK.map((day, d) => (
            <div key={`row-${day}`} style={{ display: "contents" }}>
              <div
                style={{
                  ...(vertical
                    ? { gridColumn: d + 2, gridRow: 1, borderBottom: line, borderLeft: d > 0 ? line : undefined }
                    : { gridColumn: 1, gridRow: d + 2, borderRight: line, borderTop: d > 0 ? line : undefined }),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: px(17),
                  fontWeight: 600,
                }}
              >
                {t(DAY_LABEL_SHORT[day], locale)}
              </div>
              {hours.map((h, i) => (
                <div
                  key={`c-${day}-${h}`}
                  style={
                    vertical
                      ? { gridColumn: d + 2, gridRow: `${2 + i * 2} / span 2`, borderLeft: d > 0 ? line : undefined, borderTop: i > 0 ? line : undefined }
                      : { gridColumn: `${2 + i * 2} / span 2`, gridRow: d + 2, borderTop: d > 0 ? line : undefined, borderLeft: i > 0 ? line : undefined }
                  }
                />
              ))}
            </div>
          ))}

          {slots.map((s) => {
            const place = placeSlot(s, startHour);
            if (!place) return null;
            const [head, tail] = courseTitleLines(s.courseCode, s.courseNameEn, slotDurationHours(s));
            return (
              <div
                key={slotKey(s)}
                style={{
                  ...(vertical
                    ? { gridColumn: place.gridRow, gridRow: place.gridColumn }
                    : place),
                  margin: px(6),
                  padding: `${px(10)}px ${px(14)}px`,
                  background: C.blockBg,
                  border: `1px solid ${C.blockLine}`,
                  borderRadius: px(12),
                  display: "flex",
                  flexDirection: "column",
                  gap: px(4),
                  minWidth: 0,
                  overflow: "hidden",
                  zIndex: 1,
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", fontSize: px(18), lineHeight: 1.3, minWidth: 0 }}>
                  <span style={{ fontWeight: 600, color: C.ink, letterSpacing: "-0.01em", ...(tail ? ellipsis : { overflow: "hidden" }) }}>{head}</span>
                  {tail && (
                    <span style={{ fontWeight: 400, color: C.inkSoft, ...ellipsis }}>{tail}</span>
                  )}
                </div>
                <div
                  style={{
                    marginTop: "auto",
                    display: "flex",
                    flexDirection: vertical ? "column" : "row",
                    justifyContent: "space-between",
                    gap: vertical ? px(2) : px(8),
                    fontSize: px(13),
                    color: C.muted,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <span style={ellipsis}>
                    {compactTime(s.timeStr)} · {s.room}
                  </span>
                  <span style={{ whiteSpace: "nowrap" }}>{sectionLabel(s)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer: summary on the left, the QR card under the grid's right edge. */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: px(24),
          fontSize: px(14),
          color: C.muted,
          flexShrink: 0,
        }}
      >
        <span>
          {summary}
          {!qr && ` · ${siteLabel}`}
        </span>
        {qrCard}
      </div>
    </div>
  );
});
