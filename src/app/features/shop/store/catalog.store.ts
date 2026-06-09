// @change [CATEGORIES] Ajout filtre categoryId dans fetchProducts - 07/06/2026

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../../../domain/models/product.model';
import { ProductApiService, productBackendToProduct } from '../../../infrastructure/api/product-api.service';

@Injectable({
  providedIn: 'root'
})
export class CatalogStore {
  private _products = new BehaviorSubject<Product[]>([]);
  private _isLoading = new BehaviorSubject<boolean>(false);
  private _activeCategoryId: string | null = null;

  public readonly products$: Observable<Product[]> = this._products.asObservable();
  public readonly isLoading$: Observable<boolean> = this._isLoading.asObservable();

  constructor(private productApi: ProductApiService) {}

  /**
   * Charge les produits depuis l'API avec un filtre catégorie optionnel.
   * @param categoryId ID de catégorie pour filtrer (null = tous les produits).
   */
  fetchProducts(categoryId?: string | null): void {
    this._activeCategoryId = categoryId || null;
    this._isLoading.next(true);
    this.productApi.getAll(0, 20, undefined, categoryId || undefined).subscribe({
      next: (page) => {
        this._products.next(page.content.map(productBackendToProduct));
        this._isLoading.next(false);
      },
      error: () => this._isLoading.next(false),
    });
  }

  /** ID de la catégorie actuellement filtrée (null si aucun filtre). */
  get activeCategoryId(): string | null {
    return this._activeCategoryId;
  }

  getProductById(id: string): Observable<Product | undefined> {
    return new Observable(subscriber => {
      const existing = this._products.getValue().find(p => p.id === id);
      if (existing) {
        subscriber.next(existing);
        subscriber.complete();
      } else {
        this.productApi.getById(id).subscribe({
          next: (p) => subscriber.next(productBackendToProduct(p)),
          error: () => subscriber.next(undefined),
          complete: () => subscriber.complete(),
        });
      }
    });
  }
}
