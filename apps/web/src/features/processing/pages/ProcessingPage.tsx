import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { retrySummary } from '@/lib/api/summaryService'
import { useAuth } from '@/hooks/useAuth'
import { useSummaryStatus } from '@/hooks/useSummaryStatus'

export function ProcessingPage() {
  const { meetId } = useParams<{ meetId: string }>()
  const navigate = useNavigate()
  const { devUserId } = useAuth()
  const { data, isLoading, error } = useSummaryStatus(meetId, { refetchInterval: 2000 })

  const retry = useMutation({
    mutationFn: () => retrySummary(meetId!, devUserId),
  })

  useEffect(() => {
    if (data?.status === 'ready' && meetId) {
      navigate(`/meets/${meetId}/summary`, { replace: true })
    }
  }, [data?.status, meetId, navigate])

  if (isLoading && !data) {
    return <ProcessingLayout message="Cargando estado…" />
  }

  if (error) {
    return (
      <ProcessingLayout
        message="Error al consultar el estado"
        detail={error.message}
      />
    )
  }

  if (data?.status === 'failed') {
    return (
      <ProcessingLayout
        message="No se pudo generar el resumen"
        detail={data.errorMessage ?? 'Error desconocido'}
        action={
          <button
            type="button"
            onClick={() => retry.mutate()}
            disabled={retry.isPending}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Reintentar
          </button>
        }
      />
    )
  }

  return (
    <ProcessingLayout
      message="Generando tu resumen de reunión"
      detail="Suele tardar menos de 2 minutos"
      showSpinner
    />
  )
}

function ProcessingLayout({
  message,
  detail,
  showSpinner,
  action,
}: {
  message: string
  detail?: string
  showSpinner?: boolean
  action?: React.ReactNode
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      {showSpinner && (
        <div
          className="mb-6 h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"
          aria-hidden
        />
      )}
      <h1 className="text-xl font-semibold text-gray-900">{message}</h1>
      {detail && <p className="mt-2 max-w-md text-sm text-gray-600">{detail}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
