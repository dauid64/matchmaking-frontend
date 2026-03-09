# Matchmaking Frontend

Frontend de um sistema de matchmaking para jogos, onde jogadores entram em uma fila e são pareados com outros jogadores de MMR (Matchmaking Rating) similar.

## Funcionalidades

- **Registro de jogador**: Inserção de username e MMR para entrar na fila de matchmaking
- **Busca em tempo real**: Utiliza Server-Sent Events (SSE) para receber notificações de partida encontrada
- **Sistema de ranks**: Exibição do rank dos jogadores baseado no MMR
  - Bronze: < 1000
  - Silver: 1000 - 1999
  - Gold: 2000 - 2999
  - Diamond: 3000+
- **Feedback visual**: Estados de busca, partida encontrada e nenhum jogador compatível

## Tecnologias

- **React 19** com **TypeScript**
- **Vite** como build tool
- **ESLint** para linting

## Pré-requisitos

- Node.js
- Backend do matchmaking rodando em `http://localhost:3000`

## Instalação

```bash
npm install
```

## Scripts

```bash
# Servidor de desenvolvimento
npm run dev

# Build de produção
npm run build

# Lint
npm run lint

# Preview do build
npm run preview
```

## API

O frontend se comunica com o backend através de dois endpoints:

- `POST /player` - Adiciona o jogador na fila de matchmaking
- `GET /notification/stream/{playerId}` - SSE para receber notificação de partida encontrada
