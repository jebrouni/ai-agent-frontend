// src/app/components/dashboard/dashboard.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AgentService } from '../../services/agent.service';
import { AuthService } from '../../services/auth.service';
import { HistoryItem } from '../../models/agent.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  serverStatus = signal<'checking' | 'up' | 'down'>('checking');
  
  constructor(
    public agentService: AgentService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.checkServer();
  }

  checkServer(): void {
    this.serverStatus.set('checking');
    this.agentService.health().subscribe({
      next:  () => this.serverStatus.set('up'),
      error: () => this.serverStatus.set('down')
    });
  }

  get totalRequests(): number {
    return this.agentService.history().length;
  }

  get successRate(): string {
    const history = this.agentService.history();
    if (!history.length) return '0%';
    const success = history.filter(h => h.status === 'SUCCESS').length;
    return Math.round((success / history.length) * 100) + '%';
  }

  get avgTime(): string {
    const history = this.agentService.history().filter(h => h.processingMs);
    if (!history.length) return '0ms';
    const avg = history.reduce((sum, h) => sum + (h.processingMs || 0), 0) / history.length;
    return avg > 1000 ? `${(avg / 1000).toFixed(1)}s` : `${Math.round(avg)}ms`;
  }

  getTypeLabel(type: string): string {
    const map: Record<string, string> = { ask: 'Question', review: 'Code Review', chat: 'Chat' };
    return map[type] || type;
  }

  getTypeBadge(type: string): string {
    const map: Record<string, string> = { ask: 'badge-info', review: 'badge-warning', chat: 'badge-purple' };
    return map[type] || 'badge-info';
  }

  getStatusBadge(status: string): string {
    return status === 'SUCCESS' ? 'badge-success' : 'badge-error';
  }

  clearHistory(): void {
    this.agentService.clearHistory();
  }
}
