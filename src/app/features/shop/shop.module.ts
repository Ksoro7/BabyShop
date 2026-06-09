import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../../shared/shared.module';

import { ShopRoutingModule } from './shop-routing.module';
import { LandingComponent } from './pages/landing/landing.component';
import { CatalogComponent } from './pages/catalog/catalog.component';
import { ProductDetailComponent } from './pages/product-detail/product-detail.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { AboutComponent } from './pages/about/about.component';
import { PrivacyComponent } from './pages/privacy/privacy.component';
import { TermsComponent } from './pages/terms/terms.component';
import { ContactComponent } from './pages/contact/contact.component';
import { FaqComponent } from './pages/faq/faq.component';
import { ShippingComponent } from './pages/shipping/shipping.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { MonCompteComponent } from './pages/mon-compte/mon-compte.component';

@NgModule({
  declarations: [
    LandingComponent,
    CatalogComponent,
    ProductDetailComponent,
    CheckoutComponent,
    AboutComponent,
    PrivacyComponent,
    TermsComponent,
    ContactComponent,
    FaqComponent,
    ShippingComponent,
    NotFoundComponent,
    MonCompteComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    ShopRoutingModule
  ]
})
export class ShopModule { }
