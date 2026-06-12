type AudioMiniPlayerProps = {
  durationSec?: number
}

export function AudioMiniPlayer({ durationSec = 3480 }: AudioMiniPlayerProps) {
  const total = formatDuration(durationSec)

  return (
    <div className="onmeet-card p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-onmeet-muted">Grabación</p>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          disabled
          title="Reproducción no disponible en demo"
          className="cursor-not-allowed text-sm font-bold text-onmeet-primary/60"
        >
          ▶ Reproducir
        </button>
        <span className="font-mono text-xs text-onmeet-muted">00:00 / {total}</span>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-onmeet-surface">
        <div className="h-full w-0 rounded-full bg-onmeet-primary" />
      </div>
      <p className="mt-2 text-xs text-onmeet-muted">Audio simulado — solo UI en MVP</p>
    </div>
  )
}

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}
