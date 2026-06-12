import { TranscriptLine } from '@/components/transcript/TranscriptLine'
import type { TranscriptSegment } from '@/lib/types/transcript'

type TranscriptSegmentListProps = {
  segments: TranscriptSegment[]
  highlight?: string
}

export function TranscriptSegmentList({ segments, highlight }: TranscriptSegmentListProps) {
  if (segments.length === 0) {
    return <p className="text-sm text-onmeet-muted">No hay segmentos en la transcripción.</p>
  }

  return (
    <div className="space-y-1">
      {segments.map((seg) => (
        <TranscriptLine key={seg.id} segment={seg} highlight={highlight} />
      ))}
    </div>
  )
}
