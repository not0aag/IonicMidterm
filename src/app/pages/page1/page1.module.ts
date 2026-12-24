import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { Page1PageRoutingModule } from './page1-routing.module';
import { Page1Page } from './page1.page';

@NgModule({
  imports: [CommonModule, IonicModule, Page1PageRoutingModule],
  declarations: [Page1Page],
})
export class Page1PageModule {}
