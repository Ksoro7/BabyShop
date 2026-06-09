import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';

export interface ShopCartItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string | null;
  productPrice: number;
  quantity: number;
  addedAt: string;
}

export interface ShopCart {
  id: string;
  items: ShopCartItem[];
  createdAt: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class ShopCartApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getCart(): Observable<ShopCart> {
    return this.get<ShopCart>('/cart');
  }

  addItem(productId: string, quantity: number): Observable<ShopCart> {
    return this.post<ShopCart>('/cart/items', { productId, quantity });
  }

  updateItemQuantity(itemId: string, quantity: number): Observable<ShopCart> {
    return this.put<ShopCart>(`/cart/items/${itemId}`, { quantity });
  }

  removeItem(itemId: string): Observable<ShopCart> {
    return this.delete<ShopCart>(`/cart/items/${itemId}`);
  }

  clearCart(): Observable<void> {
    return this.delete<void>('/cart');
  }
}
