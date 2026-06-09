/**
 * @file    mon-compte.component.ts
 * @change  [WELCOME-DISCOUNT] Nouvelle page profil affichant le code de bienvenue - 2026-06-08
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { environment } from '../../../../../environments/environment';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';

interface UserDiscountResponse {
  discountCode: string | null;
  percentage: number | null;
  validUntil: string | null;
  isUsed: boolean;
}

@Component({
  selector: 'app-mon-compte',
  templateUrl: './mon-compte.component.html',
  styleUrls: ['./mon-compte.component.css']
})
export class MonCompteComponent implements OnInit, OnDestroy {
  /** Code de bienvenue de l'utilisateur, null si aucun. */
  discount: UserDiscountResponse | null = null;
  /** Chargement de l'appel API. */
  loading = false;
  /** L'appel a échoué silencieusement. */
  error = false;

  private readonly apiUrl = `${environment.apiBaseUrl}/user/discount`;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadDiscount();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Charge le code de bienvenue depuis GET /api/user/discount.
   * Échec silencieux — n'affiche rien si le backend ne répond pas.
   */
  private loadDiscount(): void {
    this.loading = true;
    this.http.get<UserDiscountResponse>(this.apiUrl)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.discount = res;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = true;
        }
      });
  }

  /**
   * Copie le code dans le presse-papier.
   */
  copierCode(code: string): void {
    navigator.clipboard.writeText(code).then(() => {
      this.toast.show('Code copié !', 'success');
    }).catch(() => {
      this.toast.show('Erreur lors de la copie', 'error');
    });
  }

  /**
   * Formate la date d'expiration en français.
   */
  formatDate(dateStr: string | null): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  }
}
