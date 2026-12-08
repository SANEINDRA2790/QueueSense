import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import {
  GraduationCap,
  HeartPulse,
  Landmark,
  Scissors,
  Utensils,
} from 'lucide-react-native';
import { CategoryDefinition } from '../constants';
import { colors, radii, shadows, spacing, typography } from '../theme';
import { ServiceCategory } from '../types/domain';

export function renderCategoryIcon(
  category: ServiceCategory,
  color: string,
  size: number = 20,
) {
  switch (category) {
    case 'Restaurants':
      return <Utensils size={size} color={color} strokeWidth={2} />;
    case 'Healthcare':
      return <HeartPulse size={size} color={color} strokeWidth={2} />;
    case 'Barber & Salon':
      return <Scissors size={size} color={color} strokeWidth={2} />;
    case 'University Services':
      return <GraduationCap size={size} color={color} strokeWidth={2} />;
    case 'Government Services':
      return <Landmark size={size} color={color} strokeWidth={2} />;
  }
}

export interface CategoryCardProps {
  category: CategoryDefinition;
  selected?: boolean;
  compact?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

export function CategoryCard({
  category,
  selected = false,
  compact = false,
  onPress,
  style,
}: CategoryCardProps) {
  if (compact) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        style={({ pressed }) => [
          styles.chip,
          selected ? styles.chipSelected : undefined,
          pressed ? styles.pressed : undefined,
          style,
        ]}
      >
        {renderCategoryIcon(
          category.id,
          selected ? colors.textInverse : category.accentColor,
          15,
        )}
        <Text
          numberOfLines={1}
          style={[styles.chipLabel, selected ? styles.chipLabelSelected : undefined]}
        >
          {category.shortLabel}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.card,
        shadows.subtle,
        selected ? styles.cardSelected : undefined,
        pressed ? styles.pressed : undefined,
        style,
      ]}
    >
      <View
        style={[
          styles.iconWrapper,
          { backgroundColor: category.softBackground },
        ]}
      >
        {renderCategoryIcon(category.id, category.accentColor, 20)}
      </View>
      <Text numberOfLines={2} style={styles.cardLabel}>
        {category.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 112,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.xs + 2,
  },
  cardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  iconWrapper: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    lineHeight: 17,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 6,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  chipLabelSelected: {
    color: colors.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
