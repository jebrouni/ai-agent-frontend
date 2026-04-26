// src/app/components/chat/chat.component.ts
import { Component, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgentService } from '../../services/agent.service';
import { ChatMessage } from '../../models/agent.models';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent implements AfterViewChecked {

  @ViewChild('messagesEnd') messagesEnd!: ElementRef;

  messages   = signal<ChatMessage[]>([]);
  input      = '';
  language   = 'java';
  loading    = signal(false);
  error      = signal('');

  systemPrompt = 'Tu es un expert en développement logiciel. Réponds en français.';

  suggestions = [
    'Explique-moi les transactions Spring',
    'Comment éviter les problèmes N+1 avec JPA ?',
    'Qu\'est-ce que le pattern Circuit Breaker ?',
    'Comment sécuriser une API REST avec JWT ?',
  ];

  constructor(private agentService: AgentService) {}

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  sendMessage(): void {
    const content = this.input.trim();
    if (!content || this.loading()) return;

    // Ajouter le message utilisateur
    const userMsg: ChatMessage = { role: 'user', content };
    this.messages.update(msgs => [...msgs, userMsg]);
    this.input = '';
    this.error.set('');
    this.loading.set(true);

    // Appeler l'API
    this.agentService.chat({
      systemPrompt: this.systemPrompt,
      messages:     this.messages(),
      language:     this.language
    }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success && res.data.answer) {
          const assistantMsg: ChatMessage = {
            role: 'assistant',
            content: res.data.answer
          };
          this.messages.update(msgs => [...msgs, assistantMsg]);
        } else {
          this.error.set('L\'agent n\'a pas pu répondre. Réessayez.');
          // Retirer le dernier message utilisateur
          this.messages.update(msgs => msgs.slice(0, -1));
          this.input = content;
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.messages.update(msgs => msgs.slice(0, -1));
        this.input = content;
        if (err.status === 429) this.error.set('Limite de requêtes dépassée. Attendez 1 minute.');
        else this.error.set('Erreur serveur. Vérifiez que Spring Boot tourne.');
      }
    });
  }

  useSuggestion(s: string): void {
    this.input = s;
    this.sendMessage();
  }

  clearChat(): void {
    this.messages.set([]);
    this.error.set('');
    this.input = '';
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  private scrollToBottom(): void {
    try {
      this.messagesEnd?.nativeElement.scrollIntoView({ behavior: 'smooth' });
    } catch {}
  }

  getTime(): string {
    return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
}
