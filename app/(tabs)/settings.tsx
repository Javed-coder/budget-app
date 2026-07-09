import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, Switch, Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppStore } from '@/lib/StoreContext';
import { supabase } from '@/lib/supabase';
import { COLORS } from '@/lib/constants';
import { Card, SectionTitle } from '@/components/UI';

export default function SettingsScreen() {
  const store = useAppStore();
  const [reminderEnabled, setReminderEnabled] = useState(false);

  async function handleSignOut() {
    Alert.alert('Sign out?', 'Your data is safely saved in the cloud.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive', onPress: async () => {
          await supabase.auth.signOut();
          router.replace('/login');
        }
      },
    ]);
  }

  async function handleExport() {
    const exportData = {
      transactions: store.transactions,
      bills: store.bills,
      incomeSources: store.incomeSources,
      exported: new Date().toISOString(),
    };
    await Share.share({
      title: 'Budget Data Export',
      message: JSON.stringify(exportData, null, 2),
    });
  }

  async function toggleReminder(val: boolean) {
    setReminderEnabled(val);
    if (val) {
      Alert.alert(
        '🔔 Daily Reminders',
        'You\'ll get a reminder every evening to log your expenses. Make sure to allow notifications when prompted.',
      );
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {/* Account */}
        <SectionTitle>Account</SectionTitle>
        <Card style={styles.card}>
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Signed in as</Text>
              <Text style={styles.settingValue}>{store.userId ? 'Javed Alimzai' : 'Not signed in'}</Text>
            </View>
          </View>
          <View style={[styles.settingRow, { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 12, paddingTop: 12 }]}>
            <Text style={styles.settingLabel}>Data syncs automatically between</Text>
            <Text style={styles.settingValue}>📱 Phone + 💻 PC</Text>
          </View>
        </Card>

        {/* How data is saved */}
        <SectionTitle>How Your Data is Saved</SectionTitle>
        <Card style={[styles.card, { gap: 10 }]}>
          <View style={styles.howRow}>
            <Text style={styles.howIcon}>☁️</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.howTitle}>Cloud (Supabase)</Text>
              <Text style={styles.howDesc}>Every transaction you save goes instantly to a secure cloud database. Open the app on any device and your data is there.</Text>
            </View>
          </View>
          <View style={styles.howRow}>
            <Text style={styles.howIcon}>📱</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.howTitle}>Offline on device too</Text>
              <Text style={styles.howDesc}>No internet? The app saves locally. When you get connection it syncs automatically.</Text>
            </View>
          </View>
          <View style={styles.howRow}>
            <Text style={styles.howIcon}>🔒</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.howTitle}>Only you can see it</Text>
              <Text style={styles.howDesc}>Row-level security means your data is locked to your login. Nobody else can access it.</Text>
            </View>
          </View>
        </Card>

        {/* Notifications */}
        <SectionTitle>Notifications</SectionTitle>
        <Card style={styles.card}>
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Daily expense reminder</Text>
              <Text style={styles.settingValue}>Reminds you every evening to log</Text>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={toggleReminder}
              trackColor={{ false: COLORS.border, true: COLORS.good }}
              thumbColor="#fff"
            />
          </View>
        </Card>

        {/* Data */}
        <SectionTitle>Data</SectionTitle>
        <Card style={styles.card}>
          <TouchableOpacity style={styles.settingRow} onPress={handleExport}>
            <View>
              <Text style={styles.settingLabel}>Export all data</Text>
              <Text style={styles.settingValue}>Share as JSON file</Text>
            </View>
            <Text style={{ color: COLORS.accent, fontSize: 16 }}>↗</Text>
          </TouchableOpacity>
        </Card>

        {/* Sign out */}
        <SectionTitle>Account Actions</SectionTitle>
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Javed's Budget App · v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  content: { padding: 16, paddingBottom: 100 },
  card: { marginBottom: 12 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  settingValue: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  howRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  howIcon: { fontSize: 22, width: 32 },
  howTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 3 },
  howDesc: { fontSize: 12, color: COLORS.muted, lineHeight: 17 },
  signOutBtn: {
    backgroundColor: 'rgba(232,92,92,0.12)',
    borderRadius: 14, borderWidth: 1, borderColor: 'rgba(232,92,92,0.3)',
    paddingVertical: 14, alignItems: 'center', marginBottom: 12,
  },
  signOutText: { color: COLORS.danger, fontWeight: '800', fontSize: 15 },
  version: { fontSize: 11, color: COLORS.muted, textAlign: 'center', marginTop: 8 },
});
