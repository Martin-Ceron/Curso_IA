const labels: Record<TranscriptionStatusPillProps['status'], string> = {
  inactive: 'Inactiva',
  active: 'Activa',
  paused: 'Pausada',
  error: 'Error',
}

const colors: Record<TranscriptionStatusPillProps['status'], string> = {
  inactive: 'bg-onmeet-surface text-onmeet-muted',
  active: 'bg-onmeet-primary-subtle text-onmeet-primary',
  paused: 'bg-amber-50 text-amber-700',
  error: 'bg-red-50 text-onmeet-danger',
}

type TranscriptionStatusPillProps = {
  status: 'inactive' | 'active' | 'paused' | 'error'
}

export function TranscriptionStatusPill({ status }: TranscriptionStatusPillProps) {
  return (
    <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${colors[status]}`}>
      {labels[status]}
    </span>
  )
}
