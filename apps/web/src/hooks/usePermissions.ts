import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchPermissions,
  updatePermissions,
  type PermissionGrant,
} from '@/lib/api/permissionsService'

export function usePermissions(meetId: string | undefined) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['permissions', meetId],
    queryFn: () => fetchPermissions(meetId!),
    enabled: Boolean(meetId),
  })

  const mutation = useMutation({
    mutationFn: (grants: PermissionGrant[]) => updatePermissions(meetId!, grants),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['permissions', meetId] })
      void queryClient.invalidateQueries({ queryKey: ['meet-summary', meetId] })
      void queryClient.invalidateQueries({ queryKey: ['meet-transcript', meetId] })
    },
  })

  return { query, mutation }
}
