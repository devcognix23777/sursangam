// Supabase Edge Function: mint a short-lived signed URL for recording media.
// The caller's JWT is used to ask Postgres can_view_recording(); only then does the
// service role sign the private object. URLs expire in 5 minutes.
import { createClient } from 'npm:@supabase/supabase-js@2';

const TTL_SECONDS = 300;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const auth = req.headers.get('Authorization') ?? '';
  const { assetId } = await req.json().catch(() => ({}));
  if (typeof assetId !== 'string' || !/^[0-9a-f-]{36}$/i.test(assetId)) return json({ error: 'invalid assetId' }, 400);

  const url = Deno.env.get('SUPABASE_URL')!;
  const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  // RLS on recording_assets already applies can_view_recording(); a hidden asset returns no row.
  const { data: asset, error } = await asUser.from('recording_assets').select('storage_path').eq('id', assetId).maybeSingle();
  if (error || !asset) return json({ error: 'not found' }, 404);

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data, error: signErr } = await admin.storage.from('recordings').createSignedUrl(asset.storage_path, TTL_SECONDS);
  if (signErr || !data) return json({ error: 'could not sign' }, 500);
  return json({ url: data.signedUrl, expiresIn: TTL_SECONDS });
});

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });
