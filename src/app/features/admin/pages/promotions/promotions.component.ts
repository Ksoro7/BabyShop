import { Component, OnInit } from '@angular/core';
import { DiscountApiService, Discount, DiscountRequest, PromoUsageItem } from '../../../../infrastructure/api/discount-api.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-promotions',
  templateUrl: './promotions.component.html',
  styleUrls: ['./promotions.component.css']
})
export class PromotionsComponent implements OnInit {
  promotions$: Observable<Discount[]>;

  editing: Discount | null = null;
  usages: PromoUsageItem[] = [];
  showUsages = false;

  formCode = '';
  formType = 'percentage';
  formValeur = 0;
  formMinAchat: number | null = null;
  formDateDebut: string | null = null;
  formDateExpiration: string | null = null;
  formMaxUses: number | null = null;
  formUniqueUser = false;

  constructor(
    private discountApi: DiscountApiService,
    private toast: ToastService
  ) {
    this.promotions$ = this.discountApi.getAll();
  }

  ngOnInit(): void {}

  private refresh(): void {
    this.promotions$ = this.discountApi.getAll();
  }

  resetForm(): void {
    this.editing = null;
    this.formCode = '';
    this.formType = 'percentage';
    this.formValeur = 0;
    this.formMinAchat = null;
    this.formDateDebut = null;
    this.formDateExpiration = null;
    this.formMaxUses = null;
    this.formUniqueUser = false;
  }

  editPromo(promo: Discount): void {
    this.editing = promo;
    this.formCode = promo.code;
    this.formType = promo.type;
    this.formValeur = promo.valeur;
    this.formMinAchat = promo.montantMinAchat;
    this.formDateDebut = promo.dateDebut;
    this.formDateExpiration = promo.dateExpiration;
    this.formMaxUses = promo.nbMaxUtilisations;
    this.formUniqueUser = promo.usageUniqueParUser ?? false;
  }

  savePromotion(): void {
    if (!this.formCode.trim() || this.formValeur <= 0) return;

    const request: DiscountRequest = {
      code: this.formCode.trim().toUpperCase(),
      type: this.formType,
      valeur: this.formValeur,
      montantMinAchat: this.formMinAchat || null,
      dateDebut: this.formDateDebut || null,
      dateExpiration: this.formDateExpiration || null,
      nbMaxUtilisations: this.formMaxUses || null,
      usageUniqueParUser: this.formUniqueUser,
      actif: true,
    };

    const action = this.editing
      ? this.discountApi.update(this.editing.id, request)
      : this.discountApi.create(request);

    action.subscribe({
      next: () => {
        this.toast.show(this.editing ? 'Code modifié' : 'Code créé', 'success');
        this.resetForm();
        this.refresh();
      },
      error: () => this.toast.show('Erreur', 'error')
    });
  }

  toggleActif(promo: Discount): void {
    this.discountApi.update(promo.id, {
      code: promo.code,
      type: promo.type,
      valeur: promo.valeur,
      montantMinAchat: promo.montantMinAchat,
      dateDebut: promo.dateDebut,
      dateExpiration: promo.dateExpiration,
      nbMaxUtilisations: promo.nbMaxUtilisations,
      usageUniqueParUser: promo.usageUniqueParUser,
      actif: !promo.actif,
    }).subscribe({
      next: () => {
        this.toast.show(promo.actif ? 'Code désactivé' : 'Code activé', 'success');
        this.refresh();
      },
      error: () => this.toast.show('Erreur', 'error')
    });
  }

  voirUsages(promo: Discount): void {
    this.discountApi.getUsages(promo.id).subscribe({
      next: (data) => {
        this.usages = data;
        this.showUsages = true;
      },
      error: () => this.toast.show('Erreur chargement', 'error')
    });
  }

  deletePromotion(id: string): void {
    if (!confirm('Supprimer ce code promo ?')) return;
    this.discountApi.remove(id).subscribe({
      next: () => {
        this.toast.show('Code promo supprimé', 'success');
        this.refresh();
      },
      error: () => this.toast.show('Erreur suppression', 'error')
    });
  }
}
