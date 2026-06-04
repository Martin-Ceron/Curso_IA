import type { TranscriptSegment } from '@/lib/types/transcript'

type TranscriptLineProps = {
  segment: TranscriptSegment
}

export function TranscriptLine({ segment }: TranscriptLineProps) {
  const time = formatMs(segment.startMs)
  return (
    <div className="flex gap-3 py-2">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-medium">
        {segment.speakerLabel.charAt(0)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium text-gray-900">{segment.speakerLabel}</span>
          <span className="font-mono text-xs text-gray-500">{time}</span>
        </div>
        <p className="mt-0.5 text-sm leading-relaxed text-gray-700">{segment.text}</p>
      </div>
    </div>
  )
}

function formatMs(ms: number) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}
