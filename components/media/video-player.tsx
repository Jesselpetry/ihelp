"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, t, type LText } from "@/lib/i18n";
import { VIDEO_PROVIDERS, type VideoProviderId } from "@/lib/media/providers";
import { loadYouTubeIframeApi, type YTPlayer } from "@/lib/media/youtube-iframe-api";
import { ClipNav, ClipPicker, useAutoNext } from "@/components/media/playlist-controls";

/** One clip: the provider's id for it, and what the picker and the caption call it. */
export interface PlayerVideo {
  id: string;
  label: string;
}

const L = {
  // The provider's name is appended, so "Watch on" + "YouTube" reads the same as
  // the fixed string it replaced and a second embeddable provider needs no text.
  openOn: { th: "เปิดใน", en: "Watch on" },
} satisfies Record<string, LText>;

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
  const [autoNext, setAutoNext] = useAutoNext();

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
        <ClipPicker labels={playable.map((video) => video.label)} index={index} onPick={go} />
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
        <ClipNav
          index={index}
          count={playable.length}
          onPick={go}
          autoNext={autoNext}
          onAutoNext={setAutoNext}
        />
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
