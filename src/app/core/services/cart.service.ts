import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthStateService } from './auth-state.service';

const CART_LOCAL_KEY = 'rabishop_cart';

export interface LocalCartItem {
  productId: string;
  quantity: number;
  nom: string;
  prix: number;
  image: string;
}

export interface CartItemResponse {
  id: string;
  productId: string;
  productName: string;
  productImage: string | null;
  productPrice: number;
  quantity: number;
  addedAt: string;
}

export interface CartResponse {
  id: string;
  items: CartItemResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface MergeItem {
  productId: string;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly apiUrl = `${environment.apiBaseUrl}/cart`;
  private _count = new BehaviorSubject<number>(0);
  readonly count$ = this._count.asObservable();

  constructor(
    private http: HttpClient,
    private authState: AuthStateService
  ) {
    this.syncCount();
  }

  private syncCount(): void {
    if (this.authState.isAuthenticatedSync()) {
      this.getCart().subscribe();
    } else {
      const items = this.getLocalCart();
      const count = items.reduce((s, i) => s + i.quantity, 0);
      this._count.next(count);
    }
  }

  private getLocalCart(): LocalCartItem[] {
    try {
      const data = localStorage.getItem(CART_LOCAL_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private setLocalCart(items: LocalCartItem[]): void {
    try {
      localStorage.setItem(CART_LOCAL_KEY, JSON.stringify(items));
      this._count.next(items.reduce((s, i) => s + i.quantity, 0));
    } catch (e) {
      console.error('Impossible de stocker le panier localStorage', e);
    }
  }

  getCart(): Observable<CartResponse> {
    if (!this.authState.isAuthenticatedSync()) {
      const items = this.getLocalCart();
      return of({
        id: '',
        items: items.map(i => ({
          id: i.productId,
          productId: i.productId,
          productName: i.nom,
          productImage: i.image,
          productPrice: i.prix,
          quantity: i.quantity,
          addedAt: new Date().toISOString()
        })),
        createdAt: '',
        updatedAt: ''
      });
    }
    return this.http.get<CartResponse>(this.apiUrl).pipe(
      tap(cart => this._count.next(cart.items.reduce((s, i) => s + i.quantity, 0))),
      catchError(() => of({ id: '', items: [], createdAt: '', updatedAt: '' }))
    );
  }

  addItem(productId: string, quantity: number = 1,
          nom?: string, prix?: number, image?: string): Observable<CartResponse | null> {
    if (!this.authState.isAuthenticatedSync()) {
      const items = this.getLocalCart();
      const existant = items.find(i => i.productId === productId);
      if (existant) {
        existant.quantity += quantity;
      } else {
        items.push({ productId, quantity, nom: nom || '', prix: prix || 0, image: image || '' });
      }
      this.setLocalCart(items);
      const cartItem: CartItemResponse = {
        id: productId, productId, productName: nom || '',
        productImage: image || null, productPrice: prix || 0,
        quantity, addedAt: new Date().toISOString()
      };
      return of({ id: '', items: [cartItem], createdAt: '', updatedAt: '' });
    }
    return this.http.post<CartResponse>(`${this.apiUrl}/items`, { productId, quantity }).pipe(
      tap(cart => this._count.next(cart.items.reduce((s, i) => s + i.quantity, 0))),
      catchError(() => of(null))
    );
  }

  updateItemQuantity(itemId: string, quantity: number): Observable<CartResponse | null> {
    if (!this.authState.isAuthenticatedSync()) {
      const items = this.getLocalCart();
      const item = items.find(i => i.productId === itemId);
      if (item) {
        if (quantity <= 0) {
          this.removeItem(itemId).subscribe();
          return of(null);
        }
        item.quantity = quantity;
        this.setLocalCart(items);
      }
      return of({ id: '', items: [], createdAt: '', updatedAt: '' });
    }
    return this.http.put<CartResponse>(`${this.apiUrl}/items/${itemId}`, { quantity }).pipe(
      tap(cart => this._count.next(cart.items.reduce((s, i) => s + i.quantity, 0))),
      catchError(() => of(null))
    );
  }

  removeItem(itemId: string): Observable<CartResponse | null> {
    if (!this.authState.isAuthenticatedSync()) {
      const items = this.getLocalCart().filter(i => i.productId !== itemId);
      this.setLocalCart(items);
      return of({ id: '', items: [], createdAt: '', updatedAt: '' });
    }
    return this.http.delete<CartResponse>(`${this.apiUrl}/items/${itemId}`).pipe(
      tap(cart => this._count.next(cart.items.reduce((s, i) => s + i.quantity, 0))),
      catchError(() => of(null))
    );
  }

  clearCart(): Observable<void> {
    if (!this.authState.isAuthenticatedSync()) {
      this.setLocalCart([]);
      return of(undefined);
    }
    return this.http.delete<void>(this.apiUrl).pipe(
      tap(() => this._count.next(0)),
      catchError(() => of(undefined))
    );
  }

  mergeLocalCart(): Observable<CartResponse | null> {
    const items = this.getLocalCart();
    if (items.length === 0) return of(null);

    const mergeItems: MergeItem[] = items.map(i => ({
      productId: i.productId,
      quantity: i.quantity
    }));

    return this.http.post<CartResponse>(`${this.apiUrl}/merge`, { items: mergeItems }).pipe(
      tap(cart => {
        this.setLocalCart([]);
        this._count.next(cart.items.reduce((s, i) => s + i.quantity, 0));
      }),
      catchError(() => {
        this.setLocalCart([]);
        return of(null);
      })
    );
  }
}
