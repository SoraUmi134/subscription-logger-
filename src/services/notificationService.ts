import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Subscription } from '../types';
import { parseISO, differenceInDays } from 'date-fns';

// 通知の表示設定
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * 通知権限をリクエスト
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('subscription-reminders', {
      name: 'サブスク支払い通知',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

/**
 * サブスクリプションの通知をスケジュール
 */
export async function scheduleSubscriptionNotifications(
  subscriptions: Subscription[]
): Promise<void> {
  // 既存の通知をすべてキャンセル
  await Notifications.cancelAllScheduledNotificationsAsync();

  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    console.warn('通知権限がありません');
    return;
  }

  for (const subscription of subscriptions) {
    // 1回きりの支払いは通知しない
    if (subscription.billingCycle === 'one-time') {
      continue;
    }

    const billingDate = parseISO(subscription.nextBillingDate);
    const daysUntil = differenceInDays(billingDate, new Date());

    // 過去の日付はスキップ
    if (daysUntil < 0) {
      continue;
    }

    // 3日前に通知
    if (daysUntil >= 3) {
      const threeDaysBefore = new Date(billingDate);
      threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);
      threeDaysBefore.setHours(10, 0, 0, 0); // 10:00に通知

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '支払い予定のお知らせ',
          body: `${subscription.name}の支払いが3日後です（¥${subscription.price.toLocaleString()}）`,
          data: { subscriptionId: subscription.id },
          sound: true,
        },
        trigger: threeDaysBefore,
      });
    }

    // 当日の朝に通知
    const billingDay = new Date(billingDate);
    billingDay.setHours(9, 0, 0, 0); // 9:00に通知

    if (billingDay > new Date()) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '本日の支払い',
          body: `${subscription.name}の支払日です（¥${subscription.price.toLocaleString()}）`,
          data: { subscriptionId: subscription.id },
          sound: true,
        },
        trigger: billingDay,
      });
    }
  }
}

/**
 * 即座に通知をテスト送信
 */
export async function sendTestNotification(): Promise<void> {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    throw new Error('通知権限がありません');
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'テスト通知',
      body: '通知が正しく設定されています',
      sound: true,
    },
    trigger: { seconds: 1 },
  });
}
