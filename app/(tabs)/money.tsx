import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '@/lib/StoreContext';
import { COLORS, EMOJIS } from '@/lib/constants';
import { Card, SectionTitle, ProgressBar, PrimaryBtn, GhostBtn, fmt } from '@/components/UI';

type Tab = 'income' | 'bills';

export default function MoneyScreen() {
  const store = useAppStore();
  const [tab, setTab]           = useState<Tab>('income');
  const [showForm, setShowForm] = useState(false);

  // form state
  const [formIcon, setFormIcon]     = useState('💰');
  const [formName, setFormName]     = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formSub, setFormSub]       = useState(''); // due date or freq

  const totalBills  = store.getTotalBills();
  const expectedInc = store.getExpectedIncome();
  const gap         = expectedInc - totalBills;
  const pct         = totalBills > 0 ? Math.min((expectedInc / totalBills) * 100, 150) : 0;

  function openForm() {
    setFormIcon(tab === 'income' ? '💰' : '📦');
    setFormName(''); setFormAmount(''); setFormSub('');
    setShowForm(true);
  }

  async function handleSave() {
    const amount = parseFloat(formAmount);
    if (!formName.trim() || isNaN(amount) || amount <= 0) {
      Alert.alert('Fill in name and amount'); return;
    }
    if (tab === 'income') {
      await store.addIncomeSource({ icon: formIcon, name: formName.trim(), amount, freq: formSub || 'Monthly' });
    } else {
      await store.addBill({ icon: formIcon, name: formName.trim(), amount, due: formSub || 'Monthly' });
    }
    setShowForm(false);
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Money</Text>
          <Text style={styles.sub}>Income & fixed bills</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openForm}>
          <Text style={styles.addBtnText}>{tab === 'income' ? '+ Source' : '+ Bill'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {/* Gap card */}
        <View style={styles.gapCard}>
          <View style={styles.gapRow}>
            <View style={styles.gapCol}>
              <Text style={styles.gapLabel}>Expected Income</Text>
              <Text style={[styles.gapValue, { color: COLORS.good }]}>{fmt(expectedInc)}</Text>
            </View>
            <View style={[styles.gapCol, styles.gapColMid]}>
              <Text style={styles.gapLabel}>Fixed Bills</Text>
              <Text style={[styles.gapValue, { color: COLORS.danger }]}>{fmt(totalBills)}</Text>
            </View>
            <View style={styles.gapCol}>
              <Text style={styles.gapLabel}>Buffer</Text>
              <Text style={[styles.gapValue, { color: gap >= 0 ? COLORS.good : COLORS.danger }]}>
                {gap >= 0 ? '+' : ''}{fmt(gap)}
              </Text>
            </View>
          </View>
          <View style={{ marginTop: 12 }}>
            <View style={styles.gapBarHeader}>
              <Text style={styles.gapBarLabel}>Bills coverage</Text>
              <Text style={styles.gapBarPct}>{Math.round(pct)}%</Text>
            </View>
            <ProgressBar pct={pct} />
          </View>
          <Text style={styles.gapNote}>
            {gap >= 500  ? '✅ Good buffer — you have breathing room after bills.' :
             gap >= 0    ? '⚠️ Barely covers bills — no room for food or gas yet.' :
                           `🚨 ${fmt(Math.abs(gap))} SHORT before spending on anything else.`}
          </Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'income' && styles.tabBtnIncome]}
            onPress={() => setTab('income')}>
            <Text style={[styles.tabBtnText, tab === 'income' && { color: COLORS.good }]}>💰 Income Sources</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'bills' && styles.tabBtnBills]}
            onPress={() => setTab('bills')}>
            <Text style={[styles.tabBtnText, tab === 'bills' && { color: COLORS.danger }]}>🗓 Fixed Bills</Text>
          </TouchableOpacity>
        </View>

        {/* Income Sources */}
        {tab === 'income' && (
          <>
            {store.incomeSources.map(src => (
              <View key={src.id} style={styles.row}>
                <View style={[styles.rowIcon, { backgroundColor: 'rgba(62,207,122,0.12)' }]}>
                  <Text style={{ fontSize: 18 }}>{src.icon}</Text>
                </View>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowName}>{src.name}</Text>
                  <Text style={styles.rowSub}>{src.freq}</Text>
                </View>
                <Text style={[styles.rowAmount, { color: COLORS.good }]}>+{fmt(src.amount)}</Text>
                <TouchableOpacity
                  onPress={() => Alert.alert('Remove?', src.name, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Remove', style: 'destructive', onPress: () => store.deleteIncomeSource(src.id) },
                  ])} style={styles.delBtn}>
                  <Text style={styles.delBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            {/* Total */}
            <Card style={{ marginTop: 4 }}>
              <View style={styles.totalRow}>
                <View>
                  <Text style={styles.totalLabel}>Total expected / month</Text>
                  <Text style={[styles.totalAmount, { color: COLORS.good }]}>{fmt(expectedInc)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.totalLabel}>Daily (26 days)</Text>
                  <Text style={[styles.dailyAmount, { color: COLORS.warn }]}>{fmt(expectedInc / 26)}/day</Text>
                </View>
              </View>
            </Card>
          </>
        )}

        {/* Bills */}
        {tab === 'bills' && (
          <>
            {store.bills.map(bill => (
              <View key={bill.id} style={styles.row}>
                <View style={styles.rowIcon}>
                  <Text style={{ fontSize: 18 }}>{bill.icon}</Text>
                </View>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowName}>{bill.name}</Text>
                  <Text style={styles.rowSub}>{bill.due}</Text>
                </View>
                <Text style={styles.rowAmount}>{fmt(bill.amount)}</Text>
                <TouchableOpacity
                  onPress={() => Alert.alert('Delete bill?', bill.name, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => store.deleteBill(bill.id) },
                  ])} style={styles.delBtn}>
                  <Text style={styles.delBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            {/* Total */}
            <Card style={{ marginTop: 4 }}>
              <View style={styles.totalRow}>
                <View>
                  <Text style={styles.totalLabel}>Total fixed bills</Text>
                  <Text style={styles.totalAmount}>{fmt(totalBills)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.totalLabel}>Required daily</Text>
                  <Text style={[styles.dailyAmount, { color: COLORS.warn }]}>{fmt(totalBills / 30)}/day</Text>
                </View>
              </View>
            </Card>
          </>
        )}
      </ScrollView>

      {/* Add form modal */}
      <Modal visible={showForm} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={styles.overlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{tab === 'income' ? 'Add Income Source' : 'Add Bill'}</Text>

            {/* Emoji picker */}
            <Text style={styles.formLabel}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {EMOJIS.map(e => (
                <TouchableOpacity
                  key={e}
                  style={[styles.emojiBtn, formIcon === e && styles.emojiBtnSelected]}
                  onPress={() => setFormIcon(e)}>
                  <Text style={{ fontSize: 20 }}>{e}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.formLabel}>Name</Text>
            <TextInput
              style={styles.formInput}
              placeholder={tab === 'income' ? 'e.g. Uber, Salary' : 'e.g. Netflix'}
              placeholderTextColor={COLORS.muted}
              value={formName}
              onChangeText={setFormName}
            />

            <Text style={styles.formLabel}>Amount ($)</Text>
            <TextInput
              style={styles.formInput}
              placeholder="0.00"
              placeholderTextColor={COLORS.muted}
              value={formAmount}
              onChangeText={setFormAmount}
              keyboardType="numeric"
            />

            <Text style={styles.formLabel}>{tab === 'income' ? 'Frequency' : 'Due date'}</Text>
            <TextInput
              style={[styles.formInput, { marginBottom: 16 }]}
              placeholder={tab === 'income' ? 'e.g. Weekly' : 'e.g. 1st of month'}
              placeholderTextColor={COLORS.muted}
              value={formSub}
              onChangeText={setFormSub}
            />

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <GhostBtn label="Cancel" onPress={() => setShowForm(false)} />
              <View style={{ width: 8 }} />
              <TouchableOpacity style={[styles.saveBtn, { flex: 2 }]} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  addBtn: { backgroundColor: COLORS.accent, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  content: { padding: 16, paddingBottom: 100 },
  gapCard: {
    backgroundColor: '#1a2240', borderRadius: 20,
    borderWidth: 1, borderColor: '#2a3560', padding: 18, marginBottom: 14,
  },
  gapRow: { flexDirection: 'row' },
  gapCol: { flex: 1, alignItems: 'center' },
  gapColMid: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: COLORS.border },
  gapLabel: { fontSize: 9, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 5, textAlign: 'center' },
  gapValue: { fontSize: 16, fontWeight: '900', letterSpacing: -0.5 },
  gapBarHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  gapBarLabel: { fontSize: 11, color: COLORS.muted },
  gapBarPct: { fontSize: 11, color: COLORS.muted },
  gapNote: { fontSize: 12, color: COLORS.muted, marginTop: 10, textAlign: 'center', lineHeight: 17 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tabBtn: {
    flex: 1, paddingVertical: 9,
    backgroundColor: COLORS.card, borderRadius: 10,
    borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center',
  },
  tabBtnIncome: { borderColor: 'rgba(62,207,122,0.4)',  backgroundColor: 'rgba(62,207,122,0.1)' },
  tabBtnBills:  { borderColor: 'rgba(232,92,92,0.4)',   backgroundColor: 'rgba(232,92,92,0.1)' },
  tabBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.card, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 8,
  },
  rowIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  rowSub: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  rowAmount: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  delBtn: { padding: 6 },
  delBtnText: { color: COLORS.muted, fontSize: 14 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 4 },
  totalAmount: { fontSize: 24, fontWeight: '900', color: COLORS.text, letterSpacing: -1 },
  dailyAmount: { fontSize: 15, fontWeight: '800' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.surface, borderRadius: 24, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: 20, paddingBottom: 34 },
  sheetHandle: { width: 36, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 16 },
  formLabel: { fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, fontWeight: '700' },
  formInput: {
    backgroundColor: COLORS.card, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border,
    color: COLORS.text, padding: 12, fontSize: 15, marginBottom: 12,
  },
  emojiBtn: { width: 44, height: 44, borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  emojiBtnSelected: { borderColor: COLORS.accent, backgroundColor: 'rgba(91,141,238,0.15)' },
  saveBtn: { backgroundColor: COLORS.accent, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
