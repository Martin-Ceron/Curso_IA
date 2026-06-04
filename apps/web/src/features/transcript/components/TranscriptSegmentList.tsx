import { TranscriptLine } from '@/components/transcript/TranscriptLine'
import type { TranscriptSegment } from '@/lib/types/transcript'

type TranscriptSegmentListProps = {
  segments?: TranscriptSegment[]
}

const sampleSegments: TranscriptSegment[] = [
  {
    id: '1',
    speakerId: 'u1',
    speakerLabel: 'María López',
    text: 'Empecemos revisando el backlog del Q2.',
    startMs: 0,
    endMs: 5000,
  },
]

export function TranscriptSegmentList({ segments = sampleSegments }: TranscriptSegmentListProps) {
  return (
    <div className="space-y-1">
      {segments.map((seg) => (
        <TranscriptLine key={seg.id} segment={seg} />
      ))}
    </div>
  )
}
