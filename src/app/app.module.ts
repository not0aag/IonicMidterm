import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ItemStoreService } from './services/item-store.service';
import { SettingsService } from './services/settings.service';
import { ThemeService } from './services/theme.service';

export function initializeApp(
  settings: SettingsService,
  store: ItemStoreService,
  theme: ThemeService,
): () => Promise<void> {
  return async () => {
    await settings.load();
    theme.initialize();
    await store.load();
  };
}

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, IonicModule.forRoot(), AppRoutingModule],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    {
      provide: APP_INITIALIZER,
      multi: true,
      deps: [SettingsService, ItemStoreService, ThemeService],
      useFactory: initializeApp,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
