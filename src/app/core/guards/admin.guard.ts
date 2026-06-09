import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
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
