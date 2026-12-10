import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const SECTION_TITLE_TONES = {
  brand: {
    text: "text-[#0768ea]",
    icon: "text-[#0768ea]",
  },
  primary: {
    text: "text-primary",
    icon: "text-primary",
  },
  amber: {
    text: "text-amber-600 dark:text-amber-400",
    icon: "text-amber-500",
  },
  fire: {
    text: "text-[#dc2626] dark:text-[#ef4444]",
    icon: "text-[#ef4444]",
  },
} as const;

export type SectionTitleTone = keyof typeof SECTION_TITLE_TONES;
export type SectionTitleIconTone = "inherit" | SectionTitleTone;

export const SECTION_TITLE_SIZES = {
  display: {
    heading:
      "font-kodchasan text-[clamp(32px,3.4vw,52px)] font-bold leading-[1.234]",
    icon: "size-[clamp(30px,3.1vw,45px)]",
    gap: "gap-2.5 sm:gap-3",
    strokeClass: "section-title-stroke",
    iconStrokeClass: "section-title-icon-stroke",
  },
  lg: {
    heading: "font-kodchasan text-2xl sm:text-3xl font-bold leading-tight",
    icon: "size-7 sm:size-8",
    gap: "gap-2",
    strokeClass: "section-title-stroke-sm",
    iconStrokeClass: "section-title-icon-stroke-sm",
  },
  md: {
    heading: "font-kodchasan text-lg sm:text-xl font-bold leading-snug",
    icon: "size-5 sm:size-6",
    gap: "gap-1.5",
    strokeClass: "section-title-stroke-sm",
    iconStrokeClass: "section-title-icon-stroke-sm",
  },
} as const;

export type SectionTitleSize = keyof typeof SECTION_TITLE_SIZES;

export interface SectionTitleProps {
  children: ReactNode;
  icon?: ReactNode;
  subtitle?: ReactNode;
  as?: "h1" | "h2" | "h3" | "h4";
  align?: "center" | "left";
  tone?: SectionTitleTone;
  /** Override the icon's color/effect independently of the heading text (e.g. `"fire"`). */
  iconTone?: SectionTitleIconTone;
  size?: SectionTitleSize;
  stroke?: boolean;
  /** Gently arch the icon and title text along a subtle convex curve. */
  curve?: boolean;
  className?: string;
  iconClassName?: string;
  titleClassName?: string;
}

function segmentGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("th", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

/**
 * Computes a gentle convex arch offset (center highest, edges dropping slightly)
 * for item `index` out of `total` items along the heading.
 */
function curveOffset(
  index: number,
  total: number,
  maxDropEm = 0.2,
  maxAngleDeg = 6.5,
): { y: number; deg: number } {
  if (total <= 1) return { y: 0, deg: 0 };
  const t = (index / (total - 1)) * 2 - 1;
  return {
    y: Number((maxDropEm * t * t).toFixed(4)),
    deg: Number((maxAngleDeg * t).toFixed(2)),
  };
}

function CurvedGlyphs({
  graphemes,
  startIndex,
  totalItems,
  className,
}: {
  graphemes: string[];
  startIndex: number;
  totalItems: number;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={cn("inline-flex items-baseline", className)}>
      {graphemes.map((glyph, i) => {
        const { y, deg } = curveOffset(startIndex + i, totalItems);
        return (
          <span
            key={i}
            style={{ transform: `translateY(${y}em) rotate(${deg}deg)` }}
            className="inline-block origin-center whitespace-pre"
          >
            {glyph}
          </span>
        );
      })}
    </span>
  );
}

/**
 * Reusable sticker-style section heading with an optional bare leading icon
 * and outer white stroke + shadow (`paint-order: stroke fill`) matching the title text.
 */
export function SectionTitle({
  children,
  icon,
  subtitle,
  as: Tag = "h2",
  align = "center",
  tone = "brand",
  iconTone = "inherit",
  size = "display",
  stroke = true,
  curve = false,
  className,
  iconClassName,
  titleClassName,
}: SectionTitleProps) {
  const rawId = useId();
  const gradId = `st-fire-${rawId.replace(/:/g, "")}`;
  const toneStyles = SECTION_TITLE_TONES[tone];
  const resolvedIconTone = iconTone === "inherit" ? tone : iconTone;
  const iconToneClass = SECTION_TITLE_TONES[resolvedIconTone].icon;
  const isFireIcon = Boolean(icon && resolvedIconTone === "fire");
  const sizeStyles = SECTION_TITLE_SIZES[size];

  const textValue =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : null;
  const graphemes = curve && textValue ? segmentGraphemes(textValue) : null;
  const iconSlot = icon ? 1 : 0;
  const totalCurveItems = graphemes ? iconSlot + graphemes.length : 0;
  const iconCurve = graphemes ? curveOffset(0, totalCurveItems) : null;

  const baseFireStyle = isFireIcon
    ? ({ "--st-fire-fill": `url(#${gradId}-base)` } as CSSProperties)
    : undefined;
  const flareFireStyle = isFireIcon
    ? ({ "--st-fire-fill": `url(#${gradId}-flare)` } as CSSProperties)
    : undefined;

  return (
    <div
      className={cn(
        "flex flex-col",
        align === "center"
          ? "items-center text-center"
          : "items-start text-left",
        className,
      )}
    >
      {isFireIcon && (
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          className="pointer-events-none absolute size-0 overflow-hidden"
        >
          <defs>
            <linearGradient
              id={`${gradId}-base`}
              x1="0%"
              y1="100%"
              x2="15%"
              y2="0%"
            >
              <stop
                offset="0%"
                stopColor="#991b1b"
                className="section-title-fire-stop-1"
              />
              <stop
                offset="42%"
                stopColor="#dc2626"
                className="section-title-fire-stop-2"
              />
              <stop
                offset="78%"
                stopColor="#ef4444"
                className="section-title-fire-stop-3"
              />
              <stop
                offset="100%"
                stopColor="#f97316"
                className="section-title-fire-stop-4"
              />
            </linearGradient>
            <linearGradient
              id={`${gradId}-flare`}
              x1="15%"
              y1="100%"
              x2="0%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="40%" stopColor="#ef4444" />
              <stop offset="76%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
        </svg>
      )}
      <Tag
        className={cn(
          "inline-flex items-center",
          sizeStyles.gap,
          sizeStyles.heading,
          toneStyles.text,
        )}
      >
        {icon && (
          <span
            aria-hidden="true"
            style={
              iconCurve
                ? {
                    transform: `translateY(${iconCurve.y}em) rotate(${iconCurve.deg}deg)`,
                  }
                : undefined
            }
            className={cn(
              "relative inline-flex shrink-0 items-center justify-center",
              sizeStyles.icon,
              iconToneClass,
              iconClassName,
            )}
          >
            {stroke && (
              <span
                className={cn(
                  "pointer-events-none absolute inset-0 inline-flex items-center justify-center",
                  sizeStyles.iconStrokeClass,
                )}
              >
                {icon}
              </span>
            )}
            <span
              style={baseFireStyle}
              className={cn(
                "relative inline-flex size-full items-center justify-center",
                isFireIcon && "section-title-icon-fire",
              )}
            >
              {icon}
            </span>
            {isFireIcon && (
              <span
                style={flareFireStyle}
                className="pointer-events-none absolute inset-0 inline-flex items-center justify-center section-title-icon-fire section-title-icon-fire-flare"
              >
                {icon}
              </span>
            )}
          </span>
        )}
        {graphemes ? (
          <span className={cn("relative inline-flex", titleClassName)}>
            <span className="sr-only">{textValue}</span>
            {stroke && (
              <CurvedGlyphs
                graphemes={graphemes}
                startIndex={iconSlot}
                totalItems={totalCurveItems}
                className={cn(
                  "pointer-events-none absolute inset-0 select-none text-white",
                  sizeStyles.strokeClass,
                )}
              />
            )}
            <CurvedGlyphs
              graphemes={graphemes}
              startIndex={iconSlot}
              totalItems={totalCurveItems}
              className="relative"
            />
          </span>
        ) : (
          <span className={cn(stroke && sizeStyles.strokeClass, titleClassName)}>
            {children}
          </span>
        )}
      </Tag>
      {subtitle && (
        <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
          {subtitle}
        </p>
      )}
    </div>
  );
}
