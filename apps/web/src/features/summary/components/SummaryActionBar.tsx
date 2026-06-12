import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PermissionGate } from '@/components/common/PermissionGate'
import { SharePermissionsModal } from '@/features/share/components/SharePermissionsModal'
import { downloadSummaryTxt } from '@/lib/api/summaryService'
import { useAuth } from '@/hooks/useAuth'

type SummaryActionBarProps = {
  canDownload: boolean
  canShare: boolean
}

export function SummaryActionBar({ canDownload, canShare }: SummaryActionBarProps) {
  const { meetId } = useParams<{ meetId: string }>()
  const { devUserId } = useAuth()
  const [shareOpen, setShareOpen] = useState(false)

  async function handleDownload() {
    if (!meetId) return
    const blob = await downloadSummaryTxt(meetId, devUserId)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resumen-${meetId}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link to={`/meets/${meetId}/transcript`} className="onmeet-btn-primary">
          Ver transcripción completa
        </Link>
        <PermissionGate allowed={canShare}>
          <button type="button" onClick={() => setShareOpen(true)} className="onmeet-btn-secondary">
            Compartir
          </button>
        </PermissionGate>
        <PermissionGate allowed={canDownload}>
          <button
            type="button"
            onClick={() => void handleDownload()}
            className="onmeet-btn-ghost inline-flex items-center gap-1"
          >
            Descargar .txt
          </button>
        </PermissionGate>
      </div>
      <SharePermissionsModal
        open={shareOpen}
        meetId={meetId}
        onClose={() => setShareOpen(false)}
      />
    </>
  )
}
