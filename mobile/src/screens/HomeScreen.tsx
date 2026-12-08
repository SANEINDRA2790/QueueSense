import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bell, CheckCircle2, Compass, X } from 'lucide-react-native';
import {
  CategoryCard,
  EmptyState,
  LoadingIndicator,
  PrimaryButton,
  QueueTicketCard,
  SearchBar,
  ServiceCard,
} from '../components';
import { SERVICE_CATEGORIES } from '../constants';
import { useAppContext } from '../context/AppContext';
import { HomeStackParamList, MainTabParamList } from '../navigation/types';
import { colors, radii, shadows, spacing, typography } from '../theme';
import { Business, ServiceCategory } from '../types/domain';
import { formatWaitTime, getGreetingByHour } from '../utils/formatters';

type Props = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, 'HomeMain'>,
  BottomTabScreenProps<MainTabParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const {
    user,
    businesses,
    isLoadingBusinesses,
    activeTicket,
    refreshBusinesses,
  } = useAppContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);

  const greeting = getGreetingByHour();

  const recommendedBusinesses = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      return businesses.slice(0, 5);
    }
    return businesses.filter(
      biz =>
        biz.name.toLowerCase().includes(trimmed) ||
        biz.category.toLowerCase().includes(trimmed) ||
        biz.services.some(srv => srv.name.toLowerCase().includes(trimmed)),
    );
  }, [businesses, searchQuery]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshBusinesses();
    setRefreshing(false);
  };

  const handleCategoryPress = (category: ServiceCategory) => {
    navigation.navigate('ExploreTab', {
      screen: 'ExploreMain',
      params: { initialCategory: category },
    });
  };

  const handleOpenServiceDetails = (business: Business) => {
    navigation.navigate('ServiceDetails', { businessId: business.id });
  };

  const handleJoinPress = (business: Business) => {
    if (activeTicket?.businessId === business.id) {
      navigation.navigate('MyQueueTab');
      return;
    }
    navigation.navigate('JoinQueue', {
      businessId: business.id,
      serviceId: business.services[0]?.id,
    });
  };

  const handleOpenExplore = () => {
    navigation.navigate('ExploreTab', { screen: 'ExploreMain' });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
      >
        <View style={styles.headerRow}>
          <View style={styles.headerTextBlock}>
            <Text style={styles.greetingLabel}>{greeting},</Text>
            <Text style={styles.userName}>{user.fullName}</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setNotificationsVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="View notifications"
              style={({ pressed }) => [
                styles.iconButton,
                shadows.subtle,
                pressed ? styles.iconButtonPressed : undefined,
              ]}
            >
              <Bell size={20} color={colors.primary} strokeWidth={2} />
              {activeTicket ? <View style={styles.notificationDot} /> : null}
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('ProfileTab')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              style={({ pressed }) => [
                styles.avatarButton,
                pressed ? styles.avatarPressed : undefined,
              ]}
            >
              <Text style={styles.avatarText}>{user.avatarInitials}</Text>
            </Pressable>
          </View>
        </View>

        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search restaurants, clinics, barbers..."
          style={styles.searchBar}
        />

        {activeTicket ? (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Active Queue</Text>
              <Pressable
                onPress={() => navigation.navigate('MyQueueTab')}
                hitSlop={8}
              >
                <Text style={styles.sectionAction}>Open Ticket</Text>
              </Pressable>
            </View>
            <QueueTicketCard
              ticket={activeTicket}
              variant="compact"
              onPress={() => navigation.navigate('MyQueueTab')}
            />
          </View>
        ) : null}

        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <Pressable onPress={handleOpenExplore} hitSlop={8}>
              <Text style={styles.sectionAction}>Explore all</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesRow}
          >
            {SERVICE_CATEGORIES.map(category => (
              <CategoryCard
                key={category.id}
                category={category}
                onPress={() => handleCategoryPress(category.id)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {searchQuery.trim() ? 'Matching Providers' : 'Recommended Nearby'}
            </Text>
            <Pressable onPress={handleOpenExplore} hitSlop={8}>
              <Text style={styles.sectionAction}>See all</Text>
            </Pressable>
          </View>

          {isLoadingBusinesses ? (
            <LoadingIndicator label="Loading nearby providers..." />
          ) : recommendedBusinesses.length === 0 ? (
            <EmptyState
              icon={
                <Compass size={26} color={colors.accent} strokeWidth={1.8} />
              }
              title="No matching providers"
              description="Try a different keyword or browse all service categories in Explore."
              actionLabel="Clear Search"
              onAction={() => setSearchQuery('')}
            />
          ) : (
            <View style={styles.providersList}>
              {recommendedBusinesses.map(business => (
                <ServiceCard
                  key={business.id}
                  business={business}
                  hasActiveTicketForBusiness={
                    activeTicket?.businessId === business.id
                  }
                  onPress={() => handleOpenServiceDetails(business)}
                  onJoinPress={() => handleJoinPress(business)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={notificationsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNotificationsVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Queue Alerts</Text>
              <Pressable
                onPress={() => setNotificationsVisible(false)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close notifications"
                style={styles.closeButton}
              >
                <X size={18} color={colors.textSecondary} strokeWidth={2} />
              </Pressable>
            </View>

            {activeTicket ? (
              <View style={styles.alertRow}>
                <CheckCircle2
                  size={20}
                  color={colors.accent}
                  strokeWidth={2}
                />
                <View style={styles.alertText}>
                  <Text style={styles.alertTitle}>
                    Ticket {activeTicket.ticketNumber} is active
                  </Text>
                  <Text style={styles.alertBody}>
                    {activeTicket.businessName} · Position #
                    {activeTicket.currentPosition} (
                    {formatWaitTime(activeTicket.estimatedWaitMinutes)} est.
                    wait)
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.alertRow}>
                <Bell size={20} color={colors.textMuted} strokeWidth={2} />
                <View style={styles.alertText}>
                  <Text style={styles.alertTitle}>No active queue alerts</Text>
                  <Text style={styles.alertBody}>
                    Join a virtual queue to receive live position and turn
                    reminders here.
                  </Text>
                </View>
              </View>
            )}

            <PrimaryButton
              title={activeTicket ? 'Go to My Queue' : 'Done'}
              onPress={() => {
                setNotificationsVisible(false);
                if (activeTicket) {
                  navigation.navigate('MyQueueTab');
                }
              }}
              variant="primary"
              fullWidth
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerTextBlock: {
    flex: 1,
  },
  greetingLabel: {
    ...typography.caption,
    fontSize: 14,
    color: colors.textMuted,
  },
  userName: {
    ...typography.h1,
    color: colors.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  avatarButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPressed: {
    opacity: 0.88,
  },
  avatarText: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '700',
    fontSize: 14,
  },
  searchBar: {
    marginTop: -spacing.xxs,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.primary,
  },
  sectionAction: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
  categoriesRow: {
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  providersList: {
    gap: spacing.sm + 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...typography.h3,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.background,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  alertText: {
    flex: 1,
    gap: 3,
  },
  alertTitle: {
    ...typography.bodyMedium,
    fontWeight: '600',
  },
  alertBody: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 19,
  },
});
