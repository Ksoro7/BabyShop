import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { HttpClient } from '@angular/common/http';

export interface ProduitCritique {
  id: string;
  nom: string;
  stock: number;
}

export interface DashboardStats {
  produitsEnRupture: number;
  produitsStockFaible: number;
  commandesDuJour: number;
  caDuJour: number;
  produitsCritiques: ProduitCritique[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getStats(): Observable<DashboardStats> {
    return this.get<DashboardStats>('/admin/dashboard/stats');
  }
}
