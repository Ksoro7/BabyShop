import { Observable } from 'rxjs';
import { Category } from '../../models/category.model';

export interface CategoryRepository {
  getAll(): Observable<Category[]>;
  create(category: Partial<Category>): Observable<Category>;
  update(id: string, category: Partial<Category>): Observable<Category>;
  delete(id: string): Observable<void>;
}
