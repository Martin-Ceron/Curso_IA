import { useQuery } from '@tanstack/react-query'
import { fetchSummaryStatus } from '@/lib/api/summaryService'
import { useAuth } from '@/hooks/useAuth'

type UseSummaryStatusOptions = {
  enabled?: boolean
  refetchInterval?: number | false
}

export function useSummaryStatus(meetId: string | undefined, options: UseSummaryStatusOptions = {}) {
  const { devUserId } = useAuth()

  return useQuery({
    queryKey: ['summary-status', meetId, devUserId],
    queryFn: () => fetchSummaryStatus(meetId!, devUserId),
    enabled: Boolean(meetId) && (options.enabled ?? true),
    refetchInterval: (query) => {
      if (options.refetchInterval === false) return false
      const status = query.state.data?.status
      if (status === 'ready' || status === 'failed') return false
      return options.refetchInterval ?? 2000
    },
  })
}
