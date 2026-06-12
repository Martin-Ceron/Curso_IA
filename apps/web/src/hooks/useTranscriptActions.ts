import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchTranscriptStatus,
  patchTranscriptAction,
} from '@/lib/api/transcriptService'
import type { TranscriptStatus } from '@/lib/types/transcript'

export function useTranscriptActions(meetId: string | undefined) {
  const queryClient = useQueryClient()

  const statusQuery = useQuery({
    queryKey: ['transcript-status', meetId],
    queryFn: () => fetchTranscriptStatus(meetId!),
    enabled: Boolean(meetId),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status === 'live' ? 5000 : false
    },
  })

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['transcript-status', meetId] })
    void queryClient.invalidateQueries({ queryKey: ['meet-transcript', meetId] })
  }

  const start = useMutation({
    mutationFn: () => patchTranscriptAction(meetId!, 'start'),
    onSuccess: invalidate,
  })

  const pause = useMutation({
    mutationFn: () => patchTranscriptAction(meetId!, 'pause'),
    onSuccess: invalidate,
  })

  const stop = useMutation({
    mutationFn: () => patchTranscriptAction(meetId!, 'stop'),
    onSuccess: () => {
      invalidate()
      void queryClient.invalidateQueries({ queryKey: ['summary-status', meetId] })
      void queryClient.invalidateQueries({ queryKey: ['meet-history'] })
    },
  })

  const status: TranscriptStatus = statusQuery.data?.status ?? 'idle'
  const isBusy = start.isPending || pause.isPending || stop.isPending

  return {
    status,
    language: statusQuery.data?.language,
    statusQuery,
    start,
    pause,
    stop,
    isBusy,
  }
}
