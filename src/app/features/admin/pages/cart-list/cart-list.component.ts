import { Component, OnInit } from '@angular/core';
import { AdminCartStore } from '../../store/admin-cart.store';
import { AdminCart } from '../../../../infrastructure/api/cart-api.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-cart-list',
  templateUrl: './cart-list.component.html',
  styleUrls: ['./cart-list.component.css']
})
export class CartListComponent implements OnInit {
  paniers$: Observable<AdminCart[]>;
  chargement$: Observable<boolean>;

  constructor(private adminCartStore: AdminCartStore) {
    this.paniers$ = this.adminCartStore.paniers$;
    this.chargement$ = this.adminCartStore.chargement$;
  }

  ngOnInit(): void {
    this.adminCartStore.chargerTous();
  }

  supprimer(id: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Supprimer ce panier définitivement ?')) {
      this.adminCartStore.supprimerPanier(id);
    }
  }

  getTotalArticles(panier: AdminCart): number {
    return panier.articles.reduce((s, a) => s + a.quantity, 0);
  }
}
