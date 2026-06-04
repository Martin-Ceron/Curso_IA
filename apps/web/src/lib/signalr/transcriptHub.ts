import * as signalR from '@microsoft/signalr'
import { endpoints } from '@/lib/api/endpoints'

export function createTranscriptHubConnection(accessToken?: string) {
  return new signalR.HubConnectionBuilder()
    .withUrl(endpoints.transcriptHub, {
      accessTokenFactory: () => accessToken ?? '',
    })
    .withAutomaticReconnect()
    .build()
}
