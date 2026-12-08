import { MOCK_BUSINESSES } from '../src/data/mockData';
import { queueService } from '../src/services/queueService';

describe('queueService', () => {
  const openBusiness = MOCK_BUSINESSES.find(
    b => b.availabilityStatus === 'Available',
  )!;
  const closedBusiness = MOCK_BUSINESSES.find(
    b => b.availabilityStatus === 'Closed',
  )!;

  it('allocates a ticket with position and estimated wait', async () => {
    const service = openBusiness.services[0];
    const result = await queueService.joinQueue({
      business: openBusiness,
      serviceId: service.id,
      userId: 'usr_01',
      currentActiveTicket: null,
    });

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.currentPosition).toBe(
      openBusiness.currentQueueLength + 1,
    );
    expect(result.data?.customersAhead).toBe(openBusiness.currentQueueLength);
    expect(result.data?.isSimulated).toBe(true);
  });

  it('prevents duplicate active queue registrations', async () => {
    const first = await queueService.joinQueue({
      business: openBusiness,
      serviceId: openBusiness.services[0].id,
      userId: 'usr_01',
      currentActiveTicket: null,
    });

    const duplicate = await queueService.joinQueue({
      business: openBusiness,
      serviceId: openBusiness.services[0].id,
      userId: 'usr_01',
      currentActiveTicket: first.data!,
    });

    expect(duplicate.success).toBe(false);
    expect(duplicate.error).toContain('already have an active ticket');
  });

  it('rejects closed providers and invalid services', async () => {
    const closedResult = await queueService.joinQueue({
      business: closedBusiness,
      serviceId: closedBusiness.services[0].id,
      userId: 'usr_01',
      currentActiveTicket: null,
    });
    expect(closedResult.success).toBe(false);

    const invalidServiceResult = await queueService.joinQueue({
      business: openBusiness,
      serviceId: 'srv_nonexistent',
      userId: 'usr_01',
      currentActiveTicket: null,
    });
    expect(invalidServiceResult.success).toBe(false);
  });

  it('steps simulated queue progression down to serving and completed', async () => {
    const created = await queueService.joinQueue({
      business: openBusiness,
      serviceId: openBusiness.services[0].id,
      userId: 'usr_01',
      currentActiveTicket: null,
    });

    let ticket = created.data!;
    while (ticket.currentPosition > 1) {
      const next = queueService.stepSimulation(ticket);
      expect(next.updatedTicket).not.toBeNull();
      expect(next.updatedTicket!.currentPosition).toBe(
        ticket.currentPosition - 1,
      );
      ticket = next.updatedTicket!;
    }

    const servingStep = queueService.stepSimulation(ticket);
    expect(servingStep.updatedTicket?.status).toBe('serving');

    const completedStep = queueService.stepSimulation(
      servingStep.updatedTicket!,
    );
    expect(completedStep.updatedTicket).toBeNull();
    expect(completedStep.completedHistory?.status).toBe('completed');
  });

  it('records cancelled ticket into booking history', async () => {
    const created = await queueService.joinQueue({
      business: openBusiness,
      serviceId: openBusiness.services[0].id,
      userId: 'usr_01',
      currentActiveTicket: null,
    });

    const cancelled = await queueService.cancelQueue(created.data!);
    expect(cancelled.success).toBe(true);
    expect(cancelled.data?.status).toBe('cancelled');
    expect(cancelled.data?.ticketNumber).toBe(created.data?.ticketNumber);
  });
});
