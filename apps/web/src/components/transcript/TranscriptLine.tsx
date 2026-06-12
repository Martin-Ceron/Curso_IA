import type { TranscriptSegment } from '@/lib/types/transcript'

type TranscriptLineProps = {
  segment: TranscriptSegment
  highlight?: string
}

export function TranscriptLine({ segment, highlight }: TranscriptLineProps) {
  const time = formatMs(segment.startMs)
  return (
    <div className="flex gap-3 py-2">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-onmeet-surface font-display text-xs font-bold text-onmeet-dark">
        {segment.speakerLabel.charAt(0)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-sm font-bold text-onmeet-dark">{segment.speakerLabel}</span>
          <span className="font-mono text-xs text-onmeet-muted">{time}</span>
        </div>
        <p className="mt-0.5 text-sm leading-relaxed text-onmeet-body">
          {highlight ? highlightText(segment.text, highlight) : segment.text}
        </p>
      </div>
    </div>
  )
}

function highlightText(text: string, query: string) {
  if (!query.trim()) return text
  const parts = text.split(new RegExp(`(${escapeRegex(query)})`, 'gi'))
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i}>{part}</mark>
    ) : (
      part
    ),
  )
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function formatMs(ms: number) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}
