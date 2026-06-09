import { Observable } from 'rxjs';
import { Promotion } from '../../models/promotion.model';

export interface PromotionRepository {
  getAll(): Observable<Promotion[]>;
  getByCode(code: string): Observable<Promotion | undefined>;
  create(promotion: Partial<Promotion>): Observable<Promotion>;
  update(id: string, promotion: Partial<Promotion>): Observable<Promotion>;
  delete(id: string): Observable<void>;
}
