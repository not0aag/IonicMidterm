import { TestBed } from '@angular/core/testing';
import { MemoryStorageService } from '../testing/memory-storage';
import { SettingsService } from './settings.service';
import { StorageService } from './storage.service';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let theme: ThemeService;
  let settings: SettingsService;

  beforeEach(async () => {
    document.body.classList.remove('dark');
    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        SettingsService,
        { provide: StorageService, useClass: MemoryStorageService },
      ],
    });
    settings = TestBed.inject(SettingsService);
    theme = TestBed.inject(ThemeService);
    await settings.load();
    theme.initialize();
  });

  it('applies light and dark classes', async () => {
    theme.apply('dark');
    expect(document.body.classList.contains('dark')).toBeTrue();

    theme.apply('light');
    expect(document.body.classList.contains('dark')).toBeFalse();

    await settings.setTheme('dark');
    expect(document.body.classList.contains('dark')).toBeTrue();
  });
});
