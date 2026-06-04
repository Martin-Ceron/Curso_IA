# On-Meet

Videollamadas con transcripción en vivo, resúmenes IA y gestión de permisos (MVP).

## Documentación

- [design.md](docs/design.md) — UX, pantallas S01–S08
- [architecture.md](docs/architecture.md) — Arquitectura, API, DDL, stack
- [prompt-stitch.md](docs/prompt-stitch.md) — Prompts Google Stitch

## Requisitos

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)
- [Docker](https://www.docker.com/) (PostgreSQL local)

## Estructura

```
apps/web/                    React + Vite + TypeScript
apps/api/OnMeet.Api/         ASP.NET Core Web API + SignalR
apps/api/OnMeet.Worker/      Background worker (summary jobs)
packages/OnMeet.Contracts/   DTOs compartidos
packages/OnMeet.Persistence/ EF Core + PostgreSQL
```

## Demo E2E — Meeting Summary (S03 → S04)

### 1. Base de datos

```bash
cd infrastructure/docker
docker compose up -d
```

### 2. API (aplica migraciones + seed en Development)

```bash
dotnet run --project apps/api/OnMeet.Api --launch-profile http
```

- API: http://localhost:5157
- Swagger: http://localhost:5157/swagger
- Health: http://localhost:5157/health

### 3. Worker (procesa jobs de resumen)

```bash
dotnet run --project apps/api/OnMeet.Worker
```

### 4. Frontend

```bash
cd apps/web
npm install
cp .env.example .env.local   # si no existe
npm run dev
```

- App: http://localhost:5173
- Auth dev: header `X-Dev-User-Id` (automático como Host en el navegador)

### URLs de demo (seed fijo)

| Escenario | URL |
|-----------|-----|
| S04 resumen listo | http://localhost:5173/meets/22222222-2222-2222-2222-222222222201/summary |
| S03 procesando → redirect | http://localhost:5173/meets/22222222-2222-2222-2222-222222222202/processing |
| Historial | http://localhost:5173/history |

**Dev user (Host):** `11111111-1111-1111-1111-111111111101`

### API de resumen

| Método | Ruta |
|--------|------|
| GET | `/api/v1/meets/{meetId}/summary` |
| GET | `/api/v1/meets/{meetId}/summary/status` |
| POST | `/api/v1/meets/{meetId}/summary/retry` |
| GET | `/api/v1/meets/{meetId}/summary/download` |

## Build

```bash
dotnet build OnMeet.sln
cd apps/web && npm run build
```

## Estado

- **Implementado:** flujo post-reunión S03/S04, PostgreSQL, worker LLM stub, UI Stitch (sidebar + resumen ES).
- **Stub / fuera de alcance MVP actual:** STT en vivo, Firebase JWT, S3, SQS, S05–S08 completos.
