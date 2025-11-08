import React, { useMemo } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { Calendar, DateData } from 'react-native-calendars';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function CalendarScreen() {
  const { subscriptions } = useSubscriptionStore();
  const [selectedDate, setSelectedDate] = React.useState<string>(
    format(new Date(), 'yyyy-MM-dd')
  );

  // カレンダーのマーキング情報を生成
  const markedDates = useMemo(() => {
    const marks: any = {};

    subscriptions.forEach(sub => {
      const date = sub.nextBillingDate;
      if (!marks[date]) {
        marks[date] = {
          marked: true,
          dotColor: '#E91E63',
          subscriptions: [],
        };
      }
      marks[date].subscriptions.push(sub);
    });

    // 選択された日付をハイライト
    if (marks[selectedDate]) {
      marks[selectedDate].selected = true;
      marks[selectedDate].selectedColor = '#2196F3';
    } else {
      marks[selectedDate] = {
        selected: true,
        selectedColor: '#2196F3',
        subscriptions: [],
      };
    }

    return marks;
  }, [subscriptions, selectedDate]);

  // 選択された日付のサブスクリプション
  const selectedDateSubscriptions = markedDates[selectedDate]?.subscriptions || [];

  // 今月の支払い合計を計算
  const monthlyTotal = useMemo(() => {
    const startDate = startOfMonth(parseISO(selectedDate));
    const endDate = endOfMonth(parseISO(selectedDate));

    return subscriptions
      .filter(sub => {
        const billingDate = parseISO(sub.nextBillingDate);
        return billingDate >= startDate && billingDate <= endDate;
      })
      .reduce((total, sub) => total + sub.price, 0);
  }, [subscriptions, selectedDate]);

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  return (
    <ScrollView style={styles.container}>
      {/* 月次統計 */}
      <Card style={styles.statsCard}>
        <Card.Content>
          <Text variant="titleMedium" style={{ fontWeight: 'bold', marginBottom: 8 }}>
            {format(parseISO(selectedDate), 'yyyy年M月', { locale: ja })}の支払い
          </Text>
          <Text variant="headlineLarge" style={{ fontWeight: 'bold', color: '#E91E63' }}>
            ¥{monthlyTotal.toLocaleString()}
          </Text>
        </Card.Content>
      </Card>

      {/* カレンダー */}
      <Card style={styles.calendarCard}>
        <Calendar
          current={selectedDate}
          onDayPress={handleDayPress}
          markedDates={markedDates}
          monthFormat={'yyyy年 M月'}
          theme={{
            todayTextColor: '#2196F3',
            selectedDayBackgroundColor: '#2196F3',
            selectedDayTextColor: '#ffffff',
            dotColor: '#E91E63',
            arrowColor: '#2196F3',
          }}
        />
      </Card>

      {/* 選択日の支払い */}
      {selectedDateSubscriptions.length > 0 && (
        <Card style={styles.detailCard}>
          <Card.Content>
            <Text variant="titleMedium" style={{ fontWeight: 'bold', marginBottom: 12 }}>
              {format(parseISO(selectedDate), 'M月d日', { locale: ja })}の支払い
            </Text>
            {selectedDateSubscriptions.map((sub: any) => (
              <View key={sub.id} style={styles.subscriptionItem}>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyLarge">{sub.name}</Text>
                  <Text variant="bodySmall" style={{ color: '#666' }}>
                    {sub.billingCycle === 'monthly' ? '月額' : '年額'}
                  </Text>
                </View>
                <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>
                  ¥{sub.price.toLocaleString()}
                </Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>
                合計
              </Text>
              <Text variant="titleMedium" style={{ fontWeight: 'bold', color: '#E91E63' }}>
                ¥
                {selectedDateSubscriptions
                  .reduce((total: number, sub: any) => total + sub.price, 0)
                  .toLocaleString()}
              </Text>
            </View>
          </Card.Content>
        </Card>
      )}

      {selectedDateSubscriptions.length === 0 && (
        <Card style={styles.emptyCard}>
          <Card.Content>
            <Text variant="bodyMedium" style={{ textAlign: 'center', color: '#666' }}>
              この日に支払いはありません
            </Text>
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  statsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  calendarCard: {
    marginBottom: 16,
    elevation: 2,
    overflow: 'hidden',
  },
  detailCard: {
    marginBottom: 16,
    elevation: 2,
  },
  subscriptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: '#ddd',
  },
  emptyCard: {
    padding: 24,
  },
});
