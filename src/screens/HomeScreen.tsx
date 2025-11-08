import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { Card, Text, FAB, Chip, Divider, IconButton } from 'react-native-paper';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { Subscription } from '../types';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { parsePasswordManagerCSV, extractSubscriptionCandidates } from '../services/passwordManagerImporter';
import { parseCreditCardCSV, detectRecurringPayments, detectAnnualFees } from '../services/creditCardAnalyzer';
import { detectSubscriptionsFromPasswordManager, mergeSubscriptions } from '../services/subscriptionDetector';

const categoryColors: Record<string, string> = {
  streaming: '#E91E63',
  software: '#2196F3',
  news: '#FF9800',
  gaming: '#9C27B0',
  education: '#4CAF50',
  storage: '#00BCD4',
  fitness: '#F44336',
  'credit-card': '#795548',
  other: '#9E9E9E',
};

const categoryLabels: Record<string, string> = {
  streaming: '動画・音楽',
  software: 'ソフトウェア',
  news: 'ニュース',
  gaming: 'ゲーム',
  education: '教育',
  storage: 'ストレージ',
  fitness: 'フィットネス',
  'credit-card': 'カード年会費',
  other: 'その他',
};

export default function HomeScreen({ navigation }: any) {
  const { subscriptions, loadSubscriptions, getStats, importSubscriptions } = useSubscriptionStore();
  const stats = getStats();

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const handleImportPasswordManager = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/csv',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const fileUri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(fileUri);

      const entries = parsePasswordManagerCSV(content);
      const candidates = extractSubscriptionCandidates(entries);
      const detectedSubscriptions = detectSubscriptionsFromPasswordManager(candidates);

      if (detectedSubscriptions.length === 0) {
        Alert.alert('検出結果', 'サブスクリプションが見つかりませんでした');
        return;
      }

      Alert.alert(
        'インポート確認',
        `${detectedSubscriptions.length}件のサブスクリプションが見つかりました。インポートしますか？`,
        [
          { text: 'キャンセル', style: 'cancel' },
          {
            text: 'インポート',
            onPress: async () => {
              await importSubscriptions(detectedSubscriptions);
              Alert.alert('成功', `${detectedSubscriptions.length}件のサブスクリプションをインポートしました`);
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('エラー', 'ファイルの読み込みに失敗しました');
      console.error(error);
    }
  };

  const handleImportCreditCard = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/csv',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const fileUri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(fileUri);

      const transactions = parseCreditCardCSV(content);
      const recurring = detectRecurringPayments(transactions);
      const annual = detectAnnualFees(transactions);
      const allDetected = mergeSubscriptions([...recurring, ...annual]);

      if (allDetected.length === 0) {
        Alert.alert('検出結果', 'サブスクリプションが見つかりませんでした');
        return;
      }

      Alert.alert(
        'インポート確認',
        `${allDetected.length}件のサブスクリプションが見つかりました。インポートしますか？`,
        [
          { text: 'キャンセル', style: 'cancel' },
          {
            text: 'インポート',
            onPress: async () => {
              await importSubscriptions(allDetected);
              Alert.alert('成功', `${allDetected.length}件のサブスクリプションをインポートしました`);
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('エラー', 'ファイルの読み込みに失敗しました');
      console.error(error);
    }
  };

  const handleImportMenu = () => {
    Alert.alert('データをインポート', '何からインポートしますか？', [
      { text: 'パスワードマネージャー（CSV）', onPress: handleImportPasswordManager },
      { text: 'クレジットカード明細（CSV）', onPress: handleImportCreditCard },
      { text: 'キャンセル', style: 'cancel' },
    ]);
  };

  const renderSubscriptionCard = (subscription: Subscription) => {
    const billingCycleLabel = {
      monthly: '月額',
      yearly: '年額',
      weekly: '週額',
      'one-time': '買い切り',
    };

    return (
      <Card key={subscription.id} style={styles.card}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text variant="titleMedium">{subscription.name}</Text>
              <Chip
                icon="tag"
                compact
                style={[styles.categoryChip, { backgroundColor: categoryColors[subscription.category] }]}
                textStyle={{ color: 'white', fontSize: 11 }}
              >
                {categoryLabels[subscription.category]}
              </Chip>
            </View>
            <View style={styles.priceContainer}>
              <Text variant="headlineSmall" style={{ fontWeight: 'bold' }}>
                ¥{subscription.price.toLocaleString()}
              </Text>
              <Text variant="bodySmall" style={{ color: '#666' }}>
                {billingCycleLabel[subscription.billingCycle]}
              </Text>
            </View>
          </View>
          <Divider style={{ marginVertical: 8 }} />
          <View style={styles.cardDetails}>
            <Text variant="bodySmall" style={{ color: '#666' }}>
              次回請求日: {new Date(subscription.nextBillingDate).toLocaleDateString('ja-JP')}
            </Text>
            {subscription.autoDetected && (
              <Chip icon="robot" compact style={{ marginTop: 4 }} textStyle={{ fontSize: 10 }}>
                自動検出
              </Chip>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* 統計カード */}
        <Card style={styles.statsCard}>
          <Card.Content>
            <Text variant="titleLarge" style={{ fontWeight: 'bold', marginBottom: 16 }}>
              サブスク統計
            </Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={{ color: '#666' }}>
                  月額合計
                </Text>
                <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: '#E91E63' }}>
                  ¥{stats.totalMonthly.toLocaleString()}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={{ color: '#666' }}>
                  年額合計
                </Text>
                <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: '#2196F3' }}>
                  ¥{stats.totalYearly.toLocaleString()}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={{ color: '#666' }}>
                  サブスク数
                </Text>
                <Text variant="headlineMedium" style={{ fontWeight: 'bold' }}>
                  {stats.count}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* 近日中の支払い */}
        {stats.upcomingPayments.length > 0 && (
          <Card style={styles.upcomingCard}>
            <Card.Content>
              <Text variant="titleMedium" style={{ fontWeight: 'bold', marginBottom: 8 }}>
                近日中の支払い
              </Text>
              {stats.upcomingPayments.slice(0, 3).map(({ subscription, daysUntil }) => (
                <View key={subscription.id} style={styles.upcomingItem}>
                  <Text variant="bodyMedium">{subscription.name}</Text>
                  <Text variant="bodySmall" style={{ color: '#666' }}>
                    {daysUntil === 0 ? '今日' : `${daysUntil}日後`} - ¥{subscription.price.toLocaleString()}
                  </Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* サブスクリプション一覧 */}
        <View style={styles.listHeader}>
          <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>
            すべてのサブスク
          </Text>
        </View>

        {subscriptions.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text variant="bodyLarge" style={{ textAlign: 'center', color: '#666' }}>
                サブスクリプションがありません
              </Text>
              <Text variant="bodySmall" style={{ textAlign: 'center', color: '#999', marginTop: 8 }}>
                右下の + ボタンからインポートしてください
              </Text>
            </Card.Content>
          </Card>
        ) : (
          subscriptions.map(renderSubscriptionCard)
        )}
      </ScrollView>

      {/* インポートボタン */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleImportMenu}
        label="インポート"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  statsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  upcomingCard: {
    marginBottom: 16,
    elevation: 2,
  },
  upcomingItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  listHeader: {
    marginBottom: 12,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  categoryChip: {
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  cardDetails: {
    marginTop: 4,
  },
  emptyCard: {
    padding: 32,
    elevation: 0,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
