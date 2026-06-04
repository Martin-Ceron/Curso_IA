import { TranscriptLine } from '@/components/transcript/TranscriptLine'
import type { TranscriptSegment } from '@/lib/types/transcript'

type LiveTranscriptPanelProps = {
  segments?: TranscriptSegment[]
  connectionStatus?: 'connected' | 'reconnecting' | 'error'
}

export function LiveTranscriptPanel({
  segments = [],
  connectionStatus = 'reconnecting',
}: LiveTranscriptPanelProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <h2 className="text-sm font-semibold">Live Transcript</h2>
        <span className="text-xs text-gray-500">{connectionStatus}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {segments.length === 0 ? (
          <p className="text-sm text-gray-500">Waiting for audio…</p>
        ) : (
          segments.map((seg) => <TranscriptLine key={seg.id} segment={seg} />)
        )}
      </div>
    </div>
  )
}
