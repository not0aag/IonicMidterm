import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ComponentsModule } from '../../components/components.module';
import { FavoritesPageRoutingModule } from './favorites-routing.module';
import { FavoritesPage } from './favorites.page';

@NgModule({
  imports: [IonicModule, CommonModule, FormsModule, ComponentsModule, FavoritesPageRoutingModule],
  declarations: [FavoritesPage],
})
export class FavoritesPageModule {}
