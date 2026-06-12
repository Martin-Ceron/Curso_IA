import { useQuery } from '@tanstack/react-query'
import { fetchTranscript } from '@/lib/api/transcriptService'

export function useTranscriptDetail(meetId: string | undefined) {
  return useQuery({
    queryKey: ['meet-transcript', meetId],
    queryFn: () => fetchTranscript(meetId!),
    enabled: Boolean(meetId),
    retry: (failureCount, error) => {
      if (error instanceof Error && error.message.includes('403')) return false
      return failureCount < 2
    },
  })
}
