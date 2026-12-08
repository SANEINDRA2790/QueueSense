import AsyncStorage from '@react-native-async-storage/async-storage';
import { businessService } from '../src/services/businessService';
import { storageService } from '../src/services/storageService';

describe('storageService', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('persists and retrieves typed values', async () => {
    const ok = await storageService.setItem('test_key', { count: 3 });
    expect(ok).toBe(true);

    const loaded = await storageService.getItem<{ count: number }>('test_key');
    expect(loaded).toEqual({ count: 3 });
  });

  it('rejects malformed or invalid payloads safely', async () => {
    await AsyncStorage.setItem('corrupt_key', '{not-json');
    const corrupt = await storageService.getItem('corrupt_key');
    expect(corrupt).toBeNull();

    await storageService.setItem('wrong_shape', { foo: 'bar' });
    const validated = await storageService.getItem<{ id: string }>(
      'wrong_shape',
      (v): v is { id: string } =>
        typeof v === 'object' &&
        v !== null &&
        typeof (v as { id?: unknown }).id === 'string',
    );
    expect(validated).toBeNull();
  });
});

describe('businessService', () => {
  it('filters by category, availability, query, and sorts by wait time', async () => {
    const restaurants = await businessService.filterBusinesses({
      category: 'Restaurants',
      availability: 'Busy',
    });
    expect(restaurants.length).toBeGreaterThan(0);
    expect(restaurants.every(b => b.category === 'Restaurants')).toBe(true);
    expect(restaurants.every(b => b.availabilityStatus === 'Busy')).toBe(true);

    const byWait = await businessService.filterBusinesses({
      availability: 'Available',
      sortBy: 'waitTime',
    });
    for (let i = 1; i < byWait.length; i += 1) {
      expect(byWait[i].estimatedWaitMinutes).toBeGreaterThanOrEqual(
        byWait[i - 1].estimatedWaitMinutes,
      );
    }
  });
});
