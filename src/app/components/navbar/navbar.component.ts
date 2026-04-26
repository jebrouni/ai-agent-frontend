// src/app/components/navbar/navbar.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="nav-brand">
        <span class="brand-bracket">[</span>
        <span class="brand-text">AI</span>
        <span class="brand-bracket">]</span>
        <span class="brand-name">Code Agent</span>
      </div>

      <div class="nav-links">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">⬡</span> Dashboard
        </a>
        <a routerLink="/ask" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">?</span> Question
        </a>
        <a routerLink="/review" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">⌥</span> Code Review
        </a>
        <a routerLink="/chat" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">◈</span> Chat
        </a>
        @if (auth.isAdmin()) {
          <a routerLink="/admin" routerLinkActive="active" class="nav-link nav-admin">
            <span class="nav-icon">⚙</span> Admin
          </a>
        }
      </div>

      <div class="nav-user">
        <div class="user-info">
          <div class="user-avatar">
            {{ getInitials() }}
          </div>
          <div class="user-details">
            <span class="user-name">{{ auth.currentUser()?.preferred_username }}</span>
            <span class="user-role">
              @if (auth.isAdmin()) {
                <span class="badge badge-purple">AI_ADMIN</span>
              } @else {
                <span class="badge badge-info">AI_USER</span>
              }
            </span>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm" (click)="auth.logout()">
          Déconnexion
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      padding: 0 1.5rem;
      height: 60px;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 4px;
      font-family: var(--font-mono);
      font-weight: 700;
      font-size: 1.1rem;
      flex-shrink: 0;

      .brand-bracket { color: var(--text-muted); }
      .brand-text    { color: var(--accent); }
      .brand-name    { color: var(--text-secondary); font-size: 0.9rem; margin-left: 6px; font-weight: 400; }
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
      flex: 1;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 13px;
      font-family: var(--font-mono);
      transition: all 0.15s;

      .nav-icon { font-size: 12px; }

      &:hover { color: var(--text-primary); background: var(--bg-hover); }
      &.active { color: var(--accent); background: var(--accent-dim); }
    }

    .nav-admin { color: var(--purple) !important; }
    .nav-admin.active { background: var(--purple-dim) !important; }

    .nav-user {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--accent-dim);
      border: 1px solid var(--accent-border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 500;
      color: var(--accent);
    }

    .user-details {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .user-name {
      font-size: 13px;
      font-weight: 500;
      color: var(--text-primary);
      font-family: var(--font-mono);
    }

    .user-role { font-size: 11px; }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}

  getInitials(): string {
    const name = this.auth.currentUser()?.preferred_username || 'U';
    return name.substring(0, 2).toUpperCase();
  }
}
