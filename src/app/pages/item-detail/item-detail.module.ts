import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ComponentsModule } from '../../components/components.module';
import { ItemDetailPageRoutingModule } from './item-detail-routing.module';
import { ItemDetailPage } from './item-detail.page';

@NgModule({
  imports: [IonicModule, CommonModule, FormsModule, ComponentsModule, ItemDetailPageRoutingModule],
  declarations: [ItemDetailPage],
})
export class ItemDetailPageModule {}
