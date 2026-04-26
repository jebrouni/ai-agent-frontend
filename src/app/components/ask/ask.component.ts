// src/app/components/ask/ask.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgentService } from '../../services/agent.service';
import { AgentResult } from '../../models/agent.models';

@Component({
  selector: 'app-ask',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ask.component.html',
  styleUrls: ['./ask.component.scss']
})
export class AskComponent {

  // Formulaire
  question = '';
  language = 'java';
  context  = '';
  priority = 'NORMAL';

  // État
  result   = signal<AgentResult | null>(null);
  error    = signal('');
  loading  = signal(false);

  languages = [
    { value: 'java',       label: 'Java' },
    { value: 'python',     label: 'Python' },
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'spring',     label: 'Spring Boot' },
    { value: 'sql',        label: 'SQL' },
    { value: 'docker',     label: 'Docker' },
    { value: 'angular',    label: 'Angular' },
    { value: 'autre',      label: 'Autre' },
  ];

  priorities = [
    { value: 'LOW',      label: 'Faible' },
    { value: 'NORMAL',   label: 'Normal' },
    { value: 'HIGH',     label: 'Haute' },
    { value: 'CRITICAL', label: 'Critique' },
  ];

  examples = [
    'Comment fonctionne @Transactional en Spring Boot ?',
    'Qu\'est-ce que le pattern Repository avec JPA ?',
    'Différence entre List, Set et Map en Java ?',
    'Comment optimiser une requête SQL avec des index ?',
    'Comment créer une API REST sécurisée avec Spring Security ?',
  ];

  constructor(private agentService: AgentService) {}

  onSubmit(): void {
    if (!this.question.trim()) {
      this.error.set('La question ne peut pas être vide.');
      return;
    }

    this.error.set('');
    this.result.set(null);
    this.loading.set(true);

    this.agentService.ask({
      question: this.question,
      language: this.language,
      context:  this.context || undefined,
      priority: this.priority as any
    }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          this.result.set(res.data);
        } else {
          this.error.set('Erreur lors du traitement de la question.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 401) this.error.set('Session expirée. Reconnectez-vous.');
        else if (err.status === 429) this.error.set('Limite de requêtes dépassée. Attendez 1 minute.');
        else this.error.set('Erreur serveur. Vérifiez que Spring Boot tourne.');
      }
    });
  }

  useExample(example: string): void {
    this.question = example;
  }

  reset(): void {
    this.question = '';
    this.context  = '';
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
