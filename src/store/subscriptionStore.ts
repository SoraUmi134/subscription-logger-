import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Subscription, SubscriptionStats, SubscriptionCategory } from '../types';
import { differenceInDays, parseISO } from 'date-fns';

interface SubscriptionStore {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: string | null;

  // アクション
  addSubscription: (subscription: Subscription) => Promise<void>;
  updateSubscription: (id: string, updates: Partial<Subscription>) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
  importSubscriptions: (subscriptions: Subscription[]) => Promise<void>;
  loadSubscriptions: () => Promise<void>;

  // 計算されたデータ
  getStats: () => SubscriptionStats;
}

const STORAGE_KEY = '@subscriptions';

export const useSubscriptionStore = create<SubscriptionStore>((set, get) => ({
  subscriptions: [],
  isLoading: false,
  error: null,

  addSubscription: async (subscription) => {
    try {
      const subscriptions = [...get().subscriptions, subscription];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
      set({ subscriptions });
    } catch (error) {
      set({ error: 'サブスクリプションの追加に失敗しました' });
    }
  },

  updateSubscription: async (id, updates) => {
    try {
      const subscriptions = get().subscriptions.map(sub =>
        sub.id === id ? { ...sub, ...updates, updatedAt: new Date().toISOString() } : sub
      );
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
      set({ subscriptions });
    } catch (error) {
      set({ error: 'サブスクリプションの更新に失敗しました' });
    }
  },

  deleteSubscription: async (id) => {
    try {
      const subscriptions = get().subscriptions.filter(sub => sub.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
      set({ subscriptions });
    } catch (error) {
      set({ error: 'サブスクリプションの削除に失敗しました' });
    }
  },

  importSubscriptions: async (newSubscriptions) => {
    try {
      set({ isLoading: true });

      // 既存のサブスクリプションと重複チェック
      const existing = get().subscriptions;
      const existingNames = new Set(existing.map(s => s.name.toLowerCase()));

      // 重複を避けて追加
      const toAdd = newSubscriptions.filter(
        sub => !existingNames.has(sub.name.toLowerCase())
      );

      const subscriptions = [...existing, ...toAdd];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
      set({ subscriptions, isLoading: false });
    } catch (error) {
      set({ error: 'サブスクリプションのインポートに失敗しました', isLoading: false });
    }
  },

  loadSubscriptions: async () => {
    try {
      set({ isLoading: true });
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      const subscriptions = data ? JSON.parse(data) : [];
      set({ subscriptions, isLoading: false });
    } catch (error) {
      set({ error: 'サブスクリプションの読み込みに失敗しました', isLoading: false });
    }
  },

  getStats: () => {
    const subscriptions = get().subscriptions;

    // 月額換算の合計を計算
    let totalMonthly = 0;
    let totalYearly = 0;
    const totalByCategory: Record<SubscriptionCategory, number> = {
      streaming: 0,
      software: 0,
      news: 0,
      gaming: 0,
      education: 0,
      storage: 0,
      fitness: 0,
      'credit-card': 0,
      other: 0,
    };

    for (const sub of subscriptions) {
      let monthlyAmount = 0;

      switch (sub.billingCycle) {
        case 'monthly':
          monthlyAmount = sub.price;
          break;
        case 'yearly':
          monthlyAmount = sub.price / 12;
          totalYearly += sub.price;
          break;
        case 'weekly':
          monthlyAmount = sub.price * 4;
          break;
        case 'one-time':
          // 1回きりの支払いは含めない
          break;
      }

      totalMonthly += monthlyAmount;
      totalByCategory[sub.category] += monthlyAmount;
    }

    // 次回支払いが近いもの（30日以内）を抽出
    const upcomingPayments = subscriptions
      .map(subscription => {
        const daysUntil = differenceInDays(
          parseISO(subscription.nextBillingDate),
          new Date()
        );
        return { subscription, daysUntil };
      })
      .filter(item => item.daysUntil >= 0 && item.daysUntil <= 30)
      .sort((a, b) => a.daysUntil - b.daysUntil);

    return {
      totalMonthly: Math.round(totalMonthly),
      totalYearly: Math.round(totalYearly),
      totalByCategory,
      count: subscriptions.length,
      upcomingPayments,
    };
  },
}));
