import { apiFetch } from '@/lib/api/client'
import { endpoints } from '@/lib/api/endpoints'
import type { SummaryStatus } from '@/lib/types/summary'
import type { TranscriptStatus } from '@/lib/types/transcript'
import type { Meet } from '@/lib/types/meet'

export type MeetHistoryItem = {
  meet: Meet
  transcriptStatus: TranscriptStatus
  summaryStatus: SummaryStatus
  language: string
  snippet?: string
}

export type HistoryListResponse = {
  items: MeetHistoryItem[]
  total: number
}

export type HistoryFilters = {
  query?: string
  from?: string
  to?: string
  page?: number
}

export async function fetchMeetHistory(filters: HistoryFilters = {}) {
  const params = new URLSearchParams()
  if (filters.query) params.set('query', filters.query)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.page) params.set('page', String(filters.page))
  const qs = params.toString()
  return apiFetch<HistoryListResponse>(`${endpoints.history}${qs ? `?${qs}` : ''}`)
}
