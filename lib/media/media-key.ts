/**
 * A self-hosted clip's key as a ```video fence writes it — lowercase kebab-case
 * folders and a `.mp4` file, e.g. `it-kmitl/pstat/week01/01-intro.mp4`. Nothing
 * that could step out of the bucket or carry a query string gets through.
 *
 * Pure, no imports: the fence parser (lib/docs/fences.ts) and the scripts use it.
 * The URL for a key comes from mediaUrl() in lib/media/media-url.ts.
 */
const MEDIA_KEY = /^(?:[a-z0-9][a-z0-9-]*\/)+[a-z0-9][a-z0-9-]*\.mp4$/;

export function isValidMediaKey(key: string): boolean {
  return MEDIA_KEY.test(key);
}
