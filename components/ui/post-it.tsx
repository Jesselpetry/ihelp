import type { CSSProperties, ReactNode } from "react";
import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Standardized Post-it sticky-note color palette.
 * `yellow`, `blue`, and `green` match the Figma landing cards (702:380, 702:191, 702:389);
 * `pink`, `orange`, and `cream` provide extra stationery tones for reuse across the app.
 */
export const POST_IT_COLORS = {
  yellow: { bg: "#f8df3d", ink: "#000000" },
  blue: { bg: "#44a8fe", ink: "#000000" },
  green: { bg: "#a3e738", ink: "#000000" },
  pink: { bg: "#ff9bb5", ink: "#000000" },
  orange: { bg: "#ffb347", ink: "#000000" },
  cream: { bg: "#fef9d7", ink: "#000000" },
} as const;

export type PostItColor = keyof typeof POST_IT_COLORS;

/** Standardized masking-tape finishes for `<PostItTape />`. */
export const POST_IT_TAPE_VARIANTS = {
  classic: "rgba(255, 251, 145, 0.54)",
  clear: "rgba(255, 255, 255, 0.45)",
  kraft: "rgba(218, 189, 142, 0.62)",
  pink: "rgba(255, 192, 208, 0.56)",
  blue: "rgba(173, 216, 255, 0.54)",
} as const;

export type PostItTapeVariant = keyof typeof POST_IT_TAPE_VARIANTS;

/** A length in px, or any CSS length string (e.g. `"12cqw"`) for tape that scales with its card. */
type PostItLength = number | string;

const toCss = (v: PostItLength) => (typeof v === "number" ? `${v}px` : v);

export interface PostItTapeProps {
  /** Tape finish (default `"classic"` translucent yellow masking tape). */
  variant?: PostItTapeVariant;
  /** Horizontal offset (px or CSS length) from the card's center. */
  offsetX?: PostItLength;
  /** Vertical offset (px or CSS length) from the card's top edge. */
  offsetY?: PostItLength;
  /** Rotation in degrees. */
  rotate?: number;
  /** Tape width, px or CSS length (default `116`). */
  width?: PostItLength;
  /** Tape height, px or CSS length (default `32`). */
  height?: PostItLength;
  className?: string;
}

/**
 * Decorative translucent masking-tape strip with subtle cellulose paper texture.
 * Can be used inside `<PostIt />` or standalone on any relatively-positioned card.
 */
export function PostItTape({
  variant = "classic",
  offsetX = 0,
  offsetY = -16,
  rotate = 0,
  width = 116,
  height = 32,
  className,
}: PostItTapeProps) {
  return (
    <span
      aria-hidden
      style={{
        position: "absolute",
        backgroundColor: POST_IT_TAPE_VARIANTS[variant],
        width,
        height,
        top: offsetY,
        transform: `translateX(calc(-50% + ${toCss(offsetX)})) rotate(${rotate}deg)`,
      }}
      className={cn(
        "post-it-tape pointer-events-none absolute left-1/2 select-none",
        className,
      )}
    />
  );
}

export interface PostItActionProps {
  /** Matches the parent Post-it color so the pill text & arrow match the paper. */
  color?: PostItColor;
  /** Show the Figma diagonal-arrow glyph (default `true`). */
  showArrow?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Standardized black pill CTA badge/button for Post-it cards.
 * Uses `currentColor` on the diagonal arrow SVG so it works with every `PostItColor`.
 */
export function PostItAction({
  color = "yellow",
  showArrow = true,
  children,
  className,
}: PostItActionProps) {
  return (
    <span
      style={{ color: POST_IT_COLORS[color].bg }}
      className={cn(
        "inline-flex items-center gap-[8px] rounded-full bg-black px-[18px] py-[9px] text-[16px] font-bold leading-none",
        className,
      )}
    >
      {children}
      {showArrow && (
        <svg
          aria-hidden="true"
          width="11"
          height="11"
          viewBox="0 0 12.7464 12.7453"
          fill="none"
          className="shrink-0"
        >
          <path
            d="M12.7464 11.9281V0H0.818337V2.51779L8.43669 2.5233L0 10.9611L1.78426 12.7453L10.2209 4.30866L10.2287 11.6759V11.9281H12.7464Z"
            fill="currentColor"
          />
        </svg>
      )}
    </span>
  );
}

export interface PostItViewsProps {
  /** Number of visits/views to display. */
  count: number;
  /** Accessible description and hover tooltip (e.g. "Visited 3 times"). */
  label?: string;
  className?: string;
}

/**
 * Compact visited/view counter pill for Post-it cards (`Eye` icon + count).
 * Uses `currentColor` ink on a translucent paper pill so it never competes
 * with `<PostItAction />`.
 */
export function PostItViews({ count, label, className }: PostItViewsProps) {
  const visited = count > 0;
  return (
    <span
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center gap-[6px] rounded-full px-[12px] py-[9px] text-[16px] font-bold leading-none tabular-nums",
        visited
          ? "bg-black/10 text-black/85"
          : "bg-black/[0.05] text-black/50",
        className,
      )}
    >
      <Eye className="size-[15px] shrink-0" strokeWidth={2.25} aria-hidden="true" />
      <span aria-hidden={Boolean(label)}>{count.toLocaleString()}</span>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}

export interface PostItProps {
  /** Paper color preset (default `"yellow"`). */
  color?: PostItColor;
  /** Card rotation in degrees (default `0`). */
  tilt?: number;
  /** Vertical offset in px (default `0`). */
  drop?: number;
  /** Show top tape strip (`true` = default tape, `false` = no tape, or pass `PostItTapeProps`). */
  tape?: boolean | PostItTapeProps;
  /** Apply tactile paper grain & lighting texture (default `true`). */
  texture?: boolean;
  /** Semantic root element (default `"article"`). */
  as?: "article" | "div";
  className?: string;
  surfaceClassName?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Reusable Post-it sticky-note card primitive with tactile paper texture,
 * standardized stationery colors, tilt/drop placement, and optional masking tape.
 */
export function PostIt({
  color = "yellow",
  tilt = 0,
  drop = 0,
  tape = true,
  texture = true,
  as: Tag = "article",
  className,
  surfaceClassName,
  style,
  children,
}: PostItProps) {
  const palette = POST_IT_COLORS[color];
  const tapeProps: PostItTapeProps | null =
    tape === false ? null : tape === true ? {} : tape;

  const wrapperTransform =
    tilt !== 0 || drop !== 0
      ? `translateY(${drop}px) rotate(${tilt}deg)`
      : undefined;

  return (
    <Tag
      style={{
        ...(wrapperTransform ? { transform: wrapperTransform } : {}),
        color: palette.ink,
        ...style,
      }}
      className={cn("relative font-kodchasan", className)}
    >
      <div
        style={{ backgroundColor: palette.bg }}
        className={cn(
          "relative overflow-hidden rounded-[2px] shadow-[0_4px_6px_rgba(0,0,0,0.22),0_1px_2px_rgba(0,0,0,0.12)]",
          texture && "post-it-paper",
          surfaceClassName,
        )}
      >
        {children}
      </div>
      {tapeProps && <PostItTape {...tapeProps} />}
    </Tag>
  );
}
