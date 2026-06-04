# On-Meet — Prompts para Google Stitch

**Herramienta:** [stitch.withgoogle.com](https://stitch.withgoogle.com)  
**Fuente:** [design.md](design.md) (MVP — AI Transcription & Summaries)  
**Producto:** SaaS de videollamadas con transcripción en vivo, resúmenes IA, action items y permisos Host/Participant.

---

## Cómo usar este archivo

1. **Primero** pega el **Prompt 0 — Sistema de diseño global** en Stitch (o úsalo como contexto en cada sesión).
2. **Elige una dirección visual** (sección A, B o C). Por defecto MVP: **A — Modern Minimal**.
3. **Genera pantalla por pantalla** con los prompts P01–P08 (uno por request; Stitch rinde mejor con foco único).
4. **Refina** con los micro-prompts de la sección «Iteraciones» al final.
5. **No incluyas** en Stitch: endpoints API, WebSocket, Firebase, .NET — solo UI visual.

**Convención:** Los bloques entre `---` son **copy-paste listos** para Stitch (sin encabezados `##` dentro del bloque).

---

## Prompt 0 — Sistema de diseño global (pegar primero)

```
Design a cohesive web SaaS design system for "On-Meet", a video meeting app with AI live transcription and post-meeting summaries. Brand personality: professional, calm, content-first — similar to Granola and Notion, not flashy crypto UI.

Include: app shell with top navigation (logo "On-Meet", links Meetings, Transcript History, profile avatar), consistent 8px spacing grid, card components with subtle 1px borders, pill status badges, outline icons (Lucide style), primary CTA buttons, secondary ghost buttons, empty states with illustration placeholder, toast notifications area bottom-right.

Style: Modern Minimal light mode — background #FFFFFF, page background #F9FAFB, primary text #111827, AI accent #6366F1 (use sparingly on transcription toggle and "AI summary" badges only), borders #E5E7EB, success #059669, error #DC2626. Typography: Inter — 32px semibold page titles, 16px regular body with 1.6 line-height for long transcript text, 13px medium UI labels, JetBrains Mono 12px for timestamps. Border radius 8–12px, soft shadow on elevated cards, generous whitespace 24–32px margins. Desktop-first 1440px, responsive collapse to mobile bottom sheets.

Optimize for accessibility WCAG AA contrast, readable transcript density, and minimal distraction during active video calls.
```

---

## A. Dirección visual — Modern Minimal (recomendada MVP)

Usar en todos los prompts P01–P08 si no se indica otra cosa.

**Style suffix (añadir al final de cada prompt si hace falta):**  
`Style: Modern Minimal, white canvas #FFFFFF, subtle gray #F9FAFB panels, indigo AI accent #6366F1, Inter font, Granola-like meeting notes aesthetic, low visual noise during calls.`

---

## B. Dirección visual — Dark AI Tech (alternativa)

**Style suffix:**  
`Style: Dark AI Tech, background #0A0A0F, elevated surfaces #12121A, cyan primary #22D3EE, violet AI badges #A78BFA, emerald success #34D399, Geist font, subtle glassmorphism on panels, neon accents only on live transcription states — Linear dark meets Deepgram voice-tech vibe.`

---

## C. Dirección visual — Enterprise Trust (alternativa)

**Style suffix:**  
`Style: Enterprise Trust, corporate blue primary #1E40AF, teal confirmations #0F766E, page background #F1F5F9, white cards with #CBD5E1 borders, Source Sans 3 16px body, squared 4–6px radius, numbered section headings, Microsoft Teams and Confluence-like structured layouts, security icons prominent on consent screens.`

---

# Prompts por pantalla (copy-paste)

---

## P01 — S01 + S02 + Base videollamada (in-call experience)

```
Design a desktop video call screen for On-Meet with live AI transcription. Main area: 2x2 video grid with participant tiles, names, mute indicators. Bottom toolbar: mic, camera, screen share, leave call, plus new "Transcription" toggle pill (Host only) showing states Inactive, Active (green dot), Paused (amber), Error (red). Include small "ES" language badge and privacy shield icon near transcription control.

Right side panel 360px wide: "Live Transcript" header with connection status "Connected" green dot, "Follow live" pin toggle, scrollable transcript list. Each line: circular avatar, speaker name "Ana García", monospace timestamp "12:45", paragraph text. Show 6 sample lines in Spanish about sprint planning. Empty state: "Waiting for audio…". Panel collapsible with chevron; on mobile show as bottom sheet.

Top of call: meeting title "Sprint Planning — Q2", duration "00:42:18", participant count. Non-host participants see read-only transcript or hidden panel with slim banner "This meeting is being transcribed".

Style: Modern Minimal, white and #F9FAFB, indigo #6366F1 on active transcription only, Inter 15px transcript body, do not compete with video — panel feels lightweight like Granola beside Zoom.
```

---

## P02 — S08 Consent modal (Host)

```
Design a centered modal dialog for On-Meet transcription consent (Host view). Title "Enable live transcription". Body copy in Spanish explaining audio is converted to text, who can access transcripts, basic data retention. Include shield icon, bullet list of three privacy points, checkbox "Notify participants that transcription is active", primary button "Enable transcription" indigo, secondary "Cancel" ghost. Footer link "Privacy policy". Modal max-width 480px on dimmed overlay over blurred video call background.

Style: Modern Minimal, trustworthy and calm, Inter typography, #111827 text, #6366F1 primary button, border #E5E7EB, 12px rounded modal, no scary red warnings — professional SaaS legal disclosure.
```

---

## P03 — S08 Participant banner

```
Design a slim non-blocking top banner for video call participants when Host enabled transcription. Text "This meeting is being transcribed" with small microphone-to-text icon, subtle info blue background #EEF2FF, dismiss X on right. Banner sits below meeting title bar, does not block video controls. Show over dark video call UI mockup.

Style: Modern Minimal, unobtrusive, Inter 13px medium, indigo accent icon only.
```

---

## P04 — S03 AI Processing State

```
Design a full-page post-meeting loading state for On-Meet AI summary generation. Centered content: animated indeterminate progress ring or subtle pulse, headline "Generating your meeting summary", subtext "This usually takes less than 2 minutes", meeting meta chip "Sprint Planning · 58 min · ended 2 min ago". Optional linear progress steps: Transcript saved, Analyzing, Extracting decisions, Creating action items. Secondary text link "View raw transcript". Error variant below fold: red alert card "Summary generation failed" with "Retry" button and same raw transcript link.

Style: Modern Minimal, lots of whitespace, calm waiting experience, indigo accent on loader only, Inter typography, avoid flashy AI gradients.
```

---

## P05 — S04 Meeting Summary (pantalla principal post-reunión)

```
Design a desktop Meeting Summary page for On-Meet after a video call. Top MeetMetaHeader: title "Sprint Planning — Q2", date "Jun 1, 2026", duration "58 min", row of 5 participant avatars with +2 overflow. Sticky action bar: buttons "View full transcript", "Share" (Host only), "Download .txt".

Content sections in order: (1) Executive Summary — 3-sentence paragraph in Spanish about sprint goals. (2) Key Points — bullet list 4 items. (3) Decisions — highlighted bullet list 2 items with teal left border. (4) Action Items — checklist rows with task text, assignee pill "Ana", optional quote snippet gray. (5) small "AI Generated" badge with spark icon.

Max content width 720px centered on #F9FAFB page background, white section cards. Host sees Share; participant view hides Share button.

Style: Modern Minimal, Notion-like document hierarchy, Inter 16px body, strong section headings 20px semibold, Granola-inspired clean meeting notes, indigo links only.
```

---

## P06 — S05 Transcript Detail

```
Design a desktop Transcript Detail page for On-Meet. Top bar: back arrow, meeting title "Sprint Planning", Download .txt button right. Split layout 70/30: left column sticky search bar "Search transcript…" with match count "4 results", scrollable transcript with speaker blocks — avatar, "María López", timestamp link "00:12:45" in monospace clickable blue, paragraph text, search term "viernes" highlighted yellow. Right column: compact audio mini-player with waveform scrubber, play/pause, speed 1x, current time. 10+ sample Spanish segments.

Style: Modern Minimal, readable long-form text, Inter 16px line-height 1.6, #F9FAFB transcript background alternating rows optional, timestamp links #6366F1.
```

---

## P07 — S06 Transcript History

```
Design a Transcript History library page for On-Meet. Page title "Meeting transcripts", top row: search input "Search meetings…", date range filter dropdown "Last 30 days". List of MeetHistoryCard rows: meeting title, date, duration, chips "Transcript" green, "Summary" indigo, "Processing" amber spinner, language badge "ES". One row shows snippet preview gray "…prioridades de la semana…". Click row opens summary. Empty state illustration: "No transcribed meetings yet" with CTA button "Start a meeting". Sidebar nav highlight on History.

Style: Modern Minimal, card list on #F9FAFB background, Stripe-like clean data list, Inter, subtle shadows on cards hover.
```

---

## P08 — S07 Share and Permissions modal

```
Design a modal "Share meeting insights" for On-Meet Host. Sections: (1) Access level radio group — "Summary only" vs "Summary + full transcript". (2) Participant checklist with avatars: Ana García, Carlos Ruiz, Elena Martín — all checked. (3) Per-row revoke link "Revoke access" on one participant already shared. Footer: Cancel ghost, primary "Share with selected" indigo. Show current access badges on participants "Can view summary".

Style: Modern Minimal, form clarity, Inter, clear radio labels, enterprise-trust spacing without being boring, modal 520px wide.
```

---

# Prompt maestro — Todas las pantallas en un flow (Stitch Pro / iteración)

Si Stitch permite múltiples frames o un flow, usar este prompt **después** del Prompt 0. Si el resultado es débil, volver a P01–P08 individuales.

```
Design a complete On-Meet MVP UI flow for AI meeting transcription — 8 connected screens, desktop 1440px, Modern Minimal style (#FFFFFF, #F9FAFB, #6366F1 AI accent, Inter font).

Screen 1 — Video call: grid videos, bottom toolbar with Transcription toggle, right Live Transcript panel with speaker lines and timestamps.

Screen 2 — Consent modal overlay on call for Host enabling transcription.

Screen 3 — Participant slim banner "Meeting is being transcribed".

Screen 4 — Full-page "Generating summary" loading with retry error state.

Screen 5 — Meeting Summary: meta header, executive summary, key points, decisions, action items checklist, Share and Download actions.

Screen 6 — Transcript Detail: search, highlighted matches, audio mini-player sidebar.

Screen 7 — Transcript History list with search, date filter, status chips.

Screen 8 — Share modal with access level radios and participant checkboxes.

Include navigation between screens, Host vs Participant variants (hide Share for participants), empty and error states. Benchmark: Granola meeting notes + Notion document clarity. Professional B2B SaaS, WCAG AA, Spanish UI labels.
```

---

# Especificaciones consolidadas (referencia para refinamiento en Stitch)

Usar como checklist al iterar; no pegar el bloque completo en un solo prompt.

## Producto y roles

| Concepto | Especificación |
|----------|----------------|
| Producto | Videollamadas + transcripción live + resumen IA post-meet + action items |
| Host | Activa transcripción, ve todo, comparte, descarga |
| Participant | Solo lectura si Host compartió; banner si se transcribe sin ver panel |
| Transcripción default | OFF hasta que Host activa (privacidad) |
| Benchmark visual | Granola, Notion, Linear, Stripe |
| Idioma UI | Español (labels); contenido ejemplo en español |

## Inventario pantallas MVP

| ID | Nombre | Tipo | Prioridad |
|----|--------|------|-----------|
| Base | Videollamada | Página | — |
| S01 | Controles transcripción | Toolbar | P0 |
| S02 | Live Transcript Panel | Panel 320–400px | P0 |
| S08 | Consent / notice | Modal + banner | P0 |
| S03 | Processing State | Página/modal | P0 |
| S04 | Meeting Summary | Página | P0 |
| S05 | Transcript Detail | Página | P1 |
| S06 | Transcript History | Página | P1 |
| S07 | Share & Permissions | Modal | P1 |

## Flujos → pantallas

| Flujo | Secuencia UI |
|-------|----------------|
| A Live | Base → S01 → S08 → S02 → (fin) → S03 |
| B Post-meet | S03 → S04 → S05 |
| C History | S06 → S04 o S05 |
| D Share | S04/S05 → S07 |

## Componentes UI (nombres exactos para Stitch)

| Componente | Pantallas | Descripción visual |
|------------|-----------|-------------------|
| TranscriptionToggle | S01 | Toggle/pill Host-only |
| TranscriptionStatusPill | S01, S02 | Inactiva / Activa / Pausada / Error |
| DetectedLanguageBadge | S01 | Chip "ES" / "EN" |
| PrivacyHintIcon | S01 | Shield → modal |
| ConsentModal | S08 | Legal + checkbox + CTA |
| TranscriptionActiveBanner | S08 | Banner participante |
| TranscriptPanelShell | S02 | Panel colapsable |
| TranscriptLine | S02, S05 | Avatar + nombre + time + texto |
| LiveScrollContainer | S02 | Lista + "Seguir en vivo" |
| SttConnectionIndicator | S02 | Connected / Reconnecting / Error |
| ProcessingProgress | S03 | Loader + mensaje |
| ProcessingErrorCard | S03 | Error + Retry |
| MeetMetaHeader | S04, S05, S06 | Título, fecha, avatares |
| SummarySection | S04 | Párrafo resumen ejecutivo |
| BulletListSection | S04 | Puntos clave, decisiones |
| ActionItemRow | S04 | Checkbox + tarea + assignee |
| SummaryActionBar | S04 | Ver transcript · Compartir · Descargar |
| TranscriptSearchBar | S05 | Input + contador matches |
| TranscriptSegmentList | S05 | Lista con highlight |
| TimestampLink | S05 | Link mono → audio seek |
| AudioMiniPlayer | S05 | Play, scrubber, speed |
| MeetHistoryCard | S06 | Card con chips estado |
| ArtifactChips | S06 | Transcript / Summary / Processing |
| HistorySearchInput | S06 | Búsqueda global |
| DateFilter | S06 | Rango fechas |
| ParticipantCheckboxList | S07 | Lista asistentes |
| AccessLevelRadioGroup | S07 | Solo resumen vs completo |
| ShareConfirmButton | S07 | CTA primario |

## Datos de ejemplo (contenido dummy para Stitch)

**Meet:** Sprint Planning — Q2 · 58 min · Jun 1, 2026 · 5 participantes

**Transcript lines (S02):**
- Ana · 00:12:01 — "Empecemos revisando el backlog del Q2."
- Carlos · 00:12:45 — "El lanzamiento queda para el viernes si QA aprueba."
- Elena · 00:13:20 — "Necesito el brief de marketing antes del miércoles."

**Summary (S04):**
- Resumen ejecutivo: reunión de planificación sprint, acuerdo de fecha de lanzamiento.
- Puntos clave: 4 bullets.
- Decisiones: "Lanzamiento viernes 6 junio", "Daily standup 9:00 AM".
- Action items: "Enviar brief marketing" → Ana; "Confirmar QA sign-off" → Carlos.

**History (S06):** 3 cards — Standup (ready), Client Call (processing), 1:1 Feedback (transcript only).

## Permisos UI (qué mostrar/ocultar)

| Elemento | Host | Participant |
|----------|------|-------------|
| TranscriptionToggle | Visible | Oculto/deshabilitado |
| Live panel S02 | Siempre si activo | Solo si permitido |
| Share button S04 | Visible | Oculto |
| Download | Sí | Si canDownload |
| S07 modal | Acceso completo | No accede |

## Paletas hex (3 direcciones)

**Modern Minimal:** bg `#FFFFFF` / `#F9FAFB` · text `#111827` · AI `#6366F1` · border `#E5E7EB` · success `#059669` · error `#DC2626`

**Dark AI Tech:** bg `#0A0A0F` / `#12121A` · text `#F4F4F5` · primary `#22D3EE` · AI `#A78BFA` · success `#34D399`

**Enterprise Trust:** bg `#FFFFFF` / `#F1F5F9` · primary `#1E40AF` · secondary `#0F766E` · border `#CBD5E1` · text `#0F172A`

## Tipografía

| Dirección | Display / UI | Transcript body | Timestamps |
|-----------|--------------|-----------------|------------|
| Modern Minimal | Inter 600 24–32px | Inter 400 15–16px lh 1.6 | JetBrains Mono 12px |
| Dark AI Tech | Geist 600 26–34px | Geist 400 15px | IBM Plex Mono 12px |
| Enterprise Trust | Source Sans 3 600 22–28px | Source Sans 3 400 16px | Source Code Pro 12px |

## Estados UI obligatorios

| Pantalla | Estados a generar en iteraciones |
|----------|-----------------------------------|
| S01 | inactive, active, paused, error |
| S02 | empty, streaming, reconnecting, error |
| S03 | loading, success redirect hint, error+retry |
| S04 | loaded, participant view (no Share) |
| S06 | populated list, empty state |
| S07 | default, one participant revoked |

---

# Micro-prompts de iteración (refinar en Stitch)

Pegar después de generar la pantalla base.

```
Make the Live Transcript panel narrower (320px), increase line spacing for readability, and add a subtle left color bar per speaker (Ana blue, Carlos green, Elena purple).
```

```
Add hover state on Transcript History cards, and show a three-dot menu with "Open summary" and "Open transcript" on each row.
```

```
Update Meeting Summary: make Decisions section use a light teal left border #0F766E and bold first words. Action items need circular checkboxes unchecked.
```

```
Convert the video call screen to mobile: transcript becomes bottom sheet 60% height, transcription toggle moves into overflow menu, keep banner full width.
```

```
Apply Dark AI Tech theme: dark background #0A0A0F, cyan live indicator on transcription pill, glassmorphism transcript panel, keep video area unchanged.
```

```
Apply Enterprise Trust theme: add left sidebar navigation, numbered sections 1–4 on summary page, blue primary buttons #1E40AF, denser history table layout.
```

```
Add skeleton loader variant for Transcript History while fetching, 5 gray placeholder cards with shimmer.
```

```
Design empty state for Live Transcript: centered microphone icon, "Waiting for audio…", subtle pulse animation hint.
```

---

# Orden recomendado de generación en Stitch

| Orden | Prompt | Motivo |
|-------|--------|--------|
| 1 | Prompt 0 | Sistema coherente |
| 2 | P05 S04 Summary | Mayor valor visual / marketing |
| 3 | P01 S01+S02 Call | Core producto |
| 4 | P04 S03 Processing | Puente post-call |
| 5 | P06 S05 Transcript | Profundidad contenido |
| 6 | P07 S06 History | Navegación biblioteca |
| 7 | P02–P03 S08 Consent | Legal/trust |
| 8 | P08 S07 Share | Permisos |
| 9 | Prompt maestro flow | Alinear consistencia (opcional) |

---

# Export y handoff post-Stitch

- Exportar a **Figma** para alinear con dev React.
- Nombrar frames: `OnMeet/S01-Controls`, `OnMeet/S02-LivePanel`, etc.
- Documentar tokens en Figma desde paleta sección 14 de design.md.
- No generar en Stitch: lógica WebSocket, permisos backend, S3 — solo UI estática con estados dummy.

---

*Generado desde design.md v1.0 — On-Meet MVP AI Transcription & Summaries.*
