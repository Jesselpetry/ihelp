-- =============================================================================
-- iHelp - lecture video bucket.
--
-- `bun run media:sync` creates the bucket itself when it is missing, with the
-- same settings, so this file is the record of what the bucket should be.
-- Apply by hand in the Supabase SQL editor if you ever need to recreate it.
-- Re-runnable.
-- =============================================================================

-- Public bucket: a <video> element range-requests a plain URL, and the slides
-- of the same lectures already sit in the public ihelp-library bucket.
-- Only .mp4 is accepted, and nothing over 50 MB (a compressed clip is 1-5 MB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ihelp-media', 'ihelp-media', true, 52428800, array['video/mp4'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists ihelp_media_read on storage.objects;
create policy ihelp_media_read on storage.objects
  for select
  using (bucket_id = 'ihelp-media');

-- No insert/update/delete policies: only the service role (media:sync) writes.
