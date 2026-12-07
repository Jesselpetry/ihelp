/**
 * Loads YouTube's IFrame Player API once per page and hands back its `YT`
 * namespace, so the video player can hear when a clip ends and start the next.
 *
 * Only the handful of members the player uses are typed. The API attaches to an
 * iframe that is already on the page (its src carries `enablejsapi=1`), so the
 * markup stays server-rendered and lazy-loaded; the script only adds the
 * ended/playing events and `loadVideoById`.
 *
 * Client-only: touches `window` and `document`.
 */

export interface YTPlayer {
  loadVideoById(videoId: string): void;
  destroy(): void;
}

export interface YTPlayerEvent {
  data: number;
  target: YTPlayer;
}

interface YTNamespace {
  Player: new (
    element: HTMLIFrameElement,
    options: {
      /** Origin of the embed. Must match the iframe's (youtube-nocookie.com) or messages are dropped. */
      host?: string;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: YTPlayerEvent) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const SRC = "https://www.youtube.com/iframe_api";
let pending: Promise<YTNamespace> | null = null;

export function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") return Promise.reject(new Error("client only"));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (pending) return pending;

  pending = new Promise<YTNamespace>((resolve, reject) => {
    // The API calls this global once it is ready; keep any earlier handler.
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onerror = () => {
      pending = null;
      reject(new Error("YouTube IFrame API failed to load"));
    };
    document.head.appendChild(script);
  });
  return pending;
}
