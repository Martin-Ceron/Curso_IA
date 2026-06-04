import { Link, useParams } from 'react-router-dom'
import { PermissionGate } from '@/components/common/PermissionGate'
import { downloadSummaryTxt } from '@/lib/api/summaryService'
import { useAuth } from '@/hooks/useAuth'

type SummaryActionBarProps = {
  canDownload: boolean
  canShare: boolean
}

export function SummaryActionBar({ canDownload, canShare }: SummaryActionBarProps) {
  const { meetId } = useParams<{ meetId: string }>()
  const { devUserId } = useAuth()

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
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <Link
        to={`/meets/${meetId}/transcript`}
        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Ver transcripción completa
      </Link>
      <PermissionGate allowed={canShare}>
        <button
          type="button"
          className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Compartir
        </button>
      </PermissionGate>
      <PermissionGate allowed={canDownload}>
        <button
          type="button"
          onClick={() => void handleDownload()}
          className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          Descargar .txt
        </button>
      </PermissionGate>
    </div>
  )
}
