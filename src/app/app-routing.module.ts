import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.module').then((m) => m.TabsPageModule),
  },
  {
    path: 'items/:id',
    loadChildren: () =>
      import('./pages/item-detail/item-detail.module').then((m) => m.ItemDetailPageModule),
  },
  {
    path: 'page1',
    loadChildren: () => import('./pages/page1/page1.module').then((m) => m.Page1PageModule),
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
