// src/app/components/review/review.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgentService } from '../../services/agent.service';
import { AuthService } from '../../services/auth.service';
import { AgentResult } from '../../models/agent.models';

@Component({
  selector: 'app-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './review.component.html',
  styleUrls: ['./review.component.scss']
})
export class ReviewComponent {

  code               = '';
  language           = 'java';
  analysisType       = 'CORRECTION';
  problemDescription = '';

  result  = signal<AgentResult | null>(null);
  error   = signal('');
  loading = signal(false);

  languages = [
    { value: 'java',       label: 'Java' },
    { value: 'python',     label: 'Python' },
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'sql',        label: 'SQL' },
    { value: 'php',        label: 'PHP' },
    { value: 'csharp',     label: 'C#' },
  ];

  analysisTypes = [
    { value: 'CORRECTION',   label: '🐛 Correction de bugs',    desc: 'Détecter et corriger les erreurs' },
    { value: 'OPTIMISATION', label: '⚡ Optimisation',          desc: 'Améliorer les performances' },
    { value: 'REVIEW',       label: '🔍 Revue complète',        desc: 'Analyse qualité globale' },
    { value: 'SECURITE',     label: '🛡️ Audit sécurité',       desc: 'OWASP Top 10 + CVSS' },
  ];

  codeExamples: Record<string, string> = {
    injection: `public List<User> getUsers(String name) {
  String sql = "SELECT * FROM users WHERE name = '" + name + "'";
  return jdbcTemplate.query(sql, new UserRowMapper());
}`,
    npe: `public String getUserEmail(Long id) {
  User user = userRepository.findById(id);
  return user.getEmail().toLowerCase();
}`,
    perf: `public List<Order> getOrdersWithProducts() {
  List<Order> orders = orderRepository.findAll();
  for (Order order : orders) {
    List<Product> products = productRepository.findByOrderId(order.getId());
    order.setProducts(products);
  }
  return orders;
}`,
  };

  constructor(
    private agentService: AgentService,
    public authService: AuthService
  ) {}

  onSubmit(): void {
    if (!this.code.trim()) {
      this.error.set('Le code source ne peut pas être vide.');
      return;
    }

    this.error.set('');
    this.result.set(null);
    this.loading.set(true);

    const request = {
      code:               this.code,
      language:           this.language,
      analysisType:       this.analysisType as any,
      problemDescription: this.problemDescription || undefined
    };

    const obs = this.analysisType === 'SECURITE' && this.authService.isAdmin()
      ? this.agentService.securityAudit(request)
      : this.agentService.review(request);

    obs.subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) this.result.set(res.data);
        else this.error.set('Erreur lors de l\'analyse.');
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 403) this.error.set('Accès refusé. L\'audit sécurité nécessite le rôle AI_ADMIN.');
        else if (err.status === 429) this.error.set('Limite de requêtes dépassée.');
        else this.error.set('Erreur serveur.');
      }
    });
  }

  loadExample(key: string): void {
    this.code = this.codeExamples[key];
    if (key === 'injection') { this.analysisType = 'SECURITE'; this.language = 'java'; }
    if (key === 'npe')       { this.analysisType = 'CORRECTION'; this.language = 'java'; }
    if (key === 'perf')      { this.analysisType = 'OPTIMISATION'; this.language = 'java'; }
  }

  reset(): void {
    this.code = '';
    this.problemDescription = '';
    this.result.set(null);
    this.error.set('');
  }

  copyAnswer(): void {
    const answer = this.result()?.answer;
    if (answer) navigator.clipboard.writeText(answer);
  }

  getStatusClass(status: string): string {
    return status === 'SUCCESS' ? 'badge-success' : 'badge-warning';
  }

  formatTime(ms: number): string {
    return ms > 1000 ? `${(ms/1000).toFixed(1)}s` : `${ms}ms`;
  }
}
