// src/environments/environment.ts — Développement
export const environment = {
  production: false,
  apiUrl: '/api/v1',
  keycloak: {
    url: 'http://localhost:8180',
    realm: 'ai-agent-realm',
    clientId: 'ai-agent-client'
  }
};
