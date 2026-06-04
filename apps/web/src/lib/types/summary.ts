import type { Meet } from '@/lib/types/meet'

export type SummaryStatus = 'pending' | 'processing' | 'ready' | 'failed'

export type ActionItem = {
  id: string
  text: string
  assigneeUserId?: string
  assigneeName?: string
  sourceSegmentId?: string
}

export type Summary = {
  meetId: string
  status: SummaryStatus
  executiveSummary?: string
  keyPoints: string[]
  decisions: string[]
  actionItems: ActionItem[]
  generatedAt?: string
  processingStartedAt?: string
  errorMessage?: string
}

export type TranscriptPermission = {
  userId: string
  canViewSummary: boolean
  canViewTranscript: boolean
  canViewLiveTranscript: boolean
  canDownload: boolean
}

export type Participant = {
  userId: string
  displayName: string
  avatarUrl?: string
  role: 'host' | 'participant'
}

export type MeetSummaryResponse = {
  meet: Meet
  participants: Participant[]
  summary: Summary
  permission: TranscriptPermission
}

export type SummaryStatusResponse = {
  status: SummaryStatus
  processingStartedAt?: string
  errorMessage?: string
}
