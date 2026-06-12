import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchHasConsent, postConsent } from '@/lib/api/consentService'

export function useConsent() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['consent'],
    queryFn: fetchHasConsent,
  })

  const record = useMutation({
    mutationFn: () => postConsent('1.0'),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['consent'] })
    },
  })

  return {
    hasConsent: query.data?.hasConsent ?? false,
    isLoading: query.isLoading,
    record,
  }
}
