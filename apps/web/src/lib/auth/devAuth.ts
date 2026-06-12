import { DevSeedIds } from '@/lib/devSeed'

const STORAGE_KEY = 'onmeet-dev-user-id'

export function getDevUserId(): string {
  if (typeof sessionStorage !== 'undefined') {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored) return stored
  }
  return DevSeedIds.hostUserId
}

export function setDevUserId(userId: string) {
  sessionStorage.setItem(STORAGE_KEY, userId)
}

export function devAuthHeaders(): HeadersInit {
  return { 'X-Dev-User-Id': getDevUserId() }
}

export const DevUserPresets = [
  { id: DevSeedIds.hostUserId, label: 'Host' },
  { id: DevSeedIds.participantUserId, label: 'Participante' },
] as const
