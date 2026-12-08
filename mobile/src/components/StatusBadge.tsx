import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';
import { AvailabilityStatus, QueueStatus } from '../types/domain';

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export type StatusValue = AvailabilityStatus | QueueStatus;

interface StatusMeta {
  label: string;
  tone: BadgeTone;
}

const STATUS_META_MAP: Record<StatusValue, StatusMeta> = {
  Available: { label: 'Available', tone: 'success' },
  Busy: { label: 'Busy', tone: 'warning' },
  Closed: { label: 'Closed', tone: 'danger' },
  waiting: { label: 'In Queue', tone: 'info' },
  called: { label: 'Your Turn Soon', tone: 'warning' },
  serving: { label: 'Now Serving', tone: 'success' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

const TONE_STYLES: Record<
  BadgeTone,
  { background: string; dot: string; text: string }
> = {
  success: {
    background: colors.successSoft,
    dot: colors.success,
    text: colors.success,
  },
  warning: {
    background: colors.warningSoft,
    dot: colors.warning,
    text: colors.warning,
  },
  danger: {
    background: colors.dangerSoft,
    dot: colors.danger,
    text: colors.danger,
  },
  info: {
    background: colors.infoSoft,
    dot: colors.info,
    text: colors.info,
  },
  neutral: {
    background: colors.surfaceMuted,
    dot: colors.textMuted,
    text: colors.textSecondary,
  },
};

export interface StatusBadgeProps {
  status: StatusValue;
  customLabel?: string;
  style?: ViewStyle;
}

export function StatusBadge({ status, customLabel, style }: StatusBadgeProps) {
  const meta = STATUS_META_MAP[status];
  const toneStyle = TONE_STYLES[meta.tone];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: toneStyle.background },
        style,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: toneStyle.dot }]} />
      <Text style={[styles.label, { color: toneStyle.text }]}>
        {customLabel ?? meta.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radii.pill,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    ...typography.micro,
    fontSize: 12,
    letterSpacing: 0.1,
  },
});
