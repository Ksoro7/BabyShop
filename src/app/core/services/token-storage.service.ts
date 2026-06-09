import { Injectable } from '@angular/core';

/*
 * Service centralise pour toutes les operations sur les tokens JWT.
 *
 * TODO: migrer vers HttpOnly cookie cote backend Spring Boot
 * pour les refreshTokens afin de se proteger des attaques XSS.
 *
 * Strategie visee :
 *   - accessToken → memoire (variable privee injectee par le backend)
 *   - refreshToken → cookie HttpOnly (Secure + SameSite=Strict)
 *   - Le backend expose un endpoint /auth/refresh qui lit le cookie
 */
@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly ACCESS_KEY = 'babyshop_access_token';
  private readonly REFRESH_KEY = 'babyshop_refresh_token';

  getAccessToken(): string | null {
    try {
      return localStorage.getItem(this.ACCESS_KEY);
    } catch {
      return null;
    }
  }

  getRefreshToken(): string | null {
    try {
      return localStorage.getItem(this.REFRESH_KEY);
    } catch {
      return null;
    }
  }

  setTokens(accessToken: string, refreshToken: string): void {
    try {
      localStorage.setItem(this.ACCESS_KEY, accessToken);
      localStorage.setItem(this.REFRESH_KEY, refreshToken);
    } catch (e) {
      console.error('Impossible de stocker les tokens', e);
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(this.ACCESS_KEY);
      localStorage.removeItem(this.REFRESH_KEY);
    } catch (e) {
      console.error('Impossible de nettoyer les tokens', e);
    }
  }

  isTokenExpired(token: string): boolean {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return Date.now() >= (decoded.exp * 1000);
    } catch {
      return true;
    }
  }

  getExpirationTime(token: string): number | null {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded.exp * 1000;
    } catch {
      return null;
    }
  }

  isExpiringSoon(token: string, thresholdMs: number = 5 * 60 * 1000): boolean {
    const exp = this.getExpirationTime(token);
    if (exp === null) return true;
    return Date.now() + thresholdMs >= exp;
  }
}
