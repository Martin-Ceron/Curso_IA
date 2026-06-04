import { Link, useParams } from 'react-router-dom'
import { ScreenPlaceholder } from '@/components/common/ScreenPlaceholder'
import { AudioMiniPlayer } from '@/features/transcript/components/AudioMiniPlayer'
import { TranscriptSearchBar } from '@/features/transcript/components/TranscriptSearchBar'
import { TranscriptSegmentList } from '@/features/transcript/components/TranscriptSegmentList'

export function TranscriptDetailPage() {
  const { meetId } = useParams<{ meetId: string }>()
  return (
    <div className="mx-auto max-w-6xl p-6">
      <ScreenPlaceholder screenId="S05" title="Transcript detail" description={`Meet ${meetId}`} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <TranscriptSearchBar />
          <div className="mt-4 rounded-lg bg-white p-4 shadow-sm">
            <TranscriptSegmentList />
          </div>
        </div>
        <AudioMiniPlayer />
      </div>
      <Link to={`/meets/${meetId}/summary`} className="mt-4 inline-block text-sm text-indigo-600">
        Back to summary
      </Link>
    </div>
  )
}
