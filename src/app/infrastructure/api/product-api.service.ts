import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseApiService } from './base-api.service';
import { environment } from '../../../environments/environment';
import { Product } from '../../domain/models/product.model';

export interface SpringPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ProductBackend {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  stockQty: number;
  category: { id: string; name: string; description: string };
  mediaList: { id: string; url: string; type: string; order: number }[];
  createdAt: string;
  isActive: boolean;
}

export interface ProductRequest {
  sku: string;
  name: string;
  description?: string;
  price: number;
  stockQty: number;
  categoryId: string;
  isActive: boolean;
  mediaList?: { url: string; type: string; order?: number }[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getAllAdmin(): Observable<ProductBackend[]> {
    return this.get<ProductBackend[]>('/admin/products');
  }

  /**
   * Liste paginée des produits actifs, avec filtres optionnels.
   * @param page      numéro de page (0-indexé)
   * @param size      taille de page
   * @param keyword   filtre texte optionnel
   * @param categoryId filtre catégorie optionnel
   */
  getAll(page = 0, size = 20, keyword?: string, categoryId?: string): Observable<SpringPage<ProductBackend>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (keyword) params = params.set('keyword', keyword);
    if (categoryId) params = params.set('categoryId', categoryId);
    return this.get<SpringPage<ProductBackend>>('/products', params);
  }

  getById(id: string): Observable<ProductBackend> {
    return this.get<ProductBackend>(`/products/${id}`);
  }

  create(product: ProductRequest): Observable<ProductBackend> {
    return this.post<ProductBackend>('/admin/products', product);
  }

  update(id: string, product: ProductRequest): Observable<ProductBackend> {
    return this.put<ProductBackend>(`/admin/products/${id}`, product);
  }

  uploadMedia(id: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/admin/products/${id}/media`, formData);
  }

  supprimer(id: string): Observable<unknown> {
    return this.delete(`/admin/products/${id}`);
  }

  restaurer(id: string): Observable<unknown> {
    return this.post(`/admin/products/${id}/restore`, {});
  }

  getImageUrl(relativeUrl: string): string {
    if (!relativeUrl) return 'assets/placeholder.png';
    if (relativeUrl.startsWith('http')) return relativeUrl;
    const baseServerUrl = environment.apiBaseUrl.replace(/\/api$/, '');
    return `${baseServerUrl}${relativeUrl}`;
  }
}

export function productBackendToProduct(b: ProductBackend): Product {
  return {
    id: b.id,
    sku: b.sku,
    name: b.name,
    description: b.description || '',
    price: b.price,
    stockQty: b.stockQty,
    category: b.category,
    mediaList: b.mediaList,
    imageUrl: b.mediaList?.length ? b.mediaList[0].url : '',
    isActive: b.isActive,
    createdAt: b.createdAt,
  };
}
