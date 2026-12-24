import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Item } from '../../models/item.model';
import { colorFromLabel, initialsFromName } from '../../utils/initials';

@Component({
  selector: 'app-item-card',
  templateUrl: './item-card.component.html',
  styleUrls: ['./item-card.component.scss'],
  standalone: false,
})
export class ItemCardComponent {
  @Input({ required: true }) item!: Item;
  @Input() viewMode: 'list' | 'grid' = 'list';
  @Output() open = new EventEmitter<Item>();
  @Output() favorite = new EventEmitter<Item>();

  initials(name: string): string {
    return initialsFromName(name);
  }

  color(label: string): string {
    return colorFromLabel(label);
  }
}
