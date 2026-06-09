import { Component, OnInit } from '@angular/core';
import { CatalogStore } from '../../store/catalog.store';
import { CartStore } from '../../store/cart.store';
import { AuthService, UtilisateurConnecte } from '../../../../core/services/auth.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Product } from '../../../../domain/models/product.model';
import { WhatsAppUtil } from '../../../../infrastructure/utils/whatsapp.util';

interface CategoryCard { name: string; image: string; slug: string; }
interface Benefit { icon: string; title: string; description: string; }

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent implements OnInit {
  featuredProducts$: Observable<Product[]>;
  cartCount$: Observable<number>;
  mobileMenuOpen = false;
  estConnecte$: Observable<boolean>;
  estAdmin$: Observable<boolean>;
  utilisateur$: Observable<UtilisateurConnecte | null>;

  categories: CategoryCard[] = [
    { name: 'Enfants', image: 'assets/images/product_2_1779988777351.png', slug: 'children' },
    { name: 'Femmes', image: 'assets/images/hero_woman_1779988367801.png', slug: 'women' },
    { name: 'Hommes', image: 'assets/images/product_3_1779989091091.png', slug: 'men' },
  ];

  benefits: Benefit[] = [
    { icon: '🚚', title: 'Livraison rapide', description: 'Livraison en 24h ou moins. Nous livrons partout où vous êtes.' },
    { icon: '📱', title: 'Commande facile', description: 'Commandez en quelques secondes grâce à notre processus simple.' },
    { icon: '💬', title: 'Support WhatsApp', description: 'Commandez directement via WhatsApp et suivez votre commande en temps réel.' },
  ];

  constructor(
    private catalogStore: CatalogStore,
    private cartStore: CartStore,
    private authService: AuthService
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
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  onWhatsAppOrder(): void {
    const message = WhatsAppUtil.generateOrderMessage(
      [{ product: null as any, quantity: 0, selectedSize: '', selectedColor: '' }], 0, 'TODAY' as any
    );
    WhatsAppUtil.openWhatsApp(message);
  }

  deconnexion(): void {
    this.authService.deconnexion();
  }
}
