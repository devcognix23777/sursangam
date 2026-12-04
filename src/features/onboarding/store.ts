import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

export const LANGUAGES = ['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Malayalam', 'Bengali', 'Marathi', 'Punjabi'] as const;
export const GENRES = ['Bollywood', 'Regional', 'Romantic', 'Devotional', 'Classical', 'Ghazal', 'Indie', 'Pop', 'Rock', 'Folk', 'Sufi', 'Retro'] as const;

type OnboardingState = {
  completed: boolean;
  guest: boolean;
  username: string;
  displayName: string;
  avatarUri: string | null;
  languages: string[];
  genres: string[];
  set: (p: Partial<Omit<OnboardingState, 'set' | 'toggle' | 'finish' | 'reset'>>) => void;
  toggle: (field: 'languages' | 'genres', value: string) => void;
  finish: (userId: string | null) => Promise<string | null>;
  reset: () => void;
};

/** Non-sensitive preferences only. Persisted locally until the profile is synced to the server. */
export const useOnboarding = create<OnboardingState>()(
  persist(
    (set, get) => ({
      completed: false,
      guest: false,
      username: '',
      displayName: '',
      avatarUri: null,
      languages: [],
      genres: [],
      set: (p) => set(p),
      toggle: (field, value) => {
        const cur = get()[field];
        set({ [field]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] } as any);
      },
      async finish(userId) {
        const s = get();
        if (supabase && userId) {
          const { error } = await supabase.from('profiles').upsert({
            id: userId,
            username: s.username.trim().toLowerCase(),
            display_name: s.displayName.trim() || s.username.trim(),
            languages: s.languages,
            favourite_genres: s.genres,
          });
          if (error) return error.code === '23505' ? 'That username is taken.' : error.message;
        }
        set({ completed: true });
        return null;
      },
      reset: () => set({ completed: false, guest: false, username: '', displayName: '', avatarUri: null, languages: [], genres: [] }),
    }),
    { name: 'sursangam.onboarding', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
