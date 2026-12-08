import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Calendar, ChevronRight, Clock3, Trash2 } from 'lucide-react-native';
import { EmptyState, StatusBadge } from '../components';
import { useAppContext } from '../context/AppContext';
import { MainTabParamList } from '../navigation/types';
import { colors, radii, shadows, spacing, typography } from '../theme';
import { BookingHistory } from '../types/domain';
import {
  formatShortDate,
  formatTimeOfDay,
  formatWaitTime,
} from '../utils/formatters';

type Props = BottomTabScreenProps<MainTabParamList, 'ActivityTab'>;

type HistoryFilter = 'all' | 'completed' | 'cancelled';

const FILTER_OPTIONS: { value: HistoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function ActivityScreen({ navigation }: Props) {
  const { bookingHistory, clearBookingHistory } = useAppContext();
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const filteredHistory = useMemo(() => {
    if (filter === 'all') {
      return bookingHistory;
    }
    return bookingHistory.filter(entry => entry.status === filter);
  }, [bookingHistory, filter]);

  const handleClearHistory = () => {
    Alert.alert(
      'Clear Activity History?',
      'This will remove all past completed and cancelled queue tickets from this device.',
      [
        { text: 'Keep History', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            clearBookingHistory();
          },
        },
      ],
    );
  };

  const handleOpenProvider = (item: BookingHistory) => {
    navigation.navigate('ExploreTab', {
      screen: 'ServiceDetails',
      params: { businessId: item.businessId },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Activity</Text>
          <Text style={styles.subtitle}>
            Your past queue tickets and service history
          </Text>
        </View>

        {bookingHistory.length > 0 ? (
          <Pressable
            onPress={handleClearHistory}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear activity history"
            style={({ pressed }) => [
              styles.clearButton,
              pressed ? styles.clearButtonPressed : undefined,
            ]}
          >
            <Trash2 size={16} color={colors.textSecondary} strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filterBar}>
        {FILTER_OPTIONS.map(option => {
          const isSelected = filter === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => setFilter(option.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.filterTab,
                isSelected ? styles.filterTabSelected : undefined,
              ]}
            >
              <Text
                style={[
                  styles.filterTabText,
                  isSelected ? styles.filterTabTextSelected : undefined,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filteredHistory}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon={<Clock3 size={28} color={colors.accent} strokeWidth={1.8} />}
            title={
              filter === 'all'
                ? 'No queue activity yet'
                : `No ${filter} queues`
            }
            description={
              filter === 'all'
                ? 'Once you complete or cancel a queue ticket, it will appear here for reference.'
                : `You do not have any ${filter} queue registrations yet.`
            }
            actionLabel={
              filter === 'all' ? 'Explore Services' : 'Show All Activity'
            }
            onAction={() => {
              if (filter === 'all') {
                navigation.navigate('ExploreTab', { screen: 'ExploreMain' });
              } else {
                setFilter('all');
              }
            }}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handleOpenProvider(item)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.card,
              shadows.subtle,
              pressed ? styles.cardPressed : undefined,
            ]}
          >
            <View style={styles.cardHeader}>
              <View style={styles.ticketNumberPill}>
                <Text style={[styles.ticketNumberText, typography.tabularNumber]}>
                  {item.ticketNumber}
                </Text>
              </View>
              <StatusBadge status={item.status} />
            </View>

            <View style={styles.cardBody}>
              <Text numberOfLines={1} style={styles.businessName}>
                {item.businessName}
              </Text>
              <Text numberOfLines={1} style={styles.serviceMeta}>
                {item.serviceName} · {item.businessCategory}
              </Text>
            </View>

            <View style={styles.cardFooter}>
              <View style={styles.dateRow}>
                <Calendar size={14} color={colors.textMuted} strokeWidth={2} />
                <Text style={styles.dateText}>
                  {formatShortDate(item.joinedAt)} ·{' '}
                  {formatTimeOfDay(item.joinedAt)}
                </Text>
              </View>

              <View style={styles.footerRight}>
                <Text style={[styles.waitLabel, typography.tabularNumber]}>
                  {formatWaitTime(item.totalWaitMinutes)}
                </Text>
                <ChevronRight
                  size={16}
                  color={colors.textMuted}
                  strokeWidth={2}
                />
              </View>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  clearButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  filterBar: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    padding: 4,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: spacing.xs,
    borderRadius: radii.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabSelected: {
    backgroundColor: colors.surface,
    ...shadows.subtle,
  },
  filterTabText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterTabTextSelected: {
    color: colors.primary,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
    gap: spacing.sm + 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardPressed: {
    borderColor: colors.accentBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketNumberPill: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  ticketNumberText: {
    ...typography.caption,
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  cardBody: {
    gap: 2,
  },
  businessName: {
    ...typography.h3,
    color: colors.primary,
  },
  serviceMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: spacing.xs + 2,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  waitLabel: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
});
