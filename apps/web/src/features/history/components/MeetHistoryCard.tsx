import { Link } from 'react-router-dom'
import type { SummaryStatus } from '@/lib/types/summary'
import type { TranscriptStatus } from '@/lib/types/transcript'

type MeetHistoryCardProps = {
  meetId: string
  title: string
  date: string
  duration?: string
  snippet?: string
  transcriptStatus: TranscriptStatus
  summaryStatus: SummaryStatus
}

export function MeetHistoryCard({
  meetId,
  title,
  date,
  duration,
  snippet,
  transcriptStatus,
  summaryStatus,
}: MeetHistoryCardProps) {
  const primaryLink =
    summaryStatus === 'ready'
      ? `/meets/${meetId}/summary`
      : summaryStatus === 'processing' || summaryStatus === 'pending'
        ? `/meets/${meetId}/processing`
        : `/meets/${meetId}`

  return (
    <div className="onmeet-card p-4 transition hover:border-onmeet-primary/40">
      <Link to={primaryLink} className="block">
        <h3 className="font-display font-bold text-onmeet-dark">{title}</h3>
        <p className="mt-1 text-sm text-onmeet-muted">
          {date}
          {duration ? ` · ${duration}` : ''}
        </p>
        {snippet && <p className="mt-2 line-clamp-2 text-sm text-onmeet-body">{snippet}</p>}
      </Link>
      <div className="mt-3 flex flex-wrap gap-2">
        {transcriptStatus === 'completed' && (
          <Link to={`/meets/${meetId}/transcript`} className="onmeet-chip-success hover:opacity-90">
            Transcripción
          </Link>
        )}
        {summaryStatus === 'ready' && (
          <Link to={`/meets/${meetId}/summary`} className="onmeet-chip-primary hover:opacity-90">
            Resumen
          </Link>
        )}
        {(summaryStatus === 'processing' || summaryStatus === 'pending') && (
          <Link
            to={`/meets/${meetId}/processing`}
            className="rounded bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 hover:bg-amber-100"
          >
            Procesando
          </Link>
        )}
        {transcriptStatus === 'live' && (
          <Link to={`/meets/${meetId}`} className="onmeet-chip-success hover:opacity-90">
            En vivo
          </Link>
        )}
      </div>
    </div>
  )
}

function formatDate(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDuration(sec?: number) {
  if (!sec) return undefined
  const m = Math.floor(sec / 60)
  return `${m} min`
}

export { formatDate, formatDuration }
