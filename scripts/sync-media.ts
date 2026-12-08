/**
 * Uploads public/media/** (compressed lecture clips, .mp4) to the public
 * `ihelp-media` Supabase Storage bucket, creating the bucket first if it is
 * missing (settings as in db/sql/0004_media.sql).
 *
 * The files stay on disk (gitignored), like public/assets. A ```video fence
 * names a clip by its path under public/media/, which is also its object key;
 * lib/media/media-url.ts turns that into the bucket URL. How to compress a clip
 * before it lands here: docs/MEDIA_HOSTING.md.
 *
 * Usage:
 *   bun run media:sync              # create the bucket if needed, upload what is missing
 *   bun run media:sync -- --dry-run # list what would be uploaded, touch nothing
 *   bun run media:sync -- --force   # re-upload everything
 *
 * Outward-facing (it publishes files): ask the owner before running it.
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, read from
 * the environment or from .env.local.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { isValidMediaKey } from "../lib/media/media-key";
import { BUCKETS } from "../lib/storage/buckets";
import { listBucketKeys, storageConfig } from "./storage-keys";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MEDIA_DIR = path.join(ROOT, "public", "media");
const BUCKET = BUCKETS.media;
const CONCURRENCY = 4;
// A clip is never edited in place — a re-cut gets a new name — so the CDN may
// keep it for a year.
const CACHE_CONTROL = "max-age=31536000";
const FILE_SIZE_LIMIT = 50 * 1024 * 1024;

const dryRun = process.argv.includes("--dry-run");
const force = process.argv.includes("--force");

const config = storageConfig(ROOT);
if (!config) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
  process.exit(1);
}
const STORAGE = config;
const HEADERS = { Authorization: `Bearer ${STORAGE.serviceKey}`, apikey: STORAGE.serviceKey };

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".DS_Store") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

async function ensureBucket(): Promise<boolean> {
  const res = await fetch(`${STORAGE.url}/storage/v1/bucket/${BUCKET}`, { headers: HEADERS });
  if (res.ok) return false;
  if (dryRun) {
    console.log(`bucket ${BUCKET} does not exist — would create it (public, video/mp4, ≤50 MB)`);
    return true;
  }
  const created = await fetch(`${STORAGE.url}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...HEADERS, "Content-Type": "application/json" },
    body: JSON.stringify({
      id: BUCKET,
      name: BUCKET,
      public: true,
      file_size_limit: FILE_SIZE_LIMIT,
      allowed_mime_types: ["video/mp4"],
    }),
  });
  if (!created.ok) throw new Error(`create bucket ${BUCKET}: ${created.status} ${await created.text()}`);
  console.log(`created bucket ${BUCKET}`);
  return true;
}

async function upload(file: string, key: string): Promise<number> {
  const body = fs.readFileSync(file);
  const res = await fetch(`${STORAGE.url}/storage/v1/object/${BUCKET}/${key}`, {
    method: "POST",
    headers: {
      ...HEADERS,
      "Content-Type": "video/mp4",
      "Cache-Control": CACHE_CONTROL,
      "x-upsert": "true",
    },
    body: new Uint8Array(body),
  });
  if (!res.ok) throw new Error(`${key}: ${res.status} ${await res.text()}`);
  return body.length;
}

// Wrapped rather than left at top level: tsx transforms this file to CJS,
// where a top-level await throws ERR_REQUIRE_ASYNC_MODULE.
async function main() {
  const files = walk(MEDIA_DIR).map((file) => ({
    file,
    key: path.relative(MEDIA_DIR, file).split(path.sep).join("/"),
  }));

  const bad = files.filter(({ key }) => !isValidMediaKey(key));
  if (bad.length) {
    console.error("these files are not lowercase kebab-case .mp4, so no fence could play them:");
    for (const { key } of bad) console.error(`  public/media/${key}`);
    process.exit(1);
  }
  const big = files.filter(({ file }) => fs.statSync(file).size > FILE_SIZE_LIMIT);
  if (big.length) {
    console.error("over 50 MB — compress first (docs/MEDIA_HOSTING.md):");
    for (const { key } of big) console.error(`  public/media/${key}`);
    process.exit(1);
  }

  const isNew = await ensureBucket();
  const have = force || isNew ? new Set<string>() : await listBucketKeys(BUCKET, STORAGE);
  const todo = files.filter(({ key }) => !have.has(key));
  const totalBytes = todo.reduce((sum, { file }) => sum + fs.statSync(file).size, 0);
  console.log(
    `${files.length} clips on disk, ${have.size} already in ${BUCKET}, ` +
      `${todo.length} to upload (${(totalBytes / 1048576).toFixed(1)} MB)`,
  );
  if (dryRun) {
    for (const { key } of todo) console.log(`  ${key}`);
    return;
  }

  let sent = 0;
  const failures: string[] = [];
  const queue = [...todo];
  async function worker() {
    for (;;) {
      const job = queue.pop();
      if (!job) return;
      try {
        const bytes = await upload(job.file, job.key);
        sent += bytes;
        console.log(`  ${job.key}`);
      } catch (err) {
        failures.push((err as Error).message);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  console.log(`uploaded ${todo.length - failures.length} clips, ${(sent / 1048576).toFixed(1)} MB`);
  if (failures.length) {
    console.error(`\n${failures.length} failures:`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exit(1);
  }
}

main();
