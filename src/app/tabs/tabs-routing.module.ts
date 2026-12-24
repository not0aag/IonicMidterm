import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'items',
        loadChildren: () => import('../pages/items/items.module').then((m) => m.ItemsPageModule),
      },
      {
        path: 'favorites',
        loadChildren: () =>
          import('../pages/favorites/favorites.module').then((m) => m.FavoritesPageModule),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('../pages/settings/settings.module').then((m) => m.SettingsPageModule),
      },
      {
        path: 'tab1',
        redirectTo: '/tabs/items',
        pathMatch: 'full',
      },
      {
        path: '',
        redirectTo: '/tabs/items',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/items',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class TabsPageRoutingModule {}
