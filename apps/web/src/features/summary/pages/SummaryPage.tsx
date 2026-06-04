import { ActionItemRow } from '@/features/summary/components/ActionItemRow'
import { BulletListSection } from '@/features/summary/components/BulletListSection'
import { MeetMetaHeader } from '@/features/summary/components/MeetMetaHeader'
import { SummaryActionBar } from '@/features/summary/components/SummaryActionBar'
import { SummarySection } from '@/features/summary/components/SummarySection'

export function SummaryPage() {
  return (
    <div className="mx-auto max-w-3xl bg-white p-8 shadow-sm">
      <span className="mb-4 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
        S04
      </span>
      <MeetMetaHeader />
      <SummarySection title="Executive summary">
        <p className="text-sm leading-relaxed text-gray-700">
          Placeholder executive summary for the meeting.
        </p>
      </SummarySection>
      <BulletListSection title="Key points" items={['Backlog reviewed', 'Launch date agreed']} />
      <BulletListSection title="Decisions" items={['Launch Friday']} variant="decisions" />
      <section className="mt-8 space-y-2">
        <h2 className="text-lg font-semibold">Action items</h2>
        <ActionItemRow text="Send marketing brief" assigneeName="Ana" />
      </section>
      <SummaryActionBar />
    </div>
  )
}
