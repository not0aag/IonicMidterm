import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { SettingsService } from '../../services/settings.service';
import { StorageService } from '../../services/storage.service';
import { ThemeService } from '../../services/theme.service';
import { MemoryStorageService } from '../../testing/memory-storage';
import { ItemStoreService } from '../../services/item-store.service';
import { SettingsPage } from './settings.page';

describe('SettingsPage', () => {
  let fixture: ComponentFixture<SettingsPage>;
  let settings: SettingsService;
  let theme: ThemeService;

  beforeEach(async () => {
    document.body.classList.remove('dark');
    await TestBed.configureTestingModule({
      declarations: [SettingsPage],
      imports: [IonicModule.forRoot()],
      providers: [{ provide: StorageService, useClass: MemoryStorageService }],
    }).compileComponents();

    settings = TestBed.inject(SettingsService);
    theme = TestBed.inject(ThemeService);
    await settings.load();
    await TestBed.inject(ItemStoreService).load();
    theme.initialize();

    fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
  });

  it('toggles the theme to dark', async () => {
    await fixture.componentInstance.onThemeChange(
      new CustomEvent('ionChange', { detail: { value: 'dark' } }),
    );
    fixture.detectChanges();
    expect(settings.snapshot().theme).toBe('dark');
    expect(document.body.classList.contains('dark')).toBeTrue();
  });
});
