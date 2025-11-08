import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import AppNavigator from './src/navigation/AppNavigator';
import { useSubscriptionStore } from './src/store/subscriptionStore';
import { scheduleSubscriptionNotifications } from './src/services/notificationService';

export default function App() {
  const { subscriptions, loadSubscriptions } = useSubscriptionStore();

  useEffect(() => {
    // アプリ起動時にサブスクリプションを読み込む
    loadSubscriptions();
  }, []);

  useEffect(() => {
    // サブスクリプションが変更されたら通知を再スケジュール
    if (subscriptions.length > 0) {
      scheduleSubscriptionNotifications(subscriptions);
    }
  }, [subscriptions]);

  return (
    <PaperProvider>
      <AppNavigator />
      <StatusBar style="light" />
    </PaperProvider>
  );
}
