import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { EmptyStateComponent } from './empty-state/empty-state.component';
import { ItemCardComponent } from './item-card/item-card.component';
import { ItemCollectionComponent } from './item-collection/item-collection.component';
import { ItemFormModalComponent } from './item-form-modal/item-form-modal.component';
import { ItemLoaderComponent } from './item-loader/item-loader.component';

@NgModule({
  declarations: [
    EmptyStateComponent,
    ItemCardComponent,
    ItemCollectionComponent,
    ItemFormModalComponent,
    ItemLoaderComponent,
  ],
  imports: [CommonModule, FormsModule, IonicModule],
  exports: [
    EmptyStateComponent,
    ItemCardComponent,
    ItemCollectionComponent,
    ItemFormModalComponent,
    ItemLoaderComponent,
  ],
})
export class ComponentsModule {}
