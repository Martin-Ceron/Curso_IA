import type { Participant } from '@/lib/types/summary'

const MAX_VISIBLE = 5

type ParticipantAvatarRowProps = {
  participants: Participant[]
}

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function ParticipantAvatarRow({ participants }: ParticipantAvatarRowProps) {
  const guests = participants.filter((p) => p.role !== 'host')
  const visible = guests.slice(0, MAX_VISIBLE)
  const overflow = Math.max(0, guests.length - MAX_VISIBLE)

  return (
    <div className="mt-4 flex items-center gap-1">
      {visible.map((p) => (
        <div
          key={p.userId}
          title={p.displayName}
          className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-onmeet-primary-subtle font-display text-xs font-bold text-onmeet-primary"
        >
          {initials(p.displayName)}
        </div>
      ))}
      {overflow > 0 && (
        <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-onmeet-surface text-xs font-bold text-onmeet-muted">
          +{overflow}
        </div>
      )}
    </div>
  )
}
