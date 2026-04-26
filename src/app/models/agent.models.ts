// src/app/models/agent.models.ts

// ── Requêtes ─────────────────────────────────────────────────

export interface AskRequest {
  question: string;
  language?: string;
  context?: string;
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
}

export interface CodeReviewRequest {
  code: string;
  language: string;
  problemDescription?: string;
  analysisType?: 'CORRECTION' | 'OPTIMISATION' | 'REVIEW' | 'SECURITE';
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  systemPrompt?: string;
  messages: ChatMessage[];
  language?: string;
}

// ── Réponses ─────────────────────────────────────────────────

export interface AgentResult {
  queryId: string;
  answer: string;
  modelUsed: string;
  inputTokens: number;
  outputTokens: number;
  processingMs: number;
  completedAt: string;
  status: 'SUCCESS' | 'FALLBACK' | 'ERROR' | 'PARTIAL';
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  userId?: string;
  username?: string;
  timestamp: string;
  errorCode?: string;
}

export interface AuditStats {
  date: string;
  totalInputTokens: number;
  totalOutputTokens: number;
  askCount: number;
  reviewCount: number;
  securityAuditCount: number;
  successCount: number;
  fallbackCount: number;
  totalProcessingMs: number;
}

// ── Auth ──────────────────────────────────────────────────────

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface UserInfo {
  sub: string;
  preferred_username: string;
  email: string;
  name: string;
  realm_access?: { roles: string[] };
}

// ── Historique local ─────────────────────────────────────────

export interface HistoryItem {
  id: string;
  type: 'ask' | 'review' | 'chat';
  title: string;
  question?: string;
  answer?: string;
  language?: string;
  timestamp: Date;
status: 'SUCCESS' | 'FALLBACK' | 'ERROR' | 'PARTIAL';
  processingMs?: number;
}
