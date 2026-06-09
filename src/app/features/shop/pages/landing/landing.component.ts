// @change [CATEGORIES] Landing dynamique depuis l'API + dropdown navigation Vêtements - 07/06/2026

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CatalogStore } from '../../store/catalog.store';
import { CartStore } from '../../store/cart.store';
import { AuthService, UtilisateurConnecte } from '../../../../core/services/auth.service';
import { CategoryApiService } from '../../../../infrastructure/api/category-api.service';
import { Category } from '../../../../domain/models/category.model';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { Product } from '../../../../domain/models/product.model';
import { WhatsAppUtil } from '../../../../infrastructure/utils/whatsapp.util';
import { environment } from '../../../../../environments/environment';
import { LOW_STOCK_THRESHOLD } from '../../../../shared/constants/stock.constants';

interface Benefit { icon: string; title: string; description: string; }

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent implements OnInit, OnDestroy {
  protected readonly lowStockThreshold = LOW_STOCK_THRESHOLD;

  featuredProducts$: Observable<Product[]>;
  cartCount$: Observable<number>;
  mobileMenuOpen = false;
  estConnecte$: Observable<boolean>;
  estAdmin$: Observable<boolean>;
  utilisateur$: Observable<UtilisateurConnecte | null>;

  /** Catégories racines issues de l'API (arborescence complète). */
  rootCategories: Category[] = [];
  /** État d'ouverture du dropdown "Vêtements" dans la navigation. */
  dropdownOpen = false;
  /** État d'ouverture du dropdown mobile pour les catégories avec enfants. */
  mobileDropdownCategoryId: string | null = null;

  private readonly destroy$ = new Subject<void>();

  benefits: Benefit[] = [
    { icon: '🚚', title: 'Livraison rapide', description: 'Livraison en 24h ou moins. Nous livrons partout où vous êtes.' },
    { icon: '📱', title: 'Commande facile', description: 'Commandez en quelques secondes grâce à notre processus simple.' },
    { icon: '💬', title: 'Support WhatsApp', description: 'Commandez directement via WhatsApp et suivez votre commande en temps réel.' },
  ];

  constructor(
    private catalogStore: CatalogStore,
    private cartStore: CartStore,
    private authService: AuthService,
    private categoryApi: CategoryApiService
  ) {
    this.featuredProducts$ = this.catalogStore.products$.pipe(
      map(products => products.slice(0, 3))
    );
    this.cartCount$ = this.cartStore.resume$.pipe(map((s: any) => s.nombreArticles));
    this.estConnecte$ = this.authService.etat$.pipe(map(s => s.estConnecte));
    this.estAdmin$ = this.authService.etat$.pipe(map(s => s.estAdmin));
    this.utilisateur$ = this.authService.etat$.pipe(map(s => s.utilisateur));
  }

  ngOnInit(): void {
    this.catalogStore.fetchProducts();
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Charge l'arborescence des catégories depuis l'API.
   */
  private loadCategories(): void {
    this.categoryApi.getTree().pipe(takeUntil(this.destroy$)).subscribe({
      next: (categories) => this.rootCategories = categories,
      error: () => this.rootCategories = []
    });
  }

  /**
   * URL d'affichage pour une catégorie : imageUrl si présente, sinon image par défaut.
   */
  categoryImage(cat: Category): string {
    return cat.imageUrl || 'assets/placeholder.png';
  }

  /**
   * Bascule l'ouverture du dropdown d'une catégorie parente en navigation mobile.
   */
  toggleMobileDropdown(categoryId: string): void {
    if (this.mobileDropdownCategoryId === categoryId) {
      this.mobileDropdownCategoryId = null;
    } else {
      this.mobileDropdownCategoryId = categoryId;
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    if (!this.mobileMenuOpen) {
      this.dropdownOpen = false;
      this.mobileDropdownCategoryId = null;
    }
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
    this.dropdownOpen = false;
    this.mobileDropdownCategoryId = null;
  }

  onWhatsAppOrder(): void {
    const message = [
      `Bonjour ${environment.commercialName} 👋`,
      '',
      'Je souhaite passer une commande sur RaBiShop :',
      '',
      'Merci de confirmer ma commande 🙏',
    ].join('\n');
    WhatsAppUtil.openWhatsApp(message, environment.whatsappNumber);
  }

  deconnexion(): void {
    this.authService.deconnexion();
  }
}
