# On-Meet

Videollamadas con transcripción en vivo, resúmenes IA y gestión de permisos (MVP).

## Documentación

- [design.md](docs/design.md) — UX, pantallas S01–S08
- [architecture.md](docs/architecture.md) — Arquitectura, API, DDL, stack
- [prompt-stitch.md](docs/prompt-stitch.md) — Prompts Google Stitch

## Requisitos

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)

## Estructura

```
apps/web/              React + Vite + TypeScript
apps/api/OnMeet.Api/   ASP.NET Core Web API + SignalR
apps/api/OnMeet.Worker/ Background worker (summary jobs)
packages/OnMeet.Contracts/ DTOs compartidos
```

## Backend

```bash
dotnet build OnMeet.sln
dotnet run --project apps/api/OnMeet.Api
```

- API: https://localhost:5001 (ver `launchSettings.json`)
- Swagger: `/swagger` (Development)
- Health: `/health`
- SignalR: `/hubs/meet-transcript`

## Frontend

```bash
cd apps/web
npm install
npm run dev
```

Copia `.env.example` a `.env.local` y configura `VITE_API_URL`.

## Estado

Scaffold inicial — endpoints y servicios son stubs (`501` / placeholders).
