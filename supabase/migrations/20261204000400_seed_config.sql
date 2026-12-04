-- Configurable entitlements. Access is never hardcoded in the app: it asks
-- user_has_entitlement(key). Limits/flags here are product defaults an admin can change.
insert into public.entitlements (key, description) values
  ('karaoke.basic', 'Sing with licensed tracks and personal files'),
  ('record.audio', 'Audio recording'),
  ('record.video', 'Video recording'),
  ('effects.basic', 'Basic reverb/echo/EQ presets'),
  ('effects.advanced', 'Pitch correction, compression, full vocal chain'),
  ('video.filters.advanced', 'Advanced video filters and premium backgrounds'),
  ('editor.advanced', 'Advanced timeline editing and premium text animations'),
  ('export.advanced', 'Custom resolution/bitrate exports, no watermark'),
  ('analytics.advanced', 'Detailed performance analytics'),
  ('storage.gb', 'Cloud storage quota in GB'),
  ('publish.monthly', 'Published recordings per month')
on conflict do nothing;

insert into public.plans (id, name) values ('free', 'Free'), ('premium', 'SurSangam Premium') on conflict do nothing;

insert into public.plan_entitlements (plan_id, entitlement_key, limit_value) values
  ('free', 'karaoke.basic', null), ('free', 'record.audio', null), ('free', 'record.video', null),
  ('free', 'effects.basic', null), ('free', 'storage.gb', 2), ('free', 'publish.monthly', 30),
  ('premium', 'effects.advanced', null), ('premium', 'video.filters.advanced', null), ('premium', 'editor.advanced', null),
  ('premium', 'export.advanced', null), ('premium', 'analytics.advanced', null), ('premium', 'storage.gb', 50), ('premium', 'publish.monthly', null)
on conflict do nothing;
