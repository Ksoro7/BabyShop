import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, interval, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export interface EvenementSync {
  type: 'AJOUT' | 'MODIFICATION' | 'SUPPRESSION';
  entite: 'PANIER' | 'PRODUIT' | 'COMMANDE';
  id: string;
  timestamp: number;
}

@Injectable({ providedIn: 'root' })
export class RealTimeSyncService implements OnDestroy {
  private _evenements = new BehaviorSubject<EvenementSync | null>(null);
  private _destroy$ = new Subject<void>();

  readonly evenements$: Observable<EvenementSync | null> = this._evenements.asObservable();

  constructor() {
    this.demarrerPolling();
  }

  private demarrerPolling(): void {
    interval(5000)
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => {
        const stocke = localStorage.getItem('rabishop_sync_events');
        if (stocke) {
          try {
            const evenements: EvenementSync[] = JSON.parse(stocke);
            evenements.forEach(evt => this._evenements.next(evt));
            localStorage.removeItem('rabishop_sync_events');
          } catch {}
        }
      });
  }

  emettreEvenement(evenement: EvenementSync): void {
    this._evenements.next(evenement);

    const stocke = localStorage.getItem('rabishop_sync_events');
    const evenements: EvenementSync[] = stocke ? JSON.parse(stocke) : [];
    evenements.push(evenement);
    localStorage.setItem('rabishop_sync_events', JSON.stringify(evenements));
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }
}
