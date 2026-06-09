import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { DashboardApiService, DashboardStats } from '../../../infrastructure/api/dashboard-api.service';
import { OrderApiService, AdminOrder } from '../../../infrastructure/api/order-api.service';
import { map } from 'rxjs/operators';

export interface DashboardKPIs {
  totalRevenue: number;
  totalOrders: number;
  avgCartValue: number;
  produitsEnRupture: number;
  produitsStockFaible: number;
  commandesDuJour: number;
  caDuJour: number;
  produitsCritiques: { id: string; nom: string; stock: number }[];
  recentOrders: { id: string; customer: string; total: number; status: string; date: string }[];
}

@Injectable({ providedIn: 'root' })
export class DashboardStore {
  private _kpis = new BehaviorSubject<DashboardKPIs>({
    totalRevenue: 0,
    totalOrders: 0,
    avgCartValue: 0,
    produitsEnRupture: 0,
    produitsStockFaible: 0,
    commandesDuJour: 0,
    caDuJour: 0,
    produitsCritiques: [],
    recentOrders: []
  });

  readonly kpis$ = this._kpis.asObservable();

  constructor(
    private dashboardApi: DashboardApiService,
    private orderApi: OrderApiService
  ) {}

  chargerTout(): void {
    this.dashboardApi.getStats().subscribe(stats => {
      this.orderApi.getAll().subscribe(orders => {
        const totalOrders = orders.length;
        const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
        const recentOrders = orders.slice(0, 5).map(o => ({
          id: o.id,
          customer: o.customerName,
          total: o.total,
          status: o.status,
          date: o.createdAt
        }));

        this._kpis.next({
          totalRevenue,
          totalOrders,
          avgCartValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
          produitsEnRupture: stats.produitsEnRupture,
          produitsStockFaible: stats.produitsStockFaible,
          commandesDuJour: stats.commandesDuJour,
          caDuJour: stats.caDuJour,
          produitsCritiques: stats.produitsCritiques,
          recentOrders
        });
      });
    });
  }
}
