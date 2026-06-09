import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';

export interface MediaItem {
  id: string;
  url: string;
  type: string;
  productName: string;
  productId: string | null;
  uploadedAt: string;
}

@Injectable({ providedIn: 'root' })
export class MediaApiService extends BaseApiService {
  constructor(http: HttpClient) {
    super(http);
  }

  getAll(): Observable<MediaItem[]> {
    return this.get<MediaItem[]>('/admin/media');
  }

  remove(id: string): Observable<unknown> {
    return this.delete(`/admin/media/${id}`);
  }
}
