import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { STORAGE_KEYS } from '../constants';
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

interface AppContextValue {
  isHydrated: boolean;
  hasCompletedOnboarding: boolean;
  user: User;
  businesses: Business[];
  isLoadingBusinesses: boolean;
  activeTicket: QueueTicket | null;
  bookingHistory: BookingHistory[];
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
  updateNotificationPreferences: (
    next: NotificationPreferences,
  ) => Promise<void>;
  clearBookingHistory: () => Promise<void>;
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
  const [isSimulationPaused, setIsSimulationPaused] = useState(false);

  const loadInitialState = useCallback(async () => {
    setIsLoadingBusinesses(true);
    try {
      const [
        storedOnboarding,
        storedUser,
        storedTicket,
        storedHistory,
        loadedBusinesses,
      ] = await Promise.all([
        storageService.getItem<boolean>(STORAGE_KEYS.HAS_COMPLETED_ONBOARDING),
        storageService.getItem<User>(STORAGE_KEYS.USER_PROFILE),
        storageService.getItem<QueueTicket>(STORAGE_KEYS.ACTIVE_TICKET),
        storageService.getItem<BookingHistory[]>(STORAGE_KEYS.BOOKING_HISTORY),
        businessService.getRecommendedBusinesses(),
      ]);

      setHasCompletedOnboarding(Boolean(storedOnboarding));
      setUser(storedUser ?? MOCK_USER);
      setActiveTicket(storedTicket ?? null);
      setBookingHistory(storedHistory ?? INITIAL_BOOKING_HISTORY);
      setBusinesses(loadedBusinesses);
    } finally {
      setIsLoadingBusinesses(false);
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    loadInitialState();
  }, [loadInitialState]);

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
        setActiveTicket(result.data);
        setIsSimulationPaused(false);
        await storageService.setItem(STORAGE_KEYS.ACTIVE_TICKET, result.data);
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
      setBookingHistory(nextHistory);
      await Promise.all([
        storageService.removeItem(STORAGE_KEYS.ACTIVE_TICKET),
        storageService.setItem(STORAGE_KEYS.BOOKING_HISTORY, nextHistory),
      ]);
    }
    return result;
  }, [activeTicket, bookingHistory]);

  const toggleSimulationPaused = useCallback(() => {
    setIsSimulationPaused(prev => !prev);
  }, []);

  const stepQueueSimulation = useCallback(() => {
    setActiveTicket(prevTicket => {
      if (!prevTicket) {
        return null;
      }

      const { updatedTicket, completedHistory } =
        queueService.stepSimulation(prevTicket);

      if (completedHistory) {
        storageService.removeItem(STORAGE_KEYS.ACTIVE_TICKET);
        setBookingHistory(prevHistory => {
          const nextHistory = [completedHistory, ...prevHistory];
          storageService.setItem(STORAGE_KEYS.BOOKING_HISTORY, nextHistory);
          return nextHistory;
        });
      } else if (updatedTicket) {
        storageService.setItem(STORAGE_KEYS.ACTIVE_TICKET, updatedTicket);
      }

      return updatedTicket;
    });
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

  const clearBookingHistory = useCallback(async () => {
    setBookingHistory([]);
    await storageService.setItem(STORAGE_KEYS.BOOKING_HISTORY, []);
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
      isSimulationPaused,
      completeOnboarding,
      refreshBusinesses,
      joinQueue,
      cancelActiveQueue,
      toggleSimulationPaused,
      stepQueueSimulation,
      updateNotificationPreferences,
      clearBookingHistory,
    }),
    [
      isHydrated,
      hasCompletedOnboarding,
      user,
      businesses,
      isLoadingBusinesses,
      activeTicket,
      bookingHistory,
      isSimulationPaused,
      completeOnboarding,
      refreshBusinesses,
      joinQueue,
      cancelActiveQueue,
      toggleSimulationPaused,
      stepQueueSimulation,
      updateNotificationPreferences,
      clearBookingHistory,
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
