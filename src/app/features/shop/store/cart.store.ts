import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Product } from '../../../domain/models/product.model';
import { AuthService } from '../../../core/services/auth.service';
import { ShopCartApiService, ShopCart } from '../../../infrastructure/api/shop-cart-api.service';
import { PromoApiService, PromoValidationResponse } from '../../../infrastructure/api/promo-api.service';
import { ToastService } from '../../../shared/components/toast/toast.service';

export type OptionLivraison = 'TODAY' | 'TOMORROW';

export interface ArticlePanier {
  produit: Product;
  quantite: number;
  taille: string;
  couleur: string;
  articleId?: string;
}

export interface EtatPanier {
  articles: ArticlePanier[];
  codePromo: string;
  montantRemise: number;
  optionLivraison: OptionLivraison;
}

const FRAIS_LIVRAISON: Record<OptionLivraison, number> = {
  TODAY: 2000,
  TOMORROW: 2000,
};

@Injectable({ providedIn: 'root' })
export class CartStore {
  private _etat = new BehaviorSubject<EtatPanier>({
    articles: [],
    codePromo: '',
    montantRemise: 0,
    optionLivraison: 'TOMORROW',
  });

  readonly etat$ = this._etat.asObservable();
  readonly articles$ = this._etat.pipe(map(s => s.articles));

  readonly resume$ = this._etat.pipe(
    map(etat => {
      const sousTotal = etat.articles.reduce((s, a) => s + a.produit.price * a.quantite, 0);
      const fraisLivraison = FRAIS_LIVRAISON[etat.optionLivraison];
      const remise = etat.montantRemise;
      const total = Math.max(0, sousTotal - remise + fraisLivraison);
      const nombreArticles = etat.articles.reduce((s, a) => s + a.quantite, 0);
      return { sousTotal, remise, fraisLivraison, total, nombreArticles };
    })
  );

  constructor(
    private shopCartApi: ShopCartApiService,
    private auth: AuthService,
    private promoApi: PromoApiService,
    private toast: ToastService
  ) {
    this.auth.etat$.subscribe(s => {
      if (s.estConnecte) {
        this.chargerDepuisBackend();
      }
    });
  }

  private chargerDepuisBackend(): void {
    this.shopCartApi.getCart().subscribe({
      next: (cart: ShopCart) => {
        const etat = this._etat.getValue();
        const articles: ArticlePanier[] = cart.items.map(item => ({
          produit: {
            id: item.productId,
            sku: '',
            name: item.productName,
            description: '',
            price: item.productPrice,
            stockQty: 10,
            category: { id: '', name: '' },
            mediaList: [],
            imageUrl: item.productImage || '',
            isActive: true,
            createdAt: '',
          },
          quantite: item.quantity,
          taille: '',
          couleur: '',
          articleId: item.id,
        }));
        this._etat.next({ ...etat, articles });
      },
      error: () => {}
    });
  }

  ajouterAuPanier(produit: Product, quantite = 1, taille?: string, couleur?: string): void {
    const etat = this._etat.getValue();
    const existant = etat.articles.find(
      a => a.produit.id === produit.id &&
           a.taille === (taille || '') &&
           a.couleur === (couleur || '')
    );

    if (existant) {
      existant.quantite += quantite;
      this._etat.next({ ...etat, articles: [...etat.articles] });
      if (this.auth.estConnecte && existant.articleId) {
        this.shopCartApi.updateItemQuantity(existant.articleId, existant.quantite).subscribe();
      }
    } else {
      if (this.auth.estConnecte) {
        this.shopCartApi.addItem(produit.id, quantite).subscribe({
          next: (cart: ShopCart) => {
            const nouveauItem = cart.items[cart.items.length - 1];
            if (nouveauItem) {
              etat.articles.push({
                produit, quantite,
                taille: taille || '',
                couleur: couleur || '',
                articleId: nouveauItem.id,
              });
              this._etat.next({ ...etat, articles: [...etat.articles] });
            }
          },
          error: () => this.toast.show('Erreur lors de l\'ajout au panier', 'error')
        });
      } else {
        etat.articles.push({
          produit, quantite,
          taille: taille || '',
          couleur: couleur || '',
          articleId: undefined,
        });
        this._etat.next({ ...etat, articles: [...etat.articles] });
      }
    }
  }

  mettreAJourQuantite(produitId: string, quantite: number): void {
    const etat = this._etat.getValue();
    const article = etat.articles.find(a => a.produit.id === produitId);
    if (article) {
      const nouvelleQte = Math.max(1, quantite);
      article.quantite = nouvelleQte;
      this._etat.next({ ...etat, articles: [...etat.articles] });
      if (this.auth.estConnecte && article.articleId) {
        this.shopCartApi.updateItemQuantity(article.articleId, nouvelleQte).subscribe();
      }
    }
  }

  supprimerArticle(produitId: string): void {
    const etat = this._etat.getValue();
    const article = etat.articles.find(a => a.produit.id === produitId);
    if (article) {
      if (this.auth.estConnecte && article.articleId) {
        this.shopCartApi.removeItem(article.articleId).subscribe();
      }
      etat.articles = etat.articles.filter(a => a.produit.id !== produitId);
      this._etat.next({ ...etat, articles: [...etat.articles] });
    }
  }

  definirOptionLivraison(option: OptionLivraison): void {
    const etat = this._etat.getValue();
    this._etat.next({ ...etat, optionLivraison: option });
  }

  /**
   * Valide et applique un code promo côté store.
   * Retourne l'Observable pour permettre au caller (checkout)
   * de réagir à la réponse sans setTimeout.
   * Les toasts sont conservés dans le tap() pour feedback immédiat.
   *
   * @change [WELCOME-DISCOUNT] Retourne Observable au lieu de void - 2026-06-08
   */
  appliquerCodePromo(code: string): Observable<PromoValidationResponse> {
    const etat = this._etat.getValue();
    const sousTotal = etat.articles.reduce((s, a) => s + a.produit.price * a.quantite, 0);

    return this.promoApi.validerCode({ code, montantPanier: sousTotal }).pipe(
      tap({
        next: (res: PromoValidationResponse) => {
          if (res.valide) {
            this._etat.next({
              ...etat,
              codePromo: code.toUpperCase(),
              montantRemise: res.remise,
            });
            this.toast.show(res.message, 'success');
          } else {
            this.toast.show(res.message, 'error');
          }
        },
        error: () => {
          this.toast.show('Service indisponible, réessayez', 'error');
        }
      })
    );
  }

  supprimerCodePromo(): void {
    const etat = this._etat.getValue();
    this._etat.next({ ...etat, codePromo: '', montantRemise: 0 });
  }

  vider(): void {
    this._etat.next({
      articles: [], codePromo: '', montantRemise: 0, optionLivraison: 'TOMORROW',
    });
    if (this.auth.estConnecte) {
      this.shopCartApi.clearCart().subscribe();
    }
  }

  /**
   * Retourne les données du panier formatées pour POST /api/orders.
   * Format attendu : { productQuantities: { [productId]: quantity }, discountCode }.
   */
  getOrderPayload(): { productQuantities: Record<string, number>; discountCode: string | null } {
    const etat = this._etat.getValue();
    const productQuantities: Record<string, number> = {};
    for (const article of etat.articles) {
      productQuantities[article.produit.id] = article.quantite;
    }
    return {
      productQuantities,
      discountCode: etat.codePromo || null,
    };
  }
}
