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
    <header className="border-b border-gray-200 pb-6">
      <h1 className="text-2xl font-semibold text-gray-900">{meet.title}</h1>
      <p className="mt-1 text-sm text-gray-500">
        {date}
        {date && duration ? ' · ' : ''}
        {duration}
      </p>
      <ParticipantAvatarRow participants={participants} />
    </header>
  )
}
