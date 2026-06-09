import { Observable } from 'rxjs';
import { Product } from '../../models/product.model';

export interface ProductRepository {
  getAll(): Observable<Product[]>;
  getById(id: string): Observable<Product | undefined>;
  getFeatured(): Observable<Product[]>;
  getByCategory(category: string): Observable<Product[]>;
  search(query: string): Observable<Product[]>;
  create(product: Partial<Product>): Observable<Product>;
  update(id: string, product: Partial<Product>): Observable<Product>;
  delete(id: string): Observable<void>;
}
