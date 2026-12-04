// Authorization tests for the SurSangam schema, run against real Postgres via PGlite.
//   npm run test:db
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot, as } from './harness.mjs';

const U = {
  owner: '00000000-0000-0000-0000-00000000000a',
  friend: '00000000-0000-0000-0000-00000000000b',
  friend2: '00000000-0000-0000-0000-00000000000c',
  stranger: '00000000-0000-0000-0000-00000000000d',
  mod: '00000000-0000-0000-0000-00000000000e',
  admin: '00000000-0000-0000-0000-00000000000f',
};
let db;
const rec = {};

async function newRecording(visibility, status = 'published') {
  const [r] = await as(db, U.owner, `insert into recordings (owner_id, kind, title, visibility, status) values ($1, 'solo_audio', 'take', $2, $3) returning id`, [U.owner, visibility, status]);
  return r.id;
}
const sees = async (viewer, id) => (await as(db, viewer, 'select id from recordings where id = $1', [id])).length === 1;
const denied = async (p) => { await assert.rejects(p, (e) => /row-level security|permission denied|42501|must approve|only moderators|removed by moderation|verification|no such pending/i.test(e.message)); };

before(async () => {
  db = await boot();
  for (const [k, id] of Object.entries(U)) {
    await db.query('insert into auth.users (id, email) values ($1, $2)', [id, `${k}@test.local`]);
    await db.query(`insert into profiles (id, username, display_name) values ($1, $2, $2)`, [id, k.replace(/\d/, '_x')]);
  }
  await db.query(`insert into user_roles (user_id, role) values ($1, 'moderator'), ($2, 'admin')`, [U.mod, U.admin]);
  // friendships via the real request/accept flow
  for (const f of [U.friend, U.friend2]) {
    const [fr] = await as(db, U.owner, `insert into friend_requests (sender_id, receiver_id) values ($1, $2) returning id`, [U.owner, f]);
    await as(db, f, 'select respond_friend_request($1, true)', [fr.id]);
  }
  for (const v of ['public', 'friends', 'custom_include', 'friends_except', 'only_me']) rec[v] = await newRecording(v);
  rec.draft = await newRecording('public', 'draft');
  await as(db, U.owner, `insert into recording_audiences values ($1, $2, 'include')`, [rec.custom_include, U.friend]);
  await as(db, U.owner, `insert into recording_audiences values ($1, $2, 'exclude')`, [rec.friends_except, U.friend2]);
});

test('settings row is auto-created for new users', async () => {
  const rows = await as(db, U.stranger, 'select user_id from user_settings');
  assert.equal(rows.length, 1);
});

test('users can only edit their own profile', async () => {
  const mine = await as(db, U.owner, `update profiles set bio = 'hi' where id = $1 returning id`, [U.owner]);
  assert.equal(mine.length, 1);
  const theirs = await as(db, U.owner, `update profiles set bio = 'pwned' where id = $1 returning id`, [U.friend]);
  assert.equal(theirs.length, 0);
});

test('users cannot self-verify', async () => {
  await denied(as(db, U.owner, `update profiles set is_verified = true where id = $1`, [U.owner]));
});

test('public recording is visible to everyone, including signed-out', async () => {
  assert.ok(await sees(U.stranger, rec.public));
  assert.ok(await sees(null, rec.public));
});

test('friends-only requires an accepted friendship', async () => {
  assert.ok(await sees(U.friend, rec.friends));
  assert.ok(!(await sees(U.stranger, rec.friends)));
  assert.ok(!(await sees(null, rec.friends)));
});

test('custom audience honours inclusion list', async () => {
  assert.ok(await sees(U.friend, rec.custom_include));
  assert.ok(!(await sees(U.friend2, rec.custom_include)));
  assert.ok(!(await sees(U.stranger, rec.custom_include)));
});

test('friends-except honours exclusion list', async () => {
  assert.ok(await sees(U.friend, rec.friends_except));
  assert.ok(!(await sees(U.friend2, rec.friends_except)));
});

test('only-me and drafts stay private, owner still sees them', async () => {
  for (const v of [U.friend, U.stranger, null]) {
    assert.ok(!(await sees(v, rec.only_me)));
    assert.ok(!(await sees(v, rec.draft)));
  }
  assert.ok(await sees(U.owner, rec.only_me));
  assert.ok(await sees(U.owner, rec.draft));
});

test('viewers cannot read audience lists (exclusions stay secret)', async () => {
  const rows = await as(db, U.friend2, 'select * from recording_audiences');
  assert.equal(rows.length, 0);
});

test('users can only edit their own recordings and drafts', async () => {
  const r = await as(db, U.friend, `update recordings set title = 'x' where id = $1 returning id`, [rec.public]);
  assert.equal(r.length, 0);
  await denied(as(db, U.owner, `update recordings set owner_id = $2 where id = $1`, [rec.draft, U.friend]));
});

test('owners cannot mark their content removed; moderators can, and owners cannot undo it', async () => {
  await denied(as(db, U.owner, `update recordings set status = 'removed' where id = $1`, [rec.public]));
  const id = await newRecording('public');
  const r = await as(db, U.mod, `update recordings set status = 'removed' where id = $1 returning id`, [id]);
  assert.equal(r.length, 1);
  await denied(as(db, U.owner, `update recordings set status = 'published' where id = $1`, [id]));
  assert.ok(!(await sees(U.stranger, id)));
});

test('blocking hides public content and severs the friendship', async () => {
  const [fr] = await as(db, U.stranger, `insert into friend_requests (sender_id, receiver_id) values ($1, $2) returning id`, [U.stranger, U.owner]);
  assert.ok(fr.id);
  await as(db, U.owner, `insert into blocks (blocker_id, blocked_id) values ($1, $2)`, [U.owner, U.stranger]);
  assert.ok(!(await sees(U.stranger, rec.public)));
  await denied(as(db, U.stranger, `insert into likes (recording_id, user_id) values ($1, $2)`, [rec.public, U.stranger]));
  await denied(as(db, U.stranger, `insert into friend_requests (sender_id, receiver_id) values ($1, $2)`, [U.stranger, U.owner]));
  const req = await as(db, U.stranger, `select status from friend_requests where id = $1`, [fr.id]);
  assert.equal(req[0].status, 'cancelled');
  await as(db, U.owner, `delete from blocks where blocker_id = $1`, [U.owner]);
});

test('only the receiver can accept a friend request; friendships cannot be forged', async () => {
  const [fr] = await as(db, U.stranger, `insert into friend_requests (sender_id, receiver_id) values ($1, $2) returning id`, [U.stranger, U.friend]);
  await denied(as(db, U.stranger, 'select respond_friend_request($1, true)', [fr.id]));
  await assert.rejects(as(db, U.stranger, `insert into friendships values ($1, $2)`, [U.owner, U.stranger].sort()));
});

test('likes and comments require visibility; comments respect allow_comments', async () => {
  await denied(as(db, U.stranger, `insert into likes (recording_id, user_id) values ($1, $2)`, [rec.friends, U.stranger]));
  const ok = await as(db, U.friend, `insert into likes (recording_id, user_id) values ($1, $2) returning user_id`, [rec.friends, U.friend]);
  assert.equal(ok.length, 1);
  await as(db, U.owner, `update recordings set allow_comments = false where id = $1`, [rec.public]);
  await denied(as(db, U.friend, `insert into comments (recording_id, author_id, body) values ($1, $2, 'nice')`, [rec.public, U.friend]));
  await as(db, U.owner, `update recordings set allow_comments = true where id = $1`, [rec.public]);
  const c = await as(db, U.friend, `insert into comments (recording_id, author_id, body) values ($1, $2, 'nice') returning id`, [rec.public, U.friend]);
  assert.equal(c.length, 1);
});

test('sharing respects allow_sharing', async () => {
  await as(db, U.owner, `update recordings set allow_sharing = false where id = $1`, [rec.public]);
  await denied(as(db, U.friend, `insert into shares (recording_id, user_id, destination) values ($1, $2, 'whatsapp')`, [rec.public, U.friend]));
  await as(db, U.owner, `update recordings set allow_sharing = true where id = $1`, [rec.public]);
});

test('a duet cannot go public until every contributor approves', async () => {
  const [d] = await as(db, U.owner, `insert into recordings (owner_id, kind, title, visibility) values ($1, 'duet', 'duet', 'public') returning id`, [U.owner]);
  await as(db, U.owner, `insert into recording_contributors (recording_id, user_id, part) values ($1, $2, 1), ($1, $3, 2)`, [d.id, U.owner, U.friend]);
  await as(db, U.owner, `update recording_contributors set publication_approved = true where recording_id = $1 and user_id = $2`, [d.id, U.owner]);
  // owner can't approve on the partner's behalf
  const forged = await as(db, U.owner, `update recording_contributors set publication_approved = true where recording_id = $1 and user_id = $2 returning user_id`, [d.id, U.friend]);
  assert.equal(forged.length, 0);
  await denied(as(db, U.owner, `update recordings set status = 'published' where id = $1`, [d.id]));
  await as(db, U.friend, `update recording_contributors set publication_approved = true where recording_id = $1 and user_id = $2`, [d.id, U.friend]);
  const pub = await as(db, U.owner, `update recordings set status = 'published' where id = $1 returning published_at`, [d.id]);
  assert.ok(pub[0].published_at);
  // contributor sees the draft-era duet; stranger now sees it once public
  assert.ok(await sees(U.stranger, d.id));
});

test('notifications are private to the recipient', async () => {
  const mine = await as(db, U.owner, 'select recipient_id from notifications');
  assert.ok(mine.length >= 1 && mine.every((n) => n.recipient_id === U.owner));
  const other = await as(db, U.stranger, 'select * from notifications where recipient_id = $1', [U.owner]);
  assert.equal(other.length, 0);
});

test('reports: reporters see their own, moderators see all, nobody else', async () => {
  await as(db, U.friend, `insert into reports (reporter_id, target_type, target_id, reason) values ($1, 'recording', $2, 'spam')`, [U.friend, rec.public]);
  assert.equal((await as(db, U.stranger, 'select * from reports')).length, 0);
  assert.ok((await as(db, U.mod, 'select * from reports')).length >= 1);
  await denied(as(db, U.friend, `insert into moderation_actions (moderator_id, target_type, target_id, action, reason) values ($1, 'recording', $2, 'remove', 'x')`, [U.friend, rec.public]));
});

test('role escalation is impossible for ordinary users and moderators', async () => {
  await denied(as(db, U.owner, `insert into user_roles (user_id, role) values ($1, 'admin')`, [U.owner]));
  await denied(as(db, U.mod, `insert into user_roles (user_id, role) values ($1, 'admin')`, [U.mod]));
});

test('audit log is admin-only and records moderation', async () => {
  await as(db, U.mod, `insert into moderation_actions (moderator_id, target_type, target_id, action, reason) values ($1, 'recording', $2, 'hide', 'test')`, [U.mod, rec.public]);
  assert.equal((await as(db, U.mod, 'select * from audit_logs')).length, 0);
  assert.ok((await as(db, U.admin, `select * from audit_logs where entity = 'moderation_actions'`)).length >= 1);
});

test('catalogue only exposes actively-licensed songs', async () => {
  const [s1] = await as(db, U.admin, `insert into songs (title, artist, language, duration_sec, tags) values ('Licensed', 'A', 'Hindi', 200, '{trending}') returning id`);
  await as(db, U.admin, `insert into songs (title, artist, language, duration_sec) values ('Unlicensed', 'B', 'Hindi', 200)`);
  await as(db, U.admin, `insert into song_licenses (song_id, licensor, rights_holder, agreement_ref, status, valid_from) values ($1, 'L', 'R', 'AGR-1', 'active', current_date)`, [s1.id]);
  const visible = await as(db, U.stranger, 'select title from catalog_songs');
  assert.deepEqual(visible.map((r) => r.title), ['Licensed']);
  await denied(as(db, U.stranger, `insert into songs (title, artist, language, duration_sec) values ('x', 'y', 'z', 1)`));
});

test('entitlements come from config, not code', async () => {
  const [f] = await as(db, U.owner, `select user_has_entitlement('record.audio') ok, user_has_entitlement('effects.advanced') adv`);
  assert.equal(f.ok, true);
  assert.equal(f.adv, false);
  await db.query(`insert into subscriptions (user_id, plan_id, store, status, current_period_end) values ($1, 'premium', 'manual', 'active', now() + interval '30 days')`, [U.owner]);
  const [p] = await as(db, U.owner, `select user_has_entitlement('effects.advanced') adv`);
  assert.equal(p.adv, true);
  await denied(as(db, U.stranger, `insert into subscriptions (user_id, plan_id, store, status) values ($1, 'premium', 'manual', 'active')`, [U.stranger]));
});

test('duet invites respect the invitee setting', async () => {
  const [d] = await as(db, U.owner, `insert into recordings (owner_id, kind, title) values ($1, 'duet', 'd2') returning id`, [U.owner]);
  const ok = await as(db, U.owner, `insert into duet_invitations (recording_id, inviter_id, invitee_id, invitee_part) values ($1, $2, $3, 2) returning id`, [d.id, U.owner, U.friend]);
  assert.equal(ok.length, 1);
  await denied(as(db, U.owner, `insert into duet_invitations (recording_id, inviter_id, invitee_id, invitee_part) values ($1, $2, $3, 2)`, [d.id, U.owner, U.stranger]));
});

test('storage: users write only inside their own folder; recordings bucket is private', async () => {
  await as(db, U.owner, `insert into storage.objects (bucket_id, name) values ('recordings', $1)`, [`${U.owner}/r1/take.m4a`]);
  await denied(as(db, U.owner, `insert into storage.objects (bucket_id, name) values ('recordings', $1)`, [`${U.friend}/r1/take.m4a`]));
  assert.equal((await as(db, U.friend, `select * from storage.objects where bucket_id = 'recordings'`)).length, 0);
  assert.equal((await as(db, null, `select * from storage.objects where bucket_id = 'recordings'`)).length, 0);
  const [b] = await db.query(`select public from storage.buckets where id = 'recordings'`).then((r) => r.rows);
  assert.equal(b.public, false);
});
