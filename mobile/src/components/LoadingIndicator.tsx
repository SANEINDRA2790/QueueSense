import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, spacing, typography } from '../theme';

export interface LoadingIndicatorProps {
  label?: string;
  size?: 'small' | 'large';
  fullScreen?: boolean;
  color?: string;
  style?: ViewStyle;
}

export function LoadingIndicator({
  label,
  size = 'large',
  fullScreen = false,
  color = colors.accent,
  style,
}: LoadingIndicatorProps) {
  return (
    <View
      style={[
        styles.container,
        fullScreen ? styles.fullScreen : styles.inline,
        style,
      ]}
    >
      <ActivityIndicator size={size} color={color} />
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  fullScreen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  inline: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
