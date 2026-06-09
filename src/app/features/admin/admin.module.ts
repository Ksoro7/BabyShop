import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../shared/shared.module';
import { AdminLayoutComponent } from '../../core/layouts/admin-layout/admin-layout.component';

import { AdminRoutingModule } from './admin-routing.module';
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
import { CategorySelectModalComponent } from './pages/category-select-modal/category-select-modal.component';

@NgModule({
  declarations: [
    AdminLayoutComponent,
    DashboardComponent,
    ProductListComponent,
    ProductFormComponent,
    OrderListComponent,
    OrderDetailComponent,
    InventoryComponent,
    PromotionsComponent,
    MediaComponent,
    CartListComponent,
    CartDetailComponent,
    CategorySelectModalComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    AdminRoutingModule
  ]
})
export class AdminModule { }
