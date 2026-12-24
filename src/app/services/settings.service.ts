import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  SortOption,
  ThemePreference,
  ViewMode,
} from '../models/settings.model';
import { STORAGE_KEYS, StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly settingsSubject = new BehaviorSubject<AppSettings>({ ...DEFAULT_SETTINGS });
  readonly settings$: Observable<AppSettings> = this.settingsSubject.asObservable();

  constructor(private readonly storage: StorageService) {}

  snapshot(): AppSettings {
    return this.settingsSubject.value;
  }

  async load(): Promise<void> {
    const raw = await this.storage.get(STORAGE_KEYS.settings);
    if (!raw) {
      this.settingsSubject.next({ ...DEFAULT_SETTINGS });
      return;
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      this.settingsSubject.next(normalizeSettings(parsed));
    } catch {
      this.settingsSubject.next({ ...DEFAULT_SETTINGS });
    }
  }

  async update(patch: Partial<AppSettings>): Promise<AppSettings> {
    const next = normalizeSettings({ ...this.settingsSubject.value, ...patch });
    this.settingsSubject.next(next);
    await this.storage.set(STORAGE_KEYS.settings, JSON.stringify(next));
    return next;
  }

  setTheme(theme: ThemePreference): Promise<AppSettings> {
    return this.update({ theme });
  }

  setDefaultSort(defaultSort: SortOption): Promise<AppSettings> {
    return this.update({ defaultSort });
  }

  setViewMode(viewMode: ViewMode): Promise<AppSettings> {
    return this.update({ viewMode });
  }
}

export function normalizeSettings(value: unknown): AppSettings {
  if (typeof value !== 'object' || value === null) {
    return { ...DEFAULT_SETTINGS };
  }
  const candidate = value as Record<string, unknown>;
  return {
    theme: isTheme(candidate['theme']) ? candidate['theme'] : DEFAULT_SETTINGS.theme,
    defaultSort: isSort(candidate['defaultSort'])
      ? candidate['defaultSort']
      : DEFAULT_SETTINGS.defaultSort,
    viewMode: isViewMode(candidate['viewMode']) ? candidate['viewMode'] : DEFAULT_SETTINGS.viewMode,
  };
}

function isTheme(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

function isSort(value: unknown): value is SortOption {
  return value === 'name-asc' || value === 'newest' || value === 'updated';
}

function isViewMode(value: unknown): value is ViewMode {
  return value === 'list' || value === 'grid';
}
