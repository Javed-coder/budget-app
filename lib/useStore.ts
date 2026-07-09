import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { Transaction, Bill, IncomeSource, CategoryBudget } from './types';
import { DEFAULT_BILLS, DEFAULT_INCOME_SOURCES, CATEGORIES } from './constants';

// ─── offline cache keys ───────────────────────────────────────
const KEYS = {
  transactions:   'jb_tx',
  bills:          'jb_bills',
  incomeSources:  'jb_income',
  categoryBudgets:'jb_budgets',
  userId:         'jb_uid',
};

async function cacheGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

async function cacheSet(key: string, value: unknown) {
  try { await AsyncStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ─── main store hook ──────────────────────────────────────────
export function useStore() {
  const [userId, setUserId]               = useState<string | null>(null);
  const [transactions, setTransactions]   = useState<Transaction[]>([]);
  const [bills, setBills]                 = useState<Bill[]>([]);
  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>([]);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([]);
  const [loading, setLoading]             = useState(true);

  // ── auth listener ───────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user?.id ?? null;
      setUserId(uid);
      if (uid) loadAll(uid);
      else loadOffline();
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      setUserId(uid);
      if (uid) loadAll(uid);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // ── load from Supabase, cache locally ───────────────────────
  const loadAll = useCallback(async (uid: string) => {
    setLoading(true);
    try {
      const [txRes, billRes, incRes, budRes] = await Promise.all([
        supabase.from('transactions').select('*').eq('user_id', uid).order('date', { ascending: false }),
        supabase.from('bills').select('*').eq('user_id', uid).order('created_at'),
        supabase.from('income_sources').select('*').eq('user_id', uid).order('created_at'),
        supabase.from('category_budgets').select('*').eq('user_id', uid),
      ]);

      const txData   = txRes.data   ?? [];
      const billData = billRes.data ?? [];
      const incData  = incRes.data  ?? [];
      const budData  = budRes.data  ?? [];

      // If first login, seed default bills & income sources
      if (billData.length === 0) {
        const seeded = await seedDefaults(uid);
        setBills(seeded.bills);
        setIncomeSources(seeded.income);
      } else {
        setBills(billData);
        setIncomeSources(incData);
      }

      setTransactions(txData);
      setCategoryBudgets(budData);

      // Cache everything for offline use
      await Promise.all([
        cacheSet(KEYS.transactions,    txData),
        cacheSet(KEYS.bills,           billData.length ? billData : bills),
        cacheSet(KEYS.incomeSources,   incData.length  ? incData  : incomeSources),
        cacheSet(KEYS.categoryBudgets, budData),
        cacheSet(KEYS.userId, uid),
      ]);
    } catch {
      // Network failed — load from local cache
      await loadOffline();
    } finally {
      setLoading(false);
    }
  }, []);

  const loadOffline = async () => {
    const [tx, b, inc, bud] = await Promise.all([
      cacheGet<Transaction[]>(KEYS.transactions, []),
      cacheGet<Bill[]>(KEYS.bills, []),
      cacheGet<IncomeSource[]>(KEYS.incomeSources, []),
      cacheGet<CategoryBudget[]>(KEYS.categoryBudgets, []),
    ]);
    setTransactions(tx);
    setBills(b.length ? b : (DEFAULT_BILLS as unknown as Bill[]));
    setIncomeSources(inc.length ? inc : (DEFAULT_INCOME_SOURCES as unknown as IncomeSource[]));
    setCategoryBudgets(bud);
    setLoading(false);
  };

  const seedDefaults = async (uid: string) => {
    const billRows = DEFAULT_BILLS.map(b => ({ ...b, user_id: uid }));
    const incRows  = DEFAULT_INCOME_SOURCES.map(i => ({ ...i, user_id: uid }));

    const [br, ir] = await Promise.all([
      supabase.from('bills').insert(billRows).select(),
      supabase.from('income_sources').insert(incRows).select(),
    ]);

    return { bills: br.data ?? [], income: ir.data ?? [] };
  };

  // ── TRANSACTIONS ────────────────────────────────────────────
  const addTransaction = async (tx: Omit<Transaction, 'id' | 'user_id' | 'created_at'>) => {
    if (!userId) return;
    const { data, error } = await supabase
      .from('transactions')
      .insert({ ...tx, user_id: userId })
      .select()
      .single();
    if (!error && data) {
      const updated = [data, ...transactions];
      setTransactions(updated);
      cacheSet(KEYS.transactions, updated);
    }
  };

  const deleteTransaction = async (id: string) => {
    await supabase.from('transactions').delete().eq('id', id);
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    cacheSet(KEYS.transactions, updated);
  };

  // ── BILLS ───────────────────────────────────────────────────
  const addBill = async (bill: Omit<Bill, 'id' | 'user_id' | 'created_at'>) => {
    if (!userId) return;
    const { data, error } = await supabase
      .from('bills')
      .insert({ ...bill, user_id: userId })
      .select()
      .single();
    if (!error && data) {
      const updated = [...bills, data];
      setBills(updated);
      cacheSet(KEYS.bills, updated);
    }
  };

  const deleteBill = async (id: string) => {
    await supabase.from('bills').delete().eq('id', id);
    const updated = bills.filter(b => b.id !== id);
    setBills(updated);
    cacheSet(KEYS.bills, updated);
  };

  // ── INCOME SOURCES ──────────────────────────────────────────
  const addIncomeSource = async (src: Omit<IncomeSource, 'id' | 'user_id' | 'created_at'>) => {
    if (!userId) return;
    const { data, error } = await supabase
      .from('income_sources')
      .insert({ ...src, user_id: userId })
      .select()
      .single();
    if (!error && data) {
      const updated = [...incomeSources, data];
      setIncomeSources(updated);
      cacheSet(KEYS.incomeSources, updated);
    }
  };

  const deleteIncomeSource = async (id: string) => {
    await supabase.from('income_sources').delete().eq('id', id);
    const updated = incomeSources.filter(s => s.id !== id);
    setIncomeSources(updated);
    cacheSet(KEYS.incomeSources, updated);
  };

  // ── CATEGORY BUDGETS ────────────────────────────────────────
  const upsertCategoryBudget = async (category_key: string, budget: number) => {
    if (!userId) return;
    const { data } = await supabase
      .from('category_budgets')
      .upsert({ user_id: userId, category_key, budget }, { onConflict: 'user_id,category_key' })
      .select()
      .single();
    if (data) {
      const updated = [
        ...categoryBudgets.filter(b => b.category_key !== category_key),
        data,
      ];
      setCategoryBudgets(updated);
      cacheSet(KEYS.categoryBudgets, updated);
    }
  };

  // ── HELPERS ─────────────────────────────────────────────────
  const getMonthTransactions = () => {
    const now = new Date();
    return transactions.filter(tx => {
      const d = new Date(tx.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  };

  const getMonthSpent  = () => getMonthTransactions().filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const getMonthIncome = () => getMonthTransactions().filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const getTotalBills  = () => bills.reduce((s, b) => s + b.amount, 0);
  const getExpectedIncome = () => incomeSources.reduce((s, i) => s + i.amount, 0);

  const getBudgetForCategory = (key: string) => {
    const override = categoryBudgets.find(b => b.category_key === key);
    if (override) return override.budget;
    return CATEGORIES.find(c => c.key === key)?.budget ?? 0;
  };

  const refresh = () => { if (userId) loadAll(userId); };

  return {
    loading, userId,
    transactions, bills, incomeSources, categoryBudgets,
    addTransaction, deleteTransaction,
    addBill, deleteBill,
    addIncomeSource, deleteIncomeSource,
    upsertCategoryBudget,
    getMonthTransactions, getMonthSpent, getMonthIncome,
    getTotalBills, getExpectedIncome, getBudgetForCategory,
    refresh,
  };
}
