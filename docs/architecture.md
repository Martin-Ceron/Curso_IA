# On-Meet — Solutions Architecture Analysis

**Versión:** 1.0  
**Stack (PRD):** React · .NET · PostgreSQL · AWS S3 · Firebase · Deepgram / ElevenLabs  
**Referencias:** [design.md](design.md) · [prompt-stitch.md](prompt-stitch.md)  
**Benchmark producto:** Granola

---

## Executive summary

On-Meet extiende una **plataforma de comunicación en tiempo real** (videollamadas, voz, chat) con una **capa de artefactos IA**: STT en vivo + diarización, transcripciones durables en **S3**, metadatos en **PostgreSQL**, **resumen LLM** asíncrono post-reunión y **permisos Host → Participant**.

Arquitectura **orientada a eventos** alrededor del ciclo de vida de la meet:

- **Hot path:** audio → STT → segmentos → WebSocket (latencia **&lt; 2 s**)
- **Cold path:** transcript completo → cola → worker LLM → summary (**&lt; 2 min**)

---

## 1. User types

| Tipo | Descripción | Capacidades |
|------|-------------|-------------|
| **Host** | Crea o posee la reunión | Iniciar/finalizar meet; activar/pausar/detener transcripción; acceso completo a transcript, summary y action items; compartir/revocar permisos; descargar; reintentar pipeline IA |
| **Participant** | Asistente invitado | Unirse a meet; transcript en vivo solo si permitido; summary/transcript post-meet solo si Host compartió |
| **Platform user** (implícito) | Cuenta On-Meet autenticada | Puede ser Host o Participant según la meet |
| **System / worker** (técnico) | Servicios background | Ingesta audio, STT, persistencia de segmentos, jobs de resumen, notificaciones |

**Futuro (no MVP):** Org admin, compliance officer, billing admin (retención, políticas org).

**Auth:** Firebase (identidad) + API .NET (autorización por `Participant.role` + `TranscriptPermission`).

```mermaid
flowchart LR
    subgraph users [UserTypes]
        Host[Host]
        Participant[Participant]
    end
    subgraph platform [Platform]
        Meet[Meet]
        Transcript[Transcript]
        Summary[Summary]
    end
    Host -->|controls| Transcript
    Host -->|owns| Summary
    Host -->|grants| Participant
    Participant -->|conditional read| Transcript
    Participant -->|conditional read| Summary
```

---

## 2. Main entities

| Entidad | Propósito | Almacenamiento |
|---------|-----------|----------------|
| **User** | Identidad, consentimiento | Firebase Auth + fila PG |
| **Meet** | Contenedor de sesión video/voz | PostgreSQL |
| **Participant** | Usuario en meet con rol | PostgreSQL |
| **Transcript** | Metadatos de sesión de transcripción | PostgreSQL |
| **TranscriptSegment** | Fragmento de utterance | PG (hot) + S3 (archivo) |
| **Summary** | Artefacto IA post-reunión | PostgreSQL |
| **ActionItem** | Tarea detectada | PostgreSQL |
| **TranscriptPermission** | Grant de acceso por usuario | PostgreSQL |
| **Recording** (opcional) | Audio/video replay | S3 |
| **ProcessingJob** | Estado pipeline async | PostgreSQL / cola |
| **UserConsent** | Aceptación legal transcripción | PostgreSQL |

**Fuera del MVP IA (plataforma existente):** Chat, llamadas de voz — bounded contexts separados; IA se acopla solo a **Meet**.

### Estados de ciclo de vida

| Entidad | Estados |
|---------|---------|
| Meet | `scheduled` → `live` → `ended` |
| Transcript | `idle` → `live` → `paused` → `completed` \| `failed` |
| Summary | `pending` → `processing` → `ready` \| `failed` |

---

## 3. Business workflows

### WF-A — Reunión + transcripción en vivo

```mermaid
sequenceDiagram
    participant Host
    participant Client as ReactClient
    participant API as DotNetAPI
    participant STT as STTProvider
    participant PG as PostgreSQL
    participant S3 as AWSS3

    Host->>Client: Unirse, activar transcripción
    Client->>API: PATCH transcript start + consent
    API->>PG: Transcript status live
    loop Durante meet
        Client->>STT: Audio stream
        STT-->>API: Segmentos parciales/finales
        API->>PG: Insert segments
        API-->>Client: WS broadcast a autorizados
    end
    Host->>Client: Finalizar meet
    API->>PG: Meet ended, transcript completed
    API->>S3: transcript.json + transcript.txt
```

**Reglas:** Transcripción off por defecto; solo Host activa; aviso/consentimiento a participantes.

### WF-B — Procesamiento IA post-reunión

```mermaid
sequenceDiagram
    participant API as DotNetAPI
    participant Queue as JobQueue
    participant Worker as AIWorker
    participant LLM as LLMProvider
    participant PG as PostgreSQL
    participant FCM as Firebase

    API->>Queue: Enqueue SummaryJob
    Queue->>Worker: meetId
    Worker->>PG: Load transcript
    Worker->>LLM: Resumen + decisiones + action items
    Worker->>PG: Summary ready
    Worker->>FCM: Notify Host
```

**SLA:** resumen **&lt; 2 min**; reintento idempotente en fallo.

### WF-C — Compartir y permisos

1. Host elige nivel: solo resumen vs resumen + transcript completo.
2. API upsert `TranscriptPermission`.
3. Notificación Firebase (sin preview de transcript en push).
4. Participant accede a rutas de lectura.

### WF-D — Historial, búsqueda, export

1. Query de meets con metadata (PG).
2. Búsqueda full-text (`tsvector` MVP; OpenSearch en escala).
3. Descarga `.txt` vía presigned URL o stream API.

---

## 4. Expected scale

El PRD no define cifras; estas son **suposiciones de arquitectura**.

| Dimensión | MVP | Crecimiento 12–18 meses |
|-----------|-----|-------------------------|
| Usuarios registrados | 1K–10K | 100K+ |
| Meets live concurrentes | 10–100 | 1K+ |
| Meets transcritas concurrentes | 5–50 | 500+ |
| Duración media meet | 15–60 min | Igual |
| Segmentos por meet | 500–3K | Igual |
| Tamaño transcript | 50KB–500KB | Igual |
| Summary jobs / hora | 10–200 | 2K+ |
| Idiomas | ES + EN | 10+ |

**Cost drivers:** minutos STT (Deepgram/ElevenLabs); tokens LLM; egress S3.

**Métricas PRD (no funcionales):** latencia STT &lt; 2 s; precisión ≥ 90%; 80% activación transcripción; 70% meets con resumen; 85% utilidad percibida resúmenes.

---

## 5. Data relationships

```mermaid
erDiagram
    User ||--o{ Participant : joins
    Meet ||--|{ Participant : has
    Meet ||--o| Transcript : has_one
    Meet ||--o| Summary : has_one
    Meet ||--o| Recording : optional
    Transcript ||--|{ TranscriptSegment : contains
    Summary ||--|{ ActionItem : contains
    Meet ||--|{ TranscriptPermission : grants
    User ||--o{ TranscriptPermission : receives
    User ||--o| UserConsent : has
```

**Cardinalidad:**

- Meet → un Transcript activo por sesión (MVP).
- Meet → un Summary (regenerar = nueva versión o overwrite).
- `Participant` UNIQUE `(meet_id, user_id)`.
- `TranscriptPermission` UNIQUE `(meet_id, user_id)`.

**Consistencia:**

- Segmentos live: eventual consistency OK; orden por `start_ms`.
- Summary: consistencia fuerte antes de `ready`.
- S3: artefacto canónico al cerrar meet (checkpoints opcionales).

---

## 6. Realtime requirements

| Capacidad | Requisito | Patrón |
|-----------|-----------|--------|
| Video/voz | Plataforma existente WebRTC/SFU | Audio tap hacia STT |
| Transcripción UI | Latencia &lt; 2 s | WS `TranscriptSegment` deltas |
| Estado transcripción | Near-real-time | WS o poll 2–5 s |
| Fan-out participantes | Solo `canViewLiveTranscript` | Canal por `meetId` |
| Summary listo | Soft realtime | Poll 3–5 s o WS opcional |
| Notificaciones | Push resumen listo | Firebase Cloud Messaging |

**Canales recomendados (.NET):** SignalR hub `MeetTranscriptHub` o WebSocket raw.

**Fallos STT:** estado `reconnecting`; buffer server-side; mapeo speakers desde `Participant`.

---

## 7. File storage (AWS S3)

| Artefacto | Cuándo | Formato | Retención |
|-----------|--------|---------|-----------|
| Transcript completo | Fin meet (+ flush incremental opcional) | `.json`, `.txt` | Política org; MVP indefinido |
| Summary export | On demand | `.txt` / `.md` | Generado desde PG |
| Recording | Fin meet | `.webm` / `.mp4` | Lifecycle → Glacier |
| STT raw (opcional) | Debug | JSON proveedor | TTL corto |

```
s3://onmeet-transcripts/{env}/{meetId}/transcript.json
s3://onmeet-transcripts/{env}/{meetId}/transcript.txt
s3://onmeet-recordings/{env}/{meetId}/recording.webm
```

**Split PG vs S3:** PG = índice, permisos, búsqueda; S3 = archivo largo plazo.

**Seguridad:** SSE-KMS, sin acceso público, presigned URLs tras check de permisos en API.

---

## 8. AI requirements

### 8.1 Live — streaming STT

- Transcripción tiempo real, diarización multi-speaker, detección de idioma.
- Latencia &lt; 2 s; precisión ≥ 90% (audio claro).
- Salida: `speakerId`, `startMs`, `endMs`, `text`, `confidence`.
- Proveedores PRD: Deepgram, ElevenLabs — ver [ADR-001](#adr-001-stt-provider-deepgram-vs-elevenlabs).

### 8.2 Batch — LLM post-meet

- Trigger: meet ended + transcript `completed`.
- SLA &lt; 2 min → `Summary.ready`.
- Salidas: resumen ejecutivo, puntos clave, decisiones, action items + assignee.
- Meets largas: map-reduce por chunks de transcript.
- Proveedor LLM abstracto (Gemini / OpenAI / Claude).

### 8.3 Action items

- Extracción LLM; resolver assignee contra `Participant.displayName`.
- `source_segment_id` para cita en UI.

### 8.4 Soporte no-IA

- Full-text search (PostgreSQL).
- Export `.txt`.
- Sin fine-tuning en MVP.

---

## 9. C4 — Context diagram

```mermaid
flowchart TB
    subgraph actors [Actors]
        Host[Host]
        Participant[Participant]
    end
    subgraph onmeet [OnMeet Platform]
        App[OnMeet App React]
        API[API .NET]
        Workers[AI Workers]
    end
    subgraph external [External Systems]
        Firebase[Firebase Auth FCM]
        STT[STT Deepgram]
        LLM[LLM Provider]
        S3[AWS S3]
        PG[(PostgreSQL)]
        WebRTC[WebRTC SFU]
    end
    Host --> App
    Participant --> App
    App --> API
    App --> WebRTC
    App --> Firebase
    API --> PG
    API --> S3
    API --> STT
    API --> Firebase
    Workers --> PG
    Workers --> S3
    Workers --> LLM
    Workers --> Firebase
```

---

## 10. C4 — Container diagram

```mermaid
flowchart TB
    subgraph client [Client Tier]
        SPA[React SPA]
    end
    subgraph api_tier [API Tier]
        Gateway[ASP.NET Core API]
        SignalR[SignalR Hub Transcript]
    end
    subgraph workers_tier [Worker Tier]
        SummaryWorker[Summary Worker]
        STTBridge[STT Bridge Service optional]
    end
    subgraph data [Data Tier]
        PG[(PostgreSQL)]
        S3[(S3)]
        Redis[(Redis optional cache pubsub)]
    end
    subgraph messaging [Messaging]
        Queue[Queue SQS or Azure SB]
    end
  subgraph providers [Providers]
        Firebase[Firebase]
        STT[Deepgram]
        LLM[LLM API]
    end
    SPA --> Gateway
    SPA --> SignalR
    SPA --> Firebase
    Gateway --> PG
    Gateway --> S3
    Gateway --> Queue
    Gateway --> STT
    SignalR --> PG
    STTBridge --> STT
    Queue --> SummaryWorker
    SummaryWorker --> PG
    SummaryWorker --> S3
    SummaryWorker --> LLM
    SummaryWorker --> Firebase
```

---

## 11. MVP vs v2 — Componentes

| Componente | MVP | v2 |
|------------|-----|-----|
| React SPA (S01–S08) | Sí | Mobile app |
| ASP.NET Core REST API | Sí | Rate limiting por org |
| SignalR transcript stream | Sí | Multi-region |
| STT adapter (Deepgram) | Sí | Failover provider |
| STT bridge server-side | Recomendado | Per-participant tracks |
| PostgreSQL | Sí | Read replicas |
| S3 transcripts | Sí | Lifecycle Glacier |
| Queue + Summary worker | Sí | Prioridad colas premium |
| Firebase auth + FCM | Sí | — |
| PG full-text search | Sí | OpenSearch |
| Recording sync S05 | Opcional MVP | Siempre |
| Org settings F01 | No | Sí |
| Analytics F05 | No | Sí |
| Public share links F09 | No | Sí |
| Audit log permisos | Básico | Compliance export |

---

## 12. API design (MVP)

**Base:** `https://api.onmeet.com/v1`  
**Auth:** `Authorization: Bearer {firebaseIdToken}`

### REST

| Método | Ruta | Descripción | Rol |
|--------|------|-------------|-----|
| `PATCH` | `/meets/{meetId}/transcript` | `action`: start \| pause \| stop | Host |
| `GET` | `/meets/{meetId}/transcript/status` | Estado + idioma | Host, Participant* |
| `GET` | `/meets/{meetId}/transcript` | Segmentos paginados | Autorizado |
| `GET` | `/meets/{meetId}/transcript/download` | Presigned URL .txt | Autorizado + canDownload |
| `GET` | `/meets/{meetId}/summary` | Summary completo | Autorizado |
| `GET` | `/meets/{meetId}/summary/status` | Estado procesamiento | Host, Participant* |
| `POST` | `/meets/{meetId}/summary/retry` | Reintentar job | Host |
| `GET` | `/transcripts/history` | `?query&from&to&page` | User |
| `GET` | `/meets/{meetId}/permissions` | Lista permisos | Host |
| `PUT` | `/meets/{meetId}/permissions` | Body: `[{ userId, accessLevel }]` | Host |
| `POST` | `/users/consent/transcription` | Aceptar consentimiento | User |
| `POST` | `/meets/{meetId}/transcript/notify` | Notificar participantes | Host |

\*Participant según `TranscriptPermission`.

### WebSocket / SignalR

**Hub:** `/hubs/meet-transcript`  
**Subscribe:** `JoinMeet(meetId)` — valida permisos.

**Eventos servidor → cliente:**

| Evento | Payload |
|--------|---------|
| `SegmentReceived` | `TranscriptSegment` |
| `TranscriptStatusChanged` | `{ status, language }` |
| `SttConnectionChanged` | `{ status: connected \| reconnecting \| error }` |
| `SummaryStatusChanged` | `{ status, errorMessage? }` |

**Cliente → servidor (MVP mínimo):** solo subscribe; audio vía STT bridge server o token efímero.

### Ejemplo `PUT /meets/{id}/permissions`

```json
{
  "grants": [
    { "userId": "uuid-ana", "accessLevel": "summary" },
    { "userId": "uuid-carlos", "accessLevel": "full" }
  ]
}
```

`accessLevel`: `summary` → canViewSummary; `full` → summary + transcript + download.

---

## 13. PostgreSQL DDL sketch

Ver también índices para historial y búsqueda (sección 13.1).

```sql
-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enums
CREATE TYPE meet_status AS ENUM ('scheduled', 'live', 'ended', 'cancelled');
CREATE TYPE participant_role AS ENUM ('host', 'participant');
CREATE TYPE transcript_status AS ENUM ('idle', 'live', 'paused', 'completed', 'failed');
CREATE TYPE summary_status AS ENUM ('pending', 'processing', 'ready', 'failed');
CREATE TYPE processing_job_status AS ENUM ('queued', 'running', 'completed', 'failed');
CREATE TYPE access_level AS ENUM ('summary', 'full');

-- Users (sync from Firebase)
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    firebase_uid    VARCHAR(128) NOT NULL UNIQUE,
    email           VARCHAR(320),
    display_name    VARCHAR(255),
    avatar_url      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_consents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    consent_type    VARCHAR(64) NOT NULL DEFAULT 'transcription',
    copy_version    VARCHAR(32) NOT NULL,
    accepted_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, consent_type, copy_version)
);

CREATE TABLE meets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_user_id    UUID NOT NULL REFERENCES users(id),
    title           VARCHAR(500) NOT NULL,
    status          meet_status NOT NULL DEFAULT 'scheduled',
    started_at      TIMESTAMPTZ,
    ended_at        TIMESTAMPTZ,
    duration_sec    INTEGER,
    recording_s3_key TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_meets_host ON meets(host_user_id);
CREATE INDEX idx_meets_status_ended ON meets(status, ended_at DESC NULLS LAST);

CREATE TABLE participants (
    meet_id         UUID NOT NULL REFERENCES meets(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role            participant_role NOT NULL DEFAULT 'participant',
    display_name    VARCHAR(255),
    joined_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    left_at         TIMESTAMPTZ,
    PRIMARY KEY (meet_id, user_id)
);

CREATE INDEX idx_participants_user ON participants(user_id);

CREATE TABLE transcripts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meet_id         UUID NOT NULL UNIQUE REFERENCES meets(id) ON DELETE CASCADE,
    status          transcript_status NOT NULL DEFAULT 'idle',
    language        VARCHAR(10),
    s3_json_key     TEXT,
    s3_txt_key      TEXT,
    stt_provider    VARCHAR(32),
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transcripts_status ON transcripts(status);

CREATE TABLE transcript_segments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transcript_id   UUID NOT NULL REFERENCES transcripts(id) ON DELETE CASCADE,
    speaker_id      UUID,
    speaker_label   VARCHAR(255) NOT NULL,
    content         TEXT NOT NULL,
    start_ms        INTEGER NOT NULL,
    end_ms          INTEGER NOT NULL,
    confidence      REAL,
    is_final        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_segment_times CHECK (end_ms >= start_ms)
);

CREATE INDEX idx_segments_transcript_time ON transcript_segments(transcript_id, start_ms);
CREATE INDEX idx_segments_speaker ON transcript_segments(transcript_id, speaker_id);

-- Full-text search on segment content
ALTER TABLE transcript_segments ADD COLUMN search_vector tsvector
    GENERATED ALWAYS AS (to_tsvector('simple', coalesce(content, ''))) STORED;
CREATE INDEX idx_segments_fts ON transcript_segments USING GIN(search_vector);

CREATE TABLE summaries (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meet_id             UUID NOT NULL UNIQUE REFERENCES meets(id) ON DELETE CASCADE,
    status              summary_status NOT NULL DEFAULT 'pending',
    executive_summary   TEXT,
    key_points          JSONB NOT NULL DEFAULT '[]',
    decisions           JSONB NOT NULL DEFAULT '[]',
  llm_provider        VARCHAR(32),
    generated_at        TIMESTAMPTZ,
    error_message       TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_summaries_status ON summaries(status);

CREATE TABLE action_items (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    summary_id          UUID NOT NULL REFERENCES summaries(id) ON DELETE CASCADE,
    description         TEXT NOT NULL,
    assignee_user_id    UUID REFERENCES users(id),
    assignee_name       VARCHAR(255),
    source_segment_id   UUID REFERENCES transcript_segments(id),
    sort_order          INTEGER NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_action_items_summary ON action_items(summary_id);

CREATE TABLE transcript_permissions (
    meet_id                 UUID NOT NULL REFERENCES meets(id) ON DELETE CASCADE,
    user_id                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    can_view_summary        BOOLEAN NOT NULL DEFAULT FALSE,
    can_view_transcript     BOOLEAN NOT NULL DEFAULT FALSE,
    can_view_live_transcript BOOLEAN NOT NULL DEFAULT FALSE,
    can_download            BOOLEAN NOT NULL DEFAULT FALSE,
    granted_by_user_id      UUID REFERENCES users(id),
    granted_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at              TIMESTAMPTZ,
    PRIMARY KEY (meet_id, user_id)
);

CREATE INDEX idx_permissions_user ON transcript_permissions(user_id) WHERE revoked_at IS NULL;

CREATE TABLE processing_jobs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meet_id         UUID NOT NULL REFERENCES meets(id) ON DELETE CASCADE,
    job_type        VARCHAR(64) NOT NULL DEFAULT 'summary',
    status          processing_job_status NOT NULL DEFAULT 'queued',
    attempt_count   INTEGER NOT NULL DEFAULT 0,
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    error_message   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_jobs_meet_status ON processing_jobs(meet_id, status);
CREATE INDEX idx_jobs_queued ON processing_jobs(status, created_at) WHERE status = 'queued';

CREATE TABLE permission_audit_log (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meet_id         UUID NOT NULL REFERENCES meets(id) ON DELETE CASCADE,
    actor_user_id   UUID NOT NULL REFERENCES users(id),
    target_user_id  UUID NOT NULL REFERENCES users(id),
    action          VARCHAR(32) NOT NULL,
    payload         JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 13.1 Índices y queries — historial (S06)

**Listar meets transcritas de un usuario:**

```sql
-- Host: meets propias
SELECT m.*, t.status AS transcript_status, s.status AS summary_status
FROM meets m
JOIN transcripts t ON t.meet_id = m.id
LEFT JOIN summaries s ON s.meet_id = m.id
WHERE m.host_user_id = $userId AND m.status = 'ended'
ORDER BY m.ended_at DESC
LIMIT 50 OFFSET 0;

-- Participant: meets compartidas
SELECT m.*, t.status, s.status
FROM transcript_permissions tp
JOIN meets m ON m.id = tp.meet_id
JOIN transcripts t ON t.meet_id = m.id
LEFT JOIN summaries s ON s.meet_id = m.id
WHERE tp.user_id = $userId AND tp.revoked_at IS NULL AND tp.can_view_summary
ORDER BY m.ended_at DESC;
```

**Búsqueda full-text en segmentos:**

```sql
SELECT DISTINCT m.id, m.title, ts_rank(seg.search_vector, query) AS rank
FROM meets m
JOIN transcripts t ON t.meet_id = m.id
JOIN transcript_segments seg ON seg.transcript_id = t.id,
     plainto_tsquery('spanish', $searchTerm) query
WHERE seg.search_vector @@ query
  AND (m.host_user_id = $userId OR EXISTS (
    SELECT 1 FROM transcript_permissions tp
    WHERE tp.meet_id = m.id AND tp.user_id = $userId AND tp.revoked_at IS NULL
  ))
ORDER BY rank DESC
LIMIT 20;
```

**Nota:** usar configuración `spanish` / `english` según `transcripts.language`; considerar índice compuesto `(meet_id)` vía join para filtrar por usuario antes del FTS en v2.

---

## 14. Cross-cutting concerns

| Área | Implicación |
|------|-------------|
| **Security** | TLS, SSE-KMS S3, RBAC Host/Participant, audit log permisos, rotación keys STT |
| **Privacy** | Opt-in transcripción; push sin preview; derecho al olvido → borrar PG + S3 por meet |
| **Observability** | Trace `meetId`; métricas `stt_latency_ms`, `summary_job_duration_ms`, `segment_write_qps` |
| **Idempotencia** | `POST summary/retry` con mismo `meetId`; jobs con `attempt_count` |
| **Multilingüe** | `transcripts.language` BCP-47; FTS con diccionario correcto; prompt LLM por idioma |

---

## ADR-001: STT Provider — Deepgram vs ElevenLabs

**Estado:** Proposed (MVP)  
**Fecha:** 2026-06-01  
**Contexto:** PRD §13 lista [Deepgram](https://deepgram.com/) y [ElevenLabs](https://elevenlabs.io/). Requisitos: streaming &lt; 2 s latencia, diarización, ≥ 90% precisión, multilingüe, integración .NET.

### Opciones evaluadas

| Criterio | Deepgram | ElevenLabs |
|----------|----------|------------|
| **Streaming STT en vivo** | Core product (Nova-2, Live API) | Speech-to-Text en evolución; históricamente fuerte en TTS/voz |
| **Diarización** | Nativa en live + batch | Verificar API actual para diarización en meet multi-speaker |
| **Latencia** | Optimizado para realtime (&lt;300ms típico proveedor + red) | Dependiente de endpoint; validar en POC |
| **Multilingüe** | Amplio soporte idiomas | Amplio en TTS; STT revisar matriz de idiomas |
| **Precisión (audio claro)** | Benchmarks competitivos sector | POC obligatorio vs Deepgram en español/inglés |
| **Pricing modelo** | Por minuto audio procesado | Por carácter/minuto según producto STT |
| **SDK / .NET** | REST + WebSocket documentados | REST; integración similar |
| **Seguridad enterprise** | SOC2, opciones HIPAA | Revisar según contrato |
| **Alineación PRD** | Proveedor típico voice-to-text B2B | Más conocido por síntesis; STT como segundo uso |

### Decisión

**Primario MVP: Deepgram** (Live Transcription + diarization) detrás de interfaz `ISTTProvider` en .NET.

**ElevenLabs:** mantener como **implementación alternativa** tras POC de 1–2 semanas si paridad en streaming + diarización + coste.

### Patrón de integración

```csharp
public interface ISTTStreamingSession : IAsyncDisposable
{
    Task SendAudioAsync(ReadOnlyMemory<byte> pcm, CancellationToken ct);
    IAsyncEnumerable<TranscriptSegmentDto> ReadSegmentsAsync(CancellationToken ct);
}

public interface ISTTProvider
{
    Task<ISTTStreamingSession> OpenLiveSessionAsync(LiveSessionOptions options, CancellationToken ct);
}
```

- **Server-side bridge (recomendado):** API recibe audio del SFU o cliente seguro, reenvía a Deepgram; API keys nunca en browser.
- **Alternativa:** token efímero cliente → Deepgram directo (menor carga servidor; más exposición).

### Consecuencias

- **Positivas:** cumplimiento latencia PRD; comunidad ejemplos streaming; un adapter facilita swap.
- **Negativas:** coste variable por minuto; dependencia vendor; POC ElevenLabs consume tiempo si se exige dual-vendor día 1.

### Plan POC (ambos proveedores)

1. Audio sample 30 min ES + EN, 3–4 speakers.
2. Medir WER manual / latencia p95 segmento final.
3. Comparar coste proyectado: `concurrent_meets × avg_duration × $/min`.
4. Criterio go-live: p95 latencia &lt; 2 s y WER ≤ 10% en sample.

---

## 15. Folder structure (referencia implementación)

```
onmeet/
├── apps/
│   ├── web/                    # React SPA
│   └── api/                    # ASP.NET Core
│       ├── Controllers/
│       ├── Hubs/               # SignalR
│       ├── Services/
│       │   ├── Stt/            # ISTTProvider, DeepgramAdapter
│       │   ├── Summary/        # LLM summarization
│       │   └── Storage/        # S3 transcript writer
│       └── Workers/            # Summary job consumer
├── packages/
│   └── shared-contracts/       # DTOs OpenAPI
├── infrastructure/
│   ├── terraform/              # S3, RDS, queues
│   └── docker/
├── docs/
│   ├── design.md
│   ├── architecture.md         # this file
│   └── prompt-stitch.md
└── scripts/
    └── db/migrations/
```

---

## 16. Deployment strategy (resumen)

| Tier | Servicio | Notas |
|------|----------|-------|
| Edge | CDN + static React | S3/CloudFront o Vercel |
| API | ASP.NET en containers (ECS/K8s/App Service) | Auto-scale CPU; SignalR sticky sessions |
| Workers | Mismo cluster o Lambda+SQS | Scale por profundidad cola |
| Data | RDS PostgreSQL Multi-AZ | Backups diarios |
| Objects | S3 + KMS | Lifecycle en recordings |
| Auth | Firebase | JWT validation en API |
| Secrets | AWS Secrets Manager | Deepgram key, LLM key |

**Entornos:** `dev` · `staging` · `prod` — buckets y keys STT separados.

---

## 17. Security considerations (resumen)

- Validar Firebase JWT en cada request; claims `sub` → `users.firebase_uid`.
- Autorización meet-scoped: Host bypass read; Participant vía `transcript_permissions`.
- Presigned S3 TTL corto (5–15 min).
- Cifrado en reposo RDS + S3 SSE-KMS.
- Consentimiento versionado (`user_consents.copy_version`).
- Rate limit `PATCH transcript` y `summary/retry` por Host.
- No loguear contenido de segmentos en producción (PII).
- GDPR: endpoint delete meet → cascade PG + delete S3 prefix.

---

## 18. Stack recomendado (startup moderno)

Recomendación alineada con el PRD (React, .NET, PostgreSQL, S3, Firebase) y optimizada para **time-to-market**, **coste variable bajo al inicio** y **camino claro a escala**. Benchmark operativo: producto usage-based (minutos transcritos).

### 18.1 Resumen del stack

| Capa | Tecnología | Rol |
|------|------------|-----|
| Frontend | **React 18 + TypeScript + Vite** | SPA: meet, transcript live, resúmenes, historial |
| UI | **Tailwind CSS + shadcn/ui** | Design system rápido (ver [design.md](design.md) §14 Modern Minimal) |
| API | **ASP.NET Core 8** | REST, autorización, orquestación STT/LLM |
| Realtime | **SignalR** (+ Redis backplane al escalar) | Segmentos live, estado STT/resumen |
| Auth | **Firebase Authentication** | Login, JWT para API |
| Push | **Firebase Cloud Messaging** | Resumen listo, share (sin preview en push) |
| Base de datos | **PostgreSQL 16** (Neon o AWS RDS) | System of record, FTS búsqueda MVP |
| Cache / pub-sub | **Redis** (opcional MVP+, requerido multi-instancia) | SignalR backplane, rate limits |
| Object storage | **AWS S3** (+ SSE-KMS) | `transcript.json`, `.txt`, recordings |
| Cola async | **Amazon SQS** + worker .NET | Pipeline resumen post-meet |
| STT live | **Deepgram** (`ISTTProvider`) | Streaming, diarización — ver ADR-001 |
| LLM batch | **OpenAI GPT-4o-mini** o **Gemini 1.5 Flash** (`ILLMProvider`) | Resumen, decisiones, action items |
| Video / WebRTC | **LiveKit Cloud** (si no existe SFU) | Videollamada + audio tap hacia STT |
| Hosting FE | **Vercel** o **Cloudflare Pages** | Static + CDN global |
| Hosting API | **AWS ECS Fargate**, Railway o Fly.io | Containers .NET stateless |
| Observabilidad | **OpenTelemetry** → Grafana Cloud o **PostHog** + logs | Métricas PRD §10 |
| IaC | **Terraform** o Pulumi | Entornos reproducibles |

```mermaid
flowchart TB
    subgraph client [Cliente]
        React[React Vite]
        FirebaseSDK[Firebase Auth]
    end
    subgraph edge [Edge]
        CDN[Vercel Cloudflare]
    end
    subgraph api_tier [Backend]
        DotNet[ASP.NET Core 8]
        SignalR[SignalR Hub]
        Worker[Summary Worker]
    end
    subgraph data [Datos]
        PG[(PostgreSQL)]
        S3[(S3)]
        Redis[(Redis)]
    end
    subgraph messaging [Mensajería]
        SQS[SQS]
    end
    subgraph ai [IA]
        DG[Deepgram STT]
        LLM[LLM API]
    end
    subgraph rtc [Realtime AV]
        LK[LiveKit]
    end
    React --> CDN
    React --> DotNet
    React --> SignalR
    React --> FirebaseSDK
    DotNet --> PG
    DotNet --> S3
    DotNet --> SQS
    DotNet --> DG
    SignalR --> Redis
    SQS --> Worker
    Worker --> PG
    Worker --> S3
    Worker --> LLM
    Worker --> FirebaseSDK
    LK --> DotNet
```

---

### 18.2 Decisiones por capa

#### Frontend — React 18 + TypeScript + Vite

| | |
|--|--|
| **Por qué** | Coincide con PRD; ecosistema amplio; buen cliente SignalR; build rápido con Vite; TypeScript para permisos Host/Participant. |
| **Alternativas** | Next.js (SSR marketing); Remix; Vue/Nuxt si el equipo ya lo domina. |
| **Coste** | Hosting estático **$0–20/mes** MVP; CI **$0–20/mes**. |
| **Escala** | CDN global; cuello de botella en API/STT/WebRTC, no en FE. |

#### UI — Tailwind CSS + shadcn/ui

| | |
|--|--|
| **Por qué** | UI profesional en semanas; componentes accesibles editables; alineado con tokens Modern Minimal. |
| **Alternativas** | MUI, Chakra (más bundle); diseño 100% custom (más lento). |
| **Coste** | **$0** (OSS). |
| **Escala** | Sin impacto infra; mantener design system acotado (`TranscriptLine`, `ActionItemRow`, etc.). |

#### API — ASP.NET Core 8

| | |
|--|--|
| **Por qué** | PRD fija .NET; rendimiento; dominio tipado; SignalR nativo; workers en mismo runtime; apto B2B/enterprise. |
| **Alternativas** | NestJS (full TS); Go (menos DX dominio rico); FastAPI (ML-heavy, peor realtime unificado). |
| **Coste** | Fargate/Railway **~$30–150/mes** MVP (1–2 instancias). Licencias **$0**. |
| **Escala** | API stateless horizontal; Redis backplane para SignalR. |

#### Realtime — SignalR

| | |
|--|--|
| **Por qué** | Latencia PRD &lt; 2 s en transcript; fan-out por `meetId`; integración .NET. |
| **Alternativas** | Socket.io (si backend Node); Ably/Pusher (managed, **$25–100+/mes**); polling (no cumple SLA). |
| **Coste** | Incluido en API; Redis backplane **~$15–40/mes** con varias instancias. |
| **Escala** | Backplane obligatorio multi-réplica; decenas de miles de conexiones por instancia según hardware. |

#### Auth — Firebase Authentication

| | |
|--|--|
| **Por qué** | PRD explícito; SDK React; JWT estándar; evita construir auth en MVP. |
| **Alternativas** | Auth0, Clerk (SSO B2B, coste por MAU); Supabase Auth; Cognito (más fricción DX). |
| **Coste** | Free tier generoso en MVP; FCM incluido en ecosistema Firebase. |
| **Escala** | Escala con Google; autorización meet-scoped permanece en PostgreSQL. |

#### Base de datos — PostgreSQL 16

| | |
|--|--|
| **Por qué** | PRD; relaciones meets/permissions/segments; JSONB summaries; FTS MVP sin OpenSearch. |
| **Alternativas** | Neon (serverless, branching); Supabase (PG + extras); Cockroach (multi-región tardío); Mongo (peor permisos/FTS). |
| **Coste** | Neon/RDS small **$0–40/mes** MVP; crece con segmentos — archivar texto largo en S3. |
| **Escala** | Read replica historial; particionar `transcript_segments` por tiempo; OpenSearch si FTS en PG no basta. |

#### Object storage — AWS S3

| | |
|--|--|
| **Por qué** | PRD: transcripts en S3; presigned URLs; compliance export; separar blobs de PG. |
| **Alternativas** | Cloudflare R2 (sin egress a CF); GCS si stack GCP. |
| **Coste** | MVP **&lt;$5–20/mes**; egress en descargas puede crecer — CloudFront opcional. |
| **Escala** | Ilimitado por objeto; lifecycle Glacier en recordings; prefix por `meetId` para GDPR delete. |

#### Cola async — Amazon SQS + worker .NET

| | |
|--|--|
| **Por qué** | Resumen &lt; 2 min sin bloquear API; durable; escala workers independiente; reintentos S03. |
| **Alternativas** | Hangfire + PG (menos piezas, cola en OLTP); Azure Service Bus; Temporal (overkill MVP). |
| **Coste** | SQS **~$0** MVP; worker **~$20–80/mes** según concurrencia. |
| **Escala** | Más consumers por profundidad de cola; colas prioritarias en v2. |

#### STT live — Deepgram

| | |
|--|--|
| **Por qué** | PRD §13; streaming + diarización; ADR-001; latencia y precisión PRD. |
| **Alternativas** | ElevenLabs (POC); AssemblyAI; Azure Speech; Whisper self-hosted (ops alto). |
| **Coste** | **Mayor coste variable** (~$0.004–0.01+/min audio). 50 meets/día × 45 min ≈ miles USD/mes si alta activación. |
| **Escala** | Bridge server-side horizontal; control producto: opt-in, pause, límites por plan. |

#### LLM batch — GPT-4o-mini o Gemini 1.5 Flash

| | |
|--|--|
| **Por qué** | Resumen + decisiones + action items rápido y barato; map-reduce en meets largas. |
| **Alternativas** | Claude Haiku; GPT-4o (calidad↑ coste↑); LLaMA self-hosted. |
| **Coste** | **~$0.01–0.15/meet** típico; mucho menor que STT en meets largas. |
| **Escala** | Rate limits → cola + backoff; interfaz `ILLMProvider` abstracta. |

#### Video — LiveKit Cloud (condicional)

| | |
|--|--|
| **Por qué** | Si no hay SFU: estándar startup OSS+cloud; buen tap de audio hacia STT. |
| **Alternativas** | Daily.co, Twilio Video; Mediasoup self-hosted; Zoom SDK. |
| **Coste** | Free tier bajo; luego **~$0.01–0.03/participant-min**. |
| **Escala** | Regional SFU; colocar STT bridge cerca del SFU reduce latencia. |

#### Notificaciones — FCM + toasts in-app

| | |
|--|--|
| **Por qué** | PRD Firebase; resumen listo, share; privacidad sin preview en push. |
| **Alternativas** | OneSignal; email post-meet (v2); Slack (F06). |
| **Coste** | **$0** MVP. |
| **Escala** | Millones de mensajes/día; tokens dispositivo en PG o Firebase. |

#### Búsqueda — PostgreSQL FTS → OpenSearch

| | |
|--|--|
| **Por qué** | PRD búsqueda historial + in-transcript; `tsvector` MVP (§13.1 DDL). |
| **Alternativas** | OpenSearch; Algolia (**$$$**); `pg_trgm` como complemento. |
| **Coste** | MVP **$0** extra; OpenSearch **~$50–300+/mes** mínimo. |
| **Escala** | Índice async al cerrar meet; migrar cuando QPS FTS supere PG. |

#### Observabilidad — OpenTelemetry + Grafana Cloud / PostHog

| | |
|--|--|
| **Por qué** | Métricas PRD (80% activación, 2 min resumen, 2 s latencia, 85% utilidad); dashboard producto F05 es v2. |
| **Alternativas** | Datadog (**$100+/mes**); solo CloudWatch (pobre correlación); Mixpanel/Amplitude. |
| **Coste** | Grafana/PostHog **$0–50/mes** MVP. |
| **Escala** | Sampling de traces; métricas agregadas siempre activas. |

#### Hosting y CI/CD

| | |
|--|--|
| **Por qué** | Vercel/CF previews por PR; Fargate/Railway para .NET + SignalR; GitHub Actions. |
| **Alternativas** | Azure App Service; EKS (prematuro MVP); Lambda (SignalR/conexiones largas incómodas). |
| **Coste** | Infra total MVP (sin STT/LLM) **~$80–250/mes**. |
| **Escala** | Auto-scale API/workers; sticky sessions o backplane Redis para SignalR. |

---

### 18.3 Stacks alternativos (comparativa)

| Enfoque | Cuándo | Trade-off |
|---------|--------|-----------|
| **Recomendado (este doc)** React + .NET + PG + S3 + Firebase | PRD/contrato .NET; B2B + realtime | Dos lenguajes vs full-JS |
| **Full TypeScript** Remix + Nest + PG + Clerk | Equipo solo JS | Abandona .NET del PRD |
| **Supabase-heavy** React + Supabase + Edge Functions | MVP ultra-rápido | Permisos complejos y STT bridge mejor en servicio dedicado |
| **AWS maximalista** React + Lambda + RDS + S3 | Política todo-AWS | SignalR/live más incómodo |

---

### 18.4 Coste orientativo MVP (~100 usuarios activos)

| Componente | Orden mensual (USD) |
|------------|-------------------|
| Infra FE + API + PG + S3 + cola + Redis | $80–250 |
| Firebase Auth + FCM | ~$0 |
| STT Deepgram (% meets transcritas) | **$200–2,000+** |
| LLM summaries | $20–150 |
| LiveKit / video (si aplica) | $50–500 |
| Observabilidad | $0–50 |

**Implicación producto:** el pricing debe reflejar **minutos transcritos**, no solo seats — STT domina el coste marginal.

---

### 18.5 Orden de cuellos de botella al escalar

1. **STT** (coste + conexiones streaming)  
2. **WebRTC / SFU** (participantes concurrentes)  
3. **Writes `transcript_segments`** (IOPs PostgreSQL)  
4. **Workers LLM** (throughput post-meet)  
5. **Conexiones SignalR** (requiere Redis backplane)  
6. **Búsqueda** (FTS PostgreSQL → OpenSearch)

---

### 18.6 Alineación con secciones de este documento

| Sección | Relación con stack |
|---------|-------------------|
| §6 Realtime | SignalR + Deepgram bridge |
| §7 Storage | S3 + presigned URLs |
| §12 API | ASP.NET Core REST + hubs |
| §13 DDL | PostgreSQL 16 |
| ADR-001 | Deepgram primario; ElevenLabs alternativo |
| §16 Deployment | Vercel + ECS Fargate + SQS workers |
| §17 Security | Firebase JWT + SSE-KMS S3 |

---

## 19. Production architecture diagram

Diagrama listo para **producción** (entorno `prod`): capas desacopladas, secrets externos, tráfico TLS, y proveedores gestionados. Complementa §9–10 (C4) y §18 (stack).

### 19.1 Vista por capas (principal)

```mermaid
flowchart TB
    subgraph users [Users]
        HostUser[Host]
        ParticipantUser[Participant]
    end

    subgraph frontend [Frontend]
        direction TB
        CDN["CDN - Vercel or Cloudflare Pages"]
        SPA["React 18 SPA - Vite TypeScript"]
        UI["Tailwind + shadcn/ui - S01 to S08"]
        SRClient["SignalR Client - live transcript"]
        FBClient["Firebase Web SDK"]
        SPA --> UI
        SPA --> SRClient
        SPA --> FBClient
        CDN --> SPA
    end

    subgraph auth [Authentication]
        direction TB
        FirebaseAuth["Firebase Authentication"]
        FirebaseFCM["Firebase Cloud Messaging"]
        JWT["JWT ID Token validation"]
        RBAC["Meet RBAC - Host Participant"]
        Perms["TranscriptPermission grants"]
        FirebaseAuth --> JWT
        JWT --> RBAC
        RBAC --> Perms
    end

    subgraph edge [Edge and Load Balancing]
        ALB["AWS ALB - TLS termination"]
        WAF["AWS WAF optional"]
        WAF --> ALB
    end

    subgraph backend [Backend - .NET 8]
        direction TB
        API["ASP.NET Core API - REST v1"]
        Hub["SignalR Hub - MeetTranscriptHub"]
        STTBridge["STT Bridge Service"]
        Worker["Summary Worker Service"]
        STTBridge --> Hub
    end

    subgraph messaging [Async Messaging]
        SQS["Amazon SQS - summary jobs"]
        DLQ["SQS DLQ - failed jobs"]
        SQS --> DLQ
    end

    subgraph database [Database]
        direction TB
        PG[("PostgreSQL 16 - RDS or Neon")]
        PGReplica[("Read Replica - optional")]
        Redis[("Redis - ElastiCache or Upstash")]
        PG --> PGReplica
    end

    subgraph storage [Storage]
        direction TB
        S3Transcripts["S3 onmeet-transcripts - SSE-KMS"]
        S3Recordings["S3 onmeet-recordings - lifecycle"]
        Presign["Presigned URLs - API gated"]
        S3Transcripts --> Presign
        S3Recordings --> Presign
    end

    subgraph analytics [Analytics and Observability]
        direction TB
        OTel["OpenTelemetry SDK"]
        Metrics["Metrics - STT latency job duration"]
        Logs["Structured Logs - CloudWatch"]
        Traces["Distributed Traces"]
        ProductAnalytics["PostHog or Grafana Cloud"]
        Dashboards["Dashboards - SLA PRD"]
        OTel --> Metrics
        OTel --> Logs
        OTel --> Traces
        OTel --> ProductAnalytics
        ProductAnalytics --> Dashboards
    end

    subgraph ai_providers [AI Providers]
        direction TB
        Deepgram["Deepgram - live STT diarization"]
        ElevenLabs["ElevenLabs - STT fallback POC"]
        LLM["OpenAI or Gemini - summary action items"]
        Deepgram -.->|ADR-001 primary| STTBridge
        ElevenLabs -.->|optional adapter| STTBridge
        LLM --> Worker
    end

    subgraph rtc [Realtime Media - optional]
        LiveKit["LiveKit Cloud - WebRTC SFU"]
    end

    HostUser --> SPA
    ParticipantUser --> SPA
    FBClient --> FirebaseAuth
    FBClient --> FirebaseFCM
    SPA --> ALB
    SRClient --> ALB
    ALB --> API
    ALB --> Hub
    API --> JWT
    API --> PG
    API --> Redis
    API --> S3Transcripts
    API --> SQS
    API --> STTBridge
    Hub --> Redis
    Hub --> PG
    STTBridge --> Deepgram
    SQS --> Worker
    Worker --> PG
    Worker --> S3Transcripts
    Worker --> LLM
    Worker --> FirebaseFCM
    API --> Presign
    SPA --> LiveKit
    LiveKit --> STTBridge
    API --> OTel
    Worker --> OTel
    SPA --> ProductAnalytics
```

### 19.2 Mapa de capas → tecnología

| Capa | Componentes producción | Responsabilidad |
|------|------------------------|-----------------|
| **Frontend** | React SPA, Vite, Tailwind/shadcn, SignalR client | UI S01–S08, transcript live, historial, export UX |
| **Backend** | ASP.NET Core API, SignalR Hub, STT Bridge, Summary Worker, SQS consumer | REST, autorización, streaming segmentos, jobs IA, presigned URLs |
| **Database** | PostgreSQL 16, Redis | Metadatos meets, segments index, permissions, jobs, FTS; backplane SignalR |
| **Authentication** | Firebase Auth, JWT validation, RBAC meet-scoped | Login, tokens, Host vs Participant, `TranscriptPermission` |
| **Storage** | S3 transcripts + recordings, SSE-KMS | `transcript.json`, `.txt`, grabaciones, compliance export |
| **Analytics** | OpenTelemetry, Grafana Cloud / PostHog, CloudWatch | Métricas PRD: latencia STT, % activación, duración resumen, errores |
| **AI providers** | Deepgram (STT), LLM API (batch), ElevenLabs (opcional) | Transcripción live, resumen/decisiones/action items |

### 19.3 Flujos de datos en producción

```mermaid
sequenceDiagram
    participant U as User Browser
    participant FE as Frontend SPA
    participant Auth as Firebase Auth
    participant ALB as ALB TLS
    participant API as ASP.NET API
    participant Hub as SignalR Hub
    participant STT as Deepgram
    participant PG as PostgreSQL
    participant S3 as S3
    participant Q as SQS
    participant W as Summary Worker
    participant LLM as LLM Provider
    participant AN as Analytics
    participant FCM as Firebase FCM

    U->>FE: Login
    FE->>Auth: Authenticate
    Auth-->>FE: ID Token JWT
    FE->>ALB: REST + WSS with Bearer token
    ALB->>API: Forward
    API->>Auth: Validate JWT
    API->>AN: Trace span

    Note over FE,STT: Live transcription path
    FE->>API: PATCH transcript start
    API->>PG: transcript status live
    FE->>STT: Audio stream via STT Bridge
    STT-->>API: Segment deltas
    API->>PG: Insert segments
    API->>Hub: Broadcast SegmentReceived
    Hub-->>FE: Live transcript S02

    Note over API,S3: Meet end path
    FE->>API: End meet
    API->>PG: meet ended transcript completed
    API->>S3: transcript.json and transcript.txt
    API->>Q: Enqueue SummaryJob
    Q->>W: Consume job
    W->>PG: Load segments
    W->>S3: Read canonical transcript
    W->>LLM: Summarize extract actions
    W->>PG: summary ready
    W->>FCM: Push Host summary ready
    W->>AN: Job duration metric
```

### 19.4 Despliegue físico (AWS referencia)

```mermaid
flowchart LR
    subgraph internet [Internet]
        Users[Users HTTPS]
    end

    subgraph aws [AWS Region prod]
        subgraph public_subnet [Public]
            ALB2[Application Load Balancer]
        end
        subgraph private_subnet [Private]
            ECS[ECS Fargate - API Hub Worker]
            RDS[(RDS PostgreSQL)]
            ElastiCache[(ElastiCache Redis)]
        end
        subgraph storage_aws [Storage]
            S3buckets[S3 Buckets KMS]
        end
        subgraph integration [Integration]
            SQS2[SQS]
            Secrets[Secrets Manager]
            CW[CloudWatch]
        end
    end

    subgraph saas [Managed SaaS]
        Vercel[Vercel CDN - Frontend]
        FirebaseSaaS[Firebase]
        DeepgramSaaS[Deepgram]
        LLMSaaS[OpenAI Gemini]
        ObsSaaS[Grafana PostHog]
        LiveKitSaaS[LiveKit]
    end

    Users --> Vercel
    Users --> ALB2
    Vercel --> FirebaseSaaS
    ALB2 --> ECS
    ECS --> RDS
    ECS --> ElastiCache
    ECS --> S3buckets
    ECS --> SQS2
    ECS --> Secrets
    ECS --> DeepgramSaaS
    ECS --> LLMSaaS
    ECS --> FirebaseSaaS
    ECS --> CW
    ECS --> ObsSaaS
    Users --> LiveKitSaaS
    LiveKitSaaS --> ECS
```

### 19.5 Controles de producción (checklist)

| Área | Control |
|------|---------|
| **Frontend** | CDN HTTPS, CSP headers, env vars por `dev/staging/prod`, no secrets en bundle |
| **Backend** | Health checks ALB, auto-scaling ECS, graceful shutdown workers, idempotent SQS |
| **Database** | RDS Multi-AZ, backups automáticos, connection pooling, migraciones versionadas |
| **Authentication** | JWT expiry corto, refresh Firebase, revocación permisos en tiempo real |
| **Storage** | Buckets privados, SSE-KMS, lifecycle recordings, delete cascade GDPR |
| **Analytics** | RED metrics, alertas p95 STT &gt; 2s, job &gt; 2 min, sampling traces en alto tráfico |
| **AI providers** | API keys en Secrets Manager, rate limit + retry, circuit breaker STT, adapter pattern |

### 19.6 Relación con otros diagramas

| Diagrama | Uso |
|----------|-----|
| §9 Context | Vista negocio / actores |
| §10 Container | Contenedores lógicos |
| §18.1 Stack | Stack startup resumido |
| **§19 Production** | **Handoff infra + seguridad + proveedores externos** |

---

*Documento generado para On-Meet MVP — AI Transcription & Summaries.*
