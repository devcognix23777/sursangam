import { supabase } from '@/lib/supabase';
import { env } from '@/lib/env';
import type { CatalogSong, HomeShelf, RecordingMode } from './types';

/**
 * Reads the licensed catalogue. Only songs with an active licence are visible
 * (enforced by RLS + the `catalog_songs` view), so the client can't surface unlicensed tracks.
 */
export async function fetchShelf(tag: string, limit = 12): Promise<CatalogSong[]> {
  if (!supabase) return env.devSampleData ? devSamples(tag) : [];
  const { data, error } = await supabase
    .from('catalog_songs')
    .select('id,title,artist,language,duration_sec,cover_url,modes')
    .contains('tags', [tag])
    .order('popularity', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    id: r.id, title: r.title, artist: r.artist, language: r.language,
    durationSec: r.duration_sec, coverUrl: r.cover_url, modes: (r.modes ?? []) as RecordingMode[],
  }));
}

export const HOME_SHELVES: { key: string; title: string; eyebrow?: string }[] = [
  { key: 'trending', title: 'Trending karaoke', eyebrow: 'This week' },
  { key: 'popular', title: 'Popular songs' },
  { key: 'bollywood', title: 'Bollywood' },
  { key: 'regional', title: 'Regional music' },
  { key: 'romantic', title: 'Romantic' },
  { key: 'devotional', title: 'Devotional' },
  { key: 'duet', title: 'Duet opportunities', eyebrow: 'Sing together' },
];

export async function fetchHome(): Promise<HomeShelf[]> {
  const shelves = await Promise.all(HOME_SHELVES.map(async (s) => ({ ...s, songs: await fetchShelf(s.key) })));
  return shelves;
}

/** Development-only, explicitly labelled. Original titles; no real artists implied. */
function devSamples(tag: string): CatalogSong[] {
  return [1, 2, 3, 4].map((i) => ({
    id: `dev-${tag}-${i}`,
    title: `Sample Track ${i}`,
    artist: 'SurSangam Dev',
    language: ['Hindi', 'Kannada', 'Tamil', 'English'][i - 1],
    durationSec: 180 + i * 17,
    coverUrl: null,
    modes: (i % 2 ? ['audio', 'video', 'duet'] : ['audio', 'video']) as RecordingMode[],
    isDevSample: true,
  }));
}
