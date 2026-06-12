import { useState } from 'react'
import {
  MeetHistoryCard,
  formatDate,
  formatDuration,
} from '@/features/history/components/MeetHistoryCard'
import { useMeetHistory } from '@/hooks/useMeetHistory'

export function HistoryPage() {
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const { data, isLoading, error } = useMeetHistory({
    query: query || undefined,
    from: from || undefined,
    to: to || undefined,
  })

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="onmeet-page-title">Historial de transcripciones</h1>
      <p className="mt-1 text-sm text-onmeet-body">Reuniones transcritas y resúmenes generados.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          placeholder="Buscar reuniones…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="onmeet-input flex-1"
        />
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="onmeet-input"
          aria-label="Desde"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="onmeet-input"
          aria-label="Hasta"
        />
      </div>

      {isLoading && (
        <div className="mt-8 animate-pulse space-y-3">
          <div className="h-24 rounded-xl bg-onmeet-surface" />
          <div className="h-24 rounded-xl bg-onmeet-surface" />
        </div>
      )}

      {error && (
        <p className="mt-8 text-sm text-onmeet-danger">Error al cargar el historial: {error.message}</p>
      )}

      {data && data.items.length === 0 && (
        <div className="mt-12 text-center">
          <p className="text-onmeet-muted">No hay reuniones que coincidan con tu búsqueda.</p>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {data?.items.map((item) => (
          <MeetHistoryCard
            key={item.meet.id}
            meetId={item.meet.id}
            title={item.meet.title}
            date={formatDate(item.meet.startedAt ?? item.meet.endedAt)}
            duration={formatDuration(item.meet.durationSec)}
            snippet={item.snippet}
            transcriptStatus={item.transcriptStatus}
            summaryStatus={item.summaryStatus}
          />
        ))}
      </div>

      {data && data.total > data.items.length && (
        <p className="mt-4 text-center text-xs text-onmeet-muted">
          Mostrando {data.items.length} de {data.total}
        </p>
      )}
    </div>
  )
}
