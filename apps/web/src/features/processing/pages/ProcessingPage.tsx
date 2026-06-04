import { useParams } from 'react-router-dom'
import { ScreenPlaceholder } from '@/components/common/ScreenPlaceholder'

export function ProcessingPage() {
  const { meetId } = useParams<{ meetId: string }>()
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center">
      <ScreenPlaceholder
        screenId="S03"
        title="Generating your meeting summary"
        description={`Processing meet ${meetId} — usually under 2 minutes.`}
      />
      <div className="mt-6 h-8 w-8 animate-pulse rounded-full bg-indigo-200" />
    </div>
  )
}
