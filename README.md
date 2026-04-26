# 🎨 AI Agent Frontend — Angular 17

Interface Angular pour l'Enterprise AI Code Agent Spring Boot.

---

## 🏗️ Structure du projet

```
src/app/
├── components/
│   ├── login/         ← Page de connexion Keycloak
│   ├── navbar/        ← Barre de navigation (rôles, logout)
│   ├── dashboard/     ← Tableau de bord (stats, historique)
│   ├── ask/           ← Question technique à l'agent IA
│   ├── review/        ← Analyse et correction de code
│   └── chat/          ← Conversation multi-tours
├── services/
│   ├── auth.service.ts   ← Gestion JWT + Keycloak
│   └── agent.service.ts  ← Appels API Spring Boot
├── guards/
│   └── auth.guard.ts     ← Protection des routes
├── interceptors/
│   └── auth.interceptor.ts ← Injection du Bearer Token
└── models/
    └── agent.models.ts   ← Interfaces TypeScript
```

---

## 🚀 Démarrage rapide

### Prérequis

- Node.js 18+ et npm
- Angular CLI 17 : `npm install -g @angular/cli`
- Spring Boot API en cours sur `:8080`
- Keycloak en cours sur `:8180`

### Installation

```bash
# Cloner ou extraire le projet
cd ai-agent-frontend

# Installer les dépendances
npm install

# Lancer en développement (avec proxy vers Spring Boot)
npm start

# L'app sera disponible sur : http://localhost:4200
```

### Build production

```bash
npm run build:prod
# Résultat dans dist/ai-agent-frontend/
```

---

## 🔐 Authentification

Le frontend gère l'authentification via l'API Spring Boot `/api/v1/auth/token` qui communique avec Keycloak.

**Comptes de démo :**

| Utilisateur | Mot de passe | Rôle |
|-------------|-------------|------|
| `user-demo` | `User@1234` | AI_USER |
| `admin-demo` | `Admin@1234` | AI_USER + AI_ADMIN |

---

## 📡 Pages disponibles

| Route | Description | Rôle requis |
|-------|-------------|-------------|
| `/login` | Connexion Keycloak | Public |
| `/dashboard` | Tableau de bord | AI_USER |
| `/ask` | Question technique | AI_USER |
| `/review` | Revue de code | AI_USER |
| `/chat` | Chat multi-tours | AI_USER |

---

## ⚙️ Configuration

Pour changer l'URL de Spring Boot ou Keycloak, modifie :

**`proxy.conf.json`** — pour le proxy de développement :
```json
{
  "/api": {
    "target": "http://localhost:8080"
  }
}
```

**`src/environments/environment.ts`** — pour les URLs :
```typescript
export const environment = {
  apiUrl: '/api/v1',
  keycloak: {
    url: 'http://localhost:8180',
    realm: 'ai-agent-realm',
    clientId: 'ai-agent-client'
  }
};
```

---

## 🛠️ Stack technique

| Technologie | Version | Rôle |
|------------|---------|------|
| Angular | 17 | Framework SPA |
| TypeScript | 5.4 | Langage |
| Angular Signals | 17 | État réactif |
| HttpClient | 17 | Appels API REST |
| Angular Router | 17 | Navigation |
| SCSS | — | Styles |
