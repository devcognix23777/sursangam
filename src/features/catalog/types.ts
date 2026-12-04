export type RecordingMode = 'audio' | 'video' | 'duet' | 'live';

export type CatalogSong = {
  id: string;
  title: string;
  artist: string;
  language: string;
  durationSec: number;
  coverUrl: string | null;
  modes: RecordingMode[];
  /** True only for clearly-labelled development samples; never shipped to production users. */
  isDevSample?: boolean;
};

export type HomeShelf = { key: string; title: string; eyebrow?: string; songs: CatalogSong[] };
