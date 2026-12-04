# Database & API

Migrations: `supabase/migrations` (apply with `supabase db push`). Never change the schema by hand.

| File | Contents |
|---|---|
| `…0100_core_schema.sql` | Enums and 36 tables |
| `…0200_rls_policies.sql` | Helper functions, triggers, licensed catalogue view, RLS on every table, grants |
| `…0300_storage.sql` | Private buckets `recordings`, `user-music`, `catalogue`; public `avatars`; folder-scoped policies |
| `…0400_seed_config.sql` | Entitlement keys, Free/Premium plans |

## Key rules
- `can_view_recording(rec, viewer)` — owner/contributor → always; else must be `published`, not blocked either way, and satisfy visibility: public · friends (accepted friendship) · custom_include (friend ∧ included ∧ ¬excluded) · friends_except (friend ∧ ¬excluded) · only_me.
- Friendships are created **only** by `respond_friend_request(id, accept)` called by the receiver.
- Blocking deletes friendship + follows and cancels pending requests (trigger).
- Duets: publishing to any audience other than `only_me` requires every `recording_contributors.publication_approved`; each contributor can only set their own approval.
- Only moderators can set `status = removed`; owners can't un-remove.
- `is_verified` changes only by admins. Role grants only by `super_admin`; all role changes, licence changes and moderation actions are written to `audit_logs`.
- `catalog_songs` view exposes songs with an active, in-date, recording-permitted licence; licence terms remain admin-only.
- `user_has_entitlement(key)` resolves Free + active subscriptions from config tables — the app never hardcodes premium checks.

## Client API surface (PostgREST)
| Action | Call |
|---|---|
| Browse catalogue | `from('catalog_songs').select(...).contains('tags',[tag])` |
| Search | `from('catalog_songs').or('title.ilike.%q%,artist.ilike.%q%')` (input sanitised) |
| Send friend request | `insert friend_requests {sender_id: me, receiver_id}` |
| Accept/decline | `rpc('respond_friend_request', {req, accept})` |
| Create draft | `insert recordings {owner_id: me, kind, title}` |
| Publish | `update recordings set status='published'` |
| Media URL | `functions.invoke('media-url', {body:{assetId}})` → 5-minute signed URL |
| Entitlement | `rpc('user_has_entitlement', {key})` |
