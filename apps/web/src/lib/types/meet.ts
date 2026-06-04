export type MeetStatus = 'scheduled' | 'live' | 'ended' | 'cancelled'

export type Meet = {
  id: string
  title: string
  startedAt?: string
  endedAt?: string
  durationSec?: number
  hostUserId: string
  status: MeetStatus
  recordingUrl?: string
}

export type ParticipantRole = 'host' | 'participant'

export type Participant = {
  userId: string
  displayName: string
  avatarUrl?: string
  role: ParticipantRole
}
