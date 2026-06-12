import { useSyncExternalStore } from 'react'
import { DevSeedIds } from '@/lib/devSeed'
import { getDevUserId, setDevUserId, DevUserPresets } from '@/lib/auth/devAuth'

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function notify() {
  listeners.forEach((l) => l())
}

/**
 * Dev auth: sends X-Dev-User-Id to API (Development only).
 * Switch user via AppShell dropdown to test participant permissions.
 */
export function useAuth() {
  const devUserId = useSyncExternalStore(subscribe, getDevUserId, () => DevSeedIds.hostUserId)

  const preset = DevUserPresets.find((p) => p.id === devUserId)
  const displayName = preset?.label ?? 'Dev User'

  return {
    user: {
      id: devUserId,
      displayName,
    },
    token: undefined as string | undefined,
    devUserId,
    isLoading: false,
    switchDevUser(userId: string) {
      setDevUserId(userId)
      notify()
    },
    presets: DevUserPresets,
  }
}
