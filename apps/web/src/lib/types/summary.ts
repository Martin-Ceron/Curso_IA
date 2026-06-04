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
