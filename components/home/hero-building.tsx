import { decor } from "@/components/home/hero-geometry";

/*
 * The IT building line art behind the landing hero (Figma 702:555), fading out
 * to the left and right. A slanted band of light sweeps across it now and then
 * (`building-light` in app/styles/landing.css; off for prefers-reduced-motion). The
 * light is cut to the drawing itself (the SVG is also used as a CSS mask), so
 * the lines light up fully and the see-through faces glow a little.
 */

const BUILDING_SRC = "/home/it-building.svg";
const BUILDING_SHAPE = `url(${BUILDING_SRC}) center / 100% 100% no-repeat`;

/** The sweep: a soft white band with a bright core, slanted like a reflection. */
const LIGHT_BAND =
  "linear-gradient(100deg, transparent 15%, rgb(255 255 255 / 0.25) 38%, rgb(255 255 255 / 0.95) 50%, rgb(255 255 255 / 0.25) 62%, transparent 85%)";

export function HeroBuilding() {
  return (
    <div
      aria-hidden
      style={{ top: decor(124), width: decor(1679.1), aspectRatio: "1679.1 / 1641.08" }}
      className="pointer-events-none absolute left-1/2 -z-10 max-w-none -translate-x-1/2 select-none [mask-image:linear-gradient(to_right,transparent_8%,rgb(0_0_0/0.35)_20%,#000_34%,#000_66%,rgb(0_0_0/0.35)_80%,transparent_92%)]"
    >
      <img
        src={BUILDING_SRC}
        alt=""
        width={1679}
        height={1641}
        decoding="async"
        fetchPriority="low"
        className="block h-auto w-full"
      />
      <span
        style={{ mask: BUILDING_SHAPE, WebkitMask: BUILDING_SHAPE }}
        className="absolute inset-0 overflow-hidden motion-reduce:hidden"
      >
        <span style={{ background: LIGHT_BAND }} className="building-light absolute inset-y-0 left-0 w-[45%]" />
      </span>
    </div>
  );
}
