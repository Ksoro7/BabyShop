import { Observable } from 'rxjs';
import { Order } from '../../models/order.model';

export interface OrderRepository {
  getAll(): Observable<Order[]>;
  getById(id: string): Observable<Order | undefined>;
  create(order: Partial<Order>): Observable<Order>;
  updateStatus(id: string, status: string): Observable<Order>;
  getDashboardKPIs(): Observable<{
    totalRevenue: number;
    totalOrders: number;
    avgCartValue: number;
    topProducts: { productId: string; productName: string; count: number }[];
  }>;
}
