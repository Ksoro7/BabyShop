import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { MediaApiService, MediaItem } from '../../../../infrastructure/api/media-api.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-media',
  templateUrl: './media.component.html',
  styleUrls: ['./media.component.css']
})
export class MediaComponent implements OnInit {
  media$: Observable<MediaItem[]>;

  constructor(
    private mediaApi: MediaApiService,
    private toast: ToastService
  ) {
    this.media$ = this.mediaApi.getAll();
  }

  ngOnInit(): void {}

  deleteMedia(id: string, name: string): void {
    if (!confirm(`Supprimer "${name}" ?`)) return;
    this.mediaApi.remove(id).subscribe({
      next: () => {
        this.toast.show('Média supprimé', 'success');
        this.media$ = this.mediaApi.getAll();
      },
      error: () => this.toast.show('Erreur suppression', 'error')
    });
  }
}
