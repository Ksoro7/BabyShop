import { Component, OnInit } from '@angular/core';
import { DashboardStore, DashboardKPIs } from '../../store/dashboard.store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  kpis$: Observable<DashboardKPIs>;
  today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  statusLabels: Record<string, string> = {
    PENDING: 'En attente',
    PAID: 'Payée',
    IN_PROGRESS: 'En cours',
    SHIPPED: 'Expédiée',
    DELIVERED: 'Livrée',
    CANCELLED: 'Annulée'
  };

  constructor(private store: DashboardStore) {
    this.kpis$ = this.store.kpis$;
  }

  ngOnInit(): void {
    this.store.chargerTout();
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }
}
