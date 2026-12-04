import React, { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { router } from 'expo-router';
import { Chip, EmptyState, Screen, SongCard, Text, TextField } from '@/components';
import { space } from '@/theme/tokens';
import { LANGUAGES } from '@/features/onboarding/store';
import { searchCatalog } from '@/features/catalog/search';
import type { CatalogSong } from '@/features/catalog/types';

export default function Discover() {
  const [q, setQ] = useState('');
  const [lang, setLang] = useState<string | null>(null);
  const [results, setResults] = useState<CatalogSong[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = setTimeout(async () => {
      try { setError(null); setResults(await searchCatalog(q, lang)); } catch (e: any) { setError(e?.message ?? 'Search failed.'); }
    }, 250); // debounce
    return () => clearTimeout(id);
  }, [q, lang]);

  return (
    <Screen>
      <Text variant="headline" style={{ marginTop: space.md }}>Discover</Text>
      <View style={{ marginTop: space.lg }}>
        <TextField label="Search" placeholder="Songs, artists, films" value={q} onChangeText={setQ} returnKeyType="search" autoCorrect={false} />
      </View>
      <FlatList horizontal data={LANGUAGES as readonly string[]} keyExtractor={(l) => l} showsHorizontalScrollIndicator={false}
        style={{ marginTop: space.md }} contentContainerStyle={{ gap: space.xs }}
        renderItem={({ item }) => <Chip label={item} selected={lang === item} onPress={() => setLang(lang === item ? null : item)} />} />
      <View style={{ marginTop: space.lg }}>
        {error ? <EmptyState motif="fermata" title="Search is resting" body={error} /> : results.length === 0 ? (
          <EmptyState title={q || lang ? 'No matches yet' : 'Nothing to discover yet'} body="Only licensed karaoke tracks appear in search. The catalogue grows as licences are added." />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md, justifyContent: 'space-between' }}>
            {results.map((s) => <SongCard key={s.id} song={s} onSing={() => router.push({ pathname: '/(tabs)/sing', params: { songId: s.id } })} />)}
          </View>
        )}
      </View>
    </Screen>
  );
}
