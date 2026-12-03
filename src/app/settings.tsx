import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useOverlays } from '@/components/overlays';
import { ActionBar, Checkbox, HoloDialog, Icon, Screen, Tap } from '@/components/ui';
import { type Settings as SettingsState, useStore } from '@/state/store';
import { C, F } from '@/theme';

const AUTO: { value: SettingsState['autoUpdate']; label: string }[] = [
  { value: 'never', label: 'Do not auto-update apps' },
  { value: 'any', label: 'Auto-update apps at any time. Data charges may apply.' },
  { value: 'wifi', label: 'Auto-update apps over Wi-Fi only' },
];
const AUTO_SUMMARY = { never: 'Do not auto-update apps', any: 'Auto-update apps at any time', wifi: 'Auto-update apps over Wi-Fi only' } as const;
const FILTERS = ['Everyone', 'Low maturity', 'Medium maturity', 'High maturity'];

function Row({ title, summary, checked, onPress }: { title: string; summary?: string; checked?: boolean; onPress?: () => void }) {
  const body = (
    <View style={styles.rowInner}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        {summary ? <Text style={styles.summary}>{summary}</Text> : null}
      </View>
      {checked !== undefined ? <Checkbox checked={checked} color={C.settingsCheck} box="#6E7275" /> : null}
    </View>
  );
  return onPress ? (
    <Tap onPress={onPress} style={styles.row} accessibilityRole={checked !== undefined ? 'checkbox' : 'button'} accessibilityState={checked !== undefined ? { checked } : undefined}>
      {body}
    </Tap>
  ) : (
    <View style={styles.row}>{body}</View>
  );
}

const Section = ({ label }: { label: string }) => <Text style={styles.section}>{label}</Text>;

export default function Settings() {
  const { state, dispatch } = useStore();
  const { toast } = useOverlays();
  const s = state.settings;
  const [dialog, setDialog] = useState<null | 'auto' | 'filter' | 'licenses'>(null);
  const [filterDraft, setFilterDraft] = useState<string[]>(s.contentFilter);
  const set = (patch: Partial<SettingsState>) => dispatch({ type: 'settings', patch });

  return (
    <Screen bg={C.settingsBg}>
      <ActionBar variant="neutral" title="Settings" />
      <ScrollView style={{ backgroundColor: C.settingsBg }}>
        <Section label="GENERAL" />
        <Row title="Notifications" summary="Notify me about updates to apps or games that I downloaded" checked={s.notifications} onPress={() => set({ notifications: !s.notifications })} />
        <Row title="Auto-update apps" summary={AUTO_SUMMARY[s.autoUpdate]} onPress={() => setDialog('auto')} />
        <Row title="Auto-add widgets" summary="Automatically add Home screen widgets for new apps" checked={s.autoAddWidgets} onPress={() => set({ autoAddWidgets: !s.autoAddWidgets })} />
        <Row
          title="Clear search history"
          summary="Remove all the searches you have performed"
          onPress={() => {
            dispatch({ type: 'search/clear' });
            toast('Search history cleared');
          }}
        />
        <Section label="USER CONTROLS" />
        <Row
          title="Content filtering"
          summary="Set the content filtering level to restrict apps that can be downloaded"
          onPress={() => {
            setFilterDraft(s.contentFilter);
            setDialog('filter');
          }}
        />
        <Row title="Password" summary="Use password to restrict purchases" checked={s.password} onPress={() => set({ password: !s.password })} />
        <Section label="ABOUT" />
        <Row title="Open source licenses" summary="License details for open source software" onPress={() => setDialog('licenses')} />
        <Row title="Build version" summary="Version: 4.0.25" />
      </ScrollView>

      <HoloDialog visible={dialog === 'auto'} onClose={() => setDialog(null)} title="Auto-update apps" buttons={[{ label: 'Cancel', onPress: () => setDialog(null) }]}>
        {AUTO.map((o) => (
          <Tap
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: s.autoUpdate === o.value }}
            style={styles.choice}
            onPress={() => {
              set({ autoUpdate: o.value });
              setDialog(null);
            }}>
            <View style={styles.choiceInner}>
              <Text style={styles.choiceText}>{o.label}</Text>
              <Icon name={s.autoUpdate === o.value ? 'radiobox-marked' : 'radiobox-blank'} size={24} color={s.autoUpdate === o.value ? C.holoBlue : '#8A8A8A'} />
            </View>
          </Tap>
        ))}
      </HoloDialog>

      <HoloDialog
        visible={dialog === 'filter'}
        onClose={() => setDialog(null)}
        title="Allow apps rated for"
        buttons={[
          { label: 'Cancel', onPress: () => setDialog(null) },
          {
            label: 'OK',
            onPress: () => {
              set({ contentFilter: filterDraft });
              setDialog(null);
            },
          },
        ]}>
        {FILTERS.map((f) => {
          const on = filterDraft.includes(f);
          return (
            <Tap
              key={f}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              style={styles.choice}
              onPress={() => setFilterDraft((d) => (on ? d.filter((x) => x !== f) : [...d, f]))}>
              <View style={styles.choiceInner}>
                <Text style={styles.choiceText}>{f}</Text>
                <Checkbox checked={on} />
              </View>
            </Tap>
          );
        })}
      </HoloDialog>

      <HoloDialog visible={dialog === 'licenses'} onClose={() => setDialog(null)} title="Open source licenses" buttons={[{ label: 'OK', onPress: () => setDialog(null) }]}>
        <Text style={styles.licenses}>
          This recreation is built with Expo, React Native, Expo Router, Roboto (Apache License 2.0) and Material Design Icons (Apache License 2.0).
        </Text>
      </HoloDialog>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { color: C.settingsSection, fontFamily: F.bold, fontSize: 14, paddingLeft: 12, paddingTop: 8, paddingBottom: 5, borderBottomWidth: 1, borderBottomColor: '#4A4D50', backgroundColor: '#060708' },
  row: { borderBottomWidth: 1, borderBottomColor: C.settingsDivider },
  rowInner: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 16, paddingVertical: 9 },
  title: { color: '#F2F2F2', fontFamily: F.regular, fontSize: 18 },
  summary: { color: '#A0A0A0', fontFamily: F.regular, fontSize: 14, lineHeight: 18, marginTop: 1, paddingRight: 12 },
  choice: { borderBottomWidth: 1, borderBottomColor: '#E2E2E2' },
  choiceInner: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  choiceText: { flex: 1, color: C.textPrimary, fontFamily: F.regular, fontSize: 16, paddingRight: 10 },
  licenses: { color: C.textSecondary, fontFamily: F.regular, fontSize: 14, lineHeight: 20, padding: 16 },
});
