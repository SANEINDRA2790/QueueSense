import { ServiceCategory } from '../types/domain';

export interface CategoryDefinition {
  id: ServiceCategory;
  label: string;
  shortLabel: string;
  accentColor: string;
  softBackground: string;
}

export const SERVICE_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'Restaurants',
    label: 'Restaurants',
    shortLabel: 'Dining',
    accentColor: '#D97706',
    softBackground: '#FEF3C7',
  },
  {
    id: 'Healthcare',
    label: 'Healthcare',
    shortLabel: 'Health',
    accentColor: '#129A61',
    softBackground: '#E8F7F0',
  },
  {
    id: 'Barber & Salon',
    label: 'Barber & Salon',
    shortLabel: 'Barber',
    accentColor: '#6D28D9',
    softBackground: '#F3EEFF',
  },
  {
    id: 'University Services',
    label: 'University Services',
    shortLabel: 'Campus',
    accentColor: '#1E6BFF',
    softBackground: '#EAF1FF',
  },
  {
    id: 'Government Services',
    label: 'Government Services',
    shortLabel: 'Civic',
    accentColor: '#0F766E',
    softBackground: '#E6F7F5',
  },
];

export const STORAGE_KEYS = {
  ACTIVE_TICKET: '@queuesense/active_ticket_v1',
  BOOKING_HISTORY: '@queuesense/booking_history_v1',
  USER_PROFILE: '@queuesense/user_profile_v1',
  HAS_COMPLETED_ONBOARDING: '@queuesense/onboarding_done_v1',
  SIMULATION_PAUSED: '@queuesense/simulation_paused_v1',
} as const;

export const SIMULATION_CONFIG = {
  STEP_INTERVAL_MS: 5000,
} as const;

export const APP_INFO = {
  name: 'QueueSense',
  tagline: 'Your time. Your turn.',
  version: '1.0.0 (MVP)',
} as const;
