import { Component, DestroyRef, Input, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  ActionSheetController,
  AlertController,
  ModalController,
  RefresherCustomEvent,
  ToastController,
} from '@ionic/angular';
import { combineLatest } from 'rxjs';
import { Item, ItemDraft } from '../../models/item.model';
import { SortOption, ViewMode } from '../../models/settings.model';
import { HapticsService } from '../../services/haptics.service';
import { ItemStoreService } from '../../services/item-store.service';
import { SettingsService } from '../../services/settings.service';
import { queryItems, uniqueCategories, uniqueTags } from '../../utils/item-query';
import { ItemFormModalComponent } from '../item-form-modal/item-form-modal.component';

@Component({
  selector: 'app-item-collection',
  templateUrl: './item-collection.component.html',
  styleUrls: ['./item-collection.component.scss'],
  standalone: false,
})
export class ItemCollectionComponent implements OnInit {
  @Input() favoritesOnly = false;
  @Input() heading = 'Items';
  @Input() showComposer = false;

  items: Item[] = [];
  visibleItems: Item[] = [];
  ready = false;
  search = '';
  category: string | null = null;
  tag: string | null = null;
  sort: SortOption = 'updated';
  viewMode: ViewMode = 'list';
  userMessage = '';
  categories: string[] = [];
  tags: string[] = [];

  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly store: ItemStoreService,
    private readonly settings: SettingsService,
    private readonly router: Router,
    private readonly modalCtrl: ModalController,
    private readonly alertCtrl: AlertController,
    private readonly toastCtrl: ToastController,
    private readonly actionSheetCtrl: ActionSheetController,
    private readonly haptics: HapticsService,
  ) {}

  ngOnInit(): void {
    combineLatest([this.store.items$, this.store.ready$, this.settings.settings$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([items, ready, settings]) => {
        this.items = items;
        this.ready = ready;
        this.sort = settings.defaultSort;
        this.viewMode = settings.viewMode;
        this.categories = uniqueCategories(items);
        this.tags = uniqueTags(items);
        this.applyQuery();
      });
  }

  onSearch(value: string | null | undefined): void {
    this.search = value ?? '';
    this.applyQuery();
  }

  setCategory(category: string | null): void {
    this.category = this.category === category ? null : category;
    this.applyQuery();
  }

  setTag(tag: string | null): void {
    this.tag = this.tag === tag ? null : tag;
    this.applyQuery();
  }

  async openSort(): Promise<void> {
    const sheet = await this.actionSheetCtrl.create({
      header: 'Sort items',
      buttons: [
        {
          text: this.sort === 'name-asc' ? 'Name A–Z  ✓' : 'Name A–Z',
          handler: () => void this.setSort('name-asc'),
        },
        {
          text: this.sort === 'newest' ? 'Newest  ✓' : 'Newest',
          handler: () => void this.setSort('newest'),
        },
        {
          text: this.sort === 'updated' ? 'Recently updated  ✓' : 'Recently updated',
          handler: () => void this.setSort('updated'),
        },
        { text: 'Cancel', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  async setSort(sort: SortOption): Promise<void> {
    this.sort = sort;
    await this.settings.setDefaultSort(sort);
    this.applyQuery();
  }

  async toggleView(): Promise<void> {
    const next: ViewMode = this.viewMode === 'list' ? 'grid' : 'list';
    this.viewMode = next;
    await this.settings.setViewMode(next);
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    await this.store.reload();
    event.target.complete();
  }

  onLoaderData(items: Item[]): void {
    this.items = items;
    this.applyQuery();
  }

  openItem(item: Item): void {
    const message = this.userMessage.trim();
    if (message) {
      void this.store.addNote(item.id, message).then(() => {
        this.userMessage = '';
        void this.router.navigate(['/items', item.id]);
      });
      return;
    }
    void this.router.navigate(['/items', item.id]);
  }

  async toggleFavorite(item: Item): Promise<void> {
    await this.haptics.impact();
    await this.store.toggleFavorite(item.id);
  }

  async openCreate(): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: ItemFormModalComponent,
    });
    await modal.present();
    const result = await modal.onDidDismiss<ItemDraft>();
    if (result.role === 'save' && result.data) {
      await this.store.create(result.data);
      await this.presentToast('Item added');
    }
  }

  async confirmDelete(item: Item): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Delete item?',
      message: `“${item.name}” will be removed from this device.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.deleteWithUndo(item);
          },
        },
      ],
    });
    await alert.present();
  }

  trackById(_index: number, item: Item): string {
    return item.id;
  }

  get emptyTitle(): string {
    if (this.favoritesOnly) {
      return 'No favorites yet';
    }
    if (this.search || this.category || this.tag) {
      return 'No matching items';
    }
    return 'Your collection is empty';
  }

  get emptyMessage(): string {
    if (this.favoritesOnly) {
      return 'Star an item to keep it close at hand.';
    }
    if (this.search || this.category || this.tag) {
      return 'Try a different search, category, or tag.';
    }
    return 'Add your first item to start collecting notes and details.';
  }

  private applyQuery(): void {
    this.visibleItems = queryItems(this.items, {
      search: this.search,
      category: this.category,
      tag: this.tag,
      favoritesOnly: this.favoritesOnly,
      sort: this.sort,
    });
  }

  private async deleteWithUndo(item: Item): Promise<void> {
    const removed = await this.store.remove(item.id);
    if (!removed) {
      return;
    }
    await this.haptics.impact();
    const toast = await this.toastCtrl.create({
      message: `${removed.name} deleted`,
      duration: 4000,
      buttons: [
        {
          text: 'Undo',
          handler: () => {
            void this.store.restore(removed);
          },
        },
      ],
    });
    await toast.present();
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastCtrl.create({ message, duration: 1800 });
    await toast.present();
  }
}
