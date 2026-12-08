import AsyncStorage from '@react-native-async-storage/async-storage';

export const storageService = {
  async getItem<T>(
    key: string,
    validator?: (value: unknown) => value is T,
  ): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw === null) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      if (validator && !validator(parsed)) {
        return null;
      }
      return parsed as T;
    } catch {
      return null;
    }
  },

  async setItem<T>(key: string, value: T): Promise<boolean> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  async removeItem(key: string): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },
};
