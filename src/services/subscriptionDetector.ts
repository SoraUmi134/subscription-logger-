import { Subscription, PasswordManagerEntry } from '../types';
import { detectServiceFromUrl } from '../data/knownServices';
import { addMonths, formatISO } from 'date-fns';

/**
 * パスワードマネージャーのエントリーからサブスクリプションを自動検出
 */
export function detectSubscriptionsFromPasswordManager(
  entries: PasswordManagerEntry[]
): Subscription[] {
  const subscriptions: Subscription[] = [];

  for (const entry of entries) {
    if (!entry.url) continue;

    const knownService = detectServiceFromUrl(entry.url);
    if (!knownService) continue;

    // デフォルトの価格を設定（既知の場合）
    const defaultPrice = knownService.commonPrices?.[0];

    // 次回請求日を1ヶ月後に設定（デフォルト）
    const nextBillingDate = formatISO(addMonths(new Date(), 1), {
      representation: 'date',
    });

    const subscription: Subscription = {
      id: `pw-${Date.now()}-${Math.random()}`,
      name: knownService.name,
      category: knownService.category,
      price: defaultPrice?.price || 0,
      currency: defaultPrice?.currency || 'JPY',
      billingCycle: defaultPrice?.billingCycle || knownService.defaultBillingCycle || 'monthly',
      nextBillingDate,
      url: entry.url,
      description: entry.notes,
      autoDetected: true,
      source: 'password-manager',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    subscriptions.push(subscription);
  }

  return subscriptions;
}

/**
 * サブスクリプションの重複をマージする
 */
export function mergeSubscriptions(subscriptions: Subscription[]): Subscription[] {
  const merged = new Map<string, Subscription>();

  for (const subscription of subscriptions) {
    const key = `${subscription.name}-${subscription.category}`.toLowerCase();

    if (merged.has(key)) {
      const existing = merged.get(key)!;

      // より信頼できる情報源を優先
      const priority = {
        'credit-card': 3,
        'password-manager': 2,
        'manual': 1,
      };

      const existingPriority = priority[existing.source || 'manual'] || 0;
      const newPriority = priority[subscription.source || 'manual'] || 0;

      if (newPriority > existingPriority) {
        merged.set(key, subscription);
      } else if (newPriority === existingPriority) {
        // 同じ優先度の場合は、価格情報がある方を優先
        if (subscription.price > 0 && existing.price === 0) {
          merged.set(key, subscription);
        }
      }
    } else {
      merged.set(key, subscription);
    }
  }

  return Array.from(merged.values());
}
