// src/app/services/agent.service.ts
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  AskRequest, CodeReviewRequest, ChatRequest,
  AgentResult, ApiResponse, AuditStats, HistoryItem
} from '../models/agent.models';

@Injectable({ providedIn: 'root' })
export class AgentService {

  private readonly API = '/api/v1/agent';

  // Historique local (session)
  history = signal<HistoryItem[]>([]);
  isLoading = signal<boolean>(false);

  constructor(private http: HttpClient) {
    this.loadHistory();
  }

  // ── Question technique ────────────────────────────────────────

  ask(request: AskRequest): Observable<ApiResponse<AgentResult>> {
    this.isLoading.set(true);
    return this.http.post<ApiResponse<AgentResult>>(`${this.API}/ask`, request).pipe(
      tap({
        next: (res) => {
          this.isLoading.set(false);
          if (res.success) this.addToHistory({
            id:          res.data.queryId,
            type:        'ask',
            title:       request.question.substring(0, 60) + '...',
            question:    request.question,
            answer:      res.data.answer,
            language:    request.language,
            timestamp:   new Date(),
            status:      res.data.status,
            processingMs: res.data.processingMs
          });
        },
        error: () => this.isLoading.set(false)
      })
    );
  }

  // ── Revue de code ─────────────────────────────────────────────

  review(request: CodeReviewRequest): Observable<ApiResponse<AgentResult>> {
    this.isLoading.set(true);
    return this.http.post<ApiResponse<AgentResult>>(`${this.API}/review`, request).pipe(
      tap({
        next: (res) => {
          this.isLoading.set(false);
          if (res.success) this.addToHistory({
            id:          res.data.queryId,
            type:        'review',
            title:       `[${request.analysisType}] ${request.language} - ${request.code.substring(0, 40)}...`,
            question:    request.code,
            answer:      res.data.answer,
            language:    request.language,
            timestamp:   new Date(),
            status:      res.data.status,
            processingMs: res.data.processingMs
          });
        },
        error: () => this.isLoading.set(false)
      })
    );
  }

  // ── Chat multi-tours ──────────────────────────────────────────

  chat(request: ChatRequest): Observable<ApiResponse<AgentResult>> {
    this.isLoading.set(true);
    return this.http.post<ApiResponse<AgentResult>>(`${this.API}/chat`, request).pipe(
      tap({ next: () => this.isLoading.set(false), error: () => this.isLoading.set(false) })
    );
  }

  // ── Audit sécurité (admin) ────────────────────────────────────

  securityAudit(request: CodeReviewRequest): Observable<ApiResponse<AgentResult>> {
    this.isLoading.set(true);
    return this.http.post<ApiResponse<AgentResult>>(`${this.API}/security-audit`, request).pipe(
      tap({ next: () => this.isLoading.set(false), error: () => this.isLoading.set(false) })
    );
  }

  // ── Statistiques admin ────────────────────────────────────────

  getStats(date?: string): Observable<ApiResponse<AuditStats>> {
    const params = date ? `?date=${date}` : '';
    return this.http.get<ApiResponse<AuditStats>>(`${this.API}/admin/stats${params}`);
  }

  // ── Health check ──────────────────────────────────────────────

  health(): Observable<any> {
    return this.http.get(`${this.API}/health`);
  }

  // ── Historique local ──────────────────────────────────────────

  private addToHistory(item: HistoryItem): void {
    const current = this.history();
    const updated = [item, ...current].slice(0, 50); // garder 50 max
    this.history.set(updated);
    sessionStorage.setItem('ai_agent_history', JSON.stringify(updated));
  }

  private loadHistory(): void {
    try {
      const saved = sessionStorage.getItem('ai_agent_history');
      if (saved) this.history.set(JSON.parse(saved));
    } catch {}
  }

  clearHistory(): void {
    this.history.set([]);
    sessionStorage.removeItem('ai_agent_history');
  }
}
