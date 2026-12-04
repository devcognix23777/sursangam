-- Storage buckets. Media buckets are PRIVATE: clients never get a guessable public URL.
-- Playback uses short-lived signed URLs minted by the `media-url` edge function after
-- can_view_recording() passes. Paths are <owner_uuid>/<recording_uuid>/<file>.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('recordings', 'recordings', false, 524288000, array['audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/x-wav','video/mp4','video/quicktime','image/jpeg','image/png','application/json']),
  ('user-music', 'user-music', false, 524288000, array['audio/mpeg','audio/wav','audio/x-wav','audio/mp4','audio/x-m4a','audio/aac','video/mp4','video/quicktime']),
  ('catalogue', 'catalogue', false, 209715200, array['audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/flac']),
  ('avatars', 'avatars', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Owners write only inside their own top-level folder.
create policy "own folder write" on storage.objects for insert to authenticated
  with check (bucket_id in ('recordings', 'user-music', 'avatars') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own folder update" on storage.objects for update to authenticated
  using (bucket_id in ('recordings', 'user-music', 'avatars') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own folder delete" on storage.objects for delete to authenticated
  using (bucket_id in ('recordings', 'user-music', 'avatars') and (storage.foldername(name))[1] = auth.uid()::text);

-- Direct reads: owner's own personal music only. Recording media is read via signed URLs.
create policy "own music read" on storage.objects for select to authenticated
  using (bucket_id = 'user-music' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own recording media read" on storage.objects for select to authenticated
  using (bucket_id = 'recordings' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars public read" on storage.objects for select using (bucket_id = 'avatars');
-- No policy grants reads on 'catalogue': only the service role (edge function) can sign those.
