/*
 * Geometry shared by the landing hero and วิชามาแรง (Figma 702:166, a
 * 1512px-wide frame).
 *
 * The decorative layers are placed in Figma pixels and scaled with the hero's
 * width, so every screen sees the same composition instead of a fixed 1512px
 * picture cropped at the edges. <LandingHero> sets two units on its <section>
 * (an inline-size container, so `cqw` is the hero's width):
 *
 * - `--hero-u`, one Figma px at full scale (100cqw / 1512). Used by the dome,
 *   so its curve keeps the Figma proportions.
 * - `--hero-d`, one Figma px for the building and clouds, drawn at ~78% of the
 *   frame (100cqw / 1940). At full scale they crowded the text on a 100%-zoom
 *   laptop; this matches how the design looked at 70–80% browser zoom.
 *
 * Neither drops below 0.42px: under ~635px (~815px for decor) the layers stop
 * shrinking and crop at the sides, so phones still get a building and clouds
 * they can make out.
 *
 * Text and controls do not use these units; they have their own clamp() and
 * breakpoint sizes so they stay readable at every width.
 */

export const HERO_FRAME_WIDTH = 1512;

/** Building and clouds are drawn as if the frame were this wide (1512 / 0.78). */
export const HERO_DECOR_FRAME_WIDTH = 1940;

export const HERO_UNIT = `max(0.42px, 100cqw / ${HERO_FRAME_WIDTH})`;
export const HERO_DECOR_UNIT = `max(0.42px, 100cqw / ${HERO_DECOR_FRAME_WIDTH})`;

/** A Figma length (px in the 1512 frame) at full scale. */
export const fig = (px: number) => `calc(${px} * var(--hero-u))`;

/** A Figma length for the building and cloud layers (drawn smaller, see above). */
export const decor = (px: number) => `calc(${px} * var(--hero-d))`;
