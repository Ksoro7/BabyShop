import { Observable } from 'rxjs';
import { Media } from '../../models/media.model';

export interface MediaRepository {
  getAll(): Observable<Media[]>;
  upload(file: File, productId?: string): Observable<Media>;
  delete(id: string): Observable<void>;
}
