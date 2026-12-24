import { Injectable } from '@angular/core';
import { Item } from './models/item.model';
import { ItemStoreService } from './services/item-store.service';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  constructor(private readonly store: ItemStoreService) {}

  getData(): Item[] {
    return this.store.snapshot();
  }
}
