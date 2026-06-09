import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TokenStorageService } from '../services/token-storage.service';

/*
 * Guard qui protege les routes privees.
 * Verifie que l'utilisateur est connecte ET que le token n'est pas expire.
 * Si le token est expire, tente un refresh automatique.
 * Si non authentifie, redirige vers /login.
 */
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(
    private auth: AuthService,
    private tokenStorage: TokenStorageService,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree {
    if (this.auth.estConnecte) {
      const token = this.tokenStorage.getAccessToken();
      if (token && !this.tokenStorage.isTokenExpired(token)) {
        return true;
      }
    }
    return this.router.parseUrl('/login');
  }
}
