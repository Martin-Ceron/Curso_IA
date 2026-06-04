# On-Meet — AI Transcription & Summaries

**Documento de diseño de producto (MVP)**  
Versión: 1.0 · Rol: Host / Participant · Benchmark: [Granola](https://www.granola.ai/)

---

## 1. Visión del producto

On-Meet es una plataforma de videollamadas, voz y chat. La extensión con IA convierte reuniones en **texto accionable**: transcripción en vivo, resúmenes post-reunión, decisiones y tareas detectadas automáticamente.

**Problema:** notas manuales, olvido de acuerdos y revisiones largas de grabaciones.  
**Solución:** captura automática + búsqueda + resumen estructurado en minutos.

---

## 2. Roles y permisos (resumen)

| Capacidad | Host | Participant |
|-----------|------|-------------|
| Iniciar / finalizar reunión | ✓ | — |
| Activar / pausar transcripción | ✓ | — |
| Ver transcripción en vivo | ✓ | Si el host lo permite |
| Ver resumen y action items post-reunión | ✓ | Si el host lo permite |
| Compartir transcripción / resumen | ✓ | — |
| Historial de reuniones propias | ✓ | ✓ (solo las compartidas) |
| Descargar transcripción | ✓ | Si tiene permiso |

---

## 3. Flujos de usuario principales

### 3.1 Flujo A — Reunión con transcripción en vivo

**Actor principal:** Host (Participant en modo lectura si está habilitado)

```mermaid
flowchart TD
    A[Crear o unirse a videollamada] --> B{¿Host?}
    B -->|Sí| C[Ver controles de transcripción]
    B -->|No| D{¿Transcripción visible?}
    D -->|No| E[Reunión sin panel de transcript]
    D -->|Sí| F[Ver panel en solo lectura]
    C --> G[Activar transcripción]
    G --> H[Consentimiento / aviso a participantes]
    H --> I[Transcripción en tiempo real]
    I --> J[Identificación de hablantes]
    J --> K[Guardado automático en S3]
    K --> L[Finalizar reunión]
    L --> M[Post-procesamiento IA]
```

| Paso | Acción | Sistema | Pantalla |
|------|--------|---------|----------|
| 1 | Usuario entra a la meet | Sesión WebRTC / sala activa | Videollamada (existente) |
| 2 | Host activa transcripción | STT streaming (Deepgram / ElevenLabs) | Controles + panel lateral |
| 3 | Participantes hablan | Diarización + timestamps | Live Transcript Panel |
| 4 | Usuario revisa texto en vivo | Latencia &lt; 2 s | Mismo panel |
| 5 | Host pausa o detiene | Estado persistido | Banner / toast de estado |
| 6 | Meet termina | Job async: transcript final | Transición a “Procesando…” |

**Puntos de decisión**
- Transcripción **off por defecto** (recomendado MVP por privacidad) vs on por defecto (config org).
- Participant sin permiso: no ve panel; sí puede recibir aviso de que la meet se está transcribiendo.

---

### 3.2 Flujo B — Post-reunión: resumen, decisiones y tareas

**Actor:** Host (y Participant con acceso)

```mermaid
flowchart TD
    A[Meet finalizada] --> B[Transcript completo en DB + S3]
    B --> C[Pipeline IA: resumen]
    C --> D[Puntos clave + decisiones]
    D --> E[Detección action items]
    E --> F{¿Procesamiento OK?}
    F -->|Sí| G[Notificación: resumen listo]
    F -->|No| H[Estado error + reintentar]
    G --> I[Meeting Summary Screen]
    I --> J[Editar / exportar / compartir]
```

| Paso | Acción | Objetivo de negocio |
|------|--------|---------------------|
| 1 | Procesar transcript (&lt; 2 min) | Métrica de tiempo de resumen |
| 2 | Mostrar resumen estructurado | ≥ 85% utilidad percibida |
| 3 | Listar action items con responsable si se detecta | Seguimiento sin notas manuales |
| 4 | Enlace a transcript completo con búsqueda | Revisión rápida vs grabación |

---

### 3.3 Flujo C — Historial y búsqueda

**Actor:** Cualquier usuario con acceso a la meet

```mermaid
flowchart TD
    A[Abrir Historial] --> B[Lista de meets con transcript]
    B --> C[Buscar por texto / fecha / participante]
    C --> D[Abrir meet]
    D --> E{Vista}
    E -->|Resumen| F[Meeting Summary]
    E -->|Transcript| G[Transcript Detail + audio sync]
    F --> H[Descargar .txt si permitido]
    G --> H
```

---

### 3.4 Flujo D — Compartir y permisos (Host)

```mermaid
flowchart TD
    A[Desde Summary o Transcript] --> B[Compartir]
    B --> C[Seleccionar participantes / grupo]
    C --> D[Permiso: ver transcript / solo resumen]
    D --> E[Confirmar]
    E --> F[Notificación in-app On-Meet]
```

---

### 3.5 Flujos secundarios (MVP reducido o post-MVP)

| Flujo | MVP | Notas |
|-------|-----|-------|
| Configuración de idioma por reunión | Parcial | Detección automática; selector explícito en v2 |
| Reintento de procesamiento IA fallido | ✓ | Host ve CTA “Reintentar” |
| Exportar solo resumen vs transcript completo | ✓ | .txt MVP |
| Onboarding primera transcripción | Opcional | Tooltip + modal de consentimiento |

---

## 4. Inventario de pantallas

### 4.1 Pantallas del ecosistema On-Meet (contexto)

La videollamada y el chat **ya existen** en la plataforma. Este documento cubre **pantallas nuevas o extendidas** para la funcionalidad IA.

---

### 4.2 Pantallas MVP (requeridas para lanzar)

| ID | Pantalla | Descripción | Rol principal |
|----|----------|-------------|---------------|
| S01 | **Videollamada — extensión de controles** | Toggle transcripción, indicador “Grabando transcript”, idioma detectado | Host |
| S02 | **Live Transcript Panel** | Panel lateral: líneas con speaker, timestamp, scroll auto, estado conexión STT | Host + Participant (si permitido) |
| S03 | **Processing State** | Post-meet: loader, ETA, error/retry mientras corre el pipeline IA | Host |
| S04 | **Meeting Summary Screen** | Resumen, puntos clave, decisiones, lista de action items, CTA a transcript y compartir | Host + Participant |
| S05 | **Transcript Detail** | Transcript completo, búsqueda in-page, saltos por timestamp, sync con audio (si hay grabación) | Host + Participant |
| S06 | **Transcript History** | Lista de meets con badge “Transcript / Summary”, filtros y búsqueda global | Todos |
| S07 | **Share & Permissions Modal** | Elegir destinatarios, nivel de acceso (resumen vs transcript), confirmación | Host |
| S08 | **Transcription consent / notice** | Aviso legal y consentimiento al activar (banner o modal único) | Host + Participant |

---

### 4.3 Pantallas futuras (post-MVP)

| ID | Pantalla | Por qué no MVP |
|----|----------|----------------|
| F01 | **Org-wide transcription settings** | Políticas por workspace, retención, idioma default |
| F02 | **Action items board** | Vista kanban / integración tareas across meets |
| F03 | **Summary templates** | Resúmenes por tipo (standup, ventas, 1:1) |
| F04 | **Collaborative summary editing** | Varios usuarios editan resumen en tiempo real |
| F05 | **Analytics dashboard** | Métricas de uso, precisión, idiomas |
| F06 | **Integraciones externas** | Slack, Notion, Calendar auto-attach |
| F07 | **Speaker training / rename speakers** | Corregir diarización persistente |
| F08 | **Multilingual summary** | Resumen en idioma distinto al de la reunión |
| F09 | **Public share link** | Enlace externo con expiración |
| F10 | **Mobile-optimized transcript reader** | UX dedicada móvil si la app mobile es fase 2 |

---

## 5. MVP vs funcionalidades futuras

### 5.1 MVP (alcance de lanzamiento)

**Transcripción en vivo**
- Activación manual por Host
- Multi-speaker (etiquetas Speaker 1, 2… o nombre si disponible en meet)
- Guardado automático al cerrar meet (Postgres + S3)
- Latencia objetivo &lt; 2 s en audio claro

**Post-reunión**
- Resumen automático con secciones: resumen ejecutivo, puntos clave, decisiones
- Detección de action items (texto + responsable si se infiere del diálogo)
- Tiempo de generación &lt; 2 min

**Gestión**
- Historial de transcripts por usuario
- Búsqueda dentro de transcript y en lista de meets
- Descarga .txt

**Permisos**
- Host controla quién ve transcript y/o resumen
- Compartir dentro de On-Meet (participantes de la meet)

**Técnico (según PRD)**
- React frontend, .NET API, PostgreSQL, S3, Firebase (auth/notifications según stack actual)
- Proveedores STT: Deepgram / ElevenLabs (evaluación en implementación)

**No incluido en MVP**
- Resumen estructurado por “temas” con UI de árbol colapsable (sí contenido, UI simple)
- Asignación automática de tareas a sistemas externos
- Enlaces públicos
- Edición colaborativa del resumen

---

### 5.2 Roadmap sugerido (fases)

| Fase | Enfoque | Entregables UX |
|------|---------|----------------|
| **MVP** | Valor core: transcribir + resumir + historial | S01–S08 |
| **v1.1** | Calidad y confianza | F07 speaker rename, reintento parcial, feedback “¿útil?” |
| **v1.2** | Productividad | F02 action board, F03 templates |
| **v2.0** | Escala y admin | F01 org settings, F05 analytics, F06 integraciones |

---

## 6. Priorización de pantallas

Orden para diseño, desarrollo y pruebas (P0 = bloqueante para MVP).

| Prioridad | ID | Pantalla | Justificación |
|-----------|-----|----------|---------------|
| **P0** | S02 | Live Transcript Panel | Core del valor en tiempo real; métrica 80% activación |
| **P0** | S01 | Controles en videollamada | Sin activación no hay producto |
| **P0** | S08 | Consent / notice | Requisito legal y confianza (datos sensibles) |
| **P0** | S04 | Meeting Summary Screen | Segundo momento de valor; métrica 70% meets con resumen |
| **P0** | S03 | Processing State | Gestiona expectativa (&lt; 2 min); evita abandono |
| **P1** | S05 | Transcript Detail | Búsqueda y revisión rápida (goal PRD) |
| **P1** | S06 | Transcript History | Acceso histórico explícito en PRD |
| **P1** | S07 | Share & Permissions Modal | Roles Host/Participant en PRD |
| **P2** | — | Empty states, errores STT, offline | Pulido; no bloquea lanzamiento controlado |

---

## 7. Especificación por pantalla (MVP)

### S01 — Controles en videollamada

**Ubicación:** barra de controles existente  
**Elementos:** toggle “Transcripción”, pill de estado (Inactiva / Activa / Pausada), icono de privacidad  
**Estados:** deshabilitado para Participant; tooltip si no es Host  
**Acción principal:** Activar → dispara S08 si es primera vez en la cuenta

---

### S02 — Live Transcript Panel

**Layout:** panel derecho 320–400px, colapsable en móvil (sheet inferior)  
**Contenido:** lista cronológica; cada bloque = avatar/inicial + nombre speaker + timestamp + texto  
**Comportamientos:** auto-scroll con pin “seguir en vivo”; indicador “Reconectando…”; vacío = “Esperando audio…”  
**Accesibilidad:** contraste AA, tamaño de fuente ajustable (v1.1 si no MVP)

---

### S03 — Processing State

**Trigger:** al colgar todos o Host finaliza meet  
**UI:** pantalla o modal full con progreso indeterminado + mensaje “Generando resumen…”  
**Errores:** copy claro + botón “Reintentar” + enlace a transcript raw si existe  
**Transición:** push a S04 cuando `summary.status = ready`

---

### S04 — Meeting Summary Screen

**Secciones (orden):**
1. Meta: título meet, fecha, duración, participantes  
2. Resumen ejecutivo (párrafo)  
3. Puntos clave (bullets)  
4. Decisiones (bullets destacados)  
5. Action items (checkbox visual, asignado, cita del transcript opcional)  
6. Acciones: Ver transcript completo · Compartir · Descargar  

**Participant:** misma vista si `permission.summary = true`; CTA compartir oculto

---

### S05 — Transcript Detail

**Layout:** transcript izquierda (70%), mini-player audio derecha si aplica  
**Funciones:** búsqueda con highlight; click en timestamp → seek audio  
**Descarga:** .txt con speakers y timestamps  

---

### S06 — Transcript History

**Lista:** card por meet — título, fecha, duración, chips “Transcript”, “Summary”, idioma  
**Filtros MVP:** fecha, texto libre  
**Empty state:** “Aún no hay reuniones transcritas” + CTA a crear meet  

---

### S07 — Share & Permissions Modal

**Opciones de acceso:**
- Solo resumen  
- Resumen + transcript  
- Revocar acceso  

**Destinatarios:** checklist participantes de la meet  
**Confirmación:** toast + notificación Firebase/in-app  

---

### S08 — Consent / notice

**Contenido:** qué se graba (audio→texto), quién puede ver, retención básica  
**Host:** checkbox “Informar a participantes” + activar  
**Participant:** banner no bloqueante “Esta reunión se está transcribiendo”  

---

## 8. Mapa de navegación (MVP)

```mermaid
flowchart LR
    subgraph En reunión
        VC[Videollamada S01]
        LP[Live Panel S02]
        VC --> LP
    end
    subgraph Post reunión
        PR[Processing S03]
        MS[Summary S04]
        TD[Transcript S05]
        PR --> MS
        MS --> TD
    end
    subgraph Biblioteca
        TH[History S06]
        TH --> MS
        TH --> TD
    end
    VC --> PR
    MS --> SH[Share S07]
    TD --> SH
```

---

## 9. Criterios de éxito UX (alineados al PRD)

| Métrica | Implicación de diseño |
|---------|----------------------|
| Precisión ≥ 90% | UI para corregir speaker name (post-MVP F07); feedback en Summary |
| 80% completan transcripción en sesión | S01/S02 visibles y friction baja; consent no bloqueante |
| Resumen &lt; 2 min | S03 con expectativa clara |
| Latencia &lt; 2 s | S02 con estado de conexión honesto |
| 85% resúmenes útiles | Estructura clara en S04; thumbs up/down v1.1 |
| 70% meets con resumen | Pipeline automático al terminar; notificación push |

---

## 10. Consideraciones de diseño

**Referencia Granola:** tono profesional, densidad media-baja, jerarquía tipográfica fuerte en resúmenes, mínima fricción durante la llamada (panel no compite con video).

**Multilingüe:** badge de idioma en S02 y S04; constraint PRD — copy UI en ES/EN según producto base.

**Seguridad / privacidad:** transcripción off por defecto; permisos explícitos; sin preview de transcript en notificaciones push.

**Accesibilidad:** panel transcript legible sin audio; navegación por teclado en búsqueda S05.

---

## 11. Entidades de datos (referencia UI)

| Entidad | Uso en pantallas |
|---------|------------------|
| Meet | S01, S04, S06 |
| Transcript | S02, S05, S06 |
| Summary | S04, S06 |
| Participants | S04 meta, S07 sharing |

---

## 12. Próximos pasos de diseño

1. Wireframes baja fidelidad P0: S02, S04, S01  
2. Prototipo flujo A → B en Figma  
3. Design system: componentes `TranscriptLine`, `SummarySection`, `ActionItemRow`, `PermissionChip`  
4. Handoff: estados loading/error para S03 y STT disconnect en S02  
5. Validación con 5 usuarios Host en reuniones reales (audio claro)

---

## 13. Especificación de pantallas (flujos → UI → datos)

Derivado de los flujos A–D (sección 3). Referencia para diseño, frontend React y API .NET.

### 13.1 Inventario de pantallas y mapeo a flujos

| ID | Pantalla | Flujos | Tipo | Prioridad |
|----|----------|--------|------|-----------|
| **Base** | Videollamada (existente) | A | Página completa | — |
| **S01** | Controles de transcripción en meet | A | Extensión (toolbar) | P0 |
| **S02** | Live Transcript Panel | A | Panel lateral / bottom sheet | P0 |
| **S08** | Consentimiento y aviso de transcripción | A | Modal (Host) + banner (Participant) | P0 |
| **S03** | Estado de procesamiento IA | B | Página completa o modal | P0 |
| **S04** | Meeting Summary | B, C | Página completa | P0 |
| **S05** | Transcript Detail | B, C | Página completa | P1 |
| **S06** | Transcript History | C | Página completa | P1 |
| **S07** | Share & Permissions | D | Modal (desde S04/S05) | P1 |

```mermaid
flowchart TB
    subgraph flowA [Flujo A En vivo]
        Base[Videollamada]
        S01[S01 Controles]
        S08[S08 Consentimiento]
        S02[S02 Panel en vivo]
        Base --> S01
        S01 --> S08
        S08 --> S02
    end
    subgraph flowB [Flujo B Post-reunion]
        S03[S03 Procesando]
        S04[S04 Resumen]
        S05[S05 Transcript]
        S03 --> S04
        S04 --> S05
    end
    subgraph flowC [Flujo C Historial]
        S06[S06 Historial]
        S06 --> S04
        S06 --> S05
    end
    subgraph flowD [Flujo D Compartir]
        S07[S07 Compartir]
        S04 --> S07
        S05 --> S07
    end
    flowA --> S03
```

**UI de soporte (no son pantallas independientes):** toasts (transcripción pausada), notificación push/in-app (“Resumen listo”), empty states y errores en S02, S03, S06.

---

### 13.2 Matriz flujo → paso → pantalla

| Flujo | Paso | Pantalla(s) |
|-------|------|-------------|
| **A** | Crear / unirse a videollamada | Base |
| **A** | Host ve controles de transcripción | S01 |
| **A** | Activar transcripción + consentimiento | S08 → S01 |
| **A** | Transcripción en tiempo real + hablantes | S02 |
| **A** | Pausar / detener transcripción | S01 + toast |
| **A** | Finalizar reunión | Base → S03 |
| **B** | Procesar transcript y generar resumen | S03 |
| **B** | Ver resumen, puntos, decisiones, tareas | S04 |
| **B** | Revisar transcript completo | S05 |
| **B** | Error o reintentar procesamiento | S03 |
| **C** | Abrir historial | S06 |
| **C** | Buscar y filtrar meets | S06 |
| **C** | Abrir resumen o transcript de meet pasada | S04 o S05 |
| **C** | Descargar .txt | S04 o S05 |
| **D** | Compartir desde resumen o transcript | S07 |
| **D** | Definir permisos y notificar | S07 |

---

### 13.3 Propósito de cada pantalla

| Pantalla | Objetivo del usuario | Objetivo de producto / negocio |
|----------|----------------------|--------------------------------|
| **Videollamada (base)** | Unirse o hospedar una llamada | Core existente de On-Meet |
| **S01** | Activar/desactivar transcripción y ver estado de un vistazo | Impulsar 80% de activación; control exclusivo del Host |
| **S08** | Entender qué se registra y dar consentimiento | Confianza legal; informar a participantes |
| **S02** | Seguir la conversación en texto durante la llamada | Valor en tiempo real; latencia &lt; 2 s |
| **S03** | Saber que la IA trabaja y cuándo estarán los resultados | Reducir abandono; expectativa &lt; 2 min |
| **S04** | Obtener decisiones y tareas sin rever la grabación | ≥ 85% utilidad; ≥ 70% meets con resumen |
| **S05** | Encontrar citas exactas y sincronizar con audio | Revisión rápida vs grabación completa |
| **S06** | Encontrar reuniones pasadas y abrir artefactos | Acceso histórico (PRD) |
| **S07** | Otorgar o revocar acceso a participantes | Modelo Host / Participant |

#### Detalle por pantalla (S01–S08)

**S01 — Controles en videollamada**  
El Host controla la transcripción en vivo sin salir de la llamada. Reduce fricción entre “quiero transcribir” y panel activo.

**S08 — Consentimiento y aviso**  
Cumple disclosure ético/legal antes de capturar audio como texto. El Participant sabe que la meet se transcribe aunque no vea el panel.

**S02 — Live Transcript Panel**  
Convierte audio en texto legible con atribución de hablante. Es la prueba de valor inmediata durante la reunión.

**S03 — Estado de procesamiento**  
Puente entre fin de llamada y resumen listo. Evita pantalla en blanco y permite reintento si falla el pipeline IA.

**S04 — Meeting Summary**  
Momento principal de valor post-reunión: resumen, puntos clave, decisiones y action items en una sola vista.

**S05 — Transcript Detail**  
Capa de profundidad para búsqueda, timestamps y sync con grabación cuando el resumen no basta.

**S06 — Transcript History**  
Biblioteca de meets transcritas; punto de entrada al flujo C desde navegación global.

**S07 — Share & Permissions**  
El Host delega acceso (solo resumen vs transcript completo) sin salir del contexto del artefacto.

---

### 13.4 Componentes clave por pantalla

Componentes reutilizables para el design system (ver también sección 12).

#### S01 — Controles en videollamada

| Componente | Rol |
|------------|-----|
| `TranscriptionToggle` | Encender / apagar / pausar; solo Host |
| `TranscriptionStatusPill` | Estados: Inactiva / Activa / Pausada / Error |
| `DetectedLanguageBadge` | Idioma detectado automáticamente |
| `PrivacyHintIcon` | Abre S08 o tooltip de privacidad |

#### S08 — Consentimiento y aviso

| Componente | Rol |
|------------|-----|
| `ConsentModal` | Host: texto legal + checkbox + CTA activar |
| `TranscriptionActiveBanner` | Participant: aviso no bloqueante |
| `ConsentCheckbox` | “Informar a participantes” |

#### S02 — Live Transcript Panel

| Componente | Rol |
|------------|-----|
| `TranscriptPanelShell` | Colapsar, redimensionar, sheet en móvil |
| `TranscriptLine` | Avatar, nombre, hora, texto |
| `SpeakerLabel` | Nombre display o Speaker N |
| `LiveScrollContainer` | Auto-scroll + pin “Seguir en vivo” |
| `SttConnectionIndicator` | Conectado / Reconectando / Error |
| `TranscriptEmptyState` | “Esperando audio…” |

#### S03 — Estado de procesamiento

| Componente | Rol |
|------------|-----|
| `ProcessingProgress` | Loader indeterminado + mensaje |
| `ProcessingErrorCard` | Copy de error + `RetryButton` |
| `ViewRawTranscriptLink` | Fallback si el resumen falla |

#### S04 — Meeting Summary

| Componente | Rol |
|------------|-----|
| `MeetMetaHeader` | Título, fecha, duración, avatares |
| `SummarySection` | Bloque de resumen ejecutivo |
| `BulletListSection` | Puntos clave y decisiones (variantes) |
| `ActionItemRow` | Texto, responsable, cita opcional al transcript |
| `SummaryActionBar` | Ver transcript · Compartir · Descargar |
| `PermissionGate` | Oculta compartir/descargar según rol |

#### S05 — Transcript Detail

| Componente | Rol |
|------------|-----|
| `TranscriptSearchBar` | Búsqueda + contador de coincidencias |
| `TranscriptSegmentList` | Lista completa con highlights |
| `TimestampLink` | Seek de audio al hacer clic |
| `AudioMiniPlayer` | Opcional si existe grabación |
| `DownloadTranscriptButton` | Exportación .txt |

#### S06 — Transcript History

| Componente | Rol |
|------------|-----|
| `HistorySearchInput` | Búsqueda global de texto |
| `DateFilter` | Rango de fechas |
| `MeetHistoryCard` | Título, fecha, duración, chips de estado |
| `ArtifactChips` | Transcript / Summary / Processing |
| `HistoryEmptyState` | CTA para iniciar meet |

#### S07 — Share & Permissions

| Componente | Rol |
|------------|-----|
| `ParticipantCheckboxList` | Asistentes de la meet |
| `AccessLevelRadioGroup` | Solo resumen vs Resumen + transcript |
| `RevokeAccessAction` | Revocar por participante |
| `ShareConfirmButton` | Enviar y cerrar modal |

#### Registro de componentes (design system)

| Componente | Pantallas | Prioridad implementación |
|------------|-----------|--------------------------|
| `TranscriptLine` | S02, S05 | P0 |
| `TranscriptionToggle` | S01 | P0 |
| `TranscriptionStatusPill` | S01, S02 | P0 |
| `SummarySection` | S04 | P0 |
| `BulletListSection` | S04 | P0 |
| `ActionItemRow` | S04 | P0 |
| `MeetMetaHeader` | S04, S05, S06 | P0 |
| `MeetHistoryCard` | S06 | P1 |
| `PermissionGate` | S04, S05, S07 | P1 |
| `ConsentModal` | S08 | P0 |
| `ProcessingProgress` | S03 | P0 |
| `ParticipantCheckboxList` | S07 | P1 |
| `AccessLevelRadioGroup` | S07 | P1 |
| `ArtifactChips` | S06 | P1 |
| `SttConnectionIndicator` | S02 | P0 |

---

### 13.5 Datos necesarios por pantalla

Alineado con entidades PRD: **Meet**, **Transcript**, **Summary**, **Participants**. Mapeo a DTOs .NET, PostgreSQL y URIs S3.

#### Tipos compartidos (referencia de handoff)

```typescript
// Conceptual — solo para diseño / contrato API
Meet {
  id: string
  title: string
  startedAt: string        // ISO 8601
  endedAt?: string
  durationSec?: number
  hostUserId: string
  status: 'scheduled' | 'live' | 'ended'
  recordingUrl?: string    // opcional, sync audio S05
}

Participant {
  userId: string
  displayName: string
  avatarUrl?: string
  role: 'host' | 'participant'
}

TranscriptSegment {
  id: string
  speakerId: string
  speakerLabel: string     // "María" o "Speaker 1"
  text: string
  startMs: number
  endMs: number
  confidence?: number      // 0–1, opcional MVP
}

Transcript {
  meetId: string
  status: 'idle' | 'live' | 'paused' | 'completed' | 'failed'
  language: string         // BCP-47, ej. "es", "en"
  segments: TranscriptSegment[]
  s3ObjectKey?: string
  updatedAt: string
}

Summary {
  meetId: string
  status: 'pending' | 'processing' | 'ready' | 'failed'
  executiveSummary?: string
  keyPoints: string[]
  decisions: string[]
  actionItems: ActionItem[]
  generatedAt?: string
  processingStartedAt?: string
  errorMessage?: string
}

ActionItem {
  id: string
  text: string
  assigneeUserId?: string
  assigneeName?: string
  sourceSegmentId?: string
}

TranscriptPermission {
  userId: string
  canViewSummary: boolean
  canViewTranscript: boolean
  canViewLiveTranscript: boolean
  canDownload: boolean
}

// Lista historial (S06)
MeetHistoryItem {
  meet: Meet
  transcriptStatus: Transcript['status']
  summaryStatus: Summary['status']
  language: string
  snippet?: string         // preview para búsqueda
}
```

#### Contratos por pantalla

| Pantalla | Fuente de datos | Datos requeridos |
|----------|-----------------|------------------|
| **S01** | REST + WebSocket | `meet.id`, `currentUser.role`, `transcript.status`, `transcript.language`, `user.hasAcceptedTranscriptionConsent` |
| **S08** | REST | `consent.copyVersion`, `meet.participants[]`, `user.consentAcceptedAt` |
| **S02** | WebSocket (live) | Stream `TranscriptSegment`; `transcript.status`, `sttConnectionStatus`; `participants[]`; `permission.canViewLiveTranscript` |
| **S03** | REST poll o WS | `summary.status`, `transcript.status`, `meet.id`, `processing.startedAt`, `error.message?` |
| **S04** | REST | `meet` (meta), `summary` completo si `ready`, `actionItems[]`, `participants[]`, `permission` del usuario actual |
| **S05** | REST | `transcript.segments[]` (paginado o completo), `meet.recordingUrl?`, `permission.canViewTranscript`, `permission.canDownload` |
| **S06** | REST | `MeetHistoryItem[]`, `query`, `from`, `to` (filtros) |
| **S07** | REST lectura/escritura | `meet.participants[]`, `TranscriptPermission[]`, body: `{ userId, accessLevel: 'summary' \| 'full' }` |

#### Endpoints API (nivel diseño)

| Pantalla | Endpoints sugeridos |
|----------|---------------------|
| S01 | `PATCH /meets/{id}/transcript` (start \| pause \| stop); `GET /meets/{id}/transcript/status` |
| S08 | `POST /users/consent/transcription`; `POST /meets/{id}/transcript/notify` |
| S02 | `WS /meets/{id}/transcript/stream` |
| S03 | `GET /meets/{id}/summary/status`; `POST /meets/{id}/summary/retry` |
| S04 | `GET /meets/{id}/summary` |
| S05 | `GET /meets/{id}/transcript`; `GET /meets/{id}/transcript/download` |
| S06 | `GET /transcripts/history?query=&from=&to=` |
| S07 | `GET /meets/{id}/permissions`; `PUT /meets/{id}/permissions` (+ notificación Firebase) |

#### Tiempo real vs estático

| Pantalla | Tiempo real | Estático / poll |
|----------|-------------|-----------------|
| S02 | Sí — segmentos vía WS | Permisos iniciales + mapa de hablantes |
| S01 | Actualización de estado vía WS o poll | Acciones toggle vía REST |
| S03 | Opcional WS `summary.status` | Poll cada 3–5 s hasta `ready` |
| S04, S05, S06, S07, S08 | No (salvo notificaciones) | REST al cargar |

#### Payload de ejemplo por pantalla

**S01 (GET status)**

```json
{
  "meetId": "uuid",
  "transcript": { "status": "live", "language": "es" },
  "currentUser": { "role": "host", "hasAcceptedTranscriptionConsent": true }
}
```

**S02 (WS message — segment delta)**

```json
{
  "type": "segment",
  "segment": {
    "id": "seg-1",
    "speakerId": "user-2",
    "speakerLabel": "Ana",
    "text": "Acordamos lanzar el viernes.",
    "startMs": 125000,
    "endMs": 128500
  },
  "sttConnectionStatus": "connected"
}
```

**S04 (GET summary — ready)**

```json
{
  "meet": { "id": "uuid", "title": "Sprint Planning", "durationSec": 3600 },
  "summary": {
    "status": "ready",
    "executiveSummary": "...",
    "keyPoints": ["..."],
    "decisions": ["Lanzamiento viernes"],
    "actionItems": [{ "id": "ai-1", "text": "Enviar brief", "assigneeName": "Ana" }]
  },
  "permission": { "canViewSummary": true, "canViewTranscript": true, "canDownload": true }
}
```

**S06 (GET history)**

```json
{
  "items": [
    {
      "meet": { "id": "uuid", "title": "Standup", "startedAt": "2026-06-01T10:00:00Z" },
      "transcriptStatus": "completed",
      "summaryStatus": "ready",
      "language": "es",
      "snippet": "…prioridades de la semana…"
    }
  ],
  "total": 42
}
```

---

### 13.6 Matriz de permisos (Host vs Participant)

Leyenda: **✓** siempre · **◐** condicional (si Host compartió) · **—** no aplica · **✗** oculto o deshabilitado

| Pantalla / acción | Host | Participant (sin permiso) | Participant (con permiso) |
|-------------------|------|---------------------------|----------------------------|
| **S01** Activar / pausar transcripción | ✓ | ✗ | ✗ |
| **S01** Ver pill de estado | ✓ | ◐ (solo si transcribe) | ◐ |
| **S08** Modal consentimiento (activar) | ✓ | — | — |
| **S08** Banner “Se está transcribiendo” | — | ✓ | ✓ |
| **S02** Ver panel en vivo | ✓ | ✗ | ◐ `canViewLiveTranscript` |
| **S03** Ver procesamiento post-meet | ✓ | ✗ | ◐ si tendrá acceso al resumen |
| **S04** Ver resumen | ✓ | ✗ | ◐ `canViewSummary` |
| **S04** Compartir / Descargar resumen | ✓ | ✗ | ✗ |
| **S05** Ver transcript completo | ✓ | ✗ | ◐ `canViewTranscript` |
| **S05** Descargar .txt | ✓ | ✗ | ◐ `canDownload` |
| **S05** Búsqueda y sync audio | ✓ | ✗ | ◐ mismo que ver transcript |
| **S06** Listar meets propias (hosteadas) | ✓ | — | — |
| **S06** Listar meets compartidas | ✓ | ◐ solo ítems compartidos | ◐ |
| **S07** Gestionar permisos | ✓ | ✗ | ✗ |

#### Visibilidad de campos por pantalla

| Campo / UI | Host | Participant |
|------------|------|-------------|
| `TranscriptionToggle` | Visible, habilitado | Oculto o deshabilitado + tooltip |
| `SummaryActionBar` → Compartir | Visible | Oculto (`PermissionGate`) |
| `SummaryActionBar` → Descargar | Según política meet | Solo si `canDownload` |
| `ActionItemRow` → editar asignado | Post-MVP | Solo lectura MVP |
| `ParticipantCheckboxList` (S07) | Todos los asistentes | N/A |
| Notificación push con texto del resumen | Título solo, sin preview | Igual (privacidad PRD) |

#### Reglas de negocio (permisos)

1. Por defecto, al terminar la meet solo el **Host** ve S04 y S05.
2. **Participant** accede a S04/S05 solo tras acción explícita en **S07** o política futura de org (F01).
3. `canViewLiveTranscript` puede ser independiente de `canViewTranscript` post-meet (Host puede compartir resumen sin transcript completo).
4. Revocar en S07 debe invalidar caché cliente y cerrar rutas S04/S05 si el usuario pierde acceso.

---

### 13.7 Ficha rápida por pantalla (handoff)

| ID | Propósito (1 línea) | Componentes principales | Datos críticos |
|----|---------------------|-------------------------|----------------|
| S01 | Control Host de transcripción en vivo | `TranscriptionToggle`, `TranscriptionStatusPill` | `transcript.status`, `role`, consent flag |
| S08 | Disclosure y consentimiento | `ConsentModal`, `TranscriptionActiveBanner` | `consent.copyVersion`, `participants[]` |
| S02 | Texto en vivo con hablantes | `TranscriptLine`, `LiveScrollContainer`, `SttConnectionIndicator` | WS segments, `canViewLiveTranscript` |
| S03 | Espera y error del pipeline IA | `ProcessingProgress`, `RetryButton` | `summary.status`, `error.message` |
| S04 | Resumen y action items | `SummarySection`, `ActionItemRow`, `SummaryActionBar` | `Summary` + `Meet` + permissions |
| S05 | Transcript buscable + audio | `TranscriptSearchBar`, `TimestampLink`, `AudioMiniPlayer` | segments[], `recordingUrl` |
| S06 | Biblioteca de meets | `MeetHistoryCard`, `HistorySearchInput` | `MeetHistoryItem[]` |
| S07 | Compartir con niveles de acceso | `AccessLevelRadioGroup`, `ParticipantCheckboxList` | permissions PUT body |

---

## 14. Direcciones visuales (exploración de marca UI)

Tres rutas de identidad visual para On-Meet (videollamadas + transcripción y resúmenes IA). Aplicables a pantallas S01–S08 y al shell existente de videollamada.

**Criterio de evaluación:** legibilidad del transcript en vivo, jerarquía en resúmenes largos, sensación de confianza en datos sensibles, y diferenciación frente a benchmark [Granola](https://www.granola.ai/).

---

### Dirección 1 — Modern Minimal

#### Personalidad visual

Calma, claridad y foco en el contenido. La IA se siente **integrada y discreta**, no espectacular. Ideal para equipos que ya usan herramientas tipo Notion o Zoom y quieren transcripciones sin “ruido visual”. Transmite profesionalismo accesible y baja curva de aprendizaje.

**En una frase:** *“Tu reunión, en texto limpio.”*

#### Paleta de color

| Token | Hex | Uso |
|-------|-----|-----|
| **Primary** | `#111827` | Texto principal, botones primarios, iconografía activa |
| **Primary hover** | `#1F2937` | Estados hover en CTAs |
| **Secondary** | `#6366F1` | Acciones IA (activar transcripción, badges “Resumen listo”), links |
| **Secondary soft** | `#EEF2FF` | Fondos de chips IA, highlights de búsqueda en transcript |
| **Background** | `#FFFFFF` | Canvas principal, paneles, modales |
| **Background subtle** | `#F9FAFB` | Sidebar transcript (S02), historial (S06), secciones alternas |
| **Background elevated** | `#FFFFFF` + sombra `0 1px 3px rgba(0,0,0,0.08)` | Cards de meet, resumen (S04) |
| **Border** | `#E5E7EB` | Divisores, inputs, panel transcript |
| **Text secondary** | `#6B7280` | Timestamps, metadata, speaker labels |
| **Success** | `#059669` | Transcripción activa, procesamiento OK |
| **Warning** | `#D97706` | Pausada, consentimiento pendiente |
| **Error** | `#DC2626` | Fallo STT o resumen |

**Acento IA (uso restringido):** `#6366F1` solo en toggles de transcripción, estados “live” y CTAs de resumen — nunca en fondos grandes.

#### Tipografía

| Rol | Familia | Peso | Tamaño base | Notas |
|-----|---------|------|-------------|-------|
| **Display / títulos de meet** | [Inter](https://rsms.me/inter/) o system-ui | 600–700 | 24–32px | Tracking `-0.02em` |
| **Cuerpo / transcript** | Inter | 400 | 15–16px | Line-height `1.6` para lectura prolongada |
| **UI / labels** | Inter | 500 | 13–14px | Botones, pills, navegación |
| **Mono (timestamps, IDs)** | [JetBrains Mono](https://www.jetbrains.com/lp/mono/) | 400 | 12px | Solo timestamps y código |

**Estilo tipográfico:** sans geométrica-humanista, neutral, alta legibilidad en párrafos largos (S04, S05). Jerarquía por tamaño y peso, no por color saturado.

#### Estilo de UI

- **Layout:** grid amplio, márgenes 24–32px, panel transcript 360px con mucho padding interno (16–20px).
- **Componentes:** bordes 1px sutiles, `border-radius` 8–12px, sombras muy ligeras; botones pill para estados de transcripción.
- **Iconografía:** línea fina (1.5px), estilo Lucide / Heroicons outline.
- **Motion:** transiciones 150–200ms ease; sin glow ni gradientes animados.
- **Densidad:** baja–media; lista de action items con 12px entre filas.

#### Referencias de estilo

| Producto | Qué tomar |
|----------|-----------|
| **[Notion](https://www.notion.so)** | Jerarquía de documento en S04/S05, espaciado generoso, bullets limpios |
| **[Linear](https://linear.app)** | Precisión en pills de estado, tipografía UI compacta pero legible |
| **[Stripe Dashboard](https://stripe.com)** | Confianza en datos, tablas y cards neutras, CTAs discretos |
| **[Granola](https://www.granola.ai)** | Benchmark directo: resumen post-reunión sin clutter |
| **[Zoom](https://zoom.us)** (in-call) | Familiaridad en controles de barra durante videollamada |

**Riesgo a evitar:** parecer “plantilla SaaS genérica”; diferenciar con micro-detalles en `TranscriptLine` (avatar + speaker color sutil).

---

### Dirección 2 — Dark AI Tech

#### Personalidad visual

Futurista, enfocada en **inteligencia y tiempo real**. El modo oscuro reduce fatiga en sesiones largas y hace que el texto en vivo “brille”. Acentos neón comunican estados IA (transcribiendo, procesando). Atrae a early adopters y equipos tech; puede intimidar en contextos corporativos conservadores.

**En una frase:** *“La reunión, decodificada en vivo.”*

#### Paleta de color

| Token | Hex | Uso |
|-------|-----|-----|
| **Primary** | `#22D3EE` (cyan) | CTAs principales, cursor de transcript en vivo, links |
| **Primary alt** | `#A78BFA` (violet) | Resúmenes IA, badges “AI Generated”, gradientes secundarios |
| **Secondary** | `#34D399` (emerald) | Conexión STT OK, transcripción activa, success |
| **Secondary alert** | `#F472B6` (pink) | Grabando / live indicator, pulso “en vivo” |
| **Background** | `#0A0A0F` | Canvas principal (casi negro con tinte azul) |
| **Background elevated** | `#12121A` | Cards, panel S02, modal S07 |
| **Background surface** | `#1A1A24` | Inputs, barras de búsqueda, filas alternas transcript |
| **Border** | `#2A2A3A` | Divisores; glow opcional `0 0 0 1px rgba(34,211,238,0.2)` en focus |
| **Text primary** | `#F4F4F5` | Cuerpo y títulos |
| **Text secondary** | `#A1A1AA` | Timestamps, metadata |
| **Text muted** | `#71717A` | Placeholders, estados vacíos |
| **Error** | `#FB7185` | Errores STT / pipeline |
| **Warning** | `#FBBF24` | Pausa, reconectando |

**Gradiente IA (hero / S03):** `linear-gradient(135deg, #22D3EE 0%, #A78BFA 100%)` en loaders y headers de “Generando resumen…”.

#### Tipografía

| Rol | Familia | Peso | Tamaño base | Notas |
|-----|---------|------|-------------|-------|
| **Display** | [Geist](https://vercel.com/font) o [SF Pro Display](https://developer.apple.com/fonts/) | 600 | 26–34px | Ligera tracking negativo |
| **Cuerpo / transcript** | Geist / Inter | 400 | 15px | Line-height `1.65`; texto en `#F4F4F5` sobre `#0A0A0F` |
| **UI / labels** | Geist Mono o Inter | 500 | 12–13px | Labels técnicos (“STT Connected”) |
| **Mono** | [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Mono) | 400 | 12px | Timestamps, estados de pipeline |

**Estilo tipográfico:** sans moderna ligeramente condensada en UI; sensación “devtools”. Títulos con opcional `font-feature-settings: "ss01"` si la familia lo soporta.

#### Estilo de UI

- **Layout:** panel transcript con borde luminoso sutil; videollamada en centro, UI flotante glassmorphism (`backdrop-blur`, `bg rgba(18,18,26,0.85)`).
- **Componentes:** `border-radius` 10–16px; botones con borde 1px + glow en hover; toggles con estado “live” animado (pulso cyan).
- **Iconografía:** duotone o filled con acento neón; waveform animado junto a `SttConnectionIndicator`.
- **Motion:** 200–300ms; shimmer en skeleton de S03; línea de transcript nueva con fade-in + slide 4px.
- **Densidad:** media; transcript compacto pero con separación clara entre speakers (línea vertical de color por speaker).

#### Referencias de estilo

| Producto | Qué tomar |
|----------|-----------|
| **[Linear](https://linear.app)** (dark) | Densidad, atajos, estados de sistema pulidos |
| **[Vercel Dashboard](https://vercel.com)** | Dark surfaces, acentos precisos, sensación dev-first |
| **[Raycast](https://raycast.com)** | Contraste, tipografía nítida, UI compacta |
| **[Discord](https://discord.com)** | Viabilidad de dark mode prolongado en comunicación |
| **[OpenAI ChatGPT](https://chat.openai.com)** (dark) | Asociación mental con IA sin exceso de neón |
| **[Deepgram](https://deepgram.com)** | Alineación con proveedor STT — tono voice/AI tech |

**Riesgo a evitar:** exceso de glow y gradientes que compiten con el video de la llamada; reservar neón para estados y CTAs.

---

### Dirección 3 — Enterprise Trust

#### Personalidad visual

**Confiable, estable y predecible.** Pensada para IT, legal y RR. HH. que exigen claridad en permisos (S07, S08) y aspecto familiar “corporate”. La IA se presenta como **capacidad del producto**, no como experimento. Prioriza estructura, tablas y secciones bien delimitadas sobre efectos visuales.

**En una frase:** *“Transcripciones y resúmenes con estándar empresarial.”*

#### Paleta de color

| Token | Hex | Uso |
|-------|-----|-----|
| **Primary** | `#1E40AF` (blue 800) | Header, nav activa, botones primarios, links |
| **Primary hover** | `#1D4ED8` | Hover CTAs |
| **Primary soft** | `#DBEAFE` | Fondos de sección activa, selección, info banners |
| **Secondary** | `#0F766E` (teal 700) | Confirmaciones, “Transcripción completada”, action items completados |
| **Secondary neutral** | `#475569` (slate 600) | Texto de apoyo, iconografía secundaria |
| **Background** | `#FFFFFF` | Canvas principal |
| **Background page** | `#F1F5F9` (slate 100) | Fondo de app, área fuera de cards |
| **Background elevated** | `#FFFFFF` | Cards con borde `1px #CBD5E1` |
| **Border** | `#CBD5E1` | Tablas, formularios, panel transcript |
| **Border strong** | `#94A3B8` | Separadores de sección en S04 |
| **Text primary** | `#0F172A` | Títulos y cuerpo |
| **Text secondary** | `#64748B` | Metadata, timestamps |
| **Success** | `#047857` | Estados OK |
| **Warning** | `#B45309` | Consentimiento, permisos pendientes |
| **Error** | `#B91C1C` | Errores |

**Acento IA (corporativo):** `#1E40AF` + icono “spark” discreto en `#0F766E` — nunca violeta/neón.

#### Tipografía

| Rol | Familia | Peso | Tamaño base | Notas |
|-----|---------|------|-------------|-------|
| **Display** | [Source Sans 3](https://fonts.google.com/specimen/Source+Sans+3) o [Segoe UI](https://learn.microsoft.com/en-us/typography/font-list/) | 600 | 22–28px | Conservador, legible en proyección |
| **Cuerpo / transcript** | Source Sans 3 | 400 | 16px | Line-height `1.55`; máxima legibilidad |
| **UI / labels** | Source Sans 3 | 600 | 13px | Labels de formulario, permisos |
| **Tablas / datos** | Source Sans 3 | 400–500 | 14px | Historial S06, listas de participantes S07 |
| **Mono** | [Source Code Pro](https://fonts.google.com/specimen/Source+Code+Pro) | 400 | 12px | Timestamps, IDs de meet |

**Estilo tipográfico:** sans humanista neutra, familiar en suites Microsoft / Google Workspace. Jerarquía explícita con headings numerados en S04 (1. Resumen, 2. Puntos clave…).

#### Estilo de UI

- **Layout:** sidebar izquierda fija (nav) + contenido en card centrada max-width 960px; panel transcript acoplado con borde derecho sólido, no flotante.
- **Componentes:** `border-radius` 4–6px (más cuadrado); botones rectangulares; tablas con zebra `#F8FAFC`; badges rectangulares con texto uppercase 11px.
- **Iconografía:** filled o outline consistente estilo [Fluent UI](https://developer.microsoft.com/en-us/fluentui); iconos de seguridad en S08 prominentes.
- **Motion:** mínima (100–150ms); sin animaciones decorativas en procesamiento IA.
- **Densidad:** media–alta en historial y permisos; más información visible sin scroll.

#### Referencias de estilo

| Producto | Qué tomar |
|----------|-----------|
| **[Microsoft Teams](https://www.microsoft.com/microsoft-teams)** | Familiaridad en videollamada + enterprise, permisos |
| **[Salesforce](https://www.salesforce.com)** | Estructura de registros, confianza, azules corporativos |
| **[ServiceNow](https://www.servicenow.com)** | Densidad informacional, formularios claros |
| **[Stripe](https://stripe.com)** (secciones claras) | Legibilidad de datos complejos sin ser “startup minimal” |
| **[Atlassian Confluence](https://www.atlassian.com/software/confluence)** | Resúmenes largos, secciones, action items |
| **[Zoom Workplace](https://zoom.us)** | Expectativa de usuarios corporativos en meets |

**Riesgo a evitar:** aspecto datado o “portal intranet 2015”; modernizar con espaciado consistente 8px grid y tipografía actualizada.

---

### Comparativa rápida

| Dimensión | Modern Minimal | Dark AI Tech | Enterprise Trust |
|-----------|----------------|--------------|------------------|
| **Modo** | Claro | Oscuro (claro opcional v2) | Claro |
| **IA visible** | Discreta (índigo puntual) | Muy visible (cyan/violeta) | Sobria (azul + teal) |
| **Audiencia** | Startups, equipos ágiles | Tech, product, diseño | Enterprise, regulated |
| **Legibilidad transcript** | Excelente (alto contraste claro) | Buena (cuidar fatiga de neón) | Excelente (16px cuerpo) |
| **Videollamada** | Panel ligero, no compite | Glass / glow controlado | Panel estructurado, formal |
| **Benchmark más cercano** | Granola + Notion | Linear dark + Deepgram | Teams + Confluence |

---

### Recomendación para MVP

| Escenario | Dirección sugerida |
|-----------|-------------------|
| Lanzamiento general / SMB | **Modern Minimal** — menor riesgo, alineado con Granola |
| Diferenciación “AI-first” en marketing | **Dark AI Tech** — demo impactante; validar con usuarios corporate |
| Piloto enterprise o sectores regulados | **Enterprise Trust** — S07/S08 percibidos más serios |

**Próximo paso de diseño:** mockups de **S02** (panel en vivo) y **S04** (resumen) en las 3 direcciones para test de legibilidad con transcript real de 30+ min.

---

*Documento generado para On-Meet MVP — AI Transcription & Summaries.*
