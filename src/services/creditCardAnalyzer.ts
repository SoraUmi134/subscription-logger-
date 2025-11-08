import { CreditCardTransaction, Subscription, Currency } from '../types';
import { detectServiceFromMerchant } from '../data/knownServices';
import { addMonths, parseISO, formatISO } from 'date-fns';

/**
 * クレジットカードのCSVをパース（汎用）
 */
export function parseCreditCardCSV(csv: string): CreditCardTransaction[] {
  const rows = csv.split('\n').map(row => {
    // シンプルなCSVパーサー（カンマ区切り）
    return row.split(',').map(field => field.trim().replace(/^"|"$/g, ''));
  });

  const transactions: CreditCardTransaction[] = [];

  // ヘッダー行をスキップ（存在する場合）
  const startIndex = rows[0] && (
    rows[0][0]?.includes('日付') ||
    rows[0][0]?.includes('Date') ||
    rows[0][0]?.includes('date')
  ) ? 1 : 0;

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (row.length >= 3) {
      try {
        // 日付、店舗名、金額を抽出（フォーマットは柔軟に対応）
        const date = row[0];
        const merchant = row[1] || row[2]; // 2列目または3列目を店舗名として使用
        const amountStr = row[row.length - 1] || row[row.length - 2]; // 最後または最後から2番目を金額として使用

        // 金額から数値を抽出（¥, $, カンマなどを除去）
        const amount = parseFloat(amountStr.replace(/[¥$,円]/g, ''));

        if (date && merchant && !isNaN(amount)) {
          transactions.push({
            date,
            merchant,
            amount,
            currency: 'JPY', // デフォルトは日本円
          });
        }
      } catch (error) {
        // パースエラーは無視
        console.warn('Failed to parse row:', row);
      }
    }
  }

  return transactions;
}

/**
 * 定期的な支払いパターンを検出する
 */
export function detectRecurringPayments(
  transactions: CreditCardTransaction[]
): Subscription[] {
  // 店舗名ごとにトランザクションをグループ化
  const groupedByMerchant = new Map<string, CreditCardTransaction[]>();

  for (const transaction of transactions) {
    const merchantKey = transaction.merchant.toLowerCase().trim();
    if (!groupedByMerchant.has(merchantKey)) {
      groupedByMerchant.set(merchantKey, []);
    }
    groupedByMerchant.get(merchantKey)!.push(transaction);
  }

  const subscriptions: Subscription[] = [];

  // 各店舗のトランザクションを分析
  for (const [merchantKey, merchantTransactions] of groupedByMerchant) {
    // 2回以上の支払いがある場合のみ定期的な支払いとみなす
    if (merchantTransactions.length < 2) continue;

    // 金額が似ているかチェック（±10%の範囲）
    const amounts = merchantTransactions.map(t => t.amount);
    const avgAmount = amounts.reduce((sum, a) => sum + a, 0) / amounts.length;
    const isConsistentAmount = amounts.every(
      amount => Math.abs(amount - avgAmount) / avgAmount < 0.1
    );

    if (!isConsistentAmount) continue;

    // 既知のサービスを検出
    const knownService = detectServiceFromMerchant(merchantTransactions[0].merchant);

    // 次回の支払日を推定（最後の支払いから1ヶ月後）
    const lastTransaction = merchantTransactions[merchantTransactions.length - 1];
    let nextBillingDate: Date;
    try {
      const lastDate = parseISO(lastTransaction.date);
      nextBillingDate = addMonths(lastDate, 1);
    } catch {
      nextBillingDate = addMonths(new Date(), 1);
    }

    const subscription: Subscription = {
      id: `credit-card-${Date.now()}-${Math.random()}`,
      name: knownService?.name || merchantTransactions[0].merchant,
      category: knownService?.category || 'other',
      price: Math.round(avgAmount),
      currency: merchantTransactions[0].currency,
      billingCycle: 'monthly', // デフォルトは月額
      nextBillingDate: formatISO(nextBillingDate, { representation: 'date' }),
      autoDetected: true,
      source: 'credit-card',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    subscriptions.push(subscription);
  }

  return subscriptions;
}

/**
 * 年会費を検出する（年に1回の支払い）
 */
export function detectAnnualFees(
  transactions: CreditCardTransaction[]
): Subscription[] {
  // 店舗名ごとにトランザクションをグループ化
  const groupedByMerchant = new Map<string, CreditCardTransaction[]>();

  for (const transaction of transactions) {
    const merchantKey = transaction.merchant.toLowerCase().trim();

    // 「年会費」「annual fee」などのキーワードを含む場合
    if (
      merchantKey.includes('年会費') ||
      merchantKey.includes('annual') ||
      merchantKey.includes('membership')
    ) {
      if (!groupedByMerchant.has(merchantKey)) {
        groupedByMerchant.set(merchantKey, []);
      }
      groupedByMerchant.get(merchantKey)!.push(transaction);
    }
  }

  const subscriptions: Subscription[] = [];

  for (const [merchantKey, merchantTransactions] of groupedByMerchant) {
    const latestTransaction = merchantTransactions[merchantTransactions.length - 1];

    // 次回の支払日を推定（1年後）
    let nextBillingDate: Date;
    try {
      const lastDate = parseISO(latestTransaction.date);
      nextBillingDate = addMonths(lastDate, 12);
    } catch {
      nextBillingDate = addMonths(new Date(), 12);
    }

    const subscription: Subscription = {
      id: `annual-${Date.now()}-${Math.random()}`,
      name: latestTransaction.merchant,
      category: 'credit-card',
      price: latestTransaction.amount,
      currency: latestTransaction.currency,
      billingCycle: 'yearly',
      nextBillingDate: formatISO(nextBillingDate, { representation: 'date' }),
      autoDetected: true,
      source: 'credit-card',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    subscriptions.push(subscription);
  }

  return subscriptions;
}
