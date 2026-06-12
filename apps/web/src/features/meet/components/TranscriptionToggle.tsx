type TranscriptionToggleProps = {
  active: boolean
  paused?: boolean
  disabled?: boolean
  onClick: () => void
}

export function TranscriptionToggle({
  active,
  paused = false,
  disabled = false,
  onClick,
}: TranscriptionToggleProps) {
  const label = active ? (paused ? 'Reanudar' : 'Pausar') : 'Transcripción'
  const dotClass = active
    ? paused
      ? 'bg-amber-400'
      : 'bg-onmeet-primary-light'
    : 'bg-onmeet-tab-inactive'

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-lg bg-onmeet-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-onmeet-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden />
      {label}
    </button>
  )
}
