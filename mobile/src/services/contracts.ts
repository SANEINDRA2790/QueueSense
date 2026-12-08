import {
  AvailabilityStatus,
  BookingHistory,
  Business,
  NotificationPreferences,
  QueueTicket,
  ServiceCategory,
  ServiceResult,
  User,
} from '../types/domain';

export type BusinessSortBy = 'waitTime' | 'queueLength' | 'recommended';

export interface BusinessFilterParams {
  query?: string;
  category?: ServiceCategory | 'All';
  availability?: AvailabilityStatus | 'All';
  sortBy?: BusinessSortBy;
}

export interface JoinQueueRequest {
  business: Business;
  serviceId: string;
  userId: string;
  currentActiveTicket: QueueTicket | null;
}

/**
 * Service interfaces designed for drop-in replacement by ASP.NET Core Web API
 * and SignalR clients in future milestones.
 */
export interface IBusinessService {
  getBusinesses(): Promise<Business[]>;
  getRecommendedBusinesses(): Promise<Business[]>;
  getBusinessById(businessId: string): Promise<Business | null>;
  filterBusinesses(params: BusinessFilterParams): Promise<Business[]>;
}

export interface IQueueService {
  joinQueue(request: JoinQueueRequest): Promise<ServiceResult<QueueTicket>>;
  cancelQueue(ticket: QueueTicket): Promise<ServiceResult<BookingHistory>>;
  stepSimulation(
    ticket: QueueTicket,
  ): {
    updatedTicket: QueueTicket | null;
    completedHistory?: BookingHistory;
  };
}

export interface IUserService {
  getUser(): Promise<User>;
  updateNotificationPreferences(
    user: User,
    preferences: NotificationPreferences,
  ): Promise<User>;
}
