import { supabase } from '@/lib/supabase';
import type { CatalogSong, RecordingMode } from './types';

/** Escapes PostgREST ilike wildcards so user input can't widen the query. */
export function sanitizeQuery(q: string) {
  return q.slice(0, 80).replace(/[%_,()\\*]/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function searchCatalog(q: string, language: string | null): Promise<CatalogSong[]> {
  if (!supabase) return [];
  const term = sanitizeQuery(q);
  let req = supabase.from('catalog_songs').select('id,title,artist,language,duration_sec,cover_url,modes').limit(40);
  if (term) req = req.or(`title.ilike.%${term}%,artist.ilike.%${term}%`);
  if (language) req = req.eq('language', language);
  const { data, error } = await req.order('popularity', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r: any) => ({ id: r.id, title: r.title, artist: r.artist, language: r.language, durationSec: r.duration_sec, coverUrl: r.cover_url, modes: (r.modes ?? []) as RecordingMode[] }));
}
