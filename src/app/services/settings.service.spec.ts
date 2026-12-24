import { TestBed } from '@angular/core/testing';
import { MemoryStorageService } from '../testing/memory-storage';
import { SettingsService, normalizeSettings } from './settings.service';
import { STORAGE_KEYS, StorageService } from './storage.service';

describe('SettingsService', () => {
  let settings: SettingsService;
  let storage: MemoryStorageService;

  beforeEach(async () => {
    storage = new MemoryStorageService();
    TestBed.configureTestingModule({
      providers: [SettingsService, { provide: StorageService, useValue: storage }],
    });
    settings = TestBed.inject(SettingsService);
    await settings.load();
  });

  it('loads defaults and persists updates', async () => {
    expect(settings.snapshot().theme).toBe('system');
    await settings.setTheme('dark');
    await settings.setDefaultSort('name-asc');
    await settings.setViewMode('grid');

    const raw = await storage.get(STORAGE_KEYS.settings);
    expect(raw).toContain('dark');

    const next = new SettingsService(storage);
    await next.load();
    expect(next.snapshot()).toEqual({
      theme: 'dark',
      defaultSort: 'name-asc',
      viewMode: 'grid',
    });
  });

  it('falls back when stored settings are invalid', async () => {
    await storage.set(STORAGE_KEYS.settings, '{bad json');
    await settings.load();
    expect(settings.snapshot().theme).toBe('system');
    expect(normalizeSettings({ theme: 'neon' }).theme).toBe('system');
  });
});
