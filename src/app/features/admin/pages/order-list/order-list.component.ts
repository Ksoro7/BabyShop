import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { OrderApiService, AdminOrder } from '../../../../infrastructure/api/order-api.service';

@Component({
  selector: 'app-order-list',
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.css']
})
export class OrderListComponent implements OnInit {
  orders$: Observable<AdminOrder[]>;
  statusLabels: Record<string, string> = {
    PENDING: 'En attente',
    PAID: 'Payée',
    IN_PROGRESS: 'En cours',
    SHIPPED: 'Expédiée',
    DELIVERED: 'Livrée',
    CANCELLED: 'Annulée'
  };

  constructor(private orderApi: OrderApiService) {
    this.orders$ = this.orderApi.getAll();
  }

  ngOnInit(): void {}

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }
}
