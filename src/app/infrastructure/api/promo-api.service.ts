import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';

export interface PromoValidationRequest {
  code: string;
  montantPanier: number;
  userId?: string;
}

export interface PromoValidationResponse {
  valide: boolean;
  remise: number;
  type: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class PromoApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  validerCode(req: PromoValidationRequest): Observable<PromoValidationResponse> {
    return this.post<PromoValidationResponse>('/promo/valider', req);
  }
}
