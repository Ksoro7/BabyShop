import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CartApiService, AdminCart } from '../../../../infrastructure/api/cart-api.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-cart-detail',
  templateUrl: './cart-detail.component.html',
  styleUrls: ['./cart-detail.component.css']
})
export class CartDetailComponent implements OnInit {
  panier: AdminCart | null = null;
  chargement = false;

  nouveauNom = '';
  nouveauPrix = 0;
  nouvelleQuantite = 1;

  constructor(
    private route: ActivatedRoute,
    private cartApi: CartApiService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') as string;
    this.chargerPanier(id);
  }

  chargerPanier(id: string): void {
    this.chargement = true;
    this.cartApi.getById(id).subscribe({
      next: (p) => {
        this.panier = p;
        this.chargement = false;
      },
      error: () => {
        this.chargement = false;
        this.toast.show('Erreur lors du chargement du panier.', 'error');
      }
    });
  }

  supprimerArticle(articleId: string): void {
    if (!this.panier) return;
    if (confirm('Retirer cet article du panier ?')) {
      this.cartApi.removeArticle(this.panier.id, articleId).subscribe({
        next: () => {
          this.panier!.articles = this.panier!.articles.filter(a => a.id !== articleId);
          this.panier!.total = this.panier!.articles.reduce((s, a) => s + a.price * a.quantity, 0);
          this.toast.show('Article retiré', 'success');
        },
        error: () => this.toast.show('Erreur', 'error')
      });
    }
  }

  ajouterArticle(): void {
    if (!this.panier || !this.nouveauNom || this.nouveauPrix <= 0) {
      this.toast.show('Veuillez remplir le nom et le prix.', 'error');
      return;
    }
    this.cartApi.addArticle(this.panier.id, {
      productId: `PROD-${Date.now()}`,
      productName: this.nouveauNom,
      price: this.nouveauPrix,
      quantity: this.nouvelleQuantite,
    }).subscribe({
      next: () => {
        this.toast.show('Article ajouté', 'success');
        this.chargerPanier(this.panier!.id);
      },
      error: () => this.toast.show('Erreur', 'error')
    });
    this.nouveauNom = '';
    this.nouveauPrix = 0;
    this.nouvelleQuantite = 1;
  }
}
