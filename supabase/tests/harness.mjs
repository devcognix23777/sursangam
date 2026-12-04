// Boots a real Postgres (PGlite, WASM) with the minimum Supabase scaffolding
// (auth.users, auth.uid(), anon/authenticated roles, storage stubs), then applies
// every migration in order. Used by rls.test.mjs.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

const SCAFFOLD = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text unique);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid);
create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated;
grant select, insert, update, delete on storage.objects to authenticated;
grant select on storage.objects to anon;
`;

export async function boot() {
  const db = new PGlite();
  await db.exec('create extension if not exists pgcrypto;').catch(() => {});
  await db.exec(SCAFFOLD);
  const dir = join(here, '..', 'migrations');
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
    try { await db.exec(readFileSync(join(dir, f), 'utf8')); }
    catch (e) { throw new Error(`migration ${f} failed: ${e.message}`); }
  }
  return db;
}

/** Run `fn` as a signed-in user (or anon when id is null), inside a transaction that is rolled back. */
export async function as(db, id, sql, params = []) {
  await db.exec('begin');
  try {
    await db.exec(id ? `set local role authenticated; select set_config('request.jwt.claim.sub', '${id}', true);` : `set local role anon; select set_config('request.jwt.claim.sub', '', true);`);
    const r = await db.query(sql, params);
    await db.exec('commit');
    return r.rows;
  } catch (e) {
    await db.exec('rollback');
    throw e;
  }
}
