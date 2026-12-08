import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { ChevronRight, Clock, Users } from 'lucide-react-native';
import { colors, radii, shadows, spacing, typography } from '../theme';
import { Business } from '../types/domain';
import { formatQueueLength, formatWaitTime } from '../utils/formatters';
import { PrimaryButton } from './PrimaryButton';
import { StatusBadge } from './StatusBadge';

export interface ServiceCardProps {
  business: Business;
  onPress: () => void;
  onJoinPress: () => void;
  hasActiveTicketForBusiness?: boolean;
  style?: ViewStyle;
}

export function ServiceCard({
  business,
  onPress,
  onJoinPress,
  hasActiveTicketForBusiness = false,
  style,
}: ServiceCardProps) {
  const isClosed = business.availabilityStatus === 'Closed';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${business.name}, ${business.category}`}
      style={({ pressed }) => [
        styles.card,
        shadows.card,
        pressed ? styles.cardPressed : undefined,
        style,
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text numberOfLines={1} style={styles.businessName}>
            {business.name}
          </Text>
          <Text numberOfLines={1} style={styles.categoryLine}>
            {business.category} · {business.distanceLabel}
          </Text>
        </View>
        <StatusBadge status={business.availabilityStatus} />
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricPill}>
          <Clock size={14} color={colors.accent} strokeWidth={2} />
          <Text style={[styles.metricValue, typography.tabularNumber]}>
            {isClosed ? 'Closed' : formatWaitTime(business.estimatedWaitMinutes)}
          </Text>
          {!isClosed ? <Text style={styles.metricSuffix}>est. wait</Text> : null}
        </View>

        <View style={styles.metricDivider} />

        <View style={styles.metricPill}>
          <Users size={14} color={colors.textSecondary} strokeWidth={2} />
          <Text style={[styles.metricValue, typography.tabularNumber]}>
            {isClosed ? '0' : business.currentQueueLength}
          </Text>
          <Text style={styles.metricSuffix}>
            {isClosed
              ? 'in queue'
              : formatQueueLength(business.currentQueueLength).replace(
                  `${business.currentQueueLength} `,
                  '',
                )}
          </Text>
        </View>
      </View>

      <View style={styles.footerRow}>
        <Pressable onPress={onPress} style={styles.detailsLink} hitSlop={6}>
          <Text style={styles.detailsText}>
            {business.services.length} service
            {business.services.length === 1 ? '' : 's'}
          </Text>
          <ChevronRight size={15} color={colors.textMuted} strokeWidth={2} />
        </Pressable>

        <PrimaryButton
          title={
            hasActiveTicketForBusiness
              ? 'View Ticket'
              : isClosed
                ? 'Closed'
                : 'Join Queue'
          }
          onPress={onJoinPress}
          variant={hasActiveTicketForBusiness ? 'navy' : 'primary'}
          size="sm"
          disabled={isClosed}
          style={styles.joinButton}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm + 2,
  },
  cardPressed: {
    borderColor: colors.accentBorder,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  businessName: {
    ...typography.h3,
  },
  categoryLine: {
    ...typography.caption,
    color: colors.textMuted,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    gap: spacing.sm,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metricValue: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  metricSuffix: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '400',
  },
  metricDivider: {
    width: 1,
    height: 14,
    backgroundColor: colors.border,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  detailsText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  joinButton: {
    minWidth: 112,
  },
});
