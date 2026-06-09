import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';

export interface CartArticleDto {
  id: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  price: number;
  quantity: number;
}

export interface AdminCart {
  id: string;
  customerName: string;
  customerEmail: string;
  articles: CartArticleDto[];
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface AddArticleRequest {
  productId: string;
  productName: string;
  imageUrl?: string;
  price: number;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getAll(): Observable<AdminCart[]> {
    return this.get<AdminCart[]>('/admin/carts');
  }

  getById(id: string): Observable<AdminCart> {
    return this.get<AdminCart>(`/admin/carts/${id}`);
  }

  addArticle(cartId: string, article: AddArticleRequest): Observable<AdminCart> {
    return this.post<AdminCart>(`/admin/carts/${cartId}/articles`, article);
  }

  removeArticle(cartId: string, articleId: string): Observable<unknown> {
    return this.delete(`/admin/carts/${cartId}/articles/${articleId}`);
  }

  remove(cartId: string): Observable<unknown> {
    return this.delete(`/admin/carts/${cartId}`);
  }
}
