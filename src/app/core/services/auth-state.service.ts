import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private isLoggedIn$ = new BehaviorSubject<boolean>(false);

  setLoggedIn(value: boolean): void {
    this.isLoggedIn$.next(value);
  }

  isAuthenticated(): Observable<boolean> {
    return this.isLoggedIn$.asObservable();
  }

  isAuthenticatedSync(): boolean {
    return this.isLoggedIn$.getValue();
  }
}
