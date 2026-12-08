import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radii, spacing, typography } from '../theme';

export type ButtonVariant =
  | 'primary'
  | 'navy'
  | 'secondary'
  | 'outline'
  | 'danger'
  | 'ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  testID?: string;
}

const VARIANT_STYLES: Record<
  ButtonVariant,
  { container: ViewStyle; pressed: ViewStyle; text: TextStyle; spinner: string }
> = {
  primary: {
    container: { backgroundColor: colors.accent },
    pressed: { backgroundColor: colors.accentPressed },
    text: { color: colors.textInverse },
    spinner: colors.textInverse,
  },
  navy: {
    container: { backgroundColor: colors.primary },
    pressed: { backgroundColor: colors.primaryLight },
    text: { color: colors.textInverse },
    spinner: colors.textInverse,
  },
  secondary: {
    container: { backgroundColor: colors.surfaceMuted },
    pressed: { backgroundColor: colors.border },
    text: { color: colors.textPrimary },
    spinner: colors.textPrimary,
  },
  outline: {
    container: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pressed: { backgroundColor: colors.surfaceMuted },
    text: { color: colors.textPrimary },
    spinner: colors.textPrimary,
  },
  danger: {
    container: {
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: '#F5C2C7',
    },
    pressed: { backgroundColor: '#FAD7DB' },
    text: { color: colors.danger },
    spinner: colors.danger,
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    pressed: { backgroundColor: colors.surfaceMuted },
    text: { color: colors.accent },
    spinner: colors.accent,
  },
};

const SIZE_STYLES: Record<
  ButtonSize,
  { height: number; paddingHorizontal: number; fontSize: number }
> = {
  sm: { height: 38, paddingHorizontal: spacing.sm + 2, fontSize: 13 },
  md: { height: 46, paddingHorizontal: spacing.md, fontSize: 15 },
  lg: { height: 52, paddingHorizontal: spacing.lg, fontSize: 16 },
};

export function PrimaryButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  style,
  textStyle,
  testID,
}: PrimaryButtonProps) {
  const variantStyle = VARIANT_STYLES[variant];
  const sizeStyle = SIZE_STYLES[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          height: sizeStyle.height,
          paddingHorizontal: sizeStyle.paddingHorizontal,
        },
        variantStyle.container,
        pressed && !isDisabled ? variantStyle.pressed : undefined,
        fullWidth ? styles.fullWidth : undefined,
        isDisabled ? styles.disabled : undefined,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantStyle.spinner} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              { fontSize: sizeStyle.fontSize },
              variantStyle.text,
              textStyle,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSlot: {
    marginRight: spacing.xs,
  },
  label: {
    ...typography.bodyMedium,
    fontWeight: '600',
  },
});
