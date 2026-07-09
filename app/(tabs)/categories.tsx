import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '@/lib/StoreContext';
import { COLORS, CATEGORIES } from '@/lib/constants';
import { Card, SectionTitle, ProgressBar, PrimaryBtn, fmt } from '@/components/UI';

export default function CategoriesScreen() {
  const store = useAppStore();
  const [editing, setEditing] = useState(false);
  const [budgetInputs, setBudgetInputs] = useState<Record<string, string>>({});

  const monthTx = store.getMonthTransactions().filter(t => t.type === 'expense');
  const spent: Record<string, number> = {};
  monthTx.forEach(tx => {
    spent[tx.category] = (spent[tx.category] ?? 0) + tx.amount;
  });

  function startEdit() {
    const inputs: Record<string, string> = {};
    CATEGORIES.forEach(c => { inputs[c.key] = String(store.getBudgetForCategory(c.key)); });
    setBudgetInputs(inputs);
    setEditing(true);
  }

  async function saveBudgets() {
    for (const cat of CATEGORIES) {
      const val = parseFloat(budgetInputs[cat.key] ?? '0');
      if (!isNaN(val)) await store.upsertCategoryBudget(cat.key, val);
    }
    setEditing(false);
    Alert.alert('✅ Budgets saved!');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Budget</Text>
          <Text style={styles.sub}>Spending vs. your limits</Text>
        </View>
        {!editing
          ? <Text style={styles.editBtn} onPress={startEdit}>Edit</Text>
          : <Text style={styles.editBtn} onPress={saveBudgets}>Save</Text>}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {editing && (
          <Card style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 12, color: COLORS.muted, lineHeight: 18 }}>
              Set how much you WANT to spend each month per category. Tap Save when done.
            </Text>
          </Card>
        )}

        {CATEGORIES.map(cat => {
          const s      = spent[cat.key] ?? 0;
          const budget = store.getBudgetForCategory(cat.key);
          const pct    = budget > 0 ? (s / budget) * 100 : 0;
          const over   = s > budget;

          return (
            <View key={cat.key} style={styles.catCard}>
              <View style={styles.catHeader}>
                <View style={styles.catName}>
                  <Text style={styles.catIcon}>{cat.icon}</Text>
                  <Text style={styles.catLabel}>{cat.name}</Text>
                  <View style={[styles.pctBadge, { backgroundColor: pct < 70 ? 'rgba(62,207,122,0.15)' : pct < 100 ? 'rgba(245,166,35,0.15)' : 'rgba(232,92,92,0.15)' }]}>
                    <Text style={[styles.pctText, { color: pct < 70 ? COLORS.good : pct < 100 ? COLORS.warn : COLORS.danger }]}>
                      {budget > 0 ? Math.round(pct) + '%' : '—'}
                    </Text>
                  </View>
                </View>
                <View style={styles.catAmounts}>
                  <Text style={[styles.catSpent, { color: over ? COLORS.danger : COLORS.text }]}>{fmt(s)}</Text>
                  {editing ? (
                    <View style={styles.budgetInputRow}>
                      <Text style={styles.budgetInputPrefix}>$</Text>
                      <TextInput
                        style={styles.budgetInput}
                        value={budgetInputs[cat.key]}
                        onChangeText={v => setBudgetInputs(prev => ({ ...prev, [cat.key]: v }))}
                        keyboardType="numeric"
                        selectTextOnFocus
                      />
                    </View>
                  ) : (
                    <Text style={styles.catBudget}>of {fmt(budget)}</Text>
                  )}
                </View>
              </View>
              <ProgressBar pct={pct} />
              {over && <Text style={styles.overText}>Over by {fmt(s - budget)}</Text>}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  editBtn: { fontSize: 15, color: COLORS.accent, fontWeight: '700' },
  content: { padding: 16, paddingBottom: 100 },
  catCard: {
    backgroundColor: COLORS.card, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 14, marginBottom: 10,
  },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  catName: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  catIcon: { fontSize: 18 },
  catLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  pctBadge: { borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  pctText: { fontSize: 10, fontWeight: '800' },
  catAmounts: { alignItems: 'flex-end' },
  catSpent: { fontSize: 15, fontWeight: '800' },
  catBudget: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  overText: { fontSize: 11, color: COLORS.danger, textAlign: 'right', marginTop: 5 },
  budgetInputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  budgetInputPrefix: { color: COLORS.muted, fontSize: 13, marginRight: 2 },
  budgetInput: {
    backgroundColor: COLORS.surface, borderRadius: 6,
    borderWidth: 1, borderColor: COLORS.accent,
    color: COLORS.text, paddingHorizontal: 8, paddingVertical: 4,
    fontSize: 13, width: 70, textAlign: 'right',
  },
});
