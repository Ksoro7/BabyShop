import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from '../../core/layouts/admin-layout/admin-layout.component';
import { AdminGuard } from '../../core/guards/admin.guard';

import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProductListComponent } from './pages/product-list/product-list.component';
import { ProductFormComponent } from './pages/product-form/product-form.component';
import { OrderListComponent } from './pages/order-list/order-list.component';
import { OrderDetailComponent } from './pages/order-detail/order-detail.component';
import { InventoryComponent } from './pages/inventory/inventory.component';
import { PromotionsComponent } from './pages/promotions/promotions.component';
import { MediaComponent } from './pages/media/media.component';
import { CartListComponent } from './pages/cart-list/cart-list.component';
import { CartDetailComponent } from './pages/cart-detail/cart-detail.component';

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AdminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'products', component: ProductListComponent },
      { path: 'products/new', component: ProductFormComponent },
      { path: 'products/:id/edit', component: ProductFormComponent },
      { path: 'orders', component: OrderListComponent },
      { path: 'orders/:id', component: OrderDetailComponent },
      { path: 'inventory', component: InventoryComponent },
      { path: 'promotions', component: PromotionsComponent },
      { path: 'media', component: MediaComponent },
      { path: 'paniers', component: CartListComponent },
      { path: 'paniers/:id', component: CartDetailComponent },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
