import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Review } from '@/data/catalog';
import { C, F } from '@/theme';

import { Icon, Stars } from './ui';

export function ReviewItem({ review, divider = true }: { review: Review; divider?: boolean }) {
  const initials = review.author
    .split(' ')
    .map((p) => p[0])
    .join('');
  return (
    <View style={[styles.item, !divider && { borderTopWidth: 0 }]}>
      <View style={[styles.avatar, { backgroundColor: review.color }]}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <View style={{ flex: 1, marginLeft: 9 }}>
        <Text numberOfLines={1} style={styles.title}>
          {review.title}
        </Text>
        <View style={styles.meta}>
          <Stars rating={review.stars} size={11} />
          <Text numberOfLines={1} style={styles.author}>
            {review.author}
          </Text>
          <Text style={styles.date}>{review.date}</Text>
        </View>
        <Text style={styles.body}>{review.body}</Text>
      </View>
      <Icon name="thumbs-up-down" size={20} color="#C2C2C2" style={styles.thumbs} />
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', paddingHorizontal: 10, paddingTop: 10, paddingBottom: 12, borderTopWidth: 1, borderTopColor: '#DDDDDD' },
  avatar: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.white, fontFamily: F.medium, fontSize: 14 },
  title: { color: C.textPrimary, fontFamily: F.bold, fontSize: 15, paddingRight: 30 },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  author: { color: '#555555', fontFamily: F.bold, fontSize: 13, marginLeft: 7, flexShrink: 1 },
  date: { color: C.textSecondary, fontFamily: F.regular, fontSize: 13, marginLeft: 6 },
  body: { color: C.textSecondary, fontFamily: F.regular, fontSize: 15, lineHeight: 21, marginTop: 3 },
  thumbs: { position: 'absolute', right: 12, top: 12 },
});
