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
          className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-xs font-medium text-indigo-700"
        >
          {initials(p.displayName)}
        </div>
      ))}
      {overflow > 0 && (
        <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-xs font-medium text-gray-600">
          +{overflow}
        </div>
      )}
    </div>
  )
}
