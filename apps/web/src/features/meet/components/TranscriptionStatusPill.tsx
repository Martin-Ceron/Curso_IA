type TranscriptionStatusPillProps = {
  status: 'inactive' | 'active' | 'paused' | 'error'
}

const labels: Record<TranscriptionStatusPillProps['status'], string> = {
  inactive: 'Inactive',
  active: 'Active',
  paused: 'Paused',
  error: 'Error',
}

export function TranscriptionStatusPill({ status }: TranscriptionStatusPillProps) {
  return (
    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
      {labels[status]}
    </span>
  )
}
