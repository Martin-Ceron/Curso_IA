export type TranscriptStatus = 'idle' | 'live' | 'paused' | 'completed' | 'failed'

export type TranscriptSegment = {
  id: string
  speakerId: string
  speakerLabel: string
  text: string
  startMs: number
  endMs: number
  confidence?: number
}

export type Transcript = {
  meetId: string
  status: TranscriptStatus
  language: string
  segments: TranscriptSegment[]
  s3ObjectKey?: string
  updatedAt: string
}

export type TranscriptPermission = {
  userId: string
  canViewSummary: boolean
  canViewTranscript: boolean
  canViewLiveTranscript: boolean
  canDownload: boolean
}
