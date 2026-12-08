import { MOCK_BUSINESSES } from '../data/mockData';
import { Business } from '../types/domain';
import { BusinessFilterParams, IBusinessService } from './contracts';

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export const businessService: IBusinessService = {
  async getBusinesses(): Promise<Business[]> {
    return MOCK_BUSINESSES;
  },

  async getRecommendedBusinesses(): Promise<Business[]> {
    return [...MOCK_BUSINESSES].sort((a, b) => {
      if (a.availabilityStatus === 'Closed' && b.availabilityStatus !== 'Closed') {
        return 1;
      }
      if (a.availabilityStatus !== 'Closed' && b.availabilityStatus === 'Closed') {
        return -1;
      }
      return a.estimatedWaitMinutes - b.estimatedWaitMinutes;
    });
  },

  async getBusinessById(businessId: string): Promise<Business | null> {
    return MOCK_BUSINESSES.find(item => item.id === businessId) ?? null;
  },

  async filterBusinesses(params: BusinessFilterParams): Promise<Business[]> {
    const query = normalize(params.query ?? '');
    const category = params.category ?? 'All';
    const availability = params.availability ?? 'All';
    const sortBy = params.sortBy ?? 'recommended';

    const filtered = MOCK_BUSINESSES.filter(business => {
      if (category !== 'All' && business.category !== category) {
        return false;
      }
      if (
        availability !== 'All' &&
        business.availabilityStatus !== availability
      ) {
        return false;
      }
      if (query.length > 0) {
        const matchesName = normalize(business.name).includes(query);
        const matchesCategory = normalize(business.category).includes(query);
        const matchesService = business.services.some(srv =>
          normalize(srv.name).includes(query),
        );
        return matchesName || matchesCategory || matchesService;
      }
      return true;
    });

    if (sortBy === 'waitTime') {
      return [...filtered].sort((a, b) => {
        if (a.availabilityStatus === 'Closed' && b.availabilityStatus !== 'Closed') {
          return 1;
        }
        if (a.availabilityStatus !== 'Closed' && b.availabilityStatus === 'Closed') {
          return -1;
        }
        return a.estimatedWaitMinutes - b.estimatedWaitMinutes;
      });
    }

    if (sortBy === 'queueLength') {
      return [...filtered].sort((a, b) => {
        if (a.availabilityStatus === 'Closed' && b.availabilityStatus !== 'Closed') {
          return 1;
        }
        if (a.availabilityStatus !== 'Closed' && b.availabilityStatus === 'Closed') {
          return -1;
        }
        return a.currentQueueLength - b.currentQueueLength;
      });
    }

    return filtered;
  },
};
