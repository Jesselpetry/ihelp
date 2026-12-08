import { publicObjectUrl } from "@/lib/storage/public-url";

/**
 * Where a self-hosted lecture video is played from.
 *
 * A ```video fence names a clip by its key, e.g. `it-kmitl/pstat/week01/01-intro.mp4`.
 * The same key is the file's path under public/media/ on disk (gitignored) and
 * its object key in the public `ihelp-media` bucket, where `bun run media:sync`
 * puts it. With Supabase configured the bucket's URL is used; without it (a
 * local checkout with no .env.local) Next serves the file from public/media/.
 *
 * Client-safe: publicObjectUrl() reads only NEXT_PUBLIC_SUPABASE_URL.
 */
export function mediaUrl(key: string): string {
  return publicObjectUrl("media", key) ?? `/media/${key}`;
}
