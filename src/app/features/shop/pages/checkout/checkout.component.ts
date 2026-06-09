/**
 * @file    checkout.component.ts
 * @change  [WHATSAPP] Ajout commander() + buildWhatsAppMessage() + overlay bloquant - 2026-06-07
 * @change  [WELCOME-DISCOUNT] Rappel du code de bienvenue dans le checkout - 2026-06-08
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CartStore, ArticlePanier, EtatPanier } from '../../store/cart.store';
import { AuthService } from '../../../../core/services/auth.service';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { environment } from '../../../../../environments/environment';
import { WhatsAppUtil } from '../../../../infrastructure/utils/whatsapp.util';
import { ToastService } from '../../../../shared/components/toast/toast.service';

/** Structure de la réponse de POST /api/orders. */
interface OrderResponse {
  id: string;
  totalAmount: number;
  discountApplied: number;
  status: string;
  items: Array<{
    product: { id: string; name: string; price: number };
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  user: { firstName: string; lastName: string; email: string; phone: string };
  createdAt: string;
}

/** Structure de la réponse de GET /api/user/discount. */
interface UserDiscountResponse {
  discountCode: string | null;
  percentage: number | null;
  validUntil: string | null;
  isUsed: boolean;
}

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  articles$: Observable<ArticlePanier[]>;
  resume$: Observable<{ sousTotal: number; remise: number; fraisLivraison: number; total: number; nombreArticles: number }>;
  etat$: Observable<EtatPanier>;
  cartCount$: Observable<number>;
  clientName = '';
  clientEmail = '';

  codePromo = '';
  messagePromo = '';
  erreurPromo = false;
  chargementPromo = false;

  /** Overlay bloquant affiché pendant l'appel API. */
  isLoading = false;
  overlayMessage = '';

  /** Code de bienvenue chargé silencieusement au init. */
  welcomeDiscount: UserDiscountResponse | null = null;

  private readonly apiUrl = `${environment.apiBaseUrl}/orders`;
  private readonly discountApiUrl = `${environment.apiBaseUrl}/user/discount`;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private cartStore: CartStore,
    private authService: AuthService,
    private http: HttpClient,
    private toast: ToastService
  ) {
    this.articles$ = this.cartStore.articles$;
    this.resume$ = this.cartStore.resume$;
    this.etat$ = this.cartStore.etat$;
    this.cartCount$ = this.cartStore.resume$.pipe(map(s => s.nombreArticles));

    const user = this.authService.utilisateur;
    if (user) {
      this.clientName = user.nom;
      this.clientEmail = user.email;
    }
    this.authService.etat$.pipe(takeUntil(this.destroy$)).subscribe(s => {
      if (s.utilisateur) {
        this.clientName = s.utilisateur.nom;
        this.clientEmail = s.utilisateur.email;
      }
    });
  }

  ngOnInit(): void {
    this.loadWelcomeDiscount();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  mettreAJourQuantite(produitId: string, quantite: number): void {
    this.cartStore.mettreAJourQuantite(produitId, quantite);
  }

  supprimerArticle(produitId: string): void {
    this.cartStore.supprimerArticle(produitId);
  }

  definirLivraison(option: string): void {
    this.cartStore.definirOptionLivraison(option as any);
  }

  /**
   * Applique le code promo saisi.
   * Supprime la race condition setTimeout — basé sur
   * la réponse réelle de l'API via subscribe.
   * Affiche ✅ si valide, ❌ + message si invalide,
   * ❌ Service indisponible si erreur réseau.
   *
   * @change [WELCOME-DISCOUNT] Suppression setTimeout race condition - 2026-06-08
   */
  appliquerPromo(): void {
    if (!this.codePromo.trim()) return;
    this.chargementPromo = true;
    this.messagePromo = '';
    this.erreurPromo = false;

    this.cartStore.appliquerCodePromo(this.codePromo.trim())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.chargementPromo = false;
          if (res.valide) {
            this.messagePromo = '✅ Code promo appliqué !';
            this.erreurPromo = false;
          } else {
            this.messagePromo = '❌ ' + res.message;
            this.erreurPromo = true;
          }
        },
        error: () => {
          this.chargementPromo = false;
          this.messagePromo = '❌ Service indisponible';
          this.erreurPromo = true;
        }
      });
  }

  supprimerPromo(): void {
    this.cartStore.supprimerCodePromo();
    this.codePromo = '';
    this.messagePromo = '';
  }

  /**
   * Applique un code promo directement (pour le rappel du code de bienvenue).
   * @change [WELCOME-DISCOUNT] Surcharge rapide pour le bouton Appliquer du rappel - 2026-06-08
   */
  appliquerCode(code: string): void {
    this.codePromo = code;
    this.appliquerPromo();
  }

  /**
   * Charge silencieusement le code de bienvenue.
   * Affiché uniquement si non encore utilisé.
   * Échec silencieux — ne bloque pas le checkout.
   * @change [WELCOME-DISCOUNT] Load du code de bienvenue - 2026-06-08
   */
  private loadWelcomeDiscount(): void {
    if (!this.authService.estConnecte) return;

    this.http.get<UserDiscountResponse>(this.discountApiUrl)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res.discountCode && !res.isUsed) {
            this.welcomeDiscount = res;
          }
        },
        error: () => {
          // Échec silencieux — rien n'est affiché
        }
      });
  }

  /**
   * Valide la commande et redirige vers WhatsApp.
   *
   * Flux :
   * 1. Vérifie que le panier n'est pas vide
   * 2. Active l'overlay bloquant (isLoading = true)
   * 3. Appelle POST /api/orders avec les items du panier
   * 4. Si succès : construit le message WhatsApp avec les
   *    données de la commande retournée par l'API
   *    puis redirige via window.location.href
   * 5. Si échec : désactive l'overlay + affiche toast d'erreur
   *    Aucune redirection
   */
  commander(): void {
    const payload = this.cartStore.getOrderPayload();
    if (!payload.productQuantities || Object.keys(payload.productQuantities).length === 0) {
      this.toast.show('Votre panier est vide', 'error');
      return;
    }

    this.isLoading = true;
    this.overlayMessage = 'Création de votre commande...';

    this.http.post<OrderResponse>(this.apiUrl, payload).subscribe({
      next: (order) => {
        this.overlayMessage = 'Redirection vers WhatsApp...';
        const waUrl = this.buildWhatsAppMessage(order);
        window.location.href = waUrl;
        this.cartStore.vider();
      },
      error: (err) => {
        this.isLoading = false;
        const msg = err.error?.message || err.message || 'Erreur lors de la création de la commande';
        this.toast.show(msg, 'error');
      }
    });
  }

  /**
   * Construit l'URL WhatsApp complète avec le message pré-rempli.
   * Le message s'adresse au commercial (environment.commercialName)
   * et reprend les informations de la commande confirmée par l'API.
   * Le message est encodé via encodeURIComponent().
   */
  private buildWhatsAppMessage(order: OrderResponse): string {
    const orderRef = order.id.substring(0, 8).toUpperCase();

    const lines: string[] = [
      `Bonjour ${environment.commercialName} 👋`,
      '',
      'Je souhaite passer une commande sur RaBiShop :',
      '',
      `🛒 Commande #${orderRef}`,
      '',
    ];

    for (const item of order.items) {
      const totalLigne = item.unitPrice * item.quantity;
      lines.push(`- ${item.product.name} x${item.quantity} → ${totalLigne.toLocaleString('fr-FR')} FCFA`);
    }

    if (order.discountApplied > 0) {
      lines.push('');
      lines.push(`Remise : -${order.discountApplied.toLocaleString('fr-FR')} FCFA`);
    }

    lines.push('');
    lines.push(`💰 Total : ${order.totalAmount.toLocaleString('fr-FR')} FCFA`);
    lines.push('');
    lines.push('Merci de confirmer ma commande 🙏');

    const message = lines.join('\n');
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${environment.whatsappNumber}?text=${encoded}`;
  }
}
