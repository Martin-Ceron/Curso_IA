import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AudioMiniPlayer } from '@/features/transcript/components/AudioMiniPlayer'
import { TranscriptSearchBar } from '@/features/transcript/components/TranscriptSearchBar'
import { TranscriptSegmentList } from '@/features/transcript/components/TranscriptSegmentList'
import { useTranscriptDetail } from '@/hooks/useTranscriptDetail'
import { downloadTranscriptTxt } from '@/lib/api/transcriptService'

export function TranscriptDetailPage() {
  const { meetId } = useParams<{ meetId: string }>()
  const { data, isLoading, error } = useTranscriptDetail(meetId)
  const [search, setSearch] = useState('')

  const filteredSegments = useMemo(() => {
    if (!data?.segments) return []
    const q = search.trim().toLowerCase()
    if (!q) return data.segments
    return data.segments.filter(
      (s) =>
        s.text.toLowerCase().includes(q) || s.speakerLabel.toLowerCase().includes(q),
    )
  }, [data?.segments, search])

  async function handleDownload() {
    if (!meetId) return
    const blob = await downloadTranscriptTxt(meetId)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `transcripcion-${meetId}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <div className="animate-pulse p-8">
        <div className="h-8 w-1/3 rounded bg-onmeet-surface" />
        <div className="mt-6 h-64 rounded-xl bg-onmeet-surface" />
      </div>
    )
  }

  if (error) {
    const status = (error as Error & { status?: number }).status
    if (status === 403) {
      return (
        <div className="p-8 text-center">
          <h2 className="font-display text-lg font-black text-onmeet-dark">Sin acceso</h2>
          <p className="mt-2 text-sm text-onmeet-body">
            No tienes permiso para ver esta transcripción.
          </p>
        </div>
      )
    }
    return (
      <div className="p-8 text-center text-sm text-onmeet-body">
        No se pudo cargar la transcripción. {error.message}
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="mx-auto max-w-6xl p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to={`/meets/${meetId}/summary`} className="onmeet-link-back">
            ← Volver al resumen
          </Link>
          <h1 className="onmeet-page-title mt-2">Transcripción completa</h1>
          <p className="mt-1 text-sm text-onmeet-muted">
            {data.segments.length} segmentos · {data.language.toUpperCase()}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void handleDownload()} className="onmeet-btn-secondary">
            Descargar .txt
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <TranscriptSearchBar value={search} onChange={setSearch} />
          <div className="onmeet-card mt-4 p-4">
            <TranscriptSegmentList segments={filteredSegments} highlight={search} />
          </div>
        </div>
        <AudioMiniPlayer />
      </div>
    </div>
  )
}
