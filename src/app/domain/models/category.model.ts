// @change [CATEGORIES] Ajout parentId, children, imageUrl pour la hiérarchie - 07/06/2026

export interface Category {
  id: string;
  name: string;
  description?: string;
  /** URL de l'image illustrative de la catégorie (nullable). */
  imageUrl?: string;
  /** ID de la catégorie parente (null pour les racines). */
  parentId?: string;
  /** Sous-catégories (liste vide pour les feuilles). */
  children?: Category[];
}
