import { ActionItemRow } from '@/features/summary/components/ActionItemRow'
import { BulletListSection } from '@/features/summary/components/BulletListSection'
import { MeetMetaHeader } from '@/features/summary/components/MeetMetaHeader'
import { SummaryActionBar } from '@/features/summary/components/SummaryActionBar'
import { SummarySection } from '@/features/summary/components/SummarySection'
import { useMeetSummary } from '@/hooks/useMeetSummary'
import { useParams } from 'react-router-dom'

export function SummaryPage() {
  const { meetId } = useParams<{ meetId: string }>()
  const { data, isLoading, error } = useMeetSummary(meetId)

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6 p-8">
        <div className="h-8 w-2/3 rounded bg-gray-200" />
        <div className="h-4 w-1/3 rounded bg-gray-200" />
        <div className="h-32 rounded-xl bg-gray-200" />
        <div className="h-48 rounded-xl bg-gray-200" />
      </div>
    )
  }

  if (error) {
    const status = (error as Error & { status?: number }).status
    if (status === 404) {
      return (
        <div className="p-8 text-center text-sm text-gray-600">
          Resumen no disponible aún.{' '}
          <a href={`/meets/${meetId}/processing`} className="text-indigo-600 hover:underline">
            Ver estado de procesamiento
          </a>
        </div>
      )
    }
    if (status === 403) {
      return (
        <div className="p-8 text-center">
          <h2 className="text-lg font-semibold text-gray-900">Sin acceso</h2>
          <p className="mt-2 text-sm text-gray-600">
            No tienes permiso para ver este resumen.
          </p>
        </div>
      )
    }
    return (
      <div className="p-8 text-center">
        <h2 className="text-lg font-semibold text-gray-900">No se pudo cargar el resumen</h2>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-sm text-gray-600">
        Resumen no disponible. Si acaba de terminar la reunión,{' '}
        <a href={`/meets/${meetId}/processing`} className="text-indigo-600 hover:underline">
          revisa el estado de procesamiento
        </a>
        .
      </div>
    )
  }

  const { meet, participants, summary, permission } = data
  const isHost = meet.hostUserId === permission.userId

  return (
    <div className="space-y-6 p-8">
      <MeetMetaHeader meet={meet} participants={participants} />
      <SummaryActionBar canDownload={permission.canDownload} canShare={isHost} />
      <div className="space-y-6">
        <SummarySection title="Resumen ejecutivo">
          <p>{summary.executiveSummary}</p>
        </SummarySection>
        <BulletListSection title="Puntos clave" items={summary.keyPoints} />
        <BulletListSection title="Decisiones" items={summary.decisions} variant="decisions" />
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Action items</h2>
          <div className="mt-4 space-y-2">
            {summary.actionItems.map((item) => (
              <ActionItemRow
                key={item.id}
                text={item.text}
                assigneeName={item.assigneeName}
              />
            ))}
          </div>
        </section>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-gray-500">
        <span aria-hidden>✨</span> Generado por IA
      </p>
    </div>
  )
}
