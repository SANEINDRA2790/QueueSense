import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  MapPin,
  Star,
  Timer,
  Users,
} from 'lucide-react-native';
import {
  EmptyState,
  LoadingIndicator,
  PrimaryButton,
  StatusBadge,
} from '../components';
import { useAppContext } from '../context/AppContext';
import {
  ExploreStackParamList,
  HomeStackParamList,
  MainTabParamList,
} from '../navigation/types';
import { businessService } from '../services/businessService';
import { colors, radii, shadows, spacing, typography } from '../theme';
import { Business } from '../types/domain';
import { formatWaitTime } from '../utils/formatters';

type DetailsNavParams = HomeStackParamList & ExploreStackParamList;

type Props = CompositeScreenProps<
  NativeStackScreenProps<DetailsNavParams, 'ServiceDetails'>,
  BottomTabScreenProps<MainTabParamList>
>;

export function ServiceDetailsScreen({ navigation, route }: Props) {
  const { businessId } = route.params;
  const { activeTicket } = useAppContext();

  const [business, setBusiness] = useState<Business | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    const loadBusiness = async () => {
      setIsLoading(true);
      try {
        const found = await businessService.getBusinessById(businessId);
        if (!isMounted) {
          return;
        }
        setBusiness(found);
        const firstActiveService = found?.services.find(srv => srv.isActive);
        setSelectedServiceId(firstActiveService?.id ?? '');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    loadBusiness();

    return () => {
      isMounted = false;
    };
  }, [businessId]);

  if (isLoading) {
    return <LoadingIndicator fullScreen label="Loading service details..." />;
  }

  if (!business) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.missingWrapper}>
          <EmptyState
            icon={
              <AlertCircle size={26} color={colors.danger} strokeWidth={1.8} />
            }
            title="Provider not found"
            description="This service provider may no longer be available."
            actionLabel="Go Back"
            onAction={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const activeServices = business.services.filter(srv => srv.isActive);
  const selectedService = activeServices.find(
    srv => srv.id === selectedServiceId,
  );
  const isClosed = business.availabilityStatus === 'Closed';
  const hasTicketHere = activeTicket?.businessId === business.id;
  const hasOtherActiveTicket =
    Boolean(activeTicket) && activeTicket?.businessId !== business.id;

  const effectiveDuration =
    selectedService?.averageDurationMinutes ??
    business.averageServiceDurationMinutes;

  const estimatedWaitForSelection = isClosed
    ? 0
    : Math.max(business.currentQueueLength * effectiveDuration, effectiveDuration);

  const handleJoinAction = () => {
    if (hasTicketHere) {
      navigation.navigate('MyQueueTab');
      return;
    }
    navigation.navigate('JoinQueue', {
      businessId: business.id,
      serviceId: selectedService?.id,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={({ pressed }) => [
            styles.backButton,
            pressed ? styles.backButtonPressed : undefined,
          ]}
        >
          <ArrowLeft size={20} color={colors.primary} strokeWidth={2.2} />
        </Pressable>
        <Text numberOfLines={1} style={styles.topBarCategory}>
          {business.category}
        </Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroCard, shadows.card]}>
          <View style={styles.heroHeader}>
            <StatusBadge status={business.availabilityStatus} />
            <View style={styles.ratingBadge}>
              <Star
                size={13}
                color="#D97706"
                fill="#D97706"
                strokeWidth={2}
              />
              <Text style={[styles.ratingText, typography.tabularNumber]}>
                {business.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          <Text style={styles.businessName}>{business.name}</Text>
          <Text style={styles.description}>{business.description}</Text>

          <View style={styles.metaList}>
            <View style={styles.metaItem}>
              <MapPin size={15} color={colors.textMuted} strokeWidth={2} />
              <Text style={styles.metaText}>
                {business.address} · {business.distanceLabel}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Clock size={15} color={colors.textMuted} strokeWidth={2} />
              <Text style={styles.metaText}>
                Opening hours: {business.openingHours}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.metricsCard, shadows.subtle]}>
          <View style={styles.metricCell}>
            <Users size={16} color={colors.accent} strokeWidth={2} />
            <Text style={[styles.metricValue, typography.tabularNumber]}>
              {isClosed ? '0' : business.currentQueueLength}
            </Text>
            <Text style={styles.metricLabel}>In queue</Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricCell}>
            <Clock size={16} color={colors.accent} strokeWidth={2} />
            <Text style={[styles.metricValue, typography.tabularNumber]}>
              {isClosed ? 'Closed' : formatWaitTime(estimatedWaitForSelection)}
            </Text>
            <Text style={styles.metricLabel}>Est. wait</Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricCell}>
            <Timer size={16} color={colors.accent} strokeWidth={2} />
            <Text style={[styles.metricValue, typography.tabularNumber]}>
              {effectiveDuration} min
            </Text>
            <Text style={styles.metricLabel}>Avg. service</Text>
          </View>
        </View>

        {hasOtherActiveTicket && activeTicket ? (
          <View style={styles.warningBanner}>
            <AlertCircle size={18} color={colors.warning} strokeWidth={2} />
            <Text style={styles.warningText}>
              You currently hold ticket {activeTicket.ticketNumber} at{' '}
              {activeTicket.businessName}. Only one active queue ticket is
              allowed at a time.
            </Text>
          </View>
        ) : null}

        <View style={styles.servicesSection}>
          <Text style={styles.sectionTitle}>Select a Service</Text>
          <Text style={styles.sectionHint}>
            Choose the service you need before joining the virtual queue.
          </Text>

          {activeServices.length === 0 ? (
            <EmptyState
              title="No services available"
              description="This provider has no active queue services right now."
            />
          ) : (
            <View style={styles.servicesList}>
              {activeServices.map(service => {
                const isSelected = service.id === selectedServiceId;
                return (
                  <Pressable
                    key={service.id}
                    onPress={() => setSelectedServiceId(service.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    style={[
                      styles.serviceOption,
                      shadows.subtle,
                      isSelected ? styles.serviceOptionSelected : undefined,
                    ]}
                  >
                    <View style={styles.serviceOptionBody}>
                      <Text style={styles.serviceOptionName}>
                        {service.name}
                      </Text>
                      <Text style={styles.serviceOptionDesc}>
                        {service.description}
                      </Text>
                      <Text
                        style={[
                          styles.serviceOptionDuration,
                          typography.tabularNumber,
                        ]}
                      >
                        ~{service.averageDurationMinutes} min per customer
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.radioCircle,
                        isSelected ? styles.radioCircleSelected : undefined,
                      ]}
                    >
                      {isSelected ? (
                        <Check
                          size={14}
                          color={colors.textInverse}
                          strokeWidth={2.5}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomBarSafe} edges={['bottom']}>
        <View style={styles.bottomBar}>
          <View style={styles.bottomSummary}>
            <Text style={styles.bottomSummaryLabel}>
              {isClosed
                ? 'Queue unavailable'
                : selectedService?.name ?? 'Select a service'}
            </Text>
            <Text
              style={[styles.bottomSummaryMeta, typography.tabularNumber]}
            >
              {isClosed
                ? `Opens ${business.openingHours}`
                : `Est. wait ${formatWaitTime(estimatedWaitForSelection)}`}
            </Text>
          </View>

          <PrimaryButton
            title={
              hasTicketHere
                ? 'View Ticket'
                : isClosed
                  ? 'Closed'
                  : 'Join Queue'
            }
            onPress={handleJoinAction}
            variant={hasTicketHere ? 'navy' : 'primary'}
            size="lg"
            disabled={isClosed || (!hasTicketHere && !selectedService)}
            style={styles.ctaButton}
          />
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  missingWrapper: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  topBarCategory: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  topBarSpacer: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.warningSoft,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  ratingText: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: '700',
  },
  businessName: {
    ...typography.h1,
    color: colors.primary,
    marginTop: 2,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
  },
  metaList: {
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: spacing.sm,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  metricsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  metricValue: {
    ...typography.h3,
    color: colors.primary,
    marginTop: 2,
  },
  metricLabel: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
  },
  metricDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.borderSubtle,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warningSoft,
    borderRadius: radii.md,
    padding: spacing.sm + 2,
    gap: spacing.xs + 2,
  },
  warningText: {
    flex: 1,
    ...typography.caption,
    color: colors.warning,
    lineHeight: 18,
  },
  servicesSection: {
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.primary,
  },
  sectionHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  servicesList: {
    gap: spacing.sm,
  },
  serviceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  serviceOptionSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  serviceOptionBody: {
    flex: 1,
    gap: 3,
  },
  serviceOptionName: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.primary,
  },
  serviceOptionDesc: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  serviceOptionDuration: {
    ...typography.caption,
    fontSize: 12,
    color: colors.accent,
    fontWeight: '600',
    marginTop: 2,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  bottomBarSafe: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: spacing.md,
  },
  bottomSummary: {
    flex: 1,
    gap: 2,
  },
  bottomSummaryLabel: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.primary,
  },
  bottomSummaryMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  ctaButton: {
    minWidth: 144,
  },
});
