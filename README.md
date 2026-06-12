# On-Meet

Videollamadas con transcripción en vivo, resúmenes IA y gestión de permisos (MVP S01–S08).

## Documentación

- [design.md](docs/design.md) — UX, pantallas S01–S08
- [architecture.md](docs/architecture.md) — Arquitectura, API, DDL, stack
- [prompt-stitch.md](docs/prompt-stitch.md) — Prompts Google Stitch

## Requisitos

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)
- [Docker](https://www.docker.com/) (PostgreSQL local; opcional — Development usa in-memory DB)

## Estructura

```
apps/web/                    React + Vite + TypeScript
apps/api/OnMeet.Api/         ASP.NET Core Web API + SignalR
apps/api/OnMeet.Worker/      Background worker (summary jobs)
packages/OnMeet.Contracts/   DTOs compartidos
packages/OnMeet.Persistence/ EF Core + PostgreSQL
```

## Arranque local

### 1. API (migraciones + seed en Development)

```bash
dotnet run --project apps/api/OnMeet.Api --launch-profile http
```

- API: http://localhost:5157
- Swagger: http://localhost:5157/swagger
- SignalR hub: `/hubs/meet-transcript`

> **Nota:** Con `UseInMemoryDatabase: true` (Development), reinicia la API para aplicar el seed inicial.

### 2. Worker (procesa jobs de resumen)

```bash
dotnet run --project apps/api/OnMeet.Worker
```

### 3. Frontend

```bash
cd apps/web
npm install
npm run dev
```

- App: http://localhost:5173
- Auth dev: header `X-Dev-User-Id` (automático; selector Host/Participante en la barra superior)

## URLs de demo (seed fijo)

| Escenario | URL |
|-----------|-----|
| **S01+S02** reunión en vivo | http://localhost:5173/meets/22222222-2222-2222-2222-222222222203 |
| **S04** resumen listo | http://localhost:5173/meets/22222222-2222-2222-2222-222222222201/summary |
| **S03** procesando → redirect | http://localhost:5173/meets/22222222-2222-2222-2222-222222222202/processing |
| **S06** historial | http://localhost:5173/history |

### IDs de seed

| Recurso | GUID |
|---------|------|
| Host | `11111111-1111-1111-1111-111111111101` |
| Participante | `11111111-1111-1111-1111-111111111102` |
| Meet live | `22222222-2222-2222-2222-222222222203` |
| Meet ready (summary) | `22222222-2222-2222-2222-222222222201` |
| Meet processing | `22222222-2222-2222-2222-222222222202` |

## Flujos E2E manuales

### A — Live → Summary

1. Abre la reunión en vivo (URL arriba).
2. Pulsa **Transcripción** → modal de consentimiento (S08) → activar.
3. Observa segmentos en el panel derecho (SignalR stub, ~2 s).
4. **Finalizar reunión** → S03 processing → redirect automático a S04 (con worker activo).

### B — Historial

1. Abre `/history`.
2. Busca/filtra meets seed.
3. Navega con chips a resumen, transcripción o procesando.

### C — Permisos (S07)

1. Abre S04 como **Host**.
2. Pulsa **Compartir** → selecciona participante → nivel de acceso → guardar.
3. Cambia el selector de usuario a **Participante** en la barra superior.
4. Recarga S04: el participante ve el resumen según permisos otorgados.

### D — Transcripción (S05)

1. Desde S04, **Ver transcripción completa**.
2. Busca texto (highlight) y descarga `.txt`.

## API principales

| Área | Métodos |
|------|---------|
| Transcript | `PATCH/GET /api/v1/meets/{id}/transcript`, `GET …/status`, `GET …/download` |
| Summary | `GET/POST /api/v1/meets/{id}/summary`, `GET …/status`, `GET …/download` |
| History | `GET /api/v1/transcripts/history` |
| Permissions | `GET/PUT /api/v1/meets/{id}/permissions` |
| Consent | `GET/POST /api/v1/users/consent/transcription` |

## Build

```bash
dotnet build OnMeet.sln
cd apps/web && npm run build
```

## Estado MVP

- **Implementado:** S01–S08 E2E con UI alineada a Stitch, SignalR stub STT, permisos, historial, consent.
- **Stub / fuera de alcance:** WebRTC real, Deepgram, Firebase JWT, S3, SQS, FCM, audio playback real.
