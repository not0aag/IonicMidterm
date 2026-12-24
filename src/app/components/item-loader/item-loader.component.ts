import { Component, EventEmitter, Output } from '@angular/core';
import { DataService } from '../../data.service';
import { Item } from '../../models/item.model';
import { ItemStoreService } from '../../services/item-store.service';

@Component({
  selector: 'app-item-loader',
  templateUrl: './item-loader.component.html',
  styleUrls: ['./item-loader.component.scss'],
  standalone: false,
})
export class ItemLoaderComponent {
  @Output() dataEvent = new EventEmitter<Item[]>();

  refreshing = false;

  constructor(
    private readonly dataService: DataService,
    private readonly store: ItemStoreService,
  ) {}

  async getData(): Promise<void> {
    this.refreshing = true;
    try {
      await this.store.reload();
      this.dataEvent.emit(this.dataService.getData());
    } finally {
      this.refreshing = false;
    }
  }
}
