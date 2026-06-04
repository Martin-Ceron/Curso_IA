import { useParams } from 'react-router-dom'
import { MeetLayout } from '@/app/layout/MeetLayout'
import { LiveTranscriptPanel } from '@/features/meet/components/LiveTranscriptPanel'
import { TranscriptionStatusPill } from '@/features/meet/components/TranscriptionStatusPill'
import { TranscriptionToggle } from '@/features/meet/components/TranscriptionToggle'
import { useTranscriptStream } from '@/hooks/useTranscriptStream'

export function MeetRoomPage() {
  const { meetId } = useParams<{ meetId: string }>()
  const { segments, connectionStatus } = useTranscriptStream(meetId)

  return (
    <>
      <div className="border-b border-gray-800 px-4 py-2 text-center text-sm text-gray-400">
        S01 + S02 + S08 — Meet {meetId}
      </div>
      <MeetLayout
        sidebar={<LiveTranscriptPanel segments={segments} connectionStatus={connectionStatus} />}
      >
        <div className="flex h-full flex-col items-center justify-center gap-4">
          <p className="text-gray-400">Video call area (WebRTC placeholder)</p>
          <div className="flex items-center gap-3">
            <TranscriptionToggle />
            <TranscriptionStatusPill status="inactive" />
          </div>
        </div>
      </MeetLayout>
    </>
  )
}
