import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MeetLayout } from '@/app/layout/MeetLayout'
import { ConsentModal } from '@/features/meet/components/ConsentModal'
import { LiveTranscriptPanel } from '@/features/meet/components/LiveTranscriptPanel'
import { TranscriptionActiveBanner } from '@/features/meet/components/TranscriptionActiveBanner'
import { TranscriptionStatusPill } from '@/features/meet/components/TranscriptionStatusPill'
import { TranscriptionToggle } from '@/features/meet/components/TranscriptionToggle'
import { useAuth } from '@/hooks/useAuth'
import { useConsent } from '@/hooks/useConsent'
import { useTranscriptActions } from '@/hooks/useTranscriptActions'
import { useTranscriptStream } from '@/hooks/useTranscriptStream'
import { DevSeedIds } from '@/lib/devSeed'

const VIDEO_TILES = [
  { name: 'Ana García', initials: 'AG' },
  { name: 'Carlos Ruiz', initials: 'CR' },
  { name: 'María López', initials: 'ML' },
  { name: 'Tú (Host)', initials: 'H' },
]

export function MeetRoomPage() {
  const { meetId } = useParams<{ meetId: string }>()
  const navigate = useNavigate()
  const { devUserId } = useAuth()
  const isHost = devUserId === DevSeedIds.hostUserId

  const { hasConsent, record: consentMutation } = useConsent()
  const { status, start, pause, stop, isBusy } = useTranscriptActions(meetId)
  const { segments, connectionStatus } = useTranscriptStream(meetId)

  const [consentOpen, setConsentOpen] = useState(false)
  const [notifyParticipants, setNotifyParticipants] = useState(true)
  const [followLive, setFollowLive] = useState(true)

  const pillStatus =
    status === 'live'
      ? 'active'
      : status === 'paused'
        ? 'paused'
        : status === 'failed'
          ? 'error'
          : 'inactive'

  const isTranscribing = status === 'live' || status === 'paused'

  async function handleToggleTranscription() {
    if (!isHost || !meetId) return

    if (status === 'idle' || status === 'completed') {
      if (!hasConsent) {
        setConsentOpen(true)
        return
      }
      await start.mutateAsync()
      return
    }

    if (status === 'live') {
      await pause.mutateAsync()
      return
    }

    if (status === 'paused') {
      await start.mutateAsync()
    }
  }

  async function handleConsentConfirm() {
    await consentMutation.mutateAsync()
    setConsentOpen(false)
    await start.mutateAsync()
  }

  async function handleEndMeet() {
    if (!meetId) return
    if (isTranscribing) {
      await stop.mutateAsync()
    }
    navigate(`/meets/${meetId}/processing`)
  }

  return (
    <>
      {!isHost && isTranscribing && <TranscriptionActiveBanner />}
      <div className="flex items-center justify-between border-b border-onmeet-dark bg-onmeet-dark px-6 py-3 text-white">
        <div>
          <h1 className="font-display text-sm font-black">Daily Standup — Live Demo</h1>
          <p className="text-xs text-onmeet-tab-inactive">00:42:18 · 4 participantes</p>
        </div>
        {isHost && (
          <button
            type="button"
            onClick={() => void handleEndMeet()}
            disabled={isBusy}
            className="rounded-lg bg-onmeet-danger px-4 py-2 text-sm font-bold hover:opacity-90 disabled:opacity-50"
          >
            Finalizar reunión
          </button>
        )}
      </div>
      <MeetLayout
        sidebar={
          isHost || isTranscribing ? (
            <LiveTranscriptPanel
              segments={followLive ? segments : segments.slice(-20)}
              connectionStatus={connectionStatus}
              followLive={followLive}
              onFollowLiveChange={setFollowLive}
            />
          ) : undefined
        }
      >
        <div className="flex h-full flex-col">
          <div className="grid flex-1 grid-cols-2 gap-3">
            {VIDEO_TILES.map((tile) => (
              <div
                key={tile.name}
                className="flex aspect-video items-end rounded-lg bg-onmeet-dark p-3"
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-onmeet-muted font-display text-xs font-bold">
                    {tile.initials}
                  </div>
                  <span className="text-sm">{tile.name}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center gap-4 border-t border-onmeet-muted/40 pt-4">
            <button type="button" className="rounded-full bg-onmeet-dark p-3 text-sm ring-1 ring-onmeet-muted/30" aria-label="Micrófono">
              🎤
            </button>
            <button type="button" className="rounded-full bg-onmeet-dark p-3 text-sm ring-1 ring-onmeet-muted/30" aria-label="Cámara">
              📷
            </button>
            <button type="button" className="rounded-full bg-onmeet-dark p-3 text-sm ring-1 ring-onmeet-muted/30" aria-label="Compartir pantalla">
              🖥️
            </button>
            {isHost && (
              <>
                <TranscriptionToggle
                  active={isTranscribing}
                  paused={status === 'paused'}
                  disabled={isBusy}
                  onClick={() => void handleToggleTranscription()}
                />
                <TranscriptionStatusPill status={pillStatus} />
                <span className="rounded bg-onmeet-dark px-2 py-1 text-xs ring-1 ring-onmeet-muted/30">ES</span>
              </>
            )}
          </div>
        </div>
      </MeetLayout>
      <ConsentModal
        open={consentOpen}
        notifyParticipants={notifyParticipants}
        onNotifyChange={setNotifyParticipants}
        onConfirm={() => void handleConsentConfirm()}
        onCancel={() => setConsentOpen(false)}
        isSubmitting={consentMutation.isPending || start.isPending}
      />
    </>
  )
}
