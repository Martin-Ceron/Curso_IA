import { useQuery } from '@tanstack/react-query'
import { fetchMeetHistory, type HistoryFilters } from '@/lib/api/historyService'

export function useMeetHistory(filters: HistoryFilters = {}) {
  return useQuery({
    queryKey: ['meet-history', filters],
    queryFn: () => fetchMeetHistory(filters),
  })
}
