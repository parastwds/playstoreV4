import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';

import { FeatureCard, useContentWidth } from '@/components/cards';
import { overflowAction, searchAction, storeMenu } from '@/components/menus';
import { useOverlays } from '@/components/overlays';
import { ActionBar, Icon, Screen } from '@/components/ui';
import { asKind, editorsChoice, EDITORS_BLURB } from '@/data/catalog';
import { C, F } from '@/theme';

export default function EditorsChoice() {
  const kind = asKind(useLocalSearchParams<{ kind: string }>().kind);
  const { showMenu } = useOverlays();
  const [open, setOpen] = useState(false);
  const w = useContentWidth();
  const cardW = Math.min(w - 120, 420);
  return (
    <Screen>
      <ActionBar title="Editors’ Choice" actions={[searchAction(), overflowAction(showMenu, storeMenu())]} />
      <FlatList
        data={editorsChoice(kind)}
        keyExtractor={(a) => a.id}
        renderItem={({ item }) => <FeatureCard app={item} width={cardW} />}
        ListHeaderComponent={
          <Pressable onPress={() => setOpen((o) => !o)} style={styles.intro} accessibilityRole="button" accessibilityLabel={open ? 'Show less' : 'Show more'}>
            <Text style={styles.label}>EDITORS&apos; CHOICE</Text>
            <Text numberOfLines={open ? undefined : 2} style={styles.blurb}>
              {EDITORS_BLURB}
            </Text>
            <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} color="#8A8A8A" style={styles.chev} />
          </Pressable>
        }
        contentContainerStyle={{ paddingBottom: 8 }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { paddingHorizontal: 10, paddingTop: 11, paddingBottom: 12 },
  label: { color: C.textSecondary, fontFamily: F.bold, fontSize: 12 },
  blurb: { color: C.textPrimary, fontFamily: F.regular, fontSize: 14, lineHeight: 19, marginTop: 5 },
  chev: { position: 'absolute', right: 8, bottom: 0 },
});
