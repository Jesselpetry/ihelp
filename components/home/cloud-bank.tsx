import type { CSSProperties } from "react";
import { decor } from "@/components/home/hero-geometry";

/*
 * The clouds of the landing hero, built from one cloud shape
 * (public/home/cloud.svg, 1000 × 416) instead of a flattened Figma export.
 * Every cloud is its own element: the SVG is a CSS mask and the fill is a CSS
 * gradient, so tint, opacity and fade are styles. Two groups:
 *
 * - <CloudBank>, the bottom group on the dome's shoulders (`BANK`). Rendered
 *   by <TrendingCourses> in a box whose top edge is the dome's top; y is
 *   measured from there and x from the screen edge.
 * - <SkyClouds>, the upper group (`SKY`): a few faint clouds behind the IT
 *   building, kept to the sides so the eye stays on the wordmark. Rendered by
 *   <LandingHero> before the building; y is measured from the hero's top.
 *
 * Each cloud drifts on a slow ellipse (`cloud-sway` in app/styles/landing.css):
 * sideways by --sway and up/down by --bob; further-back clouds move less and
 * slower, for depth. Only `translate` moves
 * (the mirror uses `transform`, so the two never fight), and the motion stops
 * for prefers-reduced-motion. Positions and sizes are Figma px at the decor
 * scale (`decor()`).
 */

const CLOUD_SRC = "/home/cloud.svg";
const CLOUD_RATIO = 416 / 1000;

type Layer = "sky" | "far" | "back" | "front";

/**
 * One cloud of a mirrored pair: it is drawn on the left as written and again on
 * the right, flipped, at the same height, size and moment of its sway, so the
 * two sides always move as mirror images of each other.
 */
type BankCloud = {
  /**
   * Horizontal offset. From the screen edge inward (negative = hangs off
   * screen), or with `from: "middle"`, from the centre line outward.
   */
  x: number;
  /** Top, measured from the group's top edge. */
  y: number;
  /** Width; height follows the cloud's 1000 × 416 shape. */
  w: number;
  layer: Layer;
  from?: "edge" | "middle";
  /** Mirror the left cloud's shape (its right twin is mirrored back). */
  flip?: boolean;
  /** One drift loop in seconds; the default comes from the layer. */
  s?: number;
};

/** Painted in order: far, then back, then front. */
const BANK: BankCloud[] = [
  // Far: high, small, very pale — the distance behind the bank.
  { x: -40, y: -165, w: 400, layer: "far", flip: true, s: 34 },
  { x: 200, y: -110, w: 340, layer: "far", s: 30 },
  // Back: tall, pale, fading into mist at the bottom. Each overlaps the next by a third or more.
  { x: -170, y: -150, w: 640, layer: "back", s: 26 },
  { x: 220, y: -70, w: 520, layer: "back", flip: true, s: 23 },
  { x: 470, y: -20, w: 420, layer: "back", s: 28 },
  { x: 20, y: -30, w: 320, layer: "back", from: "middle", s: 29 },
  // Front: one continuous ridge stepping down toward the middle, then tucking behind the dome.
  { x: -120, y: 100, w: 600, layer: "front", flip: true, s: 19 },
  { x: -220, y: -35, w: 700, layer: "front", s: 21 },
  { x: 250, y: 5, w: 520, layer: "front", s: 17 },
  { x: 520, y: 45, w: 380, layer: "front", flip: true, s: 20 },
  { x: 760, y: 75, w: 280, layer: "front", s: 16 },
];

/**
 * Each layer's drift loop: `amp` sideways and `bob` up/down (Figma px, either
 * way), one full loop every `s` seconds. Nearer layers move more, for depth.
 */
const SWAY: Record<Layer, { amp: number; bob: number; s: number }> = {
  sky: { amp: 40, bob: 0, s: 45 },
  far: { amp: 12, bob: 4, s: 32 },
  back: { amp: 16, bob: 6, s: 25 },
  // Neighbours overlap by a third or more, so even out of step they never open a gap.
  front: { amp: 22, bob: 8, s: 19 },
};

/** Upper group: few, faint, at the sides, high and behind the building. */
const SKY: BankCloud[] = [
  { x: -170, y: 410, w: 420, layer: "sky", s: 42 },
  { x: -70, y: 470, w: 290, layer: "sky", flip: true, s: 48 },
];

const SHAPE = `url(${CLOUD_SRC}) center / 100% 100% no-repeat`;
/** Cloud shape ∩ a top-to-bottom fade. */
const SHAPE_FADING = `${SHAPE}, linear-gradient(#000 45%, transparent 95%)`;

const fading = (fill: string, opacity: number): CSSProperties => ({
  background: fill,
  opacity,
  mask: SHAPE_FADING,
  WebkitMask: SHAPE_FADING,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
});

const LAYER_STYLE: Record<Layer, CSSProperties> = {
  sky: fading("linear-gradient(to bottom, #ffffff 20%, #d6e7ff 100%)", 0.22),
  far: fading("linear-gradient(to bottom, #ffffff 10%, #cfe2ff 100%)", 0.38),
  back: fading("linear-gradient(to bottom, #ffffff 15%, #b7d4ff 100%)", 0.6),
  front: {
    // A faint blue band mid-cloud for depth; white again at the bottom so it melts into the corner fill.
    background: "linear-gradient(to bottom, #ffffff 0%, #eef5ff 45%, #ffffff 85%)",
    mask: SHAPE,
    WebkitMask: SHAPE,
  },
};

/** Lays out a cloud list as mirrored pairs: each cloud on the left, then its flipped twin on the right. */
function Clouds({ clouds }: { clouds: BankCloud[] }) {
  return clouds.flatMap(({ x, y, w, layer, from = "edge", flip, s }, i) => {
    const sway = SWAY[layer];
    const cycle = s ?? sway.s;
    // Same delay for both twins, so they stay in step; spread across the list so pairs don't.
    const delay = `${-((i * 7) % cycle)}s`;

    return (["left", "right"] as const).map((side) => {
      const position: CSSProperties =
        from === "middle"
          ? // Measured outward from the centre line.
            { [side === "left" ? "right" : "left"]: `calc(50% + ${decor(x)})` }
          : { [side]: decor(x) };
      const mirrored = (side === "right") !== Boolean(flip);
      return (
        <span
          key={`${i}-${side}`}
          data-layer={layer}
          style={
            {
              ...position,
              top: decor(y),
              width: decor(w),
              height: decor(w * CLOUD_RATIO),
              transform: mirrored ? "scaleX(-1)" : undefined,
              // The right twin sways the opposite way: a mirror image in motion too.
              "--sway": decor(side === "right" ? -sway.amp : sway.amp),
              "--bob": decor(sway.bob),
              animationDuration: `${cycle}s`,
              animationDelay: delay,
              ...LAYER_STYLE[layer],
            } as CSSProperties
          }
          className="cloud-sway absolute block"
        />
      );
    });
  });
}

/** Upper group, behind the building. Render in the hero before the building, at the hero's top. */
export function SkyClouds() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 select-none">
      <Clouds clouds={SKY} />
    </div>
  );
}

/** Bottom group, on the dome's shoulders. Render in a box whose top edge is the dome's top. */
export function CloudBank() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 select-none">
      {/* Soft light behind the side clouds (the radial glows in Figma 706:721); none in the middle, to keep the sky clear. */}
      <span
        style={{ top: decor(-420), left: decor(-450), width: decor(1100), height: decor(840) }}
        className="absolute bg-[radial-gradient(closest-side,rgb(255_255_255/0.45),transparent)]"
      />
      <span
        style={{ top: decor(-420), right: decor(-450), width: decor(1100), height: decor(840) }}
        className="absolute bg-[radial-gradient(closest-side,rgb(255_255_255/0.45),transparent)]"
      />

      <Clouds clouds={BANK} />

      {/*
       * Ground fill in the bottom-left and bottom-right corners, over the cloud
       * bottoms: 80% white at the screen edge fading upward, so the clouds run
       * into the white panel while its edge still reads as a separate surface. White in dark mode too (a fade into the
       * dark dome turned grey); there the dome's edge separates them.
       */}
      {(["left", "right"] as const).map((side) => (
        <span
          key={side}
          style={{
            [side]: 0,
            top: decor(-80),
            width: decor(880),
            height: decor(520),
            background: `radial-gradient(120% 100% at ${side === "left" ? "0%" : "100%"} 100%, rgb(255 255 255 / 0.8) 58%, rgb(255 255 255 / 0) 92%)`,
          }}
          className="absolute"
        />
      ))}
    </div>
  );
}
