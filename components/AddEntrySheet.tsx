import React, { useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, TextInput,
  StyleSheet, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { COLORS, CATEGORIES } from '@/lib/constants';
import { PrimaryBtn, GhostBtn } from './UI';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (data: {
    type: 'expense' | 'income';
    amount: number;
    category: string;
    note: string;
    date: string;
  }) => void;
};

export default function AddEntrySheet({ visible, onClose, onSave }: Props) {
  const [entryType, setEntryType] = useState<'expense' | 'income'>('expense');
  const [amountStr, setAmountStr] = useState('');
  const [selectedCat, setSelectedCat] = useState('food');
  const [note, setNote] = useState('');

  const displayAmount = amountStr ? `$${amountStr}` : '$0';

  function numPress(v: string) {
    if (v === '.' && amountStr.includes('.')) return;
    if (amountStr.includes('.') && amountStr.split('.')[1].length >= 2) return;
    if (amountStr === '0' && v !== '.') { setAmountStr(v); return; }
    setAmountStr(prev => prev + v);
  }

  function numDel() { setAmountStr(prev => prev.slice(0, -1)); }

  function handleSave() {
    const amount = parseFloat(amountStr);
    if (!amount || amount <= 0) return;
    onSave({
      type: entryType,
      amount,
      category: entryType === 'expense' ? selectedCat : 'income',
      note: note.trim(),
      date: new Date().toISOString().split('T')[0],
    });
    setAmountStr('');
    setNote('');
    setSelectedCat('food');
    setEntryType('expense');
    onClose();
  }

  const numKeys = ['1','2','3','4','5','6','7','8','9','.','0','⌫'];

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheet}>
          <View style={styles.handle} />

          {/* Type toggle */}
          <View style={styles.typeRow}>
            <TouchableOpacity
              style={[styles.typeBtn, entryType === 'expense' && styles.typeBtnExpense]}
              onPress={() => setEntryType('expense')}>
              <Text style={[styles.typeBtnText, entryType === 'expense' && { color: COLORS.danger }]}>💸 Expense</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, entryType === 'income' && styles.typeBtnIncome]}
              onPress={() => setEntryType('income')}>
              <Text style={[styles.typeBtnText, entryType === 'income' && { color: COLORS.good }]}>💰 Income</Text>
            </TouchableOpacity>
          </View>

          {/* Amount display */}
          <Text style={[styles.amount, amountStr ? { color: COLORS.accent } : {}]}>{displayAmount}</Text>

          {/* Category grid (expense only) */}
          {entryType === 'expense' && (
            <View style={styles.catGrid}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.catBtn, selectedCat === cat.key && styles.catBtnSelected]}
                  onPress={() => setSelectedCat(cat.key)}>
                  <Text style={styles.catIcon}>{cat.icon}</Text>
                  <Text style={[styles.catLabel, selectedCat === cat.key && { color: COLORS.accent }]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Numpad */}
          <View style={styles.numpad}>
            {numKeys.map(k => (
              <TouchableOpacity
                key={k}
                style={styles.numBtn}
                onPress={() => k === '⌫' ? numDel() : numPress(k)}
                activeOpacity={0.6}>
                <Text style={styles.numBtnText}>{k}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note input */}
          <TextInput
            style={styles.noteInput}
            placeholder="Note (optional — e.g. Tim Hortons)"
            placeholderTextColor={COLORS.muted}
            value={note}
            onChangeText={setNote}
            returnKeyType="done"
          />

          {/* Actions */}
          <View style={styles.actionRow}>
            <GhostBtn label="Cancel" onPress={onClose} />
            <View style={{ width: 8 }} />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: 20,
    paddingBottom: 34,
  },
  handle: {
    width: 36, height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  typeBtn: {
    flex: 1, paddingVertical: 9,
    backgroundColor: COLORS.card,
    borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center',
  },
  typeBtnExpense: { borderColor: COLORS.danger, backgroundColor: 'rgba(232,92,92,0.1)' },
  typeBtnIncome:  { borderColor: COLORS.good,   backgroundColor: 'rgba(62,207,122,0.1)' },
  typeBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  amount: {
    fontSize: 48, fontWeight: '900', letterSpacing: -2,
    color: COLORS.text, textAlign: 'center', marginBottom: 16, minHeight: 58,
  },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  catBtn: {
    width: '23%', paddingVertical: 10,
    backgroundColor: COLORS.card, borderRadius: 10,
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', gap: 3,
  },
  catBtnSelected: { borderColor: COLORS.accent, backgroundColor: 'rgba(91,141,238,0.12)' },
  catIcon: { fontSize: 18 },
  catLabel: { fontSize: 9, fontWeight: '600', color: COLORS.muted, textAlign: 'center' },
  numpad: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  numBtn: {
    width: '30%', height: 50,
    backgroundColor: COLORS.card, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  numBtnText: { fontSize: 20, fontWeight: '600', color: COLORS.text },
  noteInput: {
    backgroundColor: COLORS.card,
    borderRadius: 10, borderWidth: 1, borderColor: COLORS.border,
    color: COLORS.text, padding: 12, fontSize: 14,
    marginBottom: 14,
  },
  actionRow: { flexDirection: 'row' },
  saveBtn: {
    flex: 2, backgroundColor: COLORS.accent,
    borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14,
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
