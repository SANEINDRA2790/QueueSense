import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import {
  CheckCircle2,
  FastForward,
  Pause,
  Play,
  Ticket,
} from 'lucide-react-native';
import {
  EmptyState,
  PrimaryButton,
  QueueTicketCard,
} from '../components';
import { useAppContext } from '../context/AppContext';
import { useQueueSimulation } from '../hooks/useQueueSimulation';
import { MainTabParamList } from '../navigation/types';
import { colors, radii, shadows, spacing, typography } from '../theme';
import { formatTimeOfDay } from '../utils/formatters';

type Props = BottomTabScreenProps<MainTabParamList, 'MyQueueTab'>;

export function MyQueueScreen({ navigation }: Props) {
  const {
    activeTicket,
    lastCompletedBooking,
    cancelActiveQueue,
    dismissCompletedBooking,
  } = useAppContext();
  const {
    isSimulationActive,
    isSimulationPaused,
    toggleSimulationPaused,
    stepQueueSimulation,
  } = useQueueSimulation();

  const [isCancelling, setIsCancelling] = useState(false);

  const handleConfirmCancel = () => {
    if (!activeTicket) {
      return;
    }

    Alert.alert(
      'Cancel Queue Ticket?',
      `Leave the queue for ${activeTicket.businessName} (${activeTicket.ticketNumber})? Your spot will be released.`,
      [
        { text: 'Keep Spot', style: 'cancel' },
        {
          text: 'Cancel Queue',
          style: 'destructive',
          onPress: async () => {
            setIsCancelling(true);
            try {
              await cancelActiveQueue();
            } finally {
              setIsCancelling(false);
            }
          },
        },
      ],
    );
  };

  if (!activeTicket) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <Text style={styles.title}>My Queue</Text>
          <Text style={styles.subtitle}>
            Your active digital ticket appears here
          </Text>
        </View>

        <View style={styles.emptyWrapper}>
          {lastCompletedBooking ? (
            <EmptyState
              icon={
                <CheckCircle2
                  size={28}
                  color={colors.success}
                  strokeWidth={2}
                />
              }
              title={`Ticket ${lastCompletedBooking.ticketNumber} Completed`}
              description={`Your simulated service at ${lastCompletedBooking.businessName} (${lastCompletedBooking.serviceName}) has been recorded in Activity.`}
              actionLabel="View in Activity"
              onAction={() => {
                dismissCompletedBooking();
                navigation.navigate('ActivityTab');
              }}
            />
          ) : (
            <EmptyState
              icon={<Ticket size={28} color={colors.accent} strokeWidth={1.8} />}
              title="No active queue ticket"
              description="Browse nearby providers and join a virtual queue to track your position in real time."
              actionLabel="Explore Services"
              onAction={() =>
                navigation.navigate('ExploreTab', { screen: 'ExploreMain' })
              }
            />
          )}

          <PrimaryButton
            title={
              lastCompletedBooking
                ? 'Browse More Providers'
                : 'View Activity History'
            }
            onPress={() => {
              if (lastCompletedBooking) {
                dismissCompletedBooking();
                navigation.navigate('ExploreTab', { screen: 'ExploreMain' });
              } else {
                navigation.navigate('ActivityTab');
              }
            }}
            variant="outline"
            size="md"
            fullWidth
          />

          <PrimaryButton
            title="Return to Home"
            onPress={() => {
              dismissCompletedBooking();
              navigation.navigate('HomeTab', { screen: 'HomeMain' });
            }}
            variant="ghost"
            size="md"
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerInline}>
          <View>
            <Text style={styles.title}>My Queue</Text>
            <Text style={styles.subtitle}>
              Joined at {formatTimeOfDay(activeTicket.joinedAt)} ·{' '}
              {activeTicket.businessCategory}
            </Text>
          </View>
        </View>

        <QueueTicketCard ticket={activeTicket} variant="full" />

        <View style={[styles.simulationCard, shadows.subtle]}>
          <View style={styles.simulationHeader}>
            <View style={styles.simulationTitleBlock}>
              <Text style={styles.simulationEyebrow}>SIMULATED DEMO CONTROLS</Text>
              <Text style={styles.simulationStatus}>
                {isSimulationPaused
                  ? 'Queue simulation paused'
                  : isSimulationActive
                    ? 'Auto-advancing every 5s (demo)'
                    : 'Simulation idle'}
              </Text>
            </View>
            <View
              style={[
                styles.liveIndicator,
                isSimulationPaused
                  ? styles.liveIndicatorPaused
                  : styles.liveIndicatorRunning,
              ]}
            >
              <Text
                style={[
                  styles.liveIndicatorText,
                  isSimulationPaused
                    ? styles.liveIndicatorTextPaused
                    : styles.liveIndicatorTextRunning,
                ]}
              >
                {isSimulationPaused ? 'PAUSED' : 'DEMO LIVE'}
              </Text>
            </View>
          </View>

          <Text style={styles.simulationHint}>
            Positions and wait times below are simulated locally for MVP
            demonstration and do not reflect a live provider counter.
          </Text>

          <View style={styles.simulationButtons}>
            <PrimaryButton
              title={isSimulationPaused ? 'Resume' : 'Pause'}
              onPress={toggleSimulationPaused}
              variant="secondary"
              size="sm"
              leftIcon={
                isSimulationPaused ? (
                  <Play size={14} color={colors.textPrimary} strokeWidth={2.2} />
                ) : (
                  <Pause
                    size={14}
                    color={colors.textPrimary}
                    strokeWidth={2.2}
                  />
                )
              }
              style={styles.simButtonHalf}
            />

            <PrimaryButton
              title="Advance +1"
              onPress={stepQueueSimulation}
              variant="outline"
              size="sm"
              leftIcon={
                <FastForward
                  size={14}
                  color={colors.textPrimary}
                  strokeWidth={2.2}
                />
              }
              style={styles.simButtonHalf}
            />
          </View>
        </View>

        <View style={styles.actionsSection}>
          <PrimaryButton
            title="Cancel Queue"
            onPress={handleConfirmCancel}
            variant="danger"
            size="lg"
            fullWidth
            loading={isCancelling}
          />

          <PrimaryButton
            title="Return to Home"
            onPress={() =>
              navigation.navigate('HomeTab', { screen: 'HomeMain' })
            }
            variant="outline"
            size="lg"
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: 2,
  },
  headerInline: {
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
  emptyWrapper: {
    flex: 1,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    gap: spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  simulationCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  simulationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  simulationTitleBlock: {
    flex: 1,
    gap: 2,
  },
  simulationEyebrow: {
    ...typography.micro,
    color: colors.accent,
    letterSpacing: 0.7,
  },
  simulationStatus: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.primary,
  },
  liveIndicator: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  liveIndicatorRunning: {
    backgroundColor: colors.accentSoft,
  },
  liveIndicatorPaused: {
    backgroundColor: colors.surfaceMuted,
  },
  liveIndicatorText: {
    ...typography.micro,
    fontSize: 10,
  },
  liveIndicatorTextRunning: {
    color: colors.accent,
  },
  liveIndicatorTextPaused: {
    color: colors.textSecondary,
  },
  simulationHint: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
  },
  simulationButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  simButtonHalf: {
    flex: 1,
  },
  actionsSection: {
    gap: spacing.sm,
    marginTop: spacing.xxs,
  },
});
