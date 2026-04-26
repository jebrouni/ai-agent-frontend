// src/app/services/auth.service.ts
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { UserInfo } from '../models/agent.models';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly TOKEN_KEY   = 'ai_agent_token';
  private readonly REFRESH_KEY = 'ai_agent_refresh';
  private readonly USER_KEY    = 'ai_agent_user';

  isLoggedIn  = signal<boolean>(false);
  currentUser = signal<UserInfo | null>(null);
  isAdmin     = signal<boolean>(false);

  constructor(private http: HttpClient, private router: Router) {
    this.restoreSession();
  }

  // ── Login ─────────────────────────────────────────────────────

  login(username: string, password: string): Observable<any> {
    return this.http.post<any>('/api/v1/auth/token',
      { username, password }).pipe(
      tap(response => {
        if (response.success && response.data?.access_token) {
          const token = response.data.access_token;
          localStorage.setItem(this.TOKEN_KEY,   token);
          localStorage.setItem(this.REFRESH_KEY, token);

          const user: UserInfo = {
            sub:                username,
            preferred_username: username,
            email:              username + '@aiagent.com',
            name:               username,
            realm_access: {
              roles: response.data.roles || ['AI_USER']
            }
          };

          localStorage.setItem(this.USER_KEY, JSON.stringify(user));
          this.currentUser.set(user);
          this.isAdmin.set(
            response.data.roles?.includes('AI_ADMIN') ?? false
          );
          this.isLoggedIn.set(true);
        }
      }),
      catchError(err => {
        console.error('Erreur login:', err);
        return throwError(() => err);
      })
    );
  }

  // ── Logout ────────────────────────────────────────────────────

  logout(): void {
    this.http.post('/api/v1/auth/logout', {})
      .subscribe({ error: () => {} });
    this.clearSession();
    this.router.navigate(['/login']);
  }

  // ── Token ─────────────────────────────────────────────────────

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_KEY);
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    // Token de test → jamais expiré
    if (token.startsWith('test-token-')) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch { return true; }
  }

  refreshToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return throwError(() => new Error('Pas de refresh token'));

    return this.http.post<any>('/api/v1/auth/refresh',
      { refreshToken }).pipe(
      tap(response => {
        if (response.success && response.data?.access_token) {
          localStorage.setItem(this.TOKEN_KEY, response.data.access_token);
        }
      })
    );
  }

  hasRole(role: string): boolean {
    return this.currentUser()?.realm_access?.roles?.includes(role) ?? false;
  }

  // ── Session ───────────────────────────────────────────────────

  private restoreSession(): void {
    const token   = this.getToken();
    const userStr = localStorage.getItem(this.USER_KEY);

    if (token && !this.isTokenExpired() && userStr) {
      const user = JSON.parse(userStr) as UserInfo;
      this.currentUser.set(user);
      this.isLoggedIn.set(true);
      this.isAdmin.set(
        user.realm_access?.roles?.includes('AI_ADMIN') ?? false
      );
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