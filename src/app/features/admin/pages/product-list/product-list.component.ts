// @change [CATEGORIES] Modal de sélection catégorie pour nouveau produit - 07/06/2026

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProductApiService, ProductBackend } from '../../../../infrastructure/api/product-api.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  products: ProductBackend[] = [];
  chargement = false;

  // Modal de confirmation de suppression
  modalVisible = false;
  modalLoading = false;
  produitASupprimer: { id: string; nom: string } | null = null;

  // Modal de sélection de catégorie
  showCategoryModal = false;

  constructor(
    public productApi: ProductApiService,
    private toast: ToastService,
    private router: Router
  ) {}

  /**
   * Ouvre la modal de sélection de catégorie pour un nouveau produit.
   */
  openNewProductModal(): void {
    this.showCategoryModal = true;
  }

  /**
   * Callback appelé quand l'admin sélectionne une catégorie dans la modal.
   * Navigue vers le formulaire de création avec la catégorie pré-remplie.
   */
  onCategorySelected(categoryId: string): void {
    this.showCategoryModal = false;
    this.router.navigate(['/admin/products/new'], { queryParams: { categoryId } });
  }

  /**
   * Ferme la modal de sélection sans choisir de catégorie.
   */
  onCategoryModalClosed(): void {
    this.showCategoryModal = false;
  }

  ngOnInit(): void {
    this.chargerProduits();
  }

  chargerProduits(): void {
    this.chargement = true;
    this.productApi.getAllAdmin().subscribe({
      next: (data) => {
        this.products = data;
        this.chargement = false;
      },
      error: () => {
        this.chargement = false;
        this.toast.show('Erreur lors du chargement des produits', 'error');
      }
    });
  }

  ouvrirModalSuppression(id: string, nom: string): void {
    this.produitASupprimer = { id, nom };
    this.modalVisible = true;
  }

  fermerModal(): void {
    this.modalVisible = false;
    this.modalLoading = false;
    this.produitASupprimer = null;
  }

  confirmerSuppression(): void {
    if (!this.produitASupprimer) return;

    const { id, nom } = this.produitASupprimer;
    this.modalLoading = true;

    this.productApi.supprimer(id).subscribe({
      next: () => {
        this.modalLoading = false;
        this.modalVisible = false;
        this.products = this.products.filter(p => p.id !== id);
        this.toast.show(`« ${nom} » supprimé`, 'success', 8000, {
          label: 'Annuler',
          callback: () => this.restaurerProduit(id, nom)
        });
        this.produitASupprimer = null;
      },
      error: () => {
        this.modalLoading = false;
        this.toast.show('Erreur lors de la suppression', 'error');
      }
    });
  }

  private restaurerProduit(id: string, nom: string): void {
    this.productApi.restaurer(id).subscribe({
      next: () => {
        this.toast.show(`« ${nom} » restauré`, 'success');
        this.chargerProduits();
      },
      error: () => this.toast.show('Erreur lors de la restauration', 'error')
    });
  }
}
