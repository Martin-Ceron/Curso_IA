import * as signalR from '@microsoft/signalr'
import { devAuthHeaders } from '@/lib/auth/devAuth'
import { endpoints } from '@/lib/api/endpoints'

export function createTranscriptHubConnection() {
  return new signalR.HubConnectionBuilder()
    .withUrl(endpoints.transcriptHub, {
      headers: devAuthHeaders() as Record<string, string>,
    })
    .withAutomaticReconnect()
    .build()
}
