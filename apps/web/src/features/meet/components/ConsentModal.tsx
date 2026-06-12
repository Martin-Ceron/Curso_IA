type ConsentModalProps = {
  open: boolean
  notifyParticipants: boolean
  onNotifyChange: (value: boolean) => void
  onConfirm: () => void
  onCancel: () => void
  isSubmitting?: boolean
}

export function ConsentModal({
  open,
  notifyParticipants,
  onNotifyChange,
  onConfirm,
  onCancel,
  isSubmitting = false,
}: ConsentModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div
        className="onmeet-card w-full max-w-md rounded-xl p-6 shadow-xl"
        role="dialog"
        aria-labelledby="consent-title"
      >
        <div className="flex items-start gap-3">
          <span className="text-2xl text-onmeet-primary" aria-hidden>
            🛡️
          </span>
          <div>
            <h2 id="consent-title" className="font-display text-lg font-black text-onmeet-dark">
              Activar transcripción en vivo
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-onmeet-body">
              El audio de la reunión se convertirá en texto. Solo usuarios autorizados podrán
              acceder a la transcripción y al resumen generado por IA.
            </p>
            <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-onmeet-body">
              <li>Los datos se procesan para generar la transcripción</li>
              <li>El anfitrión controla quién puede ver el contenido</li>
              <li>Puedes detener la transcripción en cualquier momento</li>
            </ul>
          </div>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm text-onmeet-heading">
          <input
            type="checkbox"
            checked={notifyParticipants}
            onChange={(e) => onNotifyChange(e.target.checked)}
          />
          Informar a los participantes de que la transcripción está activa
        </label>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="onmeet-btn-primary"
          >
            Activar transcripción
          </button>
          <button type="button" disabled={isSubmitting} onClick={onCancel} className="onmeet-btn-ghost px-4 py-2">
            Cancelar
          </button>
        </div>
        <p className="mt-4 text-xs text-onmeet-muted">
          <a href="#" className="hover:text-onmeet-primary">
            Política de privacidad
          </a>
        </p>
      </div>
    </div>
  )
}
