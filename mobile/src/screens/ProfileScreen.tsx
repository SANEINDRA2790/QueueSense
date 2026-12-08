import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Bell,
  ChevronRight,
  HelpCircle,
  Info,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  UserCog,
  X,
} from 'lucide-react-native';
import { PrimaryButton, QueueLogo } from '../components';
import { APP_INFO } from '../constants';
import { useAppContext } from '../context/AppContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, radii, shadows, spacing, typography } from '../theme';

type Props = BottomTabScreenProps<MainTabParamList, 'ProfileTab'>;

type ActiveModal = 'account' | 'support' | 'about' | null;

export function ProfileScreen({ navigation }: Props) {
  const {
    user,
    updateNotificationPreferences,
    updateUserProfile,
    resetDemoData,
  } = useAppContext();

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [draftName, setDraftName] = useState(user.fullName);
  const [draftPhone, setDraftPhone] = useState(user.phoneNumber);
  const [draftCity, setDraftCity] = useState(user.universityOrCity);

  const openAccountEditor = () => {
    setDraftName(user.fullName);
    setDraftPhone(user.phoneNumber);
    setDraftCity(user.universityOrCity);
    setActiveModal('account');
  };

  const handleSaveAccount = async () => {
    await updateUserProfile({
      fullName: draftName,
      phoneNumber: draftPhone,
      universityOrCity: draftCity,
    });
    setActiveModal(null);
  };

  const handleReplayOnboarding = () => {
    const rootNavigation =
      navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
    rootNavigation?.navigate('Onboarding');
  };

  const handleResetDemoData = () => {
    Alert.alert(
      'Reset Demo Data?',
      'This clears any active ticket and restores the default profile and sample booking history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Data',
          style: 'destructive',
          onPress: async () => {
            await resetDemoData();
            setActiveModal(null);
          },
        },
      ],
    );
  };

  const togglePreference = (key: keyof typeof user.preferences) => {
    updateNotificationPreferences({
      ...user.preferences,
      [key]: !user.preferences[key],
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Profile</Text>

        <View style={[styles.profileCard, shadows.card]}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>{user.avatarInitials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{user.fullName}</Text>
            <Text style={styles.userRole}>{user.roleLabel}</Text>
            <View style={styles.detailRow}>
              <Mail size={13} color={colors.textMuted} strokeWidth={2} />
              <Text numberOfLines={1} style={styles.detailText}>
                {user.email}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Phone size={13} color={colors.textMuted} strokeWidth={2} />
              <Text style={styles.detailText}>{user.phoneNumber}</Text>
            </View>
            <View style={styles.detailRow}>
              <MapPin size={13} color={colors.textMuted} strokeWidth={2} />
              <Text style={styles.detailText}>{user.universityOrCity}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeader}>Notification Preferences</Text>
          <View style={[styles.sectionCard, shadows.subtle]}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleIcon}>
                <Bell size={17} color={colors.accent} strokeWidth={2} />
              </View>
              <View style={styles.toggleTextBlock}>
                <Text style={styles.rowTitle}>Turn Alerts</Text>
                <Text style={styles.rowSubtitle}>
                  Notify when your ticket is called
                </Text>
              </View>
              <Switch
                value={user.preferences.turnAlerts}
                onValueChange={() => togglePreference('turnAlerts')}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.surface}
              />
            </View>

            <View style={styles.rowDivider} />

            <View style={styles.toggleRow}>
              <View style={styles.toggleIcon}>
                <Bell size={17} color={colors.accent} strokeWidth={2} />
              </View>
              <View style={styles.toggleTextBlock}>
                <Text style={styles.rowTitle}>2-Ahead Reminder</Text>
                <Text style={styles.rowSubtitle}>
                  Alert when 2 customers remain ahead
                </Text>
              </View>
              <Switch
                value={user.preferences.twoAheadReminder}
                onValueChange={() => togglePreference('twoAheadReminder')}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.surface}
              />
            </View>

            <View style={styles.rowDivider} />

            <View style={styles.toggleRow}>
              <View style={styles.toggleIcon}>
                <Bell size={17} color={colors.accent} strokeWidth={2} />
              </View>
              <View style={styles.toggleTextBlock}>
                <Text style={styles.rowTitle}>Queue Updates</Text>
                <Text style={styles.rowSubtitle}>
                  Show wait-time changes and status updates
                </Text>
              </View>
              <Switch
                value={user.preferences.queueUpdates}
                onValueChange={() => togglePreference('queueUpdates')}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.surface}
              />
            </View>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeader}>Account & Support</Text>
          <View style={[styles.sectionCard, shadows.subtle]}>
            <Pressable
              onPress={openAccountEditor}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : undefined,
              ]}
            >
              <View style={styles.menuIcon}>
                <UserCog size={18} color={colors.primary} strokeWidth={2} />
              </View>
              <View style={styles.menuTextBlock}>
                <Text style={styles.rowTitle}>Account Settings</Text>
                <Text style={styles.rowSubtitle}>
                  Update name, phone number, and city
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={() => setActiveModal('support')}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : undefined,
              ]}
            >
              <View style={styles.menuIcon}>
                <HelpCircle size={18} color={colors.primary} strokeWidth={2} />
              </View>
              <View style={styles.menuTextBlock}>
                <Text style={styles.rowTitle}>Help & Support</Text>
                <Text style={styles.rowSubtitle}>
                  Queue rules, FAQs, and contact details
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={handleReplayOnboarding}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : undefined,
              ]}
            >
              <View style={styles.menuIcon}>
                <RotateCcw size={18} color={colors.primary} strokeWidth={2} />
              </View>
              <View style={styles.menuTextBlock}>
                <Text style={styles.rowTitle}>Replay App Walkthrough</Text>
                <Text style={styles.rowSubtitle}>
                  View the 3-step QueueSense introduction
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={() => setActiveModal('about')}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuRow,
                pressed ? styles.menuRowPressed : undefined,
              ]}
            >
              <View style={styles.menuIcon}>
                <Info size={18} color={colors.primary} strokeWidth={2} />
              </View>
              <View style={styles.menuTextBlock}>
                <Text style={styles.rowTitle}>About QueueSense</Text>
                <Text style={styles.rowSubtitle}>Version {APP_INFO.version}</Text>
              </View>
              <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={activeModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeModal === 'account'
                  ? 'Account Settings'
                  : activeModal === 'support'
                    ? 'Help & Support'
                    : 'About QueueSense'}
              </Text>
              <Pressable
                onPress={() => setActiveModal(null)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close dialog"
                style={styles.closeButton}
              >
                <X size={18} color={colors.textSecondary} strokeWidth={2} />
              </Pressable>
            </View>

            {activeModal === 'account' ? (
              <View style={styles.modalBody}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Full Name</Text>
                  <TextInput
                    value={draftName}
                    onChangeText={setDraftName}
                    style={styles.input}
                    placeholder="Full name"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <TextInput
                    value={draftPhone}
                    onChangeText={setDraftPhone}
                    style={styles.input}
                    placeholder="+44 7700 900000"
                    keyboardType="phone-pad"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>University / City</Text>
                  <TextInput
                    value={draftCity}
                    onChangeText={setDraftCity}
                    style={styles.input}
                    placeholder="City"
                    placeholderTextColor={colors.textMuted}
                  />
                </View>

                <PrimaryButton
                  title="Save Changes"
                  onPress={handleSaveAccount}
                  variant="primary"
                  fullWidth
                />
              </View>
            ) : null}

            {activeModal === 'support' ? (
              <View style={styles.modalBody}>
                <View style={styles.supportBlock}>
                  <Text style={styles.supportQuestion}>
                    Why can I only join one queue at a time?
                  </Text>
                  <Text style={styles.supportAnswer}>
                    QueueSense prevents duplicate active registrations so wait
                    times stay fair and accurate for every customer.
                  </Text>
                </View>
                <View style={styles.supportBlock}>
                  <Text style={styles.supportQuestion}>
                    How do queue updates work in this MVP?
                  </Text>
                  <Text style={styles.supportAnswer}>
                    Queue movement is locally simulated on your device. You can
                    pause, resume, or manually step your ticket from My Queue.
                  </Text>
                </View>
                <View style={styles.supportBlock}>
                  <Text style={styles.supportQuestion}>Need assistance?</Text>
                  <Text style={styles.supportAnswer}>
                    Contact support@queuesense.app for campus or partner setup
                    questions.
                  </Text>
                </View>
                <PrimaryButton
                  title="Reset Demo Data"
                  onPress={handleResetDemoData}
                  variant="danger"
                  fullWidth
                />
                <PrimaryButton
                  title="Got It"
                  onPress={() => setActiveModal(null)}
                  variant="primary"
                  fullWidth
                />
              </View>
            ) : null}

            {activeModal === 'about' ? (
              <View style={styles.modalBody}>
                <View style={styles.aboutHero}>
                  <QueueLogo size={54} variant="light" />
                  <Text style={styles.aboutName}>{APP_INFO.name}</Text>
                  <Text style={styles.aboutTagline}>{APP_INFO.tagline}</Text>
                  <Text style={styles.aboutVersion}>{APP_INFO.version}</Text>
                </View>
                <Text style={styles.aboutDesc}>
                  Smart virtual queue and appointment management designed for
                  university campuses, restaurants, clinics, barbers, and public
                  service centres.
                </Text>
                <PrimaryButton
                  title="Close"
                  onPress={() => setActiveModal(null)}
                  variant="navy"
                  fullWidth
                />
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  screenTitle: {
    ...typography.h1,
    color: colors.primary,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    ...typography.h2,
    color: colors.textInverse,
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  userName: {
    ...typography.h3,
    color: colors.primary,
  },
  userRole: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
    marginBottom: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
  },
  sectionBlock: {
    gap: spacing.xs + 2,
  },
  sectionHeader: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 2,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
  },
  toggleIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTextBlock: {
    flex: 1,
    gap: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    gap: spacing.sm,
  },
  menuRowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextBlock: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.primary,
  },
  rowSubtitle: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginLeft: 62,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...typography.h3,
    color: colors.primary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    gap: spacing.md,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  input: {
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    ...typography.body,
    color: colors.primary,
  },
  supportBlock: {
    backgroundColor: colors.background,
    borderRadius: radii.md,
    padding: spacing.sm + 2,
    gap: 4,
  },
  supportQuestion: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
  supportAnswer: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  aboutHero: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.xs,
  },
  aboutName: {
    ...typography.h2,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  aboutTagline: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
  aboutVersion: {
    ...typography.micro,
    color: colors.textMuted,
  },
  aboutDesc: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textSecondary,
  },
});
