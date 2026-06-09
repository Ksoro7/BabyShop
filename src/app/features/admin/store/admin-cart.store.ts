import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartApiService, AdminCart } from '../../../infrastructure/api/cart-api.service';
import { ToastService } from '../../../shared/components/toast/toast.service';

@Injectable({ providedIn: 'root' })
export class AdminCartStore {
  private _paniers = new BehaviorSubject<AdminCart[]>([]);
  private _chargement = new BehaviorSubject<boolean>(false);

  readonly paniers$: Observable<AdminCart[]> = this._paniers.asObservable();
  readonly chargement$: Observable<boolean> = this._chargement.asObservable();

  constructor(
    private cartApi: CartApiService,
    private toast: ToastService
  ) {}

  chargerTous(): void {
    this._chargement.next(true);
    this.cartApi.getAll().subscribe({
      next: (paniers) => {
        this._paniers.next(paniers);
        this._chargement.next(false);
      },
      error: () => {
        this._chargement.next(false);
        this.toast.show('Erreur chargement des paniers', 'error');
      },
    });
  }

  supprimerPanier(id: string): void {
    this.cartApi.remove(id).subscribe({
      next: () => {
        this.toast.show('Panier supprimé', 'success');
        this.chargerTous();
      },
      error: () => this.toast.show('Erreur suppression', 'error'),
    });
  }

  ajouterArticle(panierId: string, article: { productId: string; productName: string; imageUrl?: string; price: number; quantity: number }): void {
    this.cartApi.addArticle(panierId, article).subscribe({
      next: () => {
        this.toast.show('Article ajouté', 'success');
        this.chargerTous();
      },
      error: () => this.toast.show('Erreur ajout article', 'error'),
    });
  }

  supprimerArticle(panierId: string, articleId: string): void {
    this.cartApi.removeArticle(panierId, articleId).subscribe({
      next: () => {
        this.toast.show('Article retiré', 'success');
        this.chargerTous();
      },
      error: () => this.toast.show('Erreur suppression article', 'error'),
    });
  }
}
