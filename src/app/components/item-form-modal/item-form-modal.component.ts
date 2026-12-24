import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Item, ItemDraft } from '../../models/item.model';
import { parseTags, validateDraft, DraftErrors } from '../../utils/validation';

@Component({
  selector: 'app-item-form-modal',
  templateUrl: './item-form-modal.component.html',
  styleUrls: ['./item-form-modal.component.scss'],
  standalone: false,
})
export class ItemFormModalComponent implements OnInit {
  @Input() item?: Item;

  name = '';
  description = '';
  category = '';
  tagsText = '';
  imageUrl = '';
  submitted = false;
  errors: DraftErrors = {};

  constructor(private readonly modalCtrl: ModalController) {}

  get title(): string {
    return this.item ? 'Edit item' : 'Add item';
  }

  ngOnInit(): void {
    if (!this.item) {
      return;
    }
    this.name = this.item.name;
    this.description = this.item.description;
    this.category = this.item.category ?? '';
    this.tagsText = this.item.tags.join(', ');
    this.imageUrl = this.item.imageUrl ?? '';
  }

  draft(): ItemDraft {
    return {
      name: this.name,
      description: this.description,
      category: this.category,
      tags: parseTags(this.tagsText),
      imageUrl: this.imageUrl,
    };
  }

  cancel(): void {
    void this.modalCtrl.dismiss(undefined, 'cancel');
  }

  save(): void {
    this.submitted = true;
    this.errors = validateDraft(this.draft());
    if (Object.keys(this.errors).length > 0) {
      return;
    }
    void this.modalCtrl.dismiss(this.draft(), 'save');
  }
}
