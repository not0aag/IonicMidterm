import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Share } from '@capacitor/share';
import {
  AlertController,
  ModalController,
  ToastController,
} from '@ionic/angular';
import { Item, ItemDraft, Note } from '../../models/item.model';
import { ItemFormModalComponent } from '../../components/item-form-modal/item-form-modal.component';
import { HapticsService } from '../../services/haptics.service';
import { ItemStoreService } from '../../services/item-store.service';
import { colorFromLabel, initialsFromName } from '../../utils/initials';
import { validateNoteBody } from '../../utils/validation';

@Component({
  selector: 'app-item-detail',
  templateUrl: './item-detail.page.html',
  styleUrls: ['./item-detail.page.scss'],
  standalone: false,
})
export class ItemDetailPage implements OnInit {
  item: Item | undefined;
  missing = false;
  noteDraft = '';
  editingNoteId: string | null = null;
  editingNoteBody = '';
  noteError: string | null = null;

  private readonly destroyRef = inject(DestroyRef);
  private itemId = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly store: ItemStoreService,
    private readonly modalCtrl: ModalController,
    private readonly alertCtrl: AlertController,
    private readonly toastCtrl: ToastController,
    private readonly haptics: HapticsService,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.itemId = params.get('id') ?? '';
      this.refreshItem();
    });
    this.store.items$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.refreshItem();
    });
  }

  initials(name: string): string {
    return initialsFromName(name);
  }

  color(label: string): string {
    return colorFromLabel(label);
  }

  async toggleFavorite(): Promise<void> {
    if (!this.item) {
      return;
    }
    await this.haptics.impact();
    await this.store.toggleFavorite(this.item.id);
  }

  async openEdit(): Promise<void> {
    if (!this.item) {
      return;
    }
    const modal = await this.modalCtrl.create({
      component: ItemFormModalComponent,
      componentProps: { item: this.item },
    });
    await modal.present();
    const result = await modal.onDidDismiss<ItemDraft>();
    if (result.role === 'save' && result.data) {
      await this.store.update(this.item.id, result.data);
    }
  }

  async duplicate(): Promise<void> {
    if (!this.item) {
      return;
    }
    const copy = await this.store.duplicate(this.item.id);
    if (copy) {
      await this.router.navigate(['/items', copy.id]);
    }
  }

  async share(): Promise<void> {
    if (!this.item) {
      return;
    }
    const text = `${this.item.name}\n${this.item.description}`;
    try {
      await Share.share({ title: this.item.name, text, dialogTitle: 'Share item' });
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        await this.presentToast('Copied to clipboard');
      } catch {
        await this.presentToast('Sharing is unavailable');
      }
    }
  }

  async confirmDelete(): Promise<void> {
    if (!this.item) {
      return;
    }
    const current = this.item;
    const alert = await this.alertCtrl.create({
      header: 'Delete item?',
      message: `“${current.name}” will be removed from this device.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.deleteWithUndo(current);
          },
        },
      ],
    });
    await alert.present();
  }

  async addNote(): Promise<void> {
    this.noteError = validateNoteBody(this.noteDraft);
    if (this.noteError || !this.item) {
      return;
    }
    await this.store.addNote(this.item.id, this.noteDraft);
    this.noteDraft = '';
  }

  startEditNote(note: Note): void {
    this.editingNoteId = note.id;
    this.editingNoteBody = note.body;
  }

  cancelEditNote(): void {
    this.editingNoteId = null;
    this.editingNoteBody = '';
  }

  async saveNote(): Promise<void> {
    if (!this.item || !this.editingNoteId) {
      return;
    }
    const error = validateNoteBody(this.editingNoteBody);
    if (error) {
      this.noteError = error;
      return;
    }
    await this.store.updateNote(this.item.id, this.editingNoteId, this.editingNoteBody);
    this.cancelEditNote();
  }

  async deleteNote(note: Note): Promise<void> {
    if (!this.item) {
      return;
    }
    await this.store.deleteNote(this.item.id, note.id);
  }

  goBack(): void {
    void this.router.navigate(['/tabs/items']);
  }

  private refreshItem(): void {
    if (!this.itemId) {
      this.item = undefined;
      this.missing = true;
      return;
    }
    this.item = this.store.getById(this.itemId);
    this.missing = this.store.isReady() && !this.item;
  }

  private async deleteWithUndo(item: Item): Promise<void> {
    const removed = await this.store.remove(item.id);
    if (!removed) {
      return;
    }
    await this.router.navigate(['/tabs/items']);
    const toast = await this.toastCtrl.create({
      message: `${removed.name} deleted`,
      duration: 4000,
      buttons: [
        {
          text: 'Undo',
          handler: () => {
            void this.store.restore(removed).then(() => this.router.navigate(['/items', removed.id]));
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
