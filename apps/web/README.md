# On-Meet Web

React 18 + Vite + TypeScript + Tailwind CSS v4.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:5173

## Routes (MVP screens)

| Route | Screen |
|-------|--------|
| `/history` | S06 Transcript History |
| `/meets/:meetId` | S01, S02, S08 Meet room |
| `/meets/:meetId/processing` | S03 Processing |
| `/meets/:meetId/summary` | S04 Summary |
| `/meets/:meetId/transcript` | S05 Transcript detail |

## Structure

- `src/features/` — one folder per screen group (meet, summary, transcript, history, processing, share)
- `src/components/` — shared UI (`TranscriptLine`, `PermissionGate`)
- `src/lib/` — API client, types, Firebase/SignalR stubs
