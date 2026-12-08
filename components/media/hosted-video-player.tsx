"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useLocale, t, type LText } from "@/lib/i18n";
import type { PlayerVideo } from "@/components/media/video-player";
import { ClipNav, ClipPicker, useAutoNext } from "@/components/media/playlist-controls";
import { mediaUrl } from "@/lib/media/media-url";

const L = {
  speed: { th: "ความเร็ว", en: "Speed" },
  open: { th: "เปิดไฟล์วิดีโอ", en: "Open video file" },
} satisfies Record<string, LText>;

const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

/*
 * Playback speed is remembered across clips and pages, like the autoplay
 * switch: students who watch at 1.5x want every clip at 1.5x.
 */
const RATE_KEY = "ihelp:video-rate";
const rateListeners = new Set<() => void>();

function readRate(): number {
  try {
    const value = Number(window.localStorage.getItem(RATE_KEY));
    return (RATES as readonly number[]).includes(value) ? value : 1;
  } catch {
    return 1;
  }
}

function writeRate(rate: number) {
  try {
    window.localStorage.setItem(RATE_KEY, String(rate));
  } catch {
    // Storage disabled: the choice still applies to this player.
  }
  rateListeners.forEach((listener) => listener());
}

function subscribeRate(listener: () => void) {
  rateListeners.add(listener);
  return () => rateListeners.delete(listener);
}

/**
 * Plays self-hosted lecture clips (```video fence, `ihelp-media` bucket) in a
 * native <video>: no third-party player, no tracking, and the browser's own
 * controls, seeking and picture-in-picture.
 *
 * With more than one clip it is a playlist like the YouTube player: picker,
 * previous/next, counter, and the next clip starts by itself when one ends
 * (the `ended` event — no API to load). A clip picked while another is playing
 * keeps playing. Speed is a site-wide preference.
 *
 * The keys were validated by parseVideoFence(); mediaUrl() turns one into the
 * bucket URL, or /media/<key> on a checkout without Supabase.
 */
export function HostedVideoPlayer({ videos }: { videos: PlayerVideo[] }) {
  const { locale } = useLocale();
  const [index, setIndex] = useState(0);
  const [autoNext, setAutoNext] = useAutoNext();
  const rate = useSyncExternalStore(subscribeRate, readRate, () => 1);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Set when the next clip should start as soon as it has loaded.
  const playOnLoad = useRef(false);

  const active = videos[Math.min(index, videos.length - 1)];
  if (!active) return null;
  const isPlaylist = videos.length > 1;

  const go = (i: number) => {
    if (i < 0 || i >= videos.length || i === index) return;
    const element = videoRef.current;
    playOnLoad.current = Boolean(element && !element.paused && !element.ended);
    setIndex(i);
  };

  const onEnded = () => {
    if (!autoNext || index >= videos.length - 1) return;
    playOnLoad.current = true;
    setIndex(index + 1);
  };

  const onLoaded = () => {
    const element = videoRef.current;
    if (!element) return;
    // A new src resets playbackRate to 1; put the reader's speed back.
    element.playbackRate = rate;
    if (playOnLoad.current) {
      playOnLoad.current = false;
      element.play().catch(() => {});
    }
  };

  const pickRate = (value: number) => {
    writeRate(value);
    if (videoRef.current) videoRef.current.playbackRate = value;
  };

  const src = mediaUrl(active.id);

  const speed = (
    <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      {t(L.speed, locale)}
      <select
        value={rate}
        onChange={(event) => pickRate(Number(event.target.value))}
        className="rounded-md border bg-background px-1.5 py-1 text-xs tabular-nums"
      >
        {RATES.map((value) => (
          <option key={value} value={value}>
            {`${value}×`}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <figure className="my-5">
      {isPlaylist && (
        <ClipPicker labels={videos.map((video) => video.label)} index={index} onPick={go} />
      )}

      <div className="overflow-hidden rounded-xl border bg-black">
        <video
          ref={videoRef}
          src={src}
          title={active.label}
          aria-label={active.label}
          controls
          preload="metadata"
          playsInline
          onLoadedMetadata={onLoaded}
          onEnded={onEnded}
          className="aspect-[4/3] w-full sm:aspect-video"
        />
      </div>

      {isPlaylist ? (
        <ClipNav
          index={index}
          count={videos.length}
          onPick={go}
          autoNext={autoNext}
          onAutoNext={setAutoNext}
        >
          {speed}
        </ClipNav>
      ) : (
        <div className="mt-2 flex">{speed}</div>
      )}

      <figcaption className="mt-2 text-sm text-muted-foreground">
        {active.label}
        {" · "}
        <a
          className="text-primary underline underline-offset-4 hover:opacity-80"
          href={src}
          target="_blank"
          rel="noreferrer"
        >
          {t(L.open, locale)}
        </a>
      </figcaption>
    </figure>
  );
}
