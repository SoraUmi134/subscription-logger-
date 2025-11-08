// サブスクリプションの種類
export type BillingCycle = 'monthly' | 'yearly' | 'weekly' | 'one-time';

// 通貨
export type Currency = 'JPY' | 'USD' | 'EUR';

// サブスクリプション情報
export interface Subscription {
  id: string;
  name: string;
  category: SubscriptionCategory;
  price: number;
  currency: Currency;
  billingCycle: BillingCycle;
  nextBillingDate: string; // ISO date string
  url?: string;
  description?: string;
  autoDetected: boolean; // 自動検出されたかどうか
  source?: 'password-manager' | 'credit-card' | 'manual';
  iconUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// サブスクリプションのカテゴリ
export type SubscriptionCategory =
  | 'streaming' // 動画・音楽配信
  | 'software' // ソフトウェア・SaaS
  | 'news' // ニュース・メディア
  | 'gaming' // ゲーム
  | 'education' // 教育
  | 'storage' // クラウドストレージ
  | 'fitness' // フィットネス
  | 'credit-card' // クレジットカード年会費
  | 'other'; // その他

// 既知のサブスクリプションサービス情報
export interface KnownService {
  name: string;
  domains: string[]; // 関連ドメインリスト
  category: SubscriptionCategory;
  iconUrl?: string;
  defaultBillingCycle?: BillingCycle;
  commonPrices?: {
    currency: Currency;
    price: number;
    billingCycle: BillingCycle;
  }[];
}

// クレジットカード明細の行
export interface CreditCardTransaction {
  date: string;
  merchant: string;
  amount: number;
  currency: Currency;
}

// パスワードマネージャーのエントリ
export interface PasswordManagerEntry {
  title: string;
  url: string;
  username?: string;
  notes?: string;
}

// 統計情報
export interface SubscriptionStats {
  totalMonthly: number;
  totalYearly: number;
  totalByCategory: Record<SubscriptionCategory, number>;
  count: number;
  upcomingPayments: {
    subscription: Subscription;
    daysUntil: number;
  }[];
}
