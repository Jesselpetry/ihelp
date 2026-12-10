"use client";

import { useRef, type AnimationEvent, type MouseEvent, type PointerEvent } from "react";

/*
 * "Pull the post-it": grab a วิชามาแรง note with the mouse and tug it. The
 * paper swings from its tape (the tape stays put), stretching less the further
 * you pull; let go and it springs back and wobbles to rest. A real click still
 * opens the course: only a press that moved counts as a pull.
 *
 * The hook writes --pull-x, --pull-y and --pull-r on the link and toggles
 * data-pulling / data-wobble; the `.post-it-pull` rules in app/styles/landing.css turn
 * them into motion. Touch is left alone, so phones can still swipe the
 * carousel. Following the pointer never re-renders React.
 */

/** How far the paper can go: px sideways, px down, px up, degrees of swing. */
const MAX_X = 12;
const MAX_DOWN = 26;
const MAX_UP = 8;
const MAX_TURN = 10;

/** Pointer travel (px) before a press becomes a pull rather than a click. */
const DEADZONE = 5;

/** Rubber band: follows 1:1 at first, then flattens out toward `max`. */
const rubber = (d: number, max: number) => Math.sign(d) * max * (1 - Math.exp(-Math.abs(d) / (max * 2.2)));

export function usePostItPull<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const press = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  // Survives pointerup so the click that follows a pull can be cancelled.
  const pulled = useRef(false);

  const set = (x: number, y: number, r: number) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--pull-x", `${x}px`);
    el.style.setProperty("--pull-y", `${y}px`);
    el.style.setProperty("--pull-r", `${r}deg`);
  };

  const onPointerDown = (event: PointerEvent<T>) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    pulled.current = false;
  };

  const onPointerMove = (event: PointerEvent<T>) => {
    const p = press.current;
    const el = ref.current;
    if (!p || !el || p.id !== event.pointerId) return;
    const dx = event.clientX - p.x;
    const dy = event.clientY - p.y;
    if (!p.moved) {
      if (Math.hypot(dx, dy) < DEADZONE) return;
      p.moved = true;
      pulled.current = true;
      el.setPointerCapture(event.pointerId);
      el.removeAttribute("data-wobble");
      el.setAttribute("data-pulling", "");
    }
    // Pivots on the tape: pulling right swings the bottom right (counter-clockwise).
    set(rubber(dx, MAX_X), dy > 0 ? rubber(dy, MAX_DOWN) : rubber(dy, MAX_UP), -rubber(dx, MAX_TURN));
  };

  const release = (event: PointerEvent<T>) => {
    const p = press.current;
    const el = ref.current;
    if (!p || p.id !== event.pointerId) return;
    press.current = null;
    if (!el || !p.moved) return;
    el.removeAttribute("data-pulling");
    set(0, 0, 0);
    // Restart the wobble even if the last one is still playing.
    el.removeAttribute("data-wobble");
    void el.offsetWidth;
    el.setAttribute("data-wobble", "");
  };

  const onClickCapture = (event: MouseEvent<T>) => {
    if (!pulled.current) return;
    pulled.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return {
    ref,
    onPointerDown,
    onPointerMove,
    onPointerUp: release,
    onPointerCancel: release,
    onClickCapture,
    onAnimationEnd: (event: AnimationEvent<T>) => {
      if (event.animationName === "post-it-wobble") ref.current?.removeAttribute("data-wobble");
    },
    // Links and images drag as files by default, which would steal the pull.
    onDragStart: (event: MouseEvent<T>) => event.preventDefault(),
  };
}
