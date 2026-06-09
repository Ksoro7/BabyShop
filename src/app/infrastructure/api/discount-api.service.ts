import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';

export interface Discount {
  id: string;
  code: string;
  type: string;
  valeur: number;
  montantMinAchat: number | null;
  dateDebut: string | null;
  dateExpiration: string | null;
  nbMaxUtilisations: number | null;
  nbUtilisations: number;
  usageUniqueParUser: boolean | null;
  actif: boolean;
}

export interface DiscountRequest {
  code: string;
  type: string;
  valeur: number;
  montantMinAchat?: number | null;
  dateDebut?: string | null;
  dateExpiration?: string | null;
  nbMaxUtilisations?: number | null;
  usageUniqueParUser?: boolean | null;
  actif?: boolean;
}

export interface PromoUsageItem {
  id: string;
  userEmail: string;
  discountId: string;
  discountCode: string;
  orderId: string | null;
  montantRemise: number;
  usedAt: string;
}

@Injectable({ providedIn: 'root' })
export class DiscountApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getAll(): Observable<Discount[]> {
    return this.get<Discount[]>('/admin/discounts');
  }

  getUsages(id: string): Observable<PromoUsageItem[]> {
    return this.get<PromoUsageItem[]>(`/admin/discounts/${id}/usages`);
  }

  create(discount: DiscountRequest): Observable<Discount> {
    return this.post<Discount>('/admin/discounts', discount);
  }

  update(id: string, discount: DiscountRequest): Observable<Discount> {
    return this.put<Discount>(`/admin/discounts/${id}`, discount);
  }

  remove(id: string): Observable<unknown> {
    return this.delete(`/admin/discounts/${id}`);
  }
}
