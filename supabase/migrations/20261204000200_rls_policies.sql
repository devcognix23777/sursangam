-- SurSangam authorization layer.
-- Helper functions are SECURITY DEFINER with a pinned search_path so policies can
-- consult other tables without recursive RLS, and are STABLE so Postgres can cache
-- them per statement.

-- ───────────────────────── Helpers ─────────────────────────
create or replace function public.has_role(r public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and (role = r or role = 'super_admin' or (r = 'moderator' and role = 'admin'))
  );
$$;

create or replace function public.are_friends(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select a is not null and b is not null and exists (
    select 1 from public.friendships where user_a = least(a, b) and user_b = greatest(a, b)
  );
$$;

create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select a is not null and b is not null and exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  );
$$;

create or replace function public.is_contributor(rec uuid, uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select uid is not null and exists (select 1 from public.recording_contributors where recording_id = rec and user_id = uid);
$$;

-- The single source of truth for "may this viewer see this recording?".
-- Mirrored for UI preview in src/features/privacy/audience.ts (kept in lockstep by tests).
create or replace function public.can_view_recording(rec uuid, viewer uuid default auth.uid())
returns boolean language plpgsql stable security definer set search_path = public as $$
declare r public.recordings%rowtype;
begin
  select * into r from public.recordings where id = rec;
  if not found then return false; end if;
  if viewer is not null and (viewer = r.owner_id or public.is_contributor(rec, viewer)) then return true; end if;
  if r.status <> 'published' then return false; end if;
  if viewer is not null and public.is_blocked_between(viewer, r.owner_id) then return false; end if;
  case r.visibility
    when 'public' then return true;
    when 'only_me' then return false;
    when 'friends' then return public.are_friends(viewer, r.owner_id);
    when 'custom_include' then
      return public.are_friends(viewer, r.owner_id)
        and exists (select 1 from public.recording_audiences a where a.recording_id = rec and a.user_id = viewer and a.mode = 'include')
        and not exists (select 1 from public.recording_audiences a where a.recording_id = rec and a.user_id = viewer and a.mode = 'exclude');
    when 'friends_except' then
      return public.are_friends(viewer, r.owner_id)
        and not exists (select 1 from public.recording_audiences a where a.recording_id = rec and a.user_id = viewer and a.mode = 'exclude');
  end case;
  return false;
end;
$$;

create or replace function public.user_has_entitlement(key text, uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.plan_entitlements pe
    where pe.entitlement_key = key
      and (pe.plan_id = 'free' or pe.plan_id in (
        select s.plan_id from public.subscriptions s
        where s.user_id = uid and s.status in ('active', 'grace') and (s.current_period_end is null or s.current_period_end > now())
      ))
  );
$$;

-- Reads the invitee's private setting without exposing user_settings to the inviter.
create or replace function public.accepts_duet_from(invitee uuid, inviter uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((
    select case s.allow_duet_invites_from
      when 'everyone' then true
      when 'friends' then public.are_friends(invitee, inviter)
      else false end
    from public.user_settings s where s.user_id = invitee
  ), false);
$$;

-- ───────────────────────── Integrity triggers ─────────────────────────
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end; $$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
-- Only admins grant verification badges.
create or replace function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.is_verified is distinct from (case when tg_op = 'UPDATE' then old.is_verified else false end) and not public.has_role('admin') then
    raise exception 'verification is granted by admins only' using errcode = '42501';
  end if;
  return new;
end; $$;
create trigger profiles_guard before insert or update on public.profiles for each row execute function public.guard_profile();
create trigger recordings_touch before update on public.recordings for each row execute function public.touch_updated_at();

-- Owners can't flip their own moderation state or forge publish timestamps; duets need every contributor's consent.
create or replace function public.guard_recording() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and old.status = 'removed' and not public.has_role('moderator') then
    raise exception 'recording was removed by moderation' using errcode = '42501';
  end if;
  if new.status = 'removed' and (tg_op = 'INSERT' or old.status <> 'removed') and not public.has_role('moderator') then
    raise exception 'only moderators can remove recordings' using errcode = '42501';
  end if;
  if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then
    new.published_at := now();
  end if;
  if new.status = 'published' and new.visibility <> 'only_me' and exists (
    select 1 from public.recording_contributors c where c.recording_id = new.id and not c.publication_approved
  ) then
    raise exception 'every duet contributor must approve before publishing' using errcode = '42501';
  end if;
  return new;
end; $$;
create trigger recordings_guard before insert or update on public.recordings for each row execute function public.guard_recording();

-- Accepting a request is the only way a friendship row appears.
create or replace function public.respond_friend_request(req uuid, accept boolean)
returns void language plpgsql security definer set search_path = public as $$
declare fr public.friend_requests%rowtype;
begin
  select * into fr from public.friend_requests where id = req for update;
  if not found or fr.receiver_id <> auth.uid() or fr.status <> 'pending' then
    raise exception 'no such pending request' using errcode = '42501';
  end if;
  update public.friend_requests set status = case when accept then 'accepted'::public.request_status else 'declined'::public.request_status end, responded_at = now() where id = req;
  if accept then
    insert into public.friendships (user_a, user_b) values (least(fr.sender_id, fr.receiver_id), greatest(fr.sender_id, fr.receiver_id)) on conflict do nothing;
    insert into public.notifications (recipient_id, actor_id, type, entity_id) values (fr.sender_id, fr.receiver_id, 'friend_accepted', fr.id);
  end if;
end; $$;

-- Blocking severs friendship, follows and pending requests in both directions.
create or replace function public.on_block() returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.friendships where user_a = least(new.blocker_id, new.blocked_id) and user_b = greatest(new.blocker_id, new.blocked_id);
  delete from public.followers where (follower_id = new.blocker_id and followee_id = new.blocked_id) or (follower_id = new.blocked_id and followee_id = new.blocker_id);
  update public.friend_requests set status = 'cancelled' where status = 'pending'
    and ((sender_id = new.blocker_id and receiver_id = new.blocked_id) or (sender_id = new.blocked_id and receiver_id = new.blocker_id));
  return new;
end; $$;
create trigger blocks_sever after insert on public.blocks for each row execute function public.on_block();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into public.user_settings (user_id) values (new.id) on conflict do nothing; return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.audit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values (auth.uid(), lower(tg_op), tg_table_name, coalesce((case when tg_op = 'DELETE' then old.id else new.id end)::text, null),
          case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return coalesce(new, old);
end; $$;
create trigger audit_moderation after insert on public.moderation_actions for each row execute function public.audit();
create trigger audit_licenses after insert or update or delete on public.song_licenses for each row execute function public.audit();

create or replace function public.audit_roles() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values (auth.uid(), lower(tg_op), 'user_roles', coalesce(new.user_id, old.user_id)::text, jsonb_build_object('role', coalesce(new.role, old.role)));
  return coalesce(new, old);
end; $$;
create trigger audit_user_roles after insert or delete on public.user_roles for each row execute function public.audit_roles();

-- ───────────────────────── Licensed catalogue view ─────────────────────────
-- Licence terms stay admin-only; the public just learns "is this song currently licensed".
create or replace function public.song_is_licensed(sid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.song_licenses l
    where l.song_id = sid and l.status = 'active' and l.allows_recording
      and l.valid_from <= current_date and (l.valid_until is null or l.valid_until >= current_date)
  );
$$;

create or replace view public.catalog_songs with (security_invoker = true) as
  select s.* from public.songs s where public.song_is_licensed(s.id);

-- ───────────────────────── Enable RLS everywhere ─────────────────────────
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','user_settings','user_roles','friend_requests','friendships','followers','blocks',
    'songs','song_licenses','karaoke_tracks','lyrics','lyric_timestamps','user_music_files',
    'recordings','recording_contributors','recording_assets','recording_audiences','audience_lists','audience_members',
    'comments','comment_replies','likes','shares','saved_recordings','duet_invitations','live_rooms','live_room_participants',
    'notifications','challenges','entitlements','plans','plan_entitlements','subscriptions','reports','moderation_actions','audit_logs'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ───────────────────────── Policies ─────────────────────────
-- profiles: readable unless blocked; only the owner edits.
create policy profiles_read on public.profiles for select using (not public.is_blocked_between(auth.uid(), id));
create policy profiles_insert on public.profiles for insert with check (id = auth.uid());
create policy profiles_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_delete on public.profiles for delete using (id = auth.uid());

create policy settings_own on public.user_settings for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy roles_read_own on public.user_roles for select using (user_id = auth.uid() or public.has_role('admin'));
create policy roles_admin_write on public.user_roles for insert with check (public.has_role('super_admin'));
create policy roles_admin_delete on public.user_roles for delete using (public.has_role('super_admin'));

-- friend requests
create policy fr_read on public.friend_requests for select using (auth.uid() in (sender_id, receiver_id));
create policy fr_send on public.friend_requests for insert with check (
  sender_id = auth.uid() and status = 'pending'
  and not public.is_blocked_between(sender_id, receiver_id)
  and not public.are_friends(sender_id, receiver_id)
);
create policy fr_cancel on public.friend_requests for update using (sender_id = auth.uid() and status = 'pending') with check (status = 'cancelled');

-- friendships: read your own; remove either side; creation only via respond_friend_request().
create policy friends_read on public.friendships for select using (auth.uid() in (user_a, user_b));
create policy friends_remove on public.friendships for delete using (auth.uid() in (user_a, user_b));

create policy follow_read on public.followers for select using (not public.is_blocked_between(auth.uid(), follower_id) and not public.is_blocked_between(auth.uid(), followee_id));
create policy follow_add on public.followers for insert with check (follower_id = auth.uid() and not public.is_blocked_between(follower_id, followee_id));
create policy follow_remove on public.followers for delete using (follower_id = auth.uid());

create policy blocks_own on public.blocks for select using (blocker_id = auth.uid());
create policy blocks_add on public.blocks for insert with check (blocker_id = auth.uid());
create policy blocks_remove on public.blocks for delete using (blocker_id = auth.uid());

-- catalogue: everyone reads licensed songs; admins manage everything.
create policy songs_read on public.songs for select using (public.song_is_licensed(id) or public.has_role('admin'));
create policy songs_admin on public.songs for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy licenses_admin on public.song_licenses for all using (public.has_role('admin')) with check (public.has_role('admin'));
-- Backing-track paths are read by the signed-URL edge function (service role), not directly.
create policy tracks_admin on public.karaoke_tracks for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy lyrics_read on public.lyrics for select using (exists (select 1 from public.catalog_songs c where c.id = lyrics.song_id) or public.has_role('admin'));
create policy lyrics_admin on public.lyrics for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy lts_read on public.lyric_timestamps for select using (exists (select 1 from public.lyrics l where l.id = lyrics_id));
create policy lts_admin on public.lyric_timestamps for all using (public.has_role('admin')) with check (public.has_role('admin'));

create policy umf_own on public.user_music_files for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- recordings
-- owner_id check first: STABLE helpers can't see a row inserted by the same statement (INSERT ... RETURNING).
create policy rec_read on public.recordings for select using (owner_id = auth.uid() or public.can_view_recording(id) or public.has_role('moderator'));
create policy rec_insert on public.recordings for insert with check (owner_id = auth.uid());
create policy rec_update on public.recordings for update using (owner_id = auth.uid() or public.has_role('moderator')) with check (owner_id = auth.uid() or public.has_role('moderator'));
create policy rec_delete on public.recordings for delete using (owner_id = auth.uid());

create policy contrib_read on public.recording_contributors for select using (public.can_view_recording(recording_id));
create policy contrib_owner_add on public.recording_contributors for insert with check (
  exists (select 1 from public.recordings r where r.id = recording_id and r.owner_id = auth.uid()) and publication_approved = false
);
-- A contributor may only change their own approval.
create policy contrib_self_approve on public.recording_contributors for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy contrib_remove on public.recording_contributors for delete using (
  user_id = auth.uid() or exists (select 1 from public.recordings r where r.id = recording_id and r.owner_id = auth.uid())
);

create policy assets_read on public.recording_assets for select using (public.can_view_recording(recording_id));
create policy assets_write on public.recording_assets for insert with check (owner_id = auth.uid() and (
  exists (select 1 from public.recordings r where r.id = recording_id and r.owner_id = auth.uid()) or public.is_contributor(recording_id, auth.uid())
));
create policy assets_delete on public.recording_assets for delete using (owner_id = auth.uid());

-- Audience lists are visible only to the recording owner (a viewer must not learn who was excluded).
create policy aud_owner on public.recording_audiences for all
  using (exists (select 1 from public.recordings r where r.id = recording_id and r.owner_id = auth.uid()))
  with check (exists (select 1 from public.recordings r where r.id = recording_id and r.owner_id = auth.uid()));
create policy alist_owner on public.audience_lists for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy amem_owner on public.audience_members for all
  using (exists (select 1 from public.audience_lists l where l.id = list_id and l.owner_id = auth.uid()))
  with check (exists (select 1 from public.audience_lists l where l.id = list_id and l.owner_id = auth.uid()));

-- engagement: you can only touch what you can see, and never across a block.
create policy comments_read on public.comments for select using (public.can_view_recording(recording_id) and (not is_hidden or author_id = auth.uid() or public.has_role('moderator')) and not public.is_blocked_between(auth.uid(), author_id));
create policy comments_add on public.comments for insert with check (
  author_id = auth.uid() and public.can_view_recording(recording_id)
  and exists (select 1 from public.recordings r where r.id = recording_id and r.allow_comments and r.status = 'published')
);
create policy comments_delete on public.comments for delete using (
  author_id = auth.uid() or exists (select 1 from public.recordings r where r.id = recording_id and r.owner_id = auth.uid())
);
create policy comments_mod on public.comments for update using (public.has_role('moderator')) with check (public.has_role('moderator'));

create policy replies_read on public.comment_replies for select using (exists (select 1 from public.comments c where c.id = comment_id) and (not is_hidden or author_id = auth.uid()) and not public.is_blocked_between(auth.uid(), author_id));
create policy replies_add on public.comment_replies for insert with check (
  author_id = auth.uid() and exists (
    select 1 from public.comments c join public.recordings r on r.id = c.recording_id
    where c.id = comment_id and r.allow_comments and public.can_view_recording(r.id) and not public.is_blocked_between(auth.uid(), c.author_id)
  )
);
create policy replies_delete on public.comment_replies for delete using (author_id = auth.uid());

create policy likes_read on public.likes for select using (public.can_view_recording(recording_id));
create policy likes_add on public.likes for insert with check (user_id = auth.uid() and public.can_view_recording(recording_id));
create policy likes_remove on public.likes for delete using (user_id = auth.uid());

create policy shares_own on public.shares for select using (user_id = auth.uid());
create policy shares_add on public.shares for insert with check (
  user_id = auth.uid() and exists (select 1 from public.recordings r where r.id = recording_id and r.allow_sharing) and public.can_view_recording(recording_id)
);

create policy saved_own on public.saved_recordings for select using (user_id = auth.uid());
create policy saved_add on public.saved_recordings for insert with check (user_id = auth.uid() and public.can_view_recording(recording_id));
create policy saved_remove on public.saved_recordings for delete using (user_id = auth.uid());

-- duets
create policy duet_read on public.duet_invitations for select using (auth.uid() in (inviter_id, invitee_id));
create policy duet_send on public.duet_invitations for insert with check (
  inviter_id = auth.uid() and status = 'pending'
  and exists (select 1 from public.recordings r where r.id = recording_id and r.owner_id = auth.uid() and r.kind = 'duet')
  and not public.is_blocked_between(inviter_id, invitee_id)
  and public.accepts_duet_from(invitee_id, inviter_id)
);
create policy duet_respond on public.duet_invitations for update
  using ((invitee_id = auth.uid() or inviter_id = auth.uid()) and status = 'pending')
  with check (status in ('accepted', 'declined', 'cancelled'));

-- live
create policy live_read on public.live_rooms for select using (
  host_id = auth.uid()
  or exists (select 1 from public.live_room_participants p where p.room_id = live_rooms.id and p.user_id = auth.uid())
  or (status in ('open', 'live') and not public.is_blocked_between(auth.uid(), host_id)
      and (visibility = 'public' or (visibility = 'friends' and public.are_friends(auth.uid(), host_id))))
);
create policy live_host on public.live_rooms for insert with check (host_id = auth.uid());
create policy live_host_update on public.live_rooms for update using (host_id = auth.uid()) with check (host_id = auth.uid());
create policy lrp_read on public.live_room_participants for select using (
  user_id = auth.uid() or exists (select 1 from public.live_rooms r where r.id = room_id and r.host_id = auth.uid())
);
create policy lrp_host_invite on public.live_room_participants for insert with check (
  exists (select 1 from public.live_rooms r where r.id = room_id and r.host_id = auth.uid() and public.are_friends(auth.uid(), user_id))
  or (user_id = auth.uid() and exists (select 1 from public.live_rooms r where r.id = room_id and r.host_id = auth.uid()))
);
create policy lrp_self_update on public.live_room_participants for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- notifications: recipient only (created by triggers / service role).
create policy notif_read on public.notifications for select using (recipient_id = auth.uid());
create policy notif_mark on public.notifications for update using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
create policy notif_delete on public.notifications for delete using (recipient_id = auth.uid());

create policy challenges_read on public.challenges for select using (is_published or public.has_role('admin'));
create policy challenges_admin on public.challenges for all using (public.has_role('admin')) with check (public.has_role('admin'));

-- premium config is public-readable; writes are admin or service role (store webhooks).
create policy ent_read on public.entitlements for select using (true);
create policy plans_read on public.plans for select using (is_active or public.has_role('admin'));
create policy pe_read on public.plan_entitlements for select using (true);
create policy ent_admin on public.entitlements for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy plans_admin on public.plans for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy pe_admin on public.plan_entitlements for all using (public.has_role('admin')) with check (public.has_role('admin'));
create policy subs_own on public.subscriptions for select using (user_id = auth.uid() or public.has_role('admin'));

-- trust & safety
create policy reports_add on public.reports for insert with check (reporter_id = auth.uid() and status = 'open');
create policy reports_read on public.reports for select using (reporter_id = auth.uid() or public.has_role('moderator'));
create policy reports_mod on public.reports for update using (public.has_role('moderator')) with check (public.has_role('moderator'));
create policy modact_read on public.moderation_actions for select using (public.has_role('moderator'));
create policy modact_add on public.moderation_actions for insert with check (moderator_id = auth.uid() and public.has_role('moderator'));
create policy audit_read on public.audit_logs for select using (public.has_role('admin'));

-- ───────────────────────── Grants ─────────────────────────
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
revoke insert, update, delete on public.audit_logs, public.subscriptions, public.friendships from authenticated;
grant delete on public.friendships to authenticated;
grant execute on function public.respond_friend_request(uuid, boolean) to authenticated;
grant execute on function public.can_view_recording(uuid, uuid), public.user_has_entitlement(text, uuid) to anon, authenticated;
