import { apiFetch } from '@/lib/api/client'
import { endpoints } from '@/lib/api/endpoints'
import type { Transcript, TranscriptStatus } from '@/lib/types/transcript'
import { devAuthHeaders } from '@/lib/auth/devAuth'

export type TranscriptStatusResponse = {
  status: TranscriptStatus
  language?: string
  updatedAt?: string
}

export async function patchTranscriptAction(meetId: string, action: 'start' | 'pause' | 'stop') {
  return apiFetch<void>(endpoints.transcript(meetId), {
    method: 'PATCH',
    body: JSON.stringify({ action }),
  })
}

export async function fetchTranscriptStatus(meetId: string) {
  return apiFetch<TranscriptStatusResponse>(endpoints.transcriptStatus(meetId))
}

export async function fetchTranscript(meetId: string) {
  return apiFetch<Transcript>(endpoints.transcript(meetId))
}

export async function downloadTranscriptTxt(meetId: string) {
  const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5157'
  const response = await fetch(`${API_BASE}/api/v1/meets/${meetId}/transcript/download`, {
    headers: devAuthHeaders(),
  })
  if (!response.ok) throw new Error(`Download failed ${response.status}`)
  return response.blob()
}
