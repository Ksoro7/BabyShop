import { Component } from '@angular/core';
import { CartStore, ArticlePanier, EtatPanier } from '../../store/cart.store';
import { AuthService } from '../../../../core/services/auth.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../../../environments/environment';
import { WhatsAppUtil } from '../../../../infrastructure/utils/whatsapp.util';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent {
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

  private readonly apiUrl = `${environment.apiBaseUrl}/orders`;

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
    this.authService.etat$.subscribe(s => {
      if (s.utilisateur) {
        this.clientName = s.utilisateur.nom;
        this.clientEmail = s.utilisateur.email;
      }
    });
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

  appliquerPromo(): void {
    if (!this.codePromo.trim()) return;
    this.chargementPromo = true;
    this.messagePromo = '';
    this.erreurPromo = false;
    this.cartStore.appliquerCodePromo(this.codePromo.trim());
    setTimeout(() => {
      this.chargementPromo = false;
      const etat = this.cartStore['_etat'].getValue();
      if (etat.codePromo === this.codePromo.trim().toUpperCase()) {
        this.messagePromo = 'Code promo appliqué !';
        this.erreurPromo = false;
      } else {
        this.messagePromo = 'Code promo invalide.';
        this.erreurPromo = true;
      }
    }, 1500);
  }

  supprimerPromo(): void {
    this.cartStore.supprimerCodePromo();
    this.codePromo = '';
    this.messagePromo = '';
  }

  envoyerViaWhatsApp(): void {
    const etat = this.cartStore['_etat'].getValue();
    const sousTotal = etat.articles.reduce((s, a) => s + a.produit.price * a.quantite, 0);
    const fraisLivraison = 2000;
    const remise = etat.montantRemise;
    const total = Math.max(0, sousTotal - remise + fraisLivraison);

    const items = etat.articles.map(a => ({
      productName: a.produit.name,
      quantity: a.quantite,
      unitPrice: a.produit.price
    }));

    const message = WhatsAppUtil.generateOrderMessageWithClient(
      items, total, this.clientName, this.clientEmail
    );
    WhatsAppUtil.openWhatsApp(message);
    this.cartStore.vider();
  }

  envoyerViaEmail(): void {
    const etat = this.cartStore['_etat'].getValue();
    const sousTotal = etat.articles.reduce((s, a) => s + a.produit.price * a.quantite, 0);
    const fraisLivraison = 2000;
    const remise = etat.montantRemise;
    const total = Math.max(0, sousTotal - remise + fraisLivraison);

    const body = {
      clientName: this.clientName,
      clientEmail: this.clientEmail,
      items: etat.articles.map(a => ({
        productName: a.produit.name,
        quantity: a.quantite,
        unitPrice: a.produit.price
      })),
      total,
      discountCode: etat.codePromo || undefined
    };

    this.http.post<{ message: string }>(`${this.apiUrl}/email`, body).subscribe({
      next: () => {
        this.toast.show('Commande envoyée par email !', 'success');
        this.cartStore.vider();
      },
      error: () => {
        this.toast.show('Erreur lors de l\'envoi de l\'email', 'error');
      }
    });
  }
}
