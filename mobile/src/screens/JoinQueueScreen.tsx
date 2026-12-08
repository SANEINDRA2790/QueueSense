import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react-native';
import {
  EmptyState,
  LoadingIndicator,
  PrimaryButton,
  QueueTicketCard,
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

type JoinNavParams = HomeStackParamList & ExploreStackParamList;

type Props = CompositeScreenProps<
  NativeStackScreenProps<JoinNavParams, 'JoinQueue'>,
  BottomTabScreenProps<MainTabParamList>
>;

export function JoinQueueScreen({ navigation, route }: Props) {
  const { businessId, serviceId } = route.params;
  const { activeTicket, joinQueue } = useAppContext();

  const [business, setBusiness] = useState<Business | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    serviceId ?? '',
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
        const activeServices = found?.services.filter(srv => srv.isActive) ?? [];
        const hasRequestedService = activeServices.some(
          srv => srv.id === serviceId,
        );
        setSelectedServiceId(
          hasRequestedService
            ? (serviceId ?? '')
            : (activeServices[0]?.id ?? ''),
        );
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
  }, [businessId, serviceId]);

  if (isLoading) {
    return <LoadingIndicator fullScreen label="Preparing queue allocation..." />;
  }

  if (!business) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centeredWrapper}>
          <EmptyState
            icon={
              <AlertCircle size={26} color={colors.danger} strokeWidth={1.8} />
            }
            title="Provider unavailable"
            description="We could not load this service provider."
            actionLabel="Go Back"
            onAction={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (activeTicket) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={styles.backButton}
          >
            <ArrowLeft size={20} color={colors.primary} strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.topBarTitle}>Join Queue</Text>
          <View style={styles.topBarSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.guardBanner}>
            <ShieldAlert size={20} color={colors.warning} strokeWidth={2} />
            <View style={styles.guardTextBlock}>
              <Text style={styles.guardTitle}>Active Queue Already Exists</Text>
              <Text style={styles.guardDescription}>
                Duplicate bookings are prevented. You already have an active
                ticket at {activeTicket.businessName}. Manage or cancel it
                before joining {business.name}.
              </Text>
            </View>
          </View>

          <QueueTicketCard
            ticket={activeTicket}
            variant="compact"
            onPress={() => {
              navigation.popToTop();
              navigation.navigate('MyQueueTab');
            }}
          />

          <View style={styles.guardActions}>
            <PrimaryButton
              title="Open My Queue Ticket"
              onPress={() => {
                navigation.popToTop();
                navigation.navigate('MyQueueTab');
              }}
              variant="primary"
              size="lg"
              fullWidth
            />
            <PrimaryButton
              title="Back to Provider"
              onPress={() => navigation.goBack()}
              variant="outline"
              size="md"
              fullWidth
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const activeServices = business.services.filter(srv => srv.isActive);
  const selectedService = activeServices.find(
    srv => srv.id === selectedServiceId,
  );
  const isClosed = business.availabilityStatus === 'Closed';
  const projectedPosition = Math.max(business.currentQueueLength + 1, 1);
  const customersAhead = Math.max(projectedPosition - 1, 0);
  const estimatedWaitMinutes = selectedService
    ? Math.max(
        customersAhead * selectedService.averageDurationMinutes,
        selectedService.averageDurationMinutes,
      )
    : business.estimatedWaitMinutes;

  const handleConfirmJoin = async () => {
    setErrorMessage(null);
    if (!selectedService) {
      setErrorMessage('Please select an available service first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await joinQueue(business, selectedService.id);
      if (!result.success) {
        setErrorMessage(result.error ?? 'Unable to join this queue.');
        return;
      }
      navigation.popToTop();
      navigation.navigate('MyQueueTab');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.backButton}
        >
          <ArrowLeft size={20} color={colors.primary} strokeWidth={2.2} />
        </Pressable>
        <Text style={styles.topBarTitle}>Confirm Queue Spot</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.summaryCard, shadows.card]}>
          <Text style={styles.providerCategory}>{business.category}</Text>
          <Text style={styles.providerName}>{business.name}</Text>
          <Text style={styles.providerHours}>
            Open {business.openingHours} · {business.distanceLabel}
          </Text>

          <View style={styles.projectionRow}>
            <View style={styles.projectionItem}>
              <Users size={15} color={colors.accent} strokeWidth={2} />
              <Text style={[styles.projectionValue, typography.tabularNumber]}>
                #{projectedPosition}
              </Text>
              <Text style={styles.projectionLabel}>Projected spot</Text>
            </View>

            <View style={styles.projectionDivider} />

            <View style={styles.projectionItem}>
              <Clock size={15} color={colors.accent} strokeWidth={2} />
              <Text style={[styles.projectionValue, typography.tabularNumber]}>
                {isClosed ? 'Closed' : formatWaitTime(estimatedWaitMinutes)}
              </Text>
              <Text style={styles.projectionLabel}>Est. wait</Text>
            </View>
          </View>
        </View>

        <View style={styles.serviceSection}>
          <Text style={styles.sectionTitle}>Selected Service</Text>

          {activeServices.length === 0 ? (
            <EmptyState
              title="No active services"
              description="There are currently no selectable services for this provider."
            />
          ) : (
            <View style={styles.serviceList}>
              {activeServices.map(service => {
                const isSelected = service.id === selectedServiceId;
                return (
                  <Pressable
                    key={service.id}
                    onPress={() => {
                      setSelectedServiceId(service.id);
                      setErrorMessage(null);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    style={[
                      styles.serviceItem,
                      isSelected ? styles.serviceItemSelected : undefined,
                    ]}
                  >
                    <View style={styles.serviceText}>
                      <Text style={styles.serviceName}>{service.name}</Text>
                      <Text
                        style={[
                          styles.serviceMeta,
                          typography.tabularNumber,
                        ]}
                      >
                        Avg. duration {service.averageDurationMinutes} min
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.checkCircle,
                        isSelected ? styles.checkCircleSelected : undefined,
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

        <View style={styles.demoInfoBanner}>
          <Sparkles size={16} color={colors.accent} strokeWidth={2} />
          <Text style={styles.demoInfoText}>
            MVP Preview: Your digital queue ticket is allocated locally and
            updates via simulated queue progression.
          </Text>
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner}>
            <AlertCircle size={16} color={colors.danger} strokeWidth={2} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}
      </ScrollView>

      <SafeAreaView style={styles.footerSafe} edges={['bottom']}>
        <View style={styles.footerActions}>
          <PrimaryButton
            title={isClosed ? 'Provider Currently Closed' : 'Confirm & Join Queue'}
            onPress={handleConfirmJoin}
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={isClosed || !selectedService}
          />
          <PrimaryButton
            title="Cancel"
            onPress={() => navigation.goBack()}
            variant="ghost"
            size="md"
            fullWidth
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
  centeredWrapper: {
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
  topBarTitle: {
    ...typography.h3,
    color: colors.primary,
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
  guardBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warningSoft,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  guardTextBlock: {
    flex: 1,
    gap: 4,
  },
  guardTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.warning,
  },
  guardDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  guardActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 4,
  },
  providerCategory: {
    ...typography.micro,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  providerName: {
    ...typography.h2,
    color: colors.primary,
  },
  providerHours: {
    ...typography.caption,
    color: colors.textMuted,
  },
  projectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radii.md,
    marginTop: spacing.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
  },
  projectionItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  projectionValue: {
    ...typography.h3,
    color: colors.primary,
    marginTop: 2,
  },
  projectionLabel: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
  },
  projectionDivider: {
    width: 1,
    height: 34,
    backgroundColor: colors.border,
  },
  serviceSection: {
    gap: spacing.xs + 2,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.primary,
  },
  serviceList: {
    gap: spacing.xs + 2,
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  serviceItemSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  serviceText: {
    flex: 1,
    gap: 2,
  },
  serviceName: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.primary,
  },
  serviceMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  demoInfoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.accentSoft,
    borderRadius: radii.md,
    padding: spacing.sm + 2,
    gap: spacing.xs + 2,
  },
  demoInfoText: {
    flex: 1,
    ...typography.caption,
    color: colors.primary,
    lineHeight: 18,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.md,
    padding: spacing.sm + 2,
    gap: spacing.xs + 2,
  },
  errorText: {
    flex: 1,
    ...typography.caption,
    color: colors.danger,
    fontWeight: '600',
  },
  footerSafe: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerActions: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm + 2,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
});
