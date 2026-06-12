import { TranscriptLine } from '@/components/transcript/TranscriptLine'
import type { TranscriptSegment } from '@/lib/types/transcript'

type LiveTranscriptPanelProps = {
  segments?: TranscriptSegment[]
  connectionStatus?: 'connected' | 'reconnecting' | 'error'
  followLive?: boolean
  onFollowLiveChange?: (value: boolean) => void
}

const connectionLabels = {
  connected: 'Conectado',
  reconnecting: 'Reconectando…',
  error: 'Error de conexión',
} as const

export function LiveTranscriptPanel({
  segments = [],
  connectionStatus = 'reconnecting',
  followLive = true,
  onFollowLiveChange,
}: LiveTranscriptPanelProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-onmeet-border-light px-4 py-3">
        <h2 className="font-display text-sm font-black text-onmeet-dark">Transcripción en vivo</h2>
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              connectionStatus === 'connected'
                ? 'bg-onmeet-primary'
                : connectionStatus === 'error'
                  ? 'bg-onmeet-danger'
                  : 'bg-amber-400'
            }`}
            aria-hidden
          />
          <span className="text-xs text-onmeet-muted">{connectionLabels[connectionStatus]}</span>
        </div>
      </div>
      {onFollowLiveChange && (
        <label className="flex items-center gap-2 border-b border-onmeet-border-light px-4 py-2 text-xs text-onmeet-body">
          <input
            type="checkbox"
            checked={followLive}
            onChange={(e) => onFollowLiveChange(e.target.checked)}
          />
          Seguir en vivo
        </label>
      )}
      <div className="flex-1 overflow-y-auto p-4">
        {segments.length === 0 ? (
          <p className="text-sm text-onmeet-muted">Esperando audio…</p>
        ) : (
          segments.map((seg) => <TranscriptLine key={seg.id} segment={seg} />)
        )}
      </div>
    </div>
  )
}
