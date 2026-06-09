import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category } from '../../domain/models/category.model';
import { BaseApiService } from './base-api.service';

@Injectable({
  providedIn: 'root'
})
export class CategoryApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getAll(): Observable<Category[]> {
    return this.get<Category[]>('/categories');
  }

  /**
   * Retourne l'arborescence complète des catégories (racines avec leurs enfants).
   */
  getTree(): Observable<Category[]> {
    return this.get<Category[]>('/categories/tree');
  }

  create(category: Partial<Category>): Observable<Category> {
    return this.post<Category>('/categories', category);
  }

  update(id: string, category: Partial<Category>): Observable<Category> {
    return this.put<Category>(`/categories/${id}`, category);
  }

  supprimer(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/categories/${id}`);
  }
}
