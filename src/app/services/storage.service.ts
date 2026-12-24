import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export const STORAGE_KEYS = {
  schemaVersion: 'item-studio.schema-version',
  items: 'item-studio.items',
  settings: 'item-studio.settings',
} as const;

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  async get(key: string): Promise<string | null> {
    try {
      const result = await Preferences.get({ key });
      if (result.value !== null) {
        return result.value;
      }
    } catch {
      // Fall through to localStorage when Preferences is unavailable.
    }
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  async set(key: string, value: string): Promise<void> {
    try {
      await Preferences.set({ key, value });
    } catch {
      // Preferences may be unavailable in some test or browser contexts.
    }
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore quota or privacy-mode failures after the Preferences write.
    }
  }

  async remove(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch {
      // Ignore Preferences failures and still clear the fallback.
    }
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage access failures.
    }
  }
}
