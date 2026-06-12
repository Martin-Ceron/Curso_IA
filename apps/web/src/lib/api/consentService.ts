import { apiFetch } from '@/lib/api/client'
import { endpoints } from '@/lib/api/endpoints'

export async function fetchHasConsent() {
  return apiFetch<{ hasConsent: boolean }>(endpoints.consent)
}

export async function postConsent(copyVersion = '1.0') {
  return apiFetch<{ accepted: boolean; acceptedAt: string }>(endpoints.consent, {
    method: 'POST',
    body: JSON.stringify({ copyVersion }),
  })
}
