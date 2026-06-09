import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, switchMap, take, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TokenStorageService } from '../services/token-storage.service';

/*
 * Intercepteur HTTP securise :
 * - Ajoute le header Authorization: Bearer <token> sur chaque requete
 * - Intercepte les 401 et tente un refresh automatique
 * - Exclut /login, /register, /refresh pour eviter les boucles
 * - Les requetes concurrentes en 401 sont mises en file d'attente
 *   pendant le refresh, puis rejouees avec le nouveau token
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private estEnTrainDeRefresher = false;
  private refreshSubject = new BehaviorSubject<string | null>(null);

  private readonly ENDPOINTS_EXCLUS = ['/auth/login', '/auth/register', '/auth/refresh'];

  constructor(
    private auth: AuthService,
    private tokenStorage: TokenStorageService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.tokenStorage.getAccessToken();
    if (token) {
      req = this.ajouterToken(req, token);
    }
    console.log(`[AuthInterceptor] ${req.method} ${req.url} — token présent: ${!!token}`);

    return next.handle(req).pipe(
      catchError((erreur: HttpErrorResponse) => {
        if (erreur.status === 401 && !this.estEndpointExclu(req.url)) {
          console.warn('[AuthInterceptor] 401 reçu, tentative de refresh');
          return this.tenterRefresh(req, next);
        }
        return throwError(() => erreur);
      })
    );
  }

  private tenterRefresh(originalReq: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!this.estEnTrainDeRefresher) {
      this.estEnTrainDeRefresher = true;
      this.refreshSubject.next(null);

      return this.auth.rafraichirToken().pipe(
        switchMap((succes) => {
          this.estEnTrainDeRefresher = false;
          if (succes) {
            const nouveauToken = this.tokenStorage.getAccessToken();
            this.refreshSubject.next(nouveauToken);
            const clonedReq = this.ajouterToken(originalReq.clone(), nouveauToken!);
            return next.handle(clonedReq);
          }
          this.estEnTrainDeRefresher = false;
          this.auth.deconnexion();
          this.router.navigate(['/login']);
          return throwError(() => new Error('Session expirée'));
        }),
        catchError(() => {
          this.estEnTrainDeRefresher = false;
          this.auth.deconnexion();
          this.router.navigate(['/login']);
          return throwError(() => new Error('Session expirée'));
        })
      );
    }

    return this.refreshSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap(() => {
        const nouveauToken = this.tokenStorage.getAccessToken();
        if (!nouveauToken) {
          this.router.navigate(['/login']);
          return throwError(() => new Error('Session expirée'));
        }
        const clonedReq = this.ajouterToken(originalReq.clone(), nouveauToken);
        return next.handle(clonedReq);
      })
    );
  }

  private estEndpointExclu(url: string): boolean {
    return this.ENDPOINTS_EXCLUS.some(endpoint => url.includes(endpoint));
  }

  private ajouterToken(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
    return req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
}
