import { apiFetch } from '@/lib/api/client'
import { endpoints } from '@/lib/api/endpoints'

export type AccessLevel = 'summary' | 'full'

export type PermissionEntry = {
  userId: string
  displayName: string
  accessLevel?: AccessLevel | null
  canViewSummary: boolean
  canViewTranscript: boolean
  canDownload: boolean
}

export type PermissionsListResponse = {
  participants: PermissionEntry[]
}

export type PermissionGrant = {
  userId: string
  accessLevel: AccessLevel
}

export async function fetchPermissions(meetId: string) {
  return apiFetch<PermissionsListResponse>(endpoints.permissions(meetId))
}

export async function updatePermissions(meetId: string, grants: PermissionGrant[]) {
  return apiFetch<void>(endpoints.permissions(meetId), {
    method: 'PUT',
    body: JSON.stringify({ grants }),
  })
}
