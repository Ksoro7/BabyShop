/**
 * @file    product-detail.component.ts
 * @change  [WHATSAPP] Adaptation nouveau signature openWhatsApp + message inline - 2026-06-07
 */

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CatalogStore } from '../../store/catalog.store';
import { CartStore } from '../../store/cart.store';
import { Observable } from 'rxjs';
import { Product } from '../../../../domain/models/product.model';
import { WhatsAppUtil } from '../../../../infrastructure/utils/whatsapp.util';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { environment } from '../../../../../environments/environment';
import { LOW_STOCK_THRESHOLD } from '../../../../shared/constants/stock.constants';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  protected readonly lowStockThreshold = LOW_STOCK_THRESHOLD;

  product$!: Observable<Product | undefined>;
  selectedImage = '';
  quantity = 1;

  constructor(
    private route: ActivatedRoute,
    private catalogStore: CatalogStore,
    private cartStore: CartStore,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') as string;
    this.product$ = this.catalogStore.getProductById(id);
    this.product$.subscribe(p => {
      if (p) {
        this.selectedImage = p.imageUrl;
      }
    });
  }

  selectImage(url: string): void {
    this.selectedImage = url;
  }

  changeQuantity(delta: number): void {
    const next = this.quantity + delta;
    if (next >= 1) this.quantity = next;
  }

  addToCart(product: Product): void {
    this.cartStore.ajouterAuPanier(product, this.quantity);
    this.toast.show(`${product.name} ajouté au panier ✓`, 'success');
  }

  orderViaWhatsApp(product: Product): void {
    const total = product.price * this.quantity;
    const message = [
      `Bonjour ${environment.commercialName} 👋`,
      '',
      'Je souhaite passer une commande sur RaBiShop :',
      '',
      `- ${product.name} x${this.quantity} → ${total.toLocaleString('fr-FR')} FCFA`,
      '',
      `💰 Total : ${total.toLocaleString('fr-FR')} FCFA`,
      '',
      'Merci de confirmer ma commande 🙏',
    ].join('\n');
    WhatsAppUtil.openWhatsApp(message, environment.whatsappNumber);
  }
}
