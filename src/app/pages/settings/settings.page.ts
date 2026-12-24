import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AlertController, ToastController } from '@ionic/angular';
import { AppSettings } from '../../models/settings.model';
import { ItemStoreService } from '../../services/item-store.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false,
})
export class SettingsPage implements OnInit {
  settings: AppSettings = {
    theme: 'system',
    defaultSort: 'updated',
    viewMode: 'list',
  };

  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly settingsService: SettingsService,
    private readonly store: ItemStoreService,
    private readonly alertCtrl: AlertController,
    private readonly toastCtrl: ToastController,
  ) {}

  ngOnInit(): void {
    this.settingsService.settings$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((settings) => {
        this.settings = settings;
      });
  }

  async onThemeChange(event: CustomEvent<{ value?: string | number | null }>): Promise<void> {
    const value = event.detail.value;
    if (value === 'light' || value === 'dark' || value === 'system') {
      await this.settingsService.setTheme(value);
    }
  }

  async onSortChange(event: CustomEvent<{ value?: string | number | null }>): Promise<void> {
    const value = event.detail.value;
    if (value === 'name-asc' || value === 'newest' || value === 'updated') {
      await this.settingsService.setDefaultSort(value);
    }
  }

  async onViewChange(event: CustomEvent<{ value?: string | number | null }>): Promise<void> {
    const value = event.detail.value;
    if (value === 'list' || value === 'grid') {
      await this.settingsService.setViewMode(value);
    }
  }

  exportData(): void {
    const blob = new Blob([this.store.exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'item-studio-export.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async importData(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    try {
      const raw = await file.text();
      await this.store.importJson(raw);
      await this.presentToast('Collection imported');
    } catch {
      await this.presentToast('Could not import that file');
    } finally {
      input.value = '';
    }
  }

  async confirmReset(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Reset sample data?',
      message: 'This replaces your current collection with the original sample items.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Reset',
          role: 'destructive',
          handler: () => {
            void this.store.resetToSeed().then(() => this.presentToast('Sample data restored'));
          },
        },
      ],
    });
    await alert.present();
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastCtrl.create({ message, duration: 1800 });
    await toast.present();
  }
}
