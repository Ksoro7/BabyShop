import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';

export interface OrderItemDto {
  id: string;
  productName: string;
  productImage: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface AdminOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  subtotal: number;
  discount: number;
  total: number;
  status: string;
  deliveryDate: string | null;
  items: OrderItemDto[];
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getAll(): Observable<AdminOrder[]> {
    return this.get<AdminOrder[]>('/admin/orders');
  }

  getById(id: string): Observable<AdminOrder> {
    return this.get<AdminOrder>(`/admin/orders/${id}`);
  }

  updateStatus(id: string, status: string): Observable<AdminOrder> {
    return this.put<AdminOrder>(`/admin/orders/${id}/status`, { status });
  }
}
