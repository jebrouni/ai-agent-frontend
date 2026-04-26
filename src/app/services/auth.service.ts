// src/app/services/auth.service.ts
import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { TokenResponse, UserInfo } from '../models/agent.models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly TOKEN_KEY    = 'ai_agent_token';
  private readonly REFRESH_KEY  = 'ai_agent_refresh';
  private readonly USER_KEY     = 'ai_agent_user';

  // Signals réactifs
  isLoggedIn  = signal<boolean>(false);
  currentUser = signal<UserInfo | null>(null);
  isAdmin     = signal<boolean>(false);

  constructor(private http: HttpClient, private router: Router) {
    this.restoreSession();
  }

  // ── Login via l'API Spring Boot ──────────────────────────────

  login(username: string, password: string): Observable<any> {
    return this.http.post<any>('/api/v1/auth/token', { username, password }).pipe(
      tap(response => {
        if (response.success && response.data?.access_token) {
          this.saveTokens(response.data.access_token, response.data.refresh_token);
          this.decodeAndSaveUser(response.data.access_token);
          this.isLoggedIn.set(true);
        }
      }),
      catchError(err => {
        console.error('Erreur login:', err);
        return throwError(() => err);
      })
    );
  }

  // ── Logout ───────────────────────────────────────────────────

  logout(): void {
    const refreshToken = this.getRefreshToken();
    if (refreshToken) {
      this.http.post('/api/v1/auth/logout', { refreshToken })
        .subscribe({ error: () => {} });
    }
    this.clearSession();
    this.router.navigate(['/login']);
  }

  // ── Token management ─────────────────────────────────────────

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_KEY);
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch { return true; }
  }

  refreshToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return throwError(() => new Error('Pas de refresh token'));

    return this.http.post<any>('/api/v1/auth/refresh', { refreshToken }).pipe(
      tap(response => {
        if (response.success && response.data?.access_token) {
          this.saveTokens(response.data.access_token, response.data.refresh_token);
          this.decodeAndSaveUser(response.data.access_token);
        }
      })
    );
  }

  hasRole(role: string): boolean {
    const user = this.currentUser();
    return user?.realm_access?.roles?.includes(role) ?? false;
  }

  // ── Helpers privés ───────────────────────────────────────────

  private saveTokens(token: string, refreshToken: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    if (refreshToken) localStorage.setItem(this.REFRESH_KEY, refreshToken);
  }

  private decodeAndSaveUser(token: string): void {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const user: UserInfo = {
        sub:                payload.sub,
        preferred_username: payload.preferred_username,
        email:              payload.email,
        name:               payload.name || payload.preferred_username,
        realm_access:       payload.realm_access
      };
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
      this.currentUser.set(user);
      this.isAdmin.set(user.realm_access?.roles?.includes('AI_ADMIN') ?? false);
    } catch (e) {
      console.error('Erreur décodage token', e);
    }
  }

  private restoreSession(): void {
    const token = this.getToken();
    const userStr = localStorage.getItem(this.USER_KEY);

    if (token && !this.isTokenExpired() && userStr) {
      const user = JSON.parse(userStr) as UserInfo;
      this.currentUser.set(user);
      this.isLoggedIn.set(true);
      this.isAdmin.set(user.realm_access?.roles?.includes('AI_ADMIN') ?? false);
    } else {
      this.clearSession();
    }
  }

  private clearSession(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
    this.isAdmin.set(false);
  }
}
