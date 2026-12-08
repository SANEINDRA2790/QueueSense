/**
 * Core domain models for QueueSense.
 * Structured with explicit IDs and ISO-8601 timestamps for seamless
 * future integration with ASP.NET Core Web API, SQL Server, and SignalR.
 */

export type ServiceCategory =
  | 'Restaurants'
  | 'Healthcare'
  | 'Barber & Salon'
  | 'University Services'
  | 'Government Services';

export type AvailabilityStatus = 'Available' | 'Busy' | 'Closed';

export type QueueStatus =
  | 'waiting'
  | 'called'
  | 'serving'
  | 'completed'
  | 'cancelled';

export interface NotificationPreferences {
  turnAlerts: boolean;
  twoAheadReminder: boolean;
  queueUpdates: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  roleLabel: string;
  universityOrCity: string;
  avatarInitials: string;
  preferences: NotificationPreferences;
}

export interface Service {
  id: string;
  businessId: string;
  name: string;
  description: string;
  averageDurationMinutes: number;
  isActive: boolean;
}

export interface Business {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  address: string;
  distanceLabel: string;
  openingHours: string;
  availabilityStatus: AvailabilityStatus;
  currentQueueLength: number;
  estimatedWaitMinutes: number;
  averageServiceDurationMinutes: number;
  rating: number;
  ticketPrefix: string;
  services: Service[];
}

export interface QueueTicket {
  id: string;
  ticketNumber: string;
  businessId: string;
  businessName: string;
  businessCategory: ServiceCategory;
  serviceId: string;
  serviceName: string;
  userId: string;
  initialPosition: number;
  currentPosition: number;
  customersAhead: number;
  estimatedWaitMinutes: number;
  averageServiceDurationMinutes: number;
  status: QueueStatus;
  joinedAt: string;
  updatedAt: string;
  isSimulated: boolean;
}

export interface BookingHistory {
  id: string;
  ticketId: string;
  ticketNumber: string;
  businessId: string;
  businessName: string;
  businessCategory: ServiceCategory;
  serviceName: string;
  status: Extract<QueueStatus, 'completed' | 'cancelled'>;
  joinedAt: string;
  resolvedAt: string;
  totalWaitMinutes: number;
}

export interface ServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
