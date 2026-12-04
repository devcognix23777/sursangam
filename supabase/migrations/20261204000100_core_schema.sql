-- SurSangam core schema
-- Every user-owned table has RLS enabled. Privileged writes (subscriptions, moderation,
-- audit) go through the service role or SECURITY DEFINER functions with explicit checks.

-- gen_random_uuid() is built into Postgres 13+; no extension needed.

-- ───────────────────────── Enums ─────────────────────────
create type public.app_role as enum ('moderator', 'admin', 'super_admin');
create type public.age_bracket as enum ('13_17', '18_plus');
create type public.visibility as enum ('public', 'friends', 'custom_include', 'friends_except', 'only_me');
create type public.recording_status as enum ('draft', 'published', 'removed');
create type public.recording_kind as enum ('solo_audio', 'solo_video', 'duet', 'live');
create type public.request_status as enum ('pending', 'accepted', 'declined', 'cancelled');
create type public.license_status as enum ('pending', 'active', 'suspended', 'expired');
create type public.report_status as enum ('open', 'reviewing', 'actioned', 'dismissed');
create type public.report_reason as enum ('spam', 'harassment', 'hate', 'sexual', 'violence', 'self_harm', 'minor_safety', 'copyright', 'impersonation', 'other');
create type public.live_status as enum ('scheduled', 'open', 'live', 'ended');

-- ───────────────────────── Identity ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.]{3,24}$' and username !~ '^[._]|[._]$|\.\.'),
  display_name text not null check (char_length(display_name) between 1 and 50),
  bio text check (char_length(bio) <= 300),
  avatar_path text,
  cover_path text,
  location text check (char_length(location) <= 80),
  languages text[] not null default '{}',
  favourite_genres text[] not null default '{}',
  age_bracket public.age_bracket,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  default_visibility public.visibility not null default 'friends',
  allow_duet_invites_from text not null default 'friends' check (allow_duet_invites_from in ('everyone', 'friends', 'nobody')),
  allow_messages_from text not null default 'friends' check (allow_messages_from in ('everyone', 'friends', 'nobody')),
  discoverable boolean not null default true,
  contacts_sync_consent boolean not null default false,
  analytics_consent boolean not null default false,
  locale text not null default 'en',
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users (id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- ───────────────────────── Social graph ─────────────────────────
create table public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users (id) on delete cascade,
  receiver_id uuid not null references auth.users (id) on delete cascade,
  status public.request_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (sender_id <> receiver_id)
);
create unique index friend_requests_one_pending on public.friend_requests (least(sender_id, receiver_id), greatest(sender_id, receiver_id)) where status = 'pending';
create index on public.friend_requests (receiver_id, status);

-- One row per accepted friendship, stored with user_a < user_b.
create table public.friendships (
  user_a uuid not null references auth.users (id) on delete cascade,
  user_b uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);
create index on public.friendships (user_b);

create table public.followers (
  follower_id uuid not null references auth.users (id) on delete cascade,
  followee_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index on public.followers (followee_id);

create table public.blocks (
  blocker_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index on public.blocks (blocked_id);

-- ───────────────────────── Catalogue & licensing ─────────────────────────
create table public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  composer text,
  lyricist text,
  language text not null,
  duration_sec integer not null check (duration_sec > 0),
  cover_url text,
  tags text[] not null default '{}',
  modes text[] not null default '{audio,video}',
  is_duet_ready boolean not null default false,
  popularity integer not null default 0,
  created_at timestamptz not null default now()
);
create index on public.songs using gin (tags);
create index on public.songs (language, popularity desc);

create table public.song_licenses (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs (id) on delete cascade,
  licensor text not null,
  rights_holder text not null,
  agreement_ref text not null,
  territories text[] not null default '{WW}',
  allows_recording boolean not null default true,
  allows_publishing boolean not null default true,
  allows_video_sync boolean not null default false,
  status public.license_status not null default 'pending',
  valid_from date not null,
  valid_until date,
  notes text,
  created_at timestamptz not null default now(),
  check (valid_until is null or valid_until >= valid_from)
);
create index on public.song_licenses (song_id, status);

create table public.karaoke_tracks (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs (id) on delete cascade,
  storage_path text not null,           -- private bucket: catalogue/
  sample_rate integer not null check (sample_rate in (44100, 48000)),
  key_signature text,
  bpm numeric(6, 2),
  has_guide_vocal boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.lyrics (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs (id) on delete cascade,
  language text not null,
  script text not null default 'latin',
  body text not null,
  unique (song_id, language, script)
);

create table public.lyric_timestamps (
  id bigint generated always as identity primary key,
  lyrics_id uuid not null references public.lyrics (id) on delete cascade,
  line_index integer not null,
  word_index integer not null,
  word text not null,
  start_ms integer not null check (start_ms >= 0),
  end_ms integer not null,
  singer_part smallint check (singer_part in (1, 2, 3)),  -- 3 = both (duet)
  check (end_ms > start_ms),
  unique (lyrics_id, line_index, word_index)
);

-- Personal files a user imported and asserts rights to. Stored privately per user.
create table public.user_music_files (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  artist text,
  mime_type text not null check (mime_type in ('audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'video/mp4', 'video/quicktime')),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 524288000),
  duration_sec integer,
  storage_path text,
  rights_attested boolean not null check (rights_attested),
  created_at timestamptz not null default now()
);
create index on public.user_music_files (owner_id, created_at desc);

-- ───────────────────────── Recordings ─────────────────────────
create table public.recordings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  song_id uuid references public.songs (id) on delete set null,
  user_music_file_id uuid references public.user_music_files (id) on delete set null,
  kind public.recording_kind not null,
  title text not null check (char_length(title) between 1 and 120),
  caption text check (char_length(caption) <= 2200),
  cover_path text,
  duration_ms integer check (duration_ms >= 0),
  visibility public.visibility not null default 'friends',
  status public.recording_status not null default 'draft',
  allow_comments boolean not null default true,
  allow_sharing boolean not null default true,
  allow_downloads boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.recordings (owner_id, created_at desc);
create index on public.recordings (status, visibility, published_at desc);

create table public.recording_contributors (
  recording_id uuid not null references public.recordings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  part smallint not null check (part in (1, 2)),
  publication_approved boolean not null default false,
  approved_at timestamptz,
  primary key (recording_id, user_id)
);
create index on public.recording_contributors (user_id);

create table public.recording_assets (
  id uuid primary key default gen_random_uuid(),
  recording_id uuid not null references public.recordings (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('vocal_raw', 'vocal_processed', 'video_raw', 'mix', 'render', 'cover', 'waveform')),
  storage_path text not null unique,  -- private bucket "recordings": <owner_id>/<recording_id>/<file>
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  sample_rate integer,
  created_at timestamptz not null default now()
);
create index on public.recording_assets (recording_id);

-- Per-recording include/exclude entries for custom audiences.
create table public.recording_audiences (
  recording_id uuid not null references public.recordings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  mode text not null check (mode in ('include', 'exclude')),
  primary key (recording_id, user_id, mode)
);

-- Reusable named audience lists ("Family", "Choir").
create table public.audience_lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  unique (owner_id, name)
);
create table public.audience_members (
  list_id uuid not null references public.audience_lists (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (list_id, user_id)
);

-- ───────────────────────── Engagement ─────────────────────────
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  recording_id uuid not null references public.recordings (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.comments (recording_id, created_at);

create table public.comment_replies (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.comments (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.comment_replies (comment_id, created_at);

create table public.likes (
  recording_id uuid not null references public.recordings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recording_id, user_id)
);
create table public.shares (
  id uuid primary key default gen_random_uuid(),
  recording_id uuid not null references public.recordings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  destination text not null check (destination in ('in_app', 'instagram', 'youtube', 'whatsapp', 'facebook', 'system_share', 'link')),
  created_at timestamptz not null default now()
);
create table public.saved_recordings (
  recording_id uuid not null references public.recordings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recording_id, user_id)
);

-- ───────────────────────── Duet & live ─────────────────────────
create table public.duet_invitations (
  id uuid primary key default gen_random_uuid(),
  recording_id uuid not null references public.recordings (id) on delete cascade,
  inviter_id uuid not null references auth.users (id) on delete cascade,
  invitee_id uuid not null references auth.users (id) on delete cascade,
  invitee_part smallint not null check (invitee_part in (1, 2)),
  status public.request_status not null default 'pending',
  expires_at timestamptz not null default now() + interval '14 days',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (inviter_id <> invitee_id)
);
create index on public.duet_invitations (invitee_id, status);

create table public.live_rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users (id) on delete cascade,
  song_id uuid references public.songs (id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  status public.live_status not null default 'open',
  visibility public.visibility not null default 'friends',
  max_participants smallint not null default 2 check (max_participants between 2 and 2), -- P2P scope; SFU lifts this
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.live_room_participants (
  room_id uuid not null references public.live_rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'singer' check (role in ('host', 'singer')),
  invited_by uuid references auth.users (id),
  joined_at timestamptz,
  left_at timestamptz,
  primary key (room_id, user_id)
);

-- ───────────────────────── Notifications ─────────────────────────
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users (id) on delete cascade,
  actor_id uuid references auth.users (id) on delete set null,
  type text not null check (type in ('friend_request', 'friend_accepted', 'follow', 'like', 'comment', 'reply', 'duet_invite', 'duet_joined', 'live_invite', 'challenge', 'moderation', 'system')),
  entity_id uuid,
  payload jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications (recipient_id, created_at desc);

-- ───────────────────────── Challenges ─────────────────────────
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  song_id uuid references public.songs (id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_published boolean not null default false,
  created_by uuid references auth.users (id),
  check (ends_at > starts_at)
);

-- ───────────────────────── Premium (configurable) ─────────────────────────
create table public.entitlements (
  key text primary key,                 -- e.g. 'vocal.pitch_correction', 'storage.gb'
  description text not null
);
create table public.plans (
  id text primary key,                  -- 'free', 'premium_monthly'
  name text not null,
  store_product_ids jsonb not null default '{}',  -- {"ios": "...", "android": "..."}
  is_active boolean not null default true
);
create table public.plan_entitlements (
  plan_id text not null references public.plans (id) on delete cascade,
  entitlement_key text not null references public.entitlements (key) on delete cascade,
  limit_value numeric,                  -- null = unlimited / boolean grant
  primary key (plan_id, entitlement_key)
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id text not null references public.plans (id),
  store text not null check (store in ('app_store', 'play_store', 'manual')),
  store_transaction_id text,
  status text not null check (status in ('active', 'grace', 'expired', 'cancelled', 'refunded')),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store, store_transaction_id)
);
create index on public.subscriptions (user_id, status);

-- ───────────────────────── Trust & safety ─────────────────────────
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users (id) on delete cascade,
  target_type text not null check (target_type in ('recording', 'comment', 'reply', 'profile', 'live_room')),
  target_id uuid not null,
  reason public.report_reason not null,
  details text check (char_length(details) <= 2000),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index on public.reports (status, created_at);
create unique index reports_one_open_per_target on public.reports (reporter_id, target_type, target_id) where status in ('open', 'reviewing');

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null references auth.users (id),
  report_id uuid references public.reports (id) on delete set null,
  target_type text not null,
  target_id uuid not null,
  action text not null check (action in ('hide', 'remove', 'restore', 'warn', 'suspend', 'ban', 'dismiss')),
  reason text not null,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index on public.audit_logs (created_at desc);
