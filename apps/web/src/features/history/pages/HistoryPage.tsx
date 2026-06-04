import { MeetHistoryCard } from '@/features/history/components/MeetHistoryCard'
import { DevSeedIds } from '@/lib/devSeed'

export function HistoryPage() {
  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-semibold text-gray-900">Historial de transcripciones</h1>
      <p className="mt-1 text-sm text-gray-600">Reuniones de demo (seed local).</p>
      <input
        type="search"
        placeholder="Buscar reuniones…"
        disabled
        className="mt-6 w-full cursor-not-allowed rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm"
      />
      <div className="mt-6 space-y-3">
        <MeetHistoryCard
          meetId={DevSeedIds.meetReadyId}
          title="Sprint Planning — Q2"
          date="1 jun 2026"
          duration="58 min"
        />
        <MeetHistoryCard
          meetId={DevSeedIds.meetProcessingId}
          to={`/meets/${DevSeedIds.meetProcessingId}/processing`}
          title="Sprint Planning — Q2 (processing demo)"
          date="1 jun 2026"
          duration="58 min"
        />
      </div>
    </div>
  )
}
