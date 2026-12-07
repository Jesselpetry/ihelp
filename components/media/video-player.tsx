"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, t, type LText } from "@/lib/i18n";
import { VIDEO_PROVIDERS, type VideoProviderId } from "@/lib/media/providers";
import { loadYouTubeIframeApi, type YTPlayer } from "@/lib/media/youtube-iframe-api";

/** One clip: the provider's id for it, and what the picker and the caption call it. */
export interface PlayerVideo {
  id: string;
  label: string;
}

const L = {
  pick: { th: "เลือกวิดีโอ", en: "Choose a video" },
  // The provider's name is appended, so "Watch on" + "YouTube" reads the same as
  // the fixed string it replaced and a second embeddable provider needs no text.
  openOn: { th: "เปิดใน", en: "Watch on" },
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

/**
 * Plays one clip at a time in an embedded player, with a picker when there are
 * several. Where the clips come from, what their ids may look like and which
 * URLs they map to are all the provider's business (lib/media/providers.ts).
 *
 * With more than one clip it is a playlist: previous/next buttons, a clip
 * counter, and — through YouTube's IFrame API — the next clip starts by itself
 * when one ends, for lecturers who cut a lecture into many short sections. The
 * switch for that is remembered across pages.
 *
 * A provider with no `embed` entry (OnLearn) is a link, never a player, so
 * there is nothing to draw and the component renders nothing.
 */
export function VideoPlayer({
  provider = "youtube",
  videos,
}: {
  provider?: VideoProviderId;
  videos: PlayerVideo[];
}) {
  const { locale } = useLocale();
  const { embed, label: providerLabel } = VIDEO_PROVIDERS[provider];

  // The id is the one part of the authored text that ends up inside a URL, so
  // it is checked again here: a caller that skipped the fence parser cannot put
  // an arbitrary string into an iframe src.
  const playable = embed ? videos.filter((video) => embed.isValidId(video.id)) : [];
  const isPlaylist = provider === "youtube" && playable.length > 1;

  const [index, setIndex] = useState(0);
  // The clip the iframe was loaded with. Once the API is attached, switching
  // clips goes through loadVideoById and this stays put; before that, a switch
  // reloads the iframe with a new src.
  const [srcId, setSrcId] = useState(() => playable[0]?.id ?? "");
  const autoNext = useSyncExternalStore(subscribeAutoNext, readAutoNext, () => true);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  // The API's callbacks outlive renders, so they read the live values here.
  const live = useRef({ index: 0, autoNext: true, ids: [] as string[] });
  const ids = playable.map((video) => video.id).join("\n");
  useEffect(() => {
    live.current.autoNext = autoNext;
    live.current.ids = ids ? ids.split("\n") : [];
  }, [autoNext, ids]);

  useEffect(() => {
    if (!isPlaylist || !iframeRef.current) return;
    let cancelled = false;
    const element = iframeRef.current;
    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(element, {
          // The embed is served from youtube-nocookie.com; the API talks to
          // youtube.com unless told otherwise, and then hears nothing back.
          host: new URL(element.src).origin,
          events: {
            onStateChange: (event) => {
              if (event.data !== YT.PlayerState.ENDED || !live.current.autoNext) return;
              const next = live.current.index + 1;
              const nextId = live.current.ids[next];
              if (!nextId) return;
              live.current.index = next;
              setIndex(next);
              event.target.loadVideoById(nextId);
            },
          },
        });
      })
      // Without the API the playlist still works by hand: buttons reload the src.
      .catch(() => {});
    return () => {
      cancelled = true;
      // Not destroy(): that removes the iframe React still owns.
      playerRef.current = null;
    };
  }, [isPlaylist, srcId]);

  const active = playable[Math.min(index, playable.length - 1)];
  if (!embed || !active) return null;

  const go = (i: number) => {
    const target = playable[i];
    if (!target || i === index) return;
    live.current.index = i;
    setIndex(i);
    if (playerRef.current) playerRef.current.loadVideoById(target.id);
    else setSrcId(target.id);
  };

  const src = isPlaylist
    ? `${embed.embedUrl(srcId || active.id)}?enablejsapi=1&rel=0&playsinline=1`
    : embed.embedUrl(active.id);

  return (
    <figure className="my-5">
      {playable.length > 1 && (
        <nav
          aria-label={t(L.pick, locale)}
          className="mb-2 flex flex-wrap gap-1.5"
        >
          {playable.map((video, i) => (
            <button
              key={video.id}
              type="button"
              onClick={() => go(i)}
              aria-current={i === index ? "true" : undefined}
              className={
                i === index
                  ? "rounded-full border border-primary bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                  : "rounded-full border px-3 py-1 text-xs text-muted-foreground hover:bg-muted"
              }
            >
              {video.label}
            </button>
          ))}
        </nav>
      )}

      {/*
       * The wrapper owns the 16:9 box and the iframe fills it absolutely, so
       * the player keeps its shape from a 400px phone up to the reader's full
       * width without the iframe's own default 300x150 showing through.
       */}
      <div className="relative w-full overflow-hidden rounded-xl border bg-muted">
        <div style={{ paddingTop: "56.25%" }} />
        <iframe
          ref={iframeRef}
          key={isPlaylist ? srcId : active.id}
          src={src}
          title={active.label}
          aria-label={active.label}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>

      {isPlaylist && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label={t(L.prev, locale)}
            className="inline-flex size-8 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-16 text-center text-xs tabular-nums text-muted-foreground">
            {`${t(L.clip, locale)} ${index + 1}/${playable.length}`}
          </span>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === playable.length - 1}
            aria-label={t(L.next, locale)}
            className="inline-flex size-8 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
          <label className="ml-auto inline-flex cursor-pointer select-none items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={autoNext}
              onChange={(event) => writeAutoNext(event.target.checked)}
              className="size-3.5 accent-primary"
            />
            {t(L.autoNext, locale)}
          </label>
        </div>
      )}

      <figcaption className="mt-2 text-sm text-muted-foreground">
        {active.label}
        {" · "}
        <a
          className="text-primary underline underline-offset-4 hover:opacity-80"
          href={embed.watchUrl(active.id)}
          target="_blank"
          rel="noreferrer"
        >
          {`${t(L.openOn, locale)} ${providerLabel}`}
        </a>
      </figcaption>
    </figure>
  );
}
