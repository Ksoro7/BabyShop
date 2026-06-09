import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OrderApiService, AdminOrder } from '../../../../infrastructure/api/order-api.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.css']
})
export class OrderDetailComponent implements OnInit {
  order: AdminOrder | null = null;

  statuses = ['PENDING', 'PAID', 'IN_PROGRESS', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  statusLabels: Record<string, string> = {
    PENDING: 'En attente',
    PAID: 'Payée',
    IN_PROGRESS: 'En cours',
    SHIPPED: 'Expédiée',
    DELIVERED: 'Livrée',
    CANCELLED: 'Annulée'
  };

  constructor(
    private route: ActivatedRoute,
    private orderApi: OrderApiService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') as string;
    this.orderApi.getById(id).subscribe({
      next: (data) => this.order = data,
      error: () => this.toast.show('Erreur lors du chargement de la commande', 'error')
    });
  }

  updateStatus(newStatus: string): void {
    if (!this.order) return;
    this.orderApi.updateStatus(this.order.id, newStatus).subscribe({
      next: (updated) => {
        this.order = updated;
        this.toast.show('Statut mis à jour', 'success');
      },
      error: () => this.toast.show('Erreur lors de la mise à jour', 'error')
    });
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }
}
