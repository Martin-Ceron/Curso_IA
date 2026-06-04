import { useQuery } from '@tanstack/react-query'
import { fetchSummary } from '@/lib/api/summaryService'
import { useAuth } from '@/hooks/useAuth'

export function useMeetSummary(meetId: string | undefined) {
  const { devUserId } = useAuth()

  return useQuery({
    queryKey: ['meet-summary', meetId, devUserId],
    queryFn: () => fetchSummary(meetId!, devUserId),
    enabled: Boolean(meetId),
    retry: (failureCount, error) => {
      if (error instanceof Error && error.message.includes('403')) return false
      return failureCount < 2
    },
  })
}
