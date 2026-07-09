import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, TextStyle, ViewStyle,
} from 'react-native';
import { COLORS } from '@/lib/constants';

// ── Card ────────────────────────────────────────────────────
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ── Section title ────────────────────────────────────────────
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

// ── Primary button ───────────────────────────────────────────
export function PrimaryBtn({
  label, onPress, loading, style,
}: { label: string; onPress: () => void; loading?: boolean; style?: ViewStyle }) {
  return (
    <TouchableOpacity style={[styles.primaryBtn, style]} onPress={onPress} activeOpacity={0.8}>
      {loading
        ? <ActivityIndicator color="#fff" />
        : <Text style={styles.primaryBtnText}>{label}</Text>}
    </TouchableOpacity>
  );
}

// ── Ghost button ─────────────────────────────────────────────
export function GhostBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.ghostBtn} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.ghostBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Danger outline button ────────────────────────────────────
export function DangerBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.dangerBtn} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.dangerBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Mini progress bar ────────────────────────────────────────
export function ProgressBar({ pct, style }: { pct: number; style?: ViewStyle }) {
  const color = pct < 70 ? COLORS.good : pct < 100 ? COLORS.warn : COLORS.danger;
  return (
    <View style={[styles.barBg, style]}>
      <View style={[styles.barFill, { width: `${Math.min(pct, 100)}%`, backgroundColor: color }]} />
    </View>
  );
}

// ── Amount display (large) ───────────────────────────────────
export function AmountText({ amount, color, size = 28 }: { amount: number; color?: string; size?: number }) {
  const c = color ?? (amount >= 0 ? COLORS.good : COLORS.danger);
  return (
    <Text style={{ fontSize: size, fontWeight: '900', color: c, letterSpacing: -1 }}>
      ${Math.abs(amount).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </Text>
  );
}

// ── Row with icon ────────────────────────────────────────────
export function IconRow({
  icon, title, subtitle, right, onDelete,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onDelete?: () => void;
}) {
  return (
    <View style={styles.iconRow}>
      <View style={styles.iconBox}><Text style={styles.iconText}>{icon}</Text></View>
      <View style={styles.iconRowInfo}>
        <Text style={styles.iconRowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.iconRowSub}>{subtitle}</Text> : null}
      </View>
      {right}
      {onDelete && (
        <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── Stat card ────────────────────────────────────────────────
export function StatCard({ label, value, sub, valueColor }: {
  label: string; value: string; sub?: string; valueColor?: string;
}) {
  return (
    <Card style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color: valueColor ?? COLORS.text }]}>{value}</Text>
      {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
    </Card>
  );
}

export function fmt(n: number) {
  return '$' + Math.abs(n).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 4,
  },
  primaryBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  ghostBtn: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    alignItems: 'center',
    flex: 1,
  },
  ghostBtnText: { color: COLORS.text, fontWeight: '600', fontSize: 14 },
  dangerBtn: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(232,92,92,0.35)',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dangerBtnText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
  barBg: { height: 5, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  iconBox: {
    width: 40, height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  iconText: { fontSize: 18 },
  iconRowInfo: { flex: 1 },
  iconRowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  iconRowSub: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  deleteBtn: { padding: 6 },
  deleteBtnText: { color: COLORS.muted, fontSize: 14 },
  statCard: { flex: 1, marginBottom: 0 },
  statLabel: { fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
  statValue: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  statSub: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
});
