import { ParticipantAvatarRow } from '@/features/summary/components/ParticipantAvatarRow'
import type { Meet } from '@/lib/types/meet'
import type { Participant } from '@/lib/types/summary'

type MeetMetaHeaderProps = {
  meet: Meet
  participants: Participant[]
}

function formatDate(iso?: string) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('es-ES', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatDuration(sec?: number) {
  if (!sec) return ''
  return `${Math.round(sec / 60)} min`
}

export function MeetMetaHeader({ meet, participants }: MeetMetaHeaderProps) {
  const date = formatDate(meet.endedAt ?? meet.startedAt)
  const duration = formatDuration(meet.durationSec)

  return (
    <header className="border-b border-onmeet-border-light pb-6">
      <h1 className="onmeet-page-title">{meet.title}</h1>
      <p className="mt-1 text-sm text-onmeet-muted">
        {date}
        {date && duration ? ' · ' : ''}
        {duration}
      </p>
      <ParticipantAvatarRow participants={participants} />
    </header>
  )
}
