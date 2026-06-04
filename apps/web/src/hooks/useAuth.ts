import { DevSeedIds } from '@/lib/devSeed'

/**
 * Dev auth: sends X-Dev-User-Id to API (Development only).
 * TODO: Wire to Firebase Auth.
 */
export function useAuth() {
  const user = {
    id: DevSeedIds.hostUserId,
    displayName: 'Host Dev',
  }

  return {
    user,
    token: undefined as string | undefined,
    devUserId: DevSeedIds.hostUserId,
    isLoading: false,
  }
}
