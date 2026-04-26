// src/app/components/login/login.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  username  = '';
  password  = '';
  loading   = signal(false);
  error     = signal('');
  showPass  = false;

  constructor(private authService: AuthService, private router: Router) {
    // Si déjà connecté → rediriger
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    if (!this.username || !this.password) {
      this.error.set('Veuillez saisir vos identifiants.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.authService.login(this.username, this.password).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.error.set('Identifiants incorrects.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 401) {
          this.error.set('Identifiants incorrects. Vérifiez votre username et mot de passe.');
        } else if (err.status === 0) {
          this.error.set('Impossible de contacter le serveur. Vérifiez que Spring Boot tourne sur :8080.');
        } else {
          this.error.set('Erreur serveur. Réessayez dans quelques instants.');
        }
      }
    });
  }

  fillDemo(type: 'user' | 'admin'): void {
    if (type === 'user') {
      this.username = 'user-demo';
      this.password = 'User@1234';
    } else {
      this.username = 'admin-demo';
      this.password = 'Admin@1234';
    }
  }
}
