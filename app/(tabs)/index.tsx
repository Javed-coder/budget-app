import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppStore } from '@/lib/StoreContext';
import { COLORS, CATEGORIES } from '@/lib/constants';
import { Card, SectionTitle, StatCard, ProgressBar, fmt } from '@/components/UI';
import AddEntrySheet from '@/components/AddEntrySheet';

export default function HomeScreen() {
  const store = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!store.loading && !store.userId) {
      router.replace('/login');
    }
  }, [store.loading, store.userId]);

  async function onRefresh() {
    setRefreshing(true);
    store.refresh();
    setTimeout(() => setRefreshing(false), 1000);
  }

  const spent        = store.getMonthSpent();
  const income       = store.getMonthIncome();
  const totalBills   = store.getTotalBills();
  const expectedInc  = store.getExpectedIncome();
  const remaining    = income > 0 ? income - spent : totalBills - spent;
  const budgetPct    = totalBills > 0 ? (spent / totalBills) * 100 : 0;

  const now     = new Date();
  const month   = now.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' });
  const dayName = now.toLocaleDateString('en-CA', { weekday: 'long' });
  const daily   = (totalBills / 26).toFixed(2);

  const recentTx = [...store.transactions].slice(0, 6);

  async function handleSaveEntry(data: Parameters<typeof store.addTransaction>[0]) {
    await store.addTransaction(data);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>👋 Hey Javed</Text>
            <Text style={styles.date}>{dayName} · {month}</Text>
          </View>
          <View style={styles.dailyBadge}>
            <Text style={styles.dailyLabel}>Daily goal</Text>
            <Text style={styles.dailyAmount}>${daily}</Text>
          </View>
        </View>

        {/* Balance hero */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Remaining This Month</Text>
          <Text style={[styles.heroAmount, { color: remaining >= 0 ? COLORS.good : COLORS.danger }]}>
            {remaining >= 0 ? '' : '-'}{fmt(Math.abs(remaining))}
          </Text>
          <Text style={styles.heroSub}>of {fmt(totalBills)} budget</Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard label="💸 Spent"  value={fmt(spent)}  sub="this month" valueColor={COLORS.danger} />
          <View style={{ width: 10 }} />
          <StatCard
            label="💰 Income"
            value={fmt(income > 0 ? income : expectedInc)}
            sub={income > 0 ? 'logged this month' : 'expected (not logged)'}
            valueColor={income > 0 ? COLORS.good : COLORS.muted}
          />
        </View>

        {/* Budget bar */}
        <Card>
          <View style={styles.barHeader}>
            <Text style={styles.barTitle}>Monthly Budget Used</Text>
            <Text style={styles.barPct}>{Math.round(budgetPct)}%</Text>
          </View>
          <ProgressBar pct={budgetPct} />
          {budgetPct > 90 && (
            <Text style={styles.warningText}>
              ⚠️ You've used {Math.round(budgetPct)}% of your budget. Slow down.
            </Text>
          )}
        </Card>

        {/* Recent transactions */}
        <View style={styles.sectionHeader}>
          <SectionTitle>Recent Transactions</SectionTitle>
          <TouchableOpacity onPress={() => router.push('/(tabs)/expenses')}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {recentTx.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No transactions yet — tap + to add one</Text>
          </Card>
        ) : (
          recentTx.map(tx => {
            const cat = CATEGORIES.find(c => c.key === tx.category);
            const icon = tx.type === 'income' ? '💰' : (cat?.icon ?? '📦');
            const label = tx.note || (tx.type === 'income' ? 'Income' : cat?.name ?? 'Other');
            return (
              <View key={tx.id} style={styles.txRow}>
                <View style={styles.txIcon}><Text style={{ fontSize: 18 }}>{icon}</Text></View>
                <View style={styles.txInfo}>
                  <Text style={styles.txName} numberOfLines={1}>{label}</Text>
                  <Text style={styles.txMeta}>{cat?.name ?? 'Income'} · {tx.date}</Text>
                </View>
                <Text style={[styles.txAmount, { color: tx.type === 'income' ? COLORS.good : COLORS.danger }]}>
                  {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowAdd(true)} activeOpacity={0.85}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <AddEntrySheet
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onSave={handleSaveEntry}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greeting: { fontSize: 22, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  date: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  dailyBadge: { alignItems: 'flex-end' },
  dailyLabel: { fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  dailyAmount: { fontSize: 16, fontWeight: '900', color: COLORS.warn },
  hero: {
    backgroundColor: '#1a2240', borderRadius: 20,
    borderWidth: 1, borderColor: '#2a3560',
    padding: 22, alignItems: 'center', marginBottom: 12,
  },
  heroLabel: { fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 1 },
  heroAmount: { fontSize: 44, fontWeight: '900', letterSpacing: -2, marginVertical: 4 },
  heroSub: { fontSize: 12, color: COLORS.muted },
  statsRow: { flexDirection: 'row', marginBottom: 12 },
  barHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  barTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  barPct: { fontSize: 12, color: COLORS.muted },
  warningText: { fontSize: 12, color: COLORS.warn, marginTop: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  seeAll: { fontSize: 12, color: COLORS.accent, fontWeight: '600' },
  emptyText: { fontSize: 13, color: COLORS.muted, textAlign: 'center', paddingVertical: 12 },
  txRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.card, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 12, marginBottom: 8,
  },
  txIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  txInfo: { flex: 1 },
  txName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  txMeta: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: '800' },
  fab: {
    position: 'absolute', bottom: 80, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.accent,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45, shadowRadius: 10, elevation: 8,
  },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 32 },
});
