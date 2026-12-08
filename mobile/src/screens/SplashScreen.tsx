import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { QueueLogo } from '../components';
import { APP_INFO } from '../constants';
import { useAppContext } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const { isHydrated, hasCompletedOnboarding } = useAppContext();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.94)).current;
  const minDelayElapsed = useRef(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      minDelayElapsed.current = true;
      if (isHydrated) {
        navigation.replace(hasCompletedOnboarding ? 'MainTabs' : 'Onboarding');
      }
    }, 1100);

    return () => clearTimeout(timer);
  }, [fadeAnim, hasCompletedOnboarding, isHydrated, navigation, scaleAnim]);

  useEffect(() => {
    if (isHydrated && minDelayElapsed.current) {
      navigation.replace(hasCompletedOnboarding ? 'MainTabs' : 'Onboarding');
    }
  }, [hasCompletedOnboarding, isHydrated, navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.brandBlock,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <QueueLogo size={76} variant="dark" />
          <Text style={styles.title}>{APP_INFO.name}</Text>
          <Text style={styles.tagline}>{APP_INFO.tagline}</Text>
        </Animated.View>

        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color="#9EC5FF" />
          <Text style={styles.loadingLabel}>Preparing your queue pass...</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
  },
  brandBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.display,
    fontSize: 32,
    lineHeight: 38,
    color: colors.textInverse,
    marginTop: spacing.sm,
  },
  tagline: {
    ...typography.body,
    fontSize: 16,
    color: '#B8C7E0',
    letterSpacing: 0.2,
  },
  footerLoader: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  loadingLabel: {
    ...typography.caption,
    color: '#8DA4C7',
  },
});
