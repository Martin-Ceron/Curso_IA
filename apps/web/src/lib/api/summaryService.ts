import { apiFetch } from '@/lib/api/client'
import { endpoints } from '@/lib/api/endpoints'
import type { MeetSummaryResponse, SummaryStatusResponse } from '@/lib/types/summary'

function authHeaders(devUserId: string): HeadersInit {
  return { 'X-Dev-User-Id': devUserId }
}

export async function fetchSummary(meetId: string, devUserId: string) {
  return apiFetch<MeetSummaryResponse>(endpoints.summary(meetId), {
    headers: authHeaders(devUserId),
  })
}

export async function fetchSummaryStatus(meetId: string, devUserId: string) {
  return apiFetch<SummaryStatusResponse>(endpoints.summaryStatus(meetId), {
    headers: authHeaders(devUserId),
  })
}

export async function retrySummary(meetId: string, devUserId: string) {
  return apiFetch<void>(endpoints.summaryRetry(meetId), {
    method: 'POST',
    headers: authHeaders(devUserId),
  })
}

export async function downloadSummaryTxt(meetId: string, devUserId: string) {
  const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5157'
  const response = await fetch(`${API_BASE}/api/v1/meets/${meetId}/summary/download`, {
    headers: authHeaders(devUserId),
  })
  if (!response.ok) {
    throw new Error(`Download failed ${response.status}`)
  }
  return response.blob()
}
