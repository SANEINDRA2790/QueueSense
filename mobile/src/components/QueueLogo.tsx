import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

export interface QueueLogoProps {
  size?: number;
  variant?: 'dark' | 'light';
  style?: ViewStyle;
}

export function QueueLogo({
  size = 64,
  variant = 'dark',
  style,
}: QueueLogoProps) {
  const containerBg = variant === 'dark' ? colors.accent : colors.primary;
  const strokeColor = '#FFFFFF';
  const accentDot = variant === 'dark' ? '#9EC5FF' : '#60A5FA';

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          backgroundColor: containerBg,
        },
        style,
      ]}
    >
      <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 40 40">
        <Rect
          x="5"
          y="8"
          width="22"
          height="22"
          rx="11"
          stroke={strokeColor}
          strokeWidth="3.5"
          fill="none"
        />
        <Path
          d="M21 24L31 33"
          stroke={strokeColor}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <Circle cx="32" cy="11" r="3.5" fill={accentDot} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
