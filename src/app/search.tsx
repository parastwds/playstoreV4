import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ListCard } from '@/components/cards';
import { overflowAction, storeMenu } from '@/components/menus';
import { useOverlays } from '@/components/overlays';
import { ActionBar, Chip, Icon, Screen, SectionHeader, Tap } from '@/components/ui';
import { APPS, type Kind, searchApps } from '@/data/catalog';
import { useStore } from '@/state/store';
import { C, F } from '@/theme';

export default function Search() {
  const params = useLocalSearchParams<{ q?: string }>();
  const { state, dispatch } = useStore();
  const { showMenu } = useOverlays();
  const [text, setText] = useState(params.q ?? '');
  const [query, setQuery] = useState(params.q ?? '');
  const [expanded, setExpanded] = useState<Kind | null>(null);

  const results = useMemo(() => searchApps(query), [query]);
  const suggestions = useMemo(() => {
    const t = text.trim().toLowerCase();
    if (!t) return state.searchHistory.map((s) => ({ label: s, icon: 'history' as const }));
    const names = APPS.filter((a) => a.name.toLowerCase().includes(t)).map((a) => a.name);
    const past = state.searchHistory.filter((s) => s.toLowerCase().includes(t) && !names.includes(s));
    return [...past.map((s) => ({ label: s, icon: 'history' as const })), ...names.map((s) => ({ label: s, icon: 'magnify' as const }))].slice(0, 8);
  }, [text, state.searchHistory]);

  const submit = (q: string) => {
    const s = q.trim();
    if (!s) return;
    setText(s);
    setQuery(s);
    setExpanded(null);
    dispatch({ type: 'search/add', query: s });
  };
  const showingResults = query !== '' && query === text.trim();

  const section = (kind: Kind, title: string) => {
    const list = results.filter((a) => a.kind === kind);
    if (list.length === 0 || (expanded && expanded !== kind)) return null;
    const shown = expanded === kind ? list : list.slice(0, 5);
    return (
      <View key={kind}>
        <Tap onPress={() => setExpanded(expanded === kind ? null : kind)} accessibilityRole="button" accessibilityLabel={`${title}, ${list.length} results`}>
          <SectionHeader title={title} right={<Chip label={`${list.length} ${list.length === 1 ? 'RESULT' : 'RESULTS'}`} />} style={{ height: 56 }} />
        </Tap>
        {shown.map((a) => (
          <ListCard key={a.id} app={a} style={{ marginHorizontal: 8 }} />
        ))}
      </View>
    );
  };

  return (
    <Screen>
      <ActionBar variant="neutral" actions={[overflowAction(showMenu, storeMenu())]}>
        <View style={styles.field}>
          {/* Holo text-field bracket: the underline turns up at both ends. */}
          <View pointerEvents="none" style={[styles.tick, { left: 0 }]} />
          <View pointerEvents="none" style={[styles.tick, { right: 0 }]} />
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => submit(text)}
            autoFocus={!params.q}
            placeholder="Search Play Store"
            placeholderTextColor="rgba(255,255,255,0.5)"
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            selectionColor={C.holoBlue}
            style={styles.input}
            accessibilityLabel="Search"
          />
          {text ? (
            <Tap onPress={() => { setText(''); setQuery(''); }} style={styles.clear} accessibilityLabel="Clear search" hitSlop={8}>
              <Icon name="close" size={24} color={C.white} />
            </Tap>
          ) : null}
        </View>
      </ActionBar>
      {showingResults ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 8 }}>
          {results.length === 0 ? <Text style={styles.empty}>No results for “{query}”.</Text> : null}
          {section('apps', 'Apps')}
          {section('games', 'Games')}
        </ScrollView>
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled">
          {suggestions.map((s) => (
            <Tap key={s.icon + s.label} onPress={() => submit(s.label)} style={styles.suggest} accessibilityRole="button">
              <View style={styles.suggestInner}>
                <Icon name={s.icon} size={22} color="#8A8A8A" />
                <Text numberOfLines={1} style={styles.suggestText}>
                  {s.label}
                </Text>
              </View>
            </Tap>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}

const FIELD_LINE = 'rgba(255,255,255,0.45)';

const styles = StyleSheet.create({
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', alignSelf: 'center', marginLeft: 8, marginRight: 4, borderBottomWidth: 1, borderBottomColor: FIELD_LINE, height: 34 },
  // Sits on top of the bottom border (absolute children are laid out inside it), so the corners don't double up.
  tick: { position: 'absolute', bottom: 0, width: 1, height: 4, backgroundColor: FIELD_LINE },
  input: { flex: 1, color: C.white, fontFamily: F.regular, fontSize: 18, paddingVertical: 0, paddingLeft: 6, height: 32, outlineWidth: 0 },
  clear: { width: 34, height: 32, alignItems: 'center', justifyContent: 'center' },
  suggest: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: '#E2E2E2' },
  suggestInner: { height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  suggestText: { flex: 1, color: C.textPrimary, fontFamily: F.regular, fontSize: 16, marginLeft: 14 },
  empty: { color: C.textSecondary, fontFamily: F.regular, fontSize: 16, padding: 20, textAlign: 'center' },
});
