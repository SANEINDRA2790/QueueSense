import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SIMULATION_CONFIG, STORAGE_KEYS } from '../constants';
import { INITIAL_BOOKING_HISTORY, MOCK_USER } from '../data/mockData';
import { businessService } from '../services/businessService';
import { queueService } from '../services/queueService';
import { storageService } from '../services/storageService';
import {
  BookingHistory,
  Business,
  NotificationPreferences,
  QueueTicket,
  ServiceResult,
  User,
} from '../types/domain';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidTicket(value: unknown): value is QueueTicket {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.ticketNumber === 'string' &&
    typeof value.businessId === 'string' &&
    typeof value.serviceId === 'string' &&
    typeof value.currentPosition === 'number'
  );
}

function isValidUser(value: unknown): value is User {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.fullName === 'string' &&
    isRecord(value.preferences)
  );
}

function isValidHistoryArray(value: unknown): value is BookingHistory[] {
  if (!Array.isArray(value)) {
    return false;
  }
  return value.every(
    item =>
      isRecord(item) &&
      typeof item.id === 'string' &&
      typeof item.ticketNumber === 'string' &&
      (item.status === 'completed' || item.status === 'cancelled'),
  );
}

interface AppContextValue {
  isHydrated: boolean;
  hasCompletedOnboarding: boolean;
  user: User;
  businesses: Business[];
  isLoadingBusinesses: boolean;
  activeTicket: QueueTicket | null;
  bookingHistory: BookingHistory[];
  lastCompletedBooking: BookingHistory | null;
  isSimulationPaused: boolean;
  completeOnboarding: () => Promise<void>;
  refreshBusinesses: () => Promise<void>;
  joinQueue: (
    business: Business,
    serviceId: string,
  ) => Promise<ServiceResult<QueueTicket>>;
  cancelActiveQueue: () => Promise<ServiceResult<BookingHistory>>;
  toggleSimulationPaused: () => void;
  stepQueueSimulation: () => void;
  dismissCompletedBooking: () => void;
  updateNotificationPreferences: (
    next: NotificationPreferences,
  ) => Promise<void>;
  updateUserProfile: (
    updates: Pick<User, 'fullName' | 'phoneNumber' | 'universityOrCity'>,
  ) => Promise<void>;
  clearBookingHistory: () => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [user, setUser] = useState<User>(MOCK_USER);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [isLoadingBusinesses, setIsLoadingBusinesses] = useState(true);
  const [activeTicket, setActiveTicket] = useState<QueueTicket | null>(null);
  const [bookingHistory, setBookingHistory] = useState<BookingHistory[]>([]);
  const [lastCompletedBooking, setLastCompletedBooking] =
    useState<BookingHistory | null>(null);
  const [isSimulationPaused, setIsSimulationPaused] = useState(false);

  const activeTicketRef = useRef<QueueTicket | null>(null);
  activeTicketRef.current = activeTicket;

  const loadInitialState = useCallback(async () => {
    setIsLoadingBusinesses(true);
    try {
      const [
        storedOnboarding,
        storedUser,
        storedTicket,
        storedHistory,
        storedPaused,
        loadedBusinesses,
      ] = await Promise.all([
        storageService.getItem<boolean>(
          STORAGE_KEYS.HAS_COMPLETED_ONBOARDING,
          (v): v is boolean => typeof v === 'boolean',
        ),
        storageService.getItem<User>(STORAGE_KEYS.USER_PROFILE, isValidUser),
        storageService.getItem<QueueTicket>(
          STORAGE_KEYS.ACTIVE_TICKET,
          isValidTicket,
        ),
        storageService.getItem<BookingHistory[]>(
          STORAGE_KEYS.BOOKING_HISTORY,
          isValidHistoryArray,
        ),
        storageService.getItem<boolean>(
          STORAGE_KEYS.SIMULATION_PAUSED,
          (v): v is boolean => typeof v === 'boolean',
        ),
        businessService.getRecommendedBusinesses(),
      ]);

      setHasCompletedOnboarding(storedOnboarding ?? false);
      setUser(storedUser ?? MOCK_USER);
      setActiveTicket(storedTicket ?? null);
      setBookingHistory(storedHistory ?? INITIAL_BOOKING_HISTORY);
      setIsSimulationPaused(storedPaused ?? false);
      setBusinesses(loadedBusinesses);
    } finally {
      setIsLoadingBusinesses(false);
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    loadInitialState();
  }, [loadInitialState]);

  const stepQueueSimulation = useCallback(() => {
    const currentTicket = activeTicketRef.current;
    if (!currentTicket) {
      return;
    }

    const { updatedTicket, completedHistory } =
      queueService.stepSimulation(currentTicket);

    if (completedHistory) {
      setActiveTicket(null);
      setLastCompletedBooking(completedHistory);
      storageService.removeItem(STORAGE_KEYS.ACTIVE_TICKET);
      setBookingHistory(prevHistory => {
        const nextHistory = [completedHistory, ...prevHistory];
        storageService.setItem(STORAGE_KEYS.BOOKING_HISTORY, nextHistory);
        return nextHistory;
      });
      return;
    }

    if (updatedTicket) {
      setActiveTicket(updatedTicket);
      storageService.setItem(STORAGE_KEYS.ACTIVE_TICKET, updatedTicket);
    }
  }, []);

  const hasActiveTicket = Boolean(activeTicket);

  useEffect(() => {
    if (!isHydrated || !hasActiveTicket || isSimulationPaused) {
      return undefined;
    }

    const intervalId = setInterval(() => {
      stepQueueSimulation();
    }, SIMULATION_CONFIG.STEP_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
    };
  }, [hasActiveTicket, isHydrated, isSimulationPaused, stepQueueSimulation]);

  const completeOnboarding = useCallback(async () => {
    setHasCompletedOnboarding(true);
    await storageService.setItem(STORAGE_KEYS.HAS_COMPLETED_ONBOARDING, true);
  }, []);

  const refreshBusinesses = useCallback(async () => {
    setIsLoadingBusinesses(true);
    try {
      const loaded = await businessService.getRecommendedBusinesses();
      setBusinesses(loaded);
    } finally {
      setIsLoadingBusinesses(false);
    }
  }, []);

  const joinQueue = useCallback(
    async (
      business: Business,
      serviceId: string,
    ): Promise<ServiceResult<QueueTicket>> => {
      const result = await queueService.joinQueue({
        business,
        serviceId,
        userId: user.id,
        currentActiveTicket: activeTicket,
      });

      if (result.success && result.data) {
        setLastCompletedBooking(null);
        setActiveTicket(result.data);
        setIsSimulationPaused(false);
        await Promise.all([
          storageService.setItem(STORAGE_KEYS.ACTIVE_TICKET, result.data),
          storageService.setItem(STORAGE_KEYS.SIMULATION_PAUSED, false),
        ]);
      }

      return result;
    },
    [activeTicket, user.id],
  );

  const cancelActiveQueue = useCallback(async (): Promise<
    ServiceResult<BookingHistory>
  > => {
    if (!activeTicket) {
      return {
        success: false,
        error: 'There is no active queue ticket to cancel.',
      };
    }

    const result = await queueService.cancelQueue(activeTicket);
    if (result.success && result.data) {
      const nextHistory = [result.data, ...bookingHistory];
      setActiveTicket(null);
      setLastCompletedBooking(null);
      setBookingHistory(nextHistory);
      await Promise.all([
        storageService.removeItem(STORAGE_KEYS.ACTIVE_TICKET),
        storageService.setItem(STORAGE_KEYS.BOOKING_HISTORY, nextHistory),
      ]);
    }
    return result;
  }, [activeTicket, bookingHistory]);

  const toggleSimulationPaused = useCallback(() => {
    setIsSimulationPaused(prev => {
      const next = !prev;
      storageService.setItem(STORAGE_KEYS.SIMULATION_PAUSED, next);
      return next;
    });
  }, []);

  const dismissCompletedBooking = useCallback(() => {
    setLastCompletedBooking(null);
  }, []);

  const updateNotificationPreferences = useCallback(
    async (next: NotificationPreferences) => {
      const updatedUser: User = {
        ...user,
        preferences: next,
      };
      setUser(updatedUser);
      await storageService.setItem(STORAGE_KEYS.USER_PROFILE, updatedUser);
    },
    [user],
  );

  const updateUserProfile = useCallback(
    async (
      updates: Pick<User, 'fullName' | 'phoneNumber' | 'universityOrCity'>,
    ) => {
      const trimmedName = updates.fullName.trim() || user.fullName;
      const parts = trimmedName.split(/\s+/).filter(Boolean);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : trimmedName.slice(0, 2).toUpperCase();

      const updatedUser: User = {
        ...user,
        fullName: trimmedName,
        phoneNumber: updates.phoneNumber.trim() || user.phoneNumber,
        universityOrCity:
          updates.universityOrCity.trim() || user.universityOrCity,
        avatarInitials: initials,
      };
      setUser(updatedUser);
      await storageService.setItem(STORAGE_KEYS.USER_PROFILE, updatedUser);
    },
    [user],
  );

  const clearBookingHistory = useCallback(async () => {
    setBookingHistory([]);
    await storageService.setItem(STORAGE_KEYS.BOOKING_HISTORY, []);
  }, []);

  const resetDemoData = useCallback(async () => {
    setActiveTicket(null);
    setLastCompletedBooking(null);
    setBookingHistory(INITIAL_BOOKING_HISTORY);
    setUser(MOCK_USER);
    setIsSimulationPaused(false);
    await Promise.all([
      storageService.removeItem(STORAGE_KEYS.ACTIVE_TICKET),
      storageService.setItem(
        STORAGE_KEYS.BOOKING_HISTORY,
        INITIAL_BOOKING_HISTORY,
      ),
      storageService.setItem(STORAGE_KEYS.USER_PROFILE, MOCK_USER),
      storageService.setItem(STORAGE_KEYS.SIMULATION_PAUSED, false),
    ]);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      isHydrated,
      hasCompletedOnboarding,
      user,
      businesses,
      isLoadingBusinesses,
      activeTicket,
      bookingHistory,
      lastCompletedBooking,
      isSimulationPaused,
      completeOnboarding,
      refreshBusinesses,
      joinQueue,
      cancelActiveQueue,
      toggleSimulationPaused,
      stepQueueSimulation,
      dismissCompletedBooking,
      updateNotificationPreferences,
      updateUserProfile,
      clearBookingHistory,
      resetDemoData,
    }),
    [
      isHydrated,
      hasCompletedOnboarding,
      user,
      businesses,
      isLoadingBusinesses,
      activeTicket,
      bookingHistory,
      lastCompletedBooking,
      isSimulationPaused,
      completeOnboarding,
      refreshBusinesses,
      joinQueue,
      cancelActiveQueue,
      toggleSimulationPaused,
      stepQueueSimulation,
      dismissCompletedBooking,
      updateNotificationPreferences,
      updateUserProfile,
      clearBookingHistory,
      resetDemoData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return ctx;
}
