import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

/*
 * Guard qui verifie le role de l'utilisateur.
 * Utilisation : { path: 'admin', canActivate: [RoleGuard], data: { roles: ['ADMIN'] } }
 * Redirige vers / si l'utilisateur n'a pas le role requis.
 * Redirige vers /login si non authentifie.
 */
@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    if (!this.auth.estConnecte) {
      return this.router.parseUrl('/login');
    }
    if (!this.auth.estAdmin) {
      return this.router.parseUrl('/');
    }
    return true;
  }
}
