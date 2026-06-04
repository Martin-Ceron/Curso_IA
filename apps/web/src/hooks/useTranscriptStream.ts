import { useEffect, useState } from 'react'
import { createTranscriptHubConnection } from '@/lib/signalr/transcriptHub'
import type { TranscriptSegment } from '@/lib/types/transcript'

export function useTranscriptStream(meetId: string | undefined, token?: string) {
  const [segments, setSegments] = useState<TranscriptSegment[]>([])
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'reconnecting' | 'error'>(
    'reconnecting',
  )

  useEffect(() => {
    if (!meetId) return

    const connection = createTranscriptHubConnection(token)

    connection.on('SegmentReceived', (segment: TranscriptSegment) => {
      setSegments((prev) => [...prev, segment])
    })

    connection.on('SttConnectionChanged', (payload: { status: string }) => {
      if (payload.status === 'connected') setConnectionStatus('connected')
      else if (payload.status === 'error') setConnectionStatus('error')
      else setConnectionStatus('reconnecting')
    })

    connection
      .start()
      .then(() => connection.invoke('JoinMeet', meetId))
      .catch(() => setConnectionStatus('error'))

    return () => {
      void connection.stop()
    }
  }, [meetId, token])

  return { segments, connectionStatus }
}
