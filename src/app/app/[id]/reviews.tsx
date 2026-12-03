import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { FlatList } from 'react-native';

import { searchAction } from '@/components/menus';
import { ReviewItem } from '@/components/ReviewItem';
import { ActionBar, Screen, SectionHeader } from '@/components/ui';
import { getApp, reviewsFor } from '@/data/catalog';

export default function Reviews() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = getApp(String(id));
  return (
    <Screen>
      <ActionBar title={app?.name ?? 'Reviews'} actions={[searchAction()]} />
      <FlatList
        data={app ? reviewsFor(app.id, 24) : []}
        keyExtractor={(_, i) => String(i)}
        ListHeaderComponent={<SectionHeader title="Reviews" style={{ paddingLeft: 10 }} />}
        renderItem={({ item }) => <ReviewItem review={item} />}
        contentContainerStyle={{ paddingBottom: 12 }}
      />
    </Screen>
  );
}
