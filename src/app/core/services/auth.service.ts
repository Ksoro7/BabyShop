import { Injectable, Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { TokenStorageService } from './token-storage.service';
import { AuthStateService } from './auth-state.service';
import { CartService } from './cart.service';

/**
 * @change [WELCOME-DISCOUNT] Ajout welcomeDiscountCode optionnel - 2026-06-08
 */
export interface AuthResponse {
  token: string;
  refreshToken: string;
  role: string;
  email: string;
  welcomeDiscountCode?: string;
}

export interface TokenPayload {
  sub: string;
  exp: number;
  iat: number;
  userId?: string;
  role?: string;
  type?: string;
}

export interface UtilisateurConnecte {
  id: string;
  email: string;
  nom: string;
  role: string;
  welcomeDiscountCode?: string;
}

export interface AuthState {
  utilisateur: UtilisateurConnecte | null;
  estConnecte: boolean;
  estAdmin: boolean;
}

/**
 * @change [WELCOME-DISCOUNT] Ajout welcomeDiscountCode dans le résultat - 2026-06-08
 */
export interface InscriptionResult {
  success: boolean;
  message?: string;
  champs?: Record<string, string>;
  welcomeDiscountCode?: string;
}

export interface LoginResult {
  success: boolean;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiBaseUrl}/auth`;

  private _etat = new BehaviorSubject<AuthState>({
    utilisateur: null,
    estConnecte: false,
    estAdmin: false,
  });

  readonly etat$: Observable<AuthState> = this._etat.asObservable();

  private _cartService: CartService | null = null;

  constructor(
    private http: HttpClient,
    private tokenStorage: TokenStorageService,
    private authStateService: AuthStateService,
    private injector: Injector
  ) {
    this.restaurerSession();
  }

  private get cartService(): CartService {
    if (!this._cartService) {
      this._cartService = this.injector.get(CartService);
    }
    return this._cartService;
  }

  get utilisateur(): UtilisateurConnecte | null {
    return this._etat.getValue().utilisateur;
  }

  get estConnecte(): boolean {
    return this._etat.getValue().estConnecte;
  }

  get estAdmin(): boolean {
    return this._etat.getValue().estAdmin;
  }

  get estUser(): boolean {
    const etat = this._etat.getValue();
    return etat.estConnecte && etat.utilisateur?.role === 'USER';
  }

  connexion(email: string, motDePasse: string): Observable<LoginResult> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password: motDePasse }).pipe(
      tap(reponse => {
        this.gererSession(reponse);
        // Fusion asynchrone en arrière-plan sans bloquer la connexion
        this.cartService.mergeLocalCart().subscribe({
          error: () => {
            // Erreur silencieuse - le panier local sera conservé
            if (!environment.production) {
              console.warn('Erreur lors de la fusion du panier local');
            }
          }
        });
      }),
      map(() => ({ success: true })),
      catchError((err) => {
        if (err.status === 401) {
          return of({ success: false, message: 'Email ou mot de passe incorrect' });
        }
        return of({ success: false, message: 'Erreur de connexion. Veuillez réessayer.' });
      })
    );
  }

  /**
   * @change [WELCOME-DISCOUNT] Retourne welcomeDiscountCode après inscription - 2026-06-08
   */
  inscription(data: { firstName: string; lastName: string; email: string; password: string }): Observable<InscriptionResult> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data).pipe(
      tap(reponse => this.gererSession(reponse)),
      map(reponse => ({
        success: true,
        welcomeDiscountCode: reponse.welcomeDiscountCode || undefined,
      })),
      catchError((err) => {
        if (err.status === 409) {
          return of({
            success: false,
            message: 'Cette adresse email est déjà utilisée',
            champs: { email: 'Cette adresse email est déjà utilisée' }
          });
        }
        if (err.status === 400 && err.error) {
          if (typeof err.error === 'object' && !err.error.erreur) {
            const champs = err.error as Record<string, string>;
            const first = Object.values(champs)[0];
            return of({ success: false, message: first || 'Données invalides', champs });
          }
          return of({ success: false, message: err.error.erreur || 'Données invalides' });
        }
        return of({ success: false, message: 'Une erreur est survenue, veuillez réessayer' });
      })
    );
  }

  deconnexion(): void {
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (refreshToken) {
      this.http.post(`${this.apiUrl}/logout`, { refreshToken }).pipe(
        catchError(() => of(null))
      ).subscribe();
    }
    this.tokenStorage.clear();
    this._etat.next({
      utilisateur: null,
      estConnecte: false,
      estAdmin: false,
    });
    this.authStateService.setLoggedIn(false);
  }

  rafraichirToken(): Observable<boolean> {
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (!refreshToken) {
      this.tokenStorage.clear();
      this._etat.next({ utilisateur: null, estConnecte: false, estAdmin: false });
      this.authStateService.setLoggedIn(false);
      return of(false);
    }

    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, { refreshToken }).pipe(
      tap(reponse => this.gererSession(reponse)),
      map(() => true),
      catchError(() => {
        this.tokenStorage.clear();
        this._etat.next({ utilisateur: null, estConnecte: false, estAdmin: false });
        this.authStateService.setLoggedIn(false);
        return of(false);
      })
    );
  }

  obtenirToken(): string | null {
    return this.tokenStorage.getAccessToken();
  }

  verifierExpirationProactive(): Observable<boolean> {
    const token = this.tokenStorage.getAccessToken();
    if (!token) return of(false);
    if (this.tokenStorage.isExpiringSoon(token)) {
      return this.rafraichirToken();
    }
    return of(true);
  }

  private decoderToken(token: string): TokenPayload | null {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }

  /**
   * @change [WELCOME-DISCOUNT] Capture welcomeDiscountCode pour l'état utilisateur - 2026-06-08
   */
  gererSession(reponse: AuthResponse): void {
    this.tokenStorage.setTokens(reponse.token, reponse.refreshToken);

    const decoded = this.decoderToken(reponse.token);
    const id = decoded?.userId || '';
    const nom = reponse.email.split('@')[0];

    this._etat.next({
      utilisateur: {
        id,
        email: reponse.email,
        nom,
        role: reponse.role,
        welcomeDiscountCode: reponse.welcomeDiscountCode || undefined,
      },
      estConnecte: true,
      estAdmin: reponse.role === 'ADMIN',
    });

    this.authStateService.setLoggedIn(true);
  }

  private restaurerSession(): void {
    const token = this.tokenStorage.getAccessToken();
    if (!token) return;

    const decoded = this.decoderToken(token);
    if (!decoded) {
      this.tokenStorage.clear();
      this._etat.next({ utilisateur: null, estConnecte: false, estAdmin: false });
      return;
    }

    this.verifierExpirationProactive().subscribe(ok => {
      if (!ok) return;

      const currentToken = this.tokenStorage.getAccessToken();
      if (!currentToken) return;

      const currentDecoded = this.decoderToken(currentToken);
      if (!currentDecoded) return;

      const email = currentDecoded.sub || '';
      const id = currentDecoded.userId || '';
      const role = currentDecoded.role || 'USER';
      const nom = email.split('@')[0];

      this._etat.next({
        utilisateur: { id, email, nom, role },
        estConnecte: true,
        estAdmin: role === 'ADMIN',
      });
      this.authStateService.setLoggedIn(true);
    });
  }
}
