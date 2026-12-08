import {
  BookingHistory,
  QueueStatus,
  QueueTicket,
  ServiceResult,
} from '../types/domain';
import { IQueueService, JoinQueueRequest } from './contracts';

function generateLocalTicketId(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `tkt_${Date.now()}_${randomSuffix}`;
}

function generateTicketNumber(prefix: string, position: number): string {
  const sequenceBase = 100 + position + Math.floor(Math.random() * 20);
  return `${prefix}-${sequenceBase}`;
}

export const queueService: IQueueService = {
  async joinQueue({
    business,
    serviceId,
    userId,
    currentActiveTicket,
  }: JoinQueueRequest): Promise<ServiceResult<QueueTicket>> {
    if (currentActiveTicket) {
      return {
        success: false,
        error: `You already have an active ticket (${currentActiveTicket.ticketNumber}) at ${currentActiveTicket.businessName}. Cancel or complete it before joining another queue.`,
      };
    }

    if (business.availabilityStatus === 'Closed') {
      return {
        success: false,
        error: `${business.name} is currently closed and not accepting queue registrations.`,
      };
    }

    const selectedService = business.services.find(
      srv => srv.id === serviceId && srv.isActive,
    );

    if (!selectedService) {
      return {
        success: false,
        error: 'Please select a valid available service before joining.',
      };
    }

    const position = Math.max(business.currentQueueLength + 1, 1);
    const customersAhead = Math.max(position - 1, 0);
    const estimatedWaitMinutes = Math.max(
      customersAhead * selectedService.averageDurationMinutes,
      selectedService.averageDurationMinutes,
    );
    const nowIso = new Date().toISOString();

    const ticket: QueueTicket = {
      id: generateLocalTicketId(),
      ticketNumber: generateTicketNumber(business.ticketPrefix, position),
      businessId: business.id,
      businessName: business.name,
      businessCategory: business.category,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      userId,
      initialPosition: position,
      currentPosition: position,
      customersAhead,
      estimatedWaitMinutes,
      averageServiceDurationMinutes: selectedService.averageDurationMinutes,
      status: position <= 1 ? 'called' : 'waiting',
      joinedAt: nowIso,
      updatedAt: nowIso,
      isSimulated: true,
    };

    return {
      success: true,
      data: ticket,
    };
  },

  async cancelQueue(
    ticket: QueueTicket,
  ): Promise<ServiceResult<BookingHistory>> {
    const resolvedAt = new Date().toISOString();
    const elapsedMinutes = Math.max(
      1,
      Math.round(
        (new Date(resolvedAt).getTime() - new Date(ticket.joinedAt).getTime()) /
          60000,
      ),
    );

    const historyEntry: BookingHistory = {
      id: `hist_${Date.now()}`,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      businessId: ticket.businessId,
      businessName: ticket.businessName,
      businessCategory: ticket.businessCategory,
      serviceName: ticket.serviceName,
      status: 'cancelled',
      joinedAt: ticket.joinedAt,
      resolvedAt,
      totalWaitMinutes: elapsedMinutes,
    };

    return {
      success: true,
      data: historyEntry,
    };
  },

  stepSimulation(ticket: QueueTicket) {
    const nowIso = new Date().toISOString();

    if (ticket.status === 'serving') {
      const completedHistory: BookingHistory = {
        id: `hist_${Date.now()}`,
        ticketId: ticket.id,
        ticketNumber: ticket.ticketNumber,
        businessId: ticket.businessId,
        businessName: ticket.businessName,
        businessCategory: ticket.businessCategory,
        serviceName: ticket.serviceName,
        status: 'completed',
        joinedAt: ticket.joinedAt,
        resolvedAt: nowIso,
        totalWaitMinutes: Math.max(
          ticket.averageServiceDurationMinutes,
          ticket.initialPosition * ticket.averageServiceDurationMinutes,
        ),
      };

      return {
        updatedTicket: null,
        completedHistory,
      };
    }

    if (ticket.currentPosition <= 1) {
      const servingTicket: QueueTicket = {
        ...ticket,
        currentPosition: 1,
        customersAhead: 0,
        estimatedWaitMinutes: 0,
        status: 'serving',
        updatedAt: nowIso,
      };

      return { updatedTicket: servingTicket };
    }

    const nextPosition = ticket.currentPosition - 1;
    const nextAhead = Math.max(nextPosition - 1, 0);
    const nextWait = nextAhead * ticket.averageServiceDurationMinutes;
    const nextStatus: QueueStatus = nextPosition <= 2 ? 'called' : 'waiting';

    return {
      updatedTicket: {
        ...ticket,
        currentPosition: nextPosition,
        customersAhead: nextAhead,
        estimatedWaitMinutes: nextWait,
        status: nextStatus,
        updatedAt: nowIso,
      },
    };
  },
};
