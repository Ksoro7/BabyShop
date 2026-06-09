// @change [CATEGORIES] Modal de sélection de catégorie pour création produit - 07/06/2026

import { Component, OnInit, Output, EventEmitter, HostListener } from '@angular/core';
import { CategoryApiService } from '../../../../infrastructure/api/category-api.service';
import { Category } from '../../../../domain/models/category.model';

@Component({
  selector: 'app-category-select-modal',
  templateUrl: './category-select-modal.component.html',
  styleUrls: ['./category-select-modal.component.css']
})
export class CategorySelectModalComponent implements OnInit {
  /** Émet l'ID de la catégorie sélectionnée. */
  @Output() categorySelected = new EventEmitter<string>();
  /** Émet quand la modal est fermée sans sélection. */
  @Output() closed = new EventEmitter<void>();

  /** Arborescence des catégories. */
  rootCategories: Category[] = [];
  /** ID de la catégorie parente dont les enfants sont dépliés. */
  expandedParentId: string | null = null;
  /** ID de la catégorie momentanément sélectionnée (survol ou clic). */
  selectedId: string | null = null;
  /** Chargement en cours. */
  loading = false;

  constructor(private categoryApi: CategoryApiService) {}

  ngOnInit(): void {
    this.loading = true;
    this.categoryApi.getTree().subscribe({
      next: (categories) => {
        this.rootCategories = categories;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  /**
   * Ferme la modal si l'utilisateur clique sur le fond overlay.
   */
  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.close();
    }
  }

  /**
   * Confirme la sélection et émet l'ID de la catégorie choisie.
   */
  confirmSelection(categoryId: string): void {
    this.categorySelected.emit(categoryId);
  }

  /**
   * Ferme la modal sans sélection.
   */
  close(): void {
    this.closed.emit();
  }

  /**
   * Bascule l'affichage des sous-catégories.
   */
  toggleExpand(parentId: string): void {
    this.expandedParentId = this.expandedParentId === parentId ? null : parentId;
  }

  /** Image par défaut si la catégorie n'en a pas. */
  categoryImage(cat: Category): string {
    return cat.imageUrl || 'assets/placeholder.png';
  }

  /** Fermeture avec la touche Echap. */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }
}
