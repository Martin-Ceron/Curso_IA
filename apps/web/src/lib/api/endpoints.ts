const API_BASE = import.meta.env.VITE_API_URL ?? 'https://localhost:5001'

export const endpoints = {
  transcript: (meetId: string) => `${API_BASE}/api/v1/meets/${meetId}/transcript`,
  transcriptStatus: (meetId: string) => `${API_BASE}/api/v1/meets/${meetId}/transcript/status`,
  transcriptDownload: (meetId: string) => `${API_BASE}/api/v1/meets/${meetId}/transcript/download`,
  transcriptNotify: (meetId: string) => `${API_BASE}/api/v1/meets/${meetId}/transcript/notify`,
  summary: (meetId: string) => `${API_BASE}/api/v1/meets/${meetId}/summary`,
  summaryStatus: (meetId: string) => `${API_BASE}/api/v1/meets/${meetId}/summary/status`,
  summaryRetry: (meetId: string) => `${API_BASE}/api/v1/meets/${meetId}/summary/retry`,
  history: `${API_BASE}/api/v1/transcripts/history`,
  permissions: (meetId: string) => `${API_BASE}/api/v1/meets/${meetId}/permissions`,
  consent: `${API_BASE}/api/v1/users/consent/transcription`,
  transcriptHub: `${API_BASE}/hubs/meet-transcript`,
} as const
