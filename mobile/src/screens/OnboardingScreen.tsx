import React, { useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BellRing, Clock, Smartphone } from 'lucide-react-native';
import { PrimaryButton } from '../components';
import { useAppContext } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, radii, shadows, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

interface OnboardingSlide {
  id: string;
  headline: string;
  subtitle: string;
  detail: string;
  badge: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'slide_1',
    badge: 'VIRTUAL CHECK-IN',
    headline: 'Skip the physical queue.',
    subtitle: 'Join queues remotely.',
    detail:
      'Browse nearby clinics, campus desks, barbers, and restaurants, then claim your digital spot in seconds.',
  },
  {
    id: 'slide_2',
    badge: 'LIVE POSITION TRACKING',
    headline: "Know when it's your turn.",
    subtitle: 'Track your queue position in real time.',
    detail:
      'See how many people are ahead of you and watch your estimated wait update cleanly as the queue moves.',
  },
  {
    id: 'slide_3',
    badge: 'SMART TIME MANAGEMENT',
    headline: 'Make every minute count.',
    subtitle: 'Spend less time waiting.',
    detail:
      'Grab a coffee, finish studying, or walk over right when your digital ticket reaches the front.',
  },
];

function renderSlideVisual(slideId: string) {
  switch (slideId) {
    case 'slide_1':
      return <Smartphone size={44} color={colors.accent} strokeWidth={1.8} />;
    case 'slide_2':
      return <BellRing size={44} color={colors.accent} strokeWidth={1.8} />;
    default:
      return <Clock size={44} color={colors.accent} strokeWidth={1.8} />;
  }
}

export function OnboardingScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const { completeOnboarding } = useAppContext();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLastSlide = activeIndex === SLIDES.length - 1;

  const finishOnboarding = async () => {
    await completeOnboarding();
    navigation.replace('MainTabs');
  };

  const handleNext = () => {
    if (isLastSlide) {
      finishOnboarding();
      return;
    }
    const nextIndex = activeIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setActiveIndex(nextIndex);
  };

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / Math.max(width, 1));
    setActiveIndex(Math.min(Math.max(index, 0), SLIDES.length - 1));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topBar}>
        <Text style={styles.brandWordmark}>QueueSense</Text>
        <Pressable
          onPress={finishOnboarding}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding"
          style={({ pressed }) => [
            styles.skipButton,
            pressed ? styles.skipPressed : undefined,
          ]}
        >
          <Text style={styles.skipLabel}>Skip</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => (
          <View style={[styles.slideContainer, { width }]}>
            <View style={[styles.visualCard, shadows.card]}>
              <View style={styles.iconBackdrop}>
                {renderSlideVisual(item.id)}
              </View>
              <View style={styles.badgePill}>
                <Text style={styles.badgeText}>{item.badge}</Text>
              </View>
            </View>

            <View style={styles.copyBlock}>
              <Text style={styles.headline}>{item.headline}</Text>
              <Text style={styles.subtitle}>{item.subtitle}</Text>
              <Text style={styles.detail}>{item.detail}</Text>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <View
                key={slide.id}
                style={[styles.dot, isActive ? styles.dotActive : undefined]}
              />
            );
          })}
        </View>

        <PrimaryButton
          title={isLastSlide ? 'Get Started' : 'Next'}
          onPress={handleNext}
          variant={isLastSlide ? 'navy' : 'primary'}
          size="lg"
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  brandWordmark: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: '700',
  },
  skipButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  skipPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  skipLabel: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  slideContainer: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
    gap: spacing.xl,
  },
  visualCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  iconBackdrop: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 2,
    borderRadius: radii.pill,
  },
  badgeText: {
    ...typography.micro,
    color: colors.primary,
    letterSpacing: 0.7,
  },
  copyBlock: {
    gap: spacing.xs,
  },
  headline: {
    ...typography.display,
    color: colors.primary,
  },
  subtitle: {
    ...typography.h3,
    color: colors.accent,
  },
  detail: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.accent,
  },
});
