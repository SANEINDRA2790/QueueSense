import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { ChevronRight, Clock, Sparkles, Users } from 'lucide-react-native';
import { colors, radii, shadows, spacing, typography } from '../theme';
import { QueueTicket } from '../types/domain';
import { formatWaitTime } from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

export interface QueueTicketCardProps {
  ticket: QueueTicket;
  variant?: 'compact' | 'full';
  onPress?: () => void;
  style?: ViewStyle;
}

function getProgressRatio(ticket: QueueTicket): number {
  if (ticket.status === 'serving' || ticket.status === 'completed') {
    return 1;
  }
  if (ticket.initialPosition <= 1) {
    return ticket.currentPosition <= 1 ? 0.9 : 0.5;
  }
  const completedSteps = ticket.initialPosition - ticket.currentPosition;
  const ratio = completedSteps / Math.max(ticket.initialPosition - 1, 1);
  return Math.min(Math.max(ratio, 0.12), 1);
}

export function QueueTicketCard({
  ticket,
  variant = 'full',
  onPress,
  style,
}: QueueTicketCardProps) {
  const progressPercent = Math.round(getProgressRatio(ticket) * 100);

  if (variant === 'compact') {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.compactCard,
          shadows.elevated,
          pressed ? styles.compactPressed : undefined,
          style,
        ]}
      >
        <View style={styles.compactTop}>
          <View style={styles.compactTicketBadge}>
            <Text style={[styles.compactTicketNumber, typography.tabularNumber]}>
              {ticket.ticketNumber}
            </Text>
          </View>
          <StatusBadge status={ticket.status} />
        </View>

        <View style={styles.compactBody}>
          <Text numberOfLines={1} style={styles.compactBusiness}>
            {ticket.businessName}
          </Text>
          <Text numberOfLines={1} style={styles.compactService}>
            {ticket.serviceName}
          </Text>
        </View>

        <View style={styles.compactFooter}>
          <View style={styles.compactStats}>
            <Text style={[styles.compactStatText, typography.tabularNumber]}>
              Position #{ticket.currentPosition} ·{' '}
              {formatWaitTime(ticket.estimatedWaitMinutes)} wait
            </Text>
          </View>
          <ChevronRight size={18} color="#9BB6E8" strokeWidth={2.2} />
        </View>
      </Pressable>
    );
  }

  return (
    <View style={[styles.fullCard, shadows.elevated, style]}>
      <View style={styles.fullHeader}>
        <View style={styles.ticketTag}>
          <Text style={styles.ticketTagLabel}>DIGITAL TICKET</Text>
        </View>
        <StatusBadge status={ticket.status} />
      </View>

      <View style={styles.ticketHero}>
        <Text style={[styles.ticketNumber, typography.tabularNumber]}>
          {ticket.ticketNumber}
        </Text>
        <Text style={styles.businessName}>{ticket.businessName}</Text>
        <Text style={styles.serviceName}>{ticket.serviceName}</Text>
      </View>

      <View style={styles.dividerRow}>
        <View style={styles.notchLeft} />
        <View style={styles.dashedLine} />
        <View style={styles.notchRight} />
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>Position</Text>
          <Text style={[styles.metricValueLarge, typography.tabularNumber]}>
            #{ticket.currentPosition}
          </Text>
        </View>

        <View style={styles.metricVerticalDivider} />

        <View style={styles.metricBox}>
          <View style={styles.metricLabelRow}>
            <Users size={12} color={colors.textMuted} strokeWidth={2} />
            <Text style={styles.metricLabel}>Ahead</Text>
          </View>
          <Text style={[styles.metricValueLarge, typography.tabularNumber]}>
            {ticket.customersAhead}
          </Text>
        </View>

        <View style={styles.metricVerticalDivider} />

        <View style={styles.metricBox}>
          <View style={styles.metricLabelRow}>
            <Clock size={12} color={colors.textMuted} strokeWidth={2} />
            <Text style={styles.metricLabel}>Est. Wait</Text>
          </View>
          <Text style={[styles.metricValueLarge, typography.tabularNumber]}>
            {formatWaitTime(ticket.estimatedWaitMinutes)}
          </Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Queue progress</Text>
          <Text style={[styles.progressPercent, typography.tabularNumber]}>
            {progressPercent}%
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[styles.progressFill, { width: `${progressPercent}%` }]}
          />
        </View>
      </View>

      {ticket.isSimulated ? (
        <View style={styles.demoNotice}>
          <Sparkles size={13} color={colors.accent} strokeWidth={2} />
          <Text style={styles.demoNoticeText}>
            Simulated demo data — updates are generated locally for MVP preview
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  compactCard: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.sm + 2,
  },
  compactPressed: {
    opacity: 0.94,
  },
  compactTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactTicketBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radii.sm,
  },
  compactTicketNumber: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  compactBody: {
    gap: 2,
  },
  compactBusiness: {
    ...typography.h3,
    color: colors.textInverse,
  },
  compactService: {
    ...typography.caption,
    color: '#B8C7E0',
  },
  compactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
    paddingTop: spacing.xs + 2,
  },
  compactStats: {
    flex: 1,
  },
  compactStatText: {
    ...typography.caption,
    color: '#D8E5FA',
    fontWeight: '600',
  },
  fullCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  fullHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  ticketTag: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
  },
  ticketTagLabel: {
    ...typography.micro,
    color: colors.textSecondary,
    letterSpacing: 0.8,
  },
  ticketHero: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: 4,
  },
  ticketNumber: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '800',
    letterSpacing: 1,
    color: colors.primary,
  },
  businessName: {
    ...typography.h2,
    textAlign: 'center',
    marginTop: spacing.xxs,
  },
  serviceName: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 20,
    marginHorizontal: -10,
  },
  notchLeft: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dashedLine: {
    flex: 1,
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: colors.border,
  },
  notchRight: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metricsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  metricBox: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  metricLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  metricValueLarge: {
    ...typography.h2,
    color: colors.primary,
  },
  metricVerticalDivider: {
    width: 1,
    height: 34,
    backgroundColor: colors.borderSubtle,
  },
  progressSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  progressPercent: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  demoNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  demoNoticeText: {
    flex: 1,
    ...typography.caption,
    fontSize: 12,
    color: colors.primary,
  },
});
