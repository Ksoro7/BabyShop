// @change [CATEGORIES] Sidebar filtres catégories + lecture queryParams - 07/06/2026

import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogStore } from '../../store/catalog.store';
import { CategoryApiService } from '../../../../infrastructure/api/category-api.service';
import { Category } from '../../../../domain/models/category.model';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Product } from '../../../../domain/models/product.model';
import { LOW_STOCK_THRESHOLD } from '../../../../shared/constants/stock.constants';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.css']
})
export class CatalogComponent implements OnInit, OnDestroy {
  protected readonly lowStockThreshold = LOW_STOCK_THRESHOLD;

  products$: Observable<Product[]>;
  isLoading$: Observable<boolean>;
  searchQuery = '';

  /** Arborescence des catégories pour la sidebar. */
  rootCategories: Category[] = [];
  /** ID de la catégorie actuellement sélectionnée. */
  selectedCategoryId: string | null = null;
  /** ID de la catégorie parente dont les enfants sont dépliés dans la sidebar. */
  expandedParentId: string | null = null;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private catalogStore: CatalogStore,
    private route: ActivatedRoute,
    private router: Router,
    private categoryApi: CategoryApiService
  ) {
    this.products$ = this.catalogStore.products$;
    this.isLoading$ = this.catalogStore.isLoading$;
  }

  ngOnInit(): void {
    // Charge l'arborescence des catégories pour la sidebar
    this.categoryApi.getTree().pipe(takeUntil(this.destroy$)).subscribe({
      next: (categories) => this.rootCategories = categories,
      error: () => this.rootCategories = []
    });

    // Lit le queryParam categoryId et charge les produits correspondants
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.selectedCategoryId = params['categoryId'] || null;
      this.catalogStore.fetchProducts(this.selectedCategoryId);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Sélectionne/désélectionne une catégorie filtre.
   * Si la catégorie est déjà active, réinitialise le filtre ("Tous").
   */
  selectCategory(categoryId: string | null): void {
    const queryParams: any = {};
    if (categoryId) {
      queryParams.categoryId = categoryId;
    }
    this.router.navigate(['/catalog'], { queryParams });
  }

  /**
   * Bascule l'affichage des sous-catégories d'une catégorie parente.
   */
  toggleExpand(parentId: string): void {
    this.expandedParentId = this.expandedParentId === parentId ? null : parentId;
  }

  onSearch(query: string): void {
    this.searchQuery = query;
  }

  /** URL d'affichage pour la catégorie (image ou placeholder). */
  categoryImage(cat: Category): string {
    return cat.imageUrl || 'assets/placeholder.png';
  }

  /**
   * Retourne le nom de la catégorie sélectionnée, ou undefined si aucune.
   */
  get selectedCategoryName(): string | undefined {
    if (!this.selectedCategoryId) return undefined;
    const find = (list: Category[]): Category | undefined => {
      for (const cat of list) {
        if (cat.id === this.selectedCategoryId) return cat;
        if (cat.children) {
          const found = find(cat.children);
          if (found) return found;
        }
      }
      return undefined;
    };
    return find(this.rootCategories)?.name;
  }
}
