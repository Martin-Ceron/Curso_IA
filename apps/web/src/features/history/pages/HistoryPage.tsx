import { ScreenPlaceholder } from '@/components/common/ScreenPlaceholder'
import { MeetHistoryCard } from '@/features/history/components/MeetHistoryCard'

export function HistoryPage() {
  return (
    <div className="mx-auto max-w-4xl p-8">
      <ScreenPlaceholder
        screenId="S06"
        title="Meeting transcripts"
        description="Search and open past transcribed meetings."
      />
      <input
        type="search"
        placeholder="Search meetings…"
        className="mt-6 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <div className="mt-6 space-y-3">
        <MeetHistoryCard
          meetId="00000000-0000-0000-0000-000000000001"
          title="Sprint Planning"
          date="Jun 1, 2026"
          duration="58 min"
        />
      </div>
    </div>
  )
}
