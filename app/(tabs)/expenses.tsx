import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '@/lib/StoreContext';
import { COLORS, CATEGORIES } from '@/lib/constants';
import { Card, fmt } from '@/components/UI';
import AddEntrySheet from '@/components/AddEntrySheet';

export default function ExpensesScreen() {
  const store = useAppStore();
  const [showAdd, setShowAdd]     = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const now = new Date();
  const monthLabel = now.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' });

  async function onRefresh() {
    setRefreshing(true);
    store.refresh();
    setTimeout(() => setRefreshing(false), 1000);
  }

  async function handleDelete(id: string, note: string) {
    Alert.alert('Delete transaction?', note || 'This entry will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => store.deleteTransaction(id) },
    ]);
  }

  // Group by date
  const grouped: Record<string, typeof store.transactions> = {};
  store.transactions.forEach(tx => {
    const key = tx.date;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(tx);
  });
  const dates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Transactions</Text>
          <Text style={styles.sub}>{monthLabel}</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />}>

        {dates.length === 0 && (
          <Card><Text style={styles.emptyText}>No transactions yet</Text></Card>
        )}

        {dates.map(date => (
          <View key={date}>
            <Text style={styles.dateLabel}>{formatDate(date)}</Text>
            {grouped[date].map(tx => {
              const cat = CATEGORIES.find(c => c.key === tx.category);
              const icon = tx.type === 'income' ? '💰' : (cat?.icon ?? '📦');
              const label = tx.note || (tx.type === 'income' ? 'Income' : cat?.name ?? 'Other');
              return (
                <View key={tx.id} style={styles.txRow}>
                  <View style={styles.txIcon}><Text style={{ fontSize: 18 }}>{icon}</Text></View>
                  <View style={styles.txInfo}>
                    <Text style={styles.txName} numberOfLines={1}>{label}</Text>
                    <Text style={styles.txMeta}>{tx.type === 'income' ? 'Income' : cat?.name ?? 'Other'}</Text>
                  </View>
                  <Text style={[styles.txAmount, { color: tx.type === 'income' ? COLORS.good : COLORS.danger }]}>
                    {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                  </Text>
                  <TouchableOpacity onPress={() => handleDelete(tx.id, label)} style={styles.deleteBtn}>
                    <Text style={styles.deleteBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>

      <AddEntrySheet
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onSave={store.addTransaction}
      />
    </SafeAreaView>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso + 'T00:00:00');
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString())     return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, paddingBottom: 8,
  },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  addBtn: {
    backgroundColor: COLORS.accent, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  content: { padding: 16, paddingBottom: 100 },
  emptyText: { color: COLORS.muted, textAlign: 'center', fontSize: 13, paddingVertical: 20 },
  dateLabel: { fontSize: 11, color: COLORS.muted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginTop: 4 },
  txRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.card, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 12, marginBottom: 8,
  },
  txIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center' },
  txInfo: { flex: 1 },
  txName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  txMeta: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: '800' },
  deleteBtn: { padding: 6 },
  deleteBtnText: { color: COLORS.muted, fontSize: 14 },
});
