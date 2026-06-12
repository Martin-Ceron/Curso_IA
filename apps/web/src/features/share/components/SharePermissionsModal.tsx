import { useEffect, useState } from 'react'
import {
  type AccessLevel,
  type PermissionEntry,
} from '@/lib/api/permissionsService'
import { usePermissions } from '@/hooks/usePermissions'

type SharePermissionsModalProps = {
  open: boolean
  meetId?: string
  onClose: () => void
}

export function SharePermissionsModal({ open, meetId, onClose }: SharePermissionsModalProps) {
  const { query, mutation } = usePermissions(open ? meetId : undefined)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [accessLevel, setAccessLevel] = useState<AccessLevel>('summary')

  useEffect(() => {
    if (!query.data) return
    const withAccess = query.data.participants.filter((p) => p.accessLevel)
    setSelected(new Set(withAccess.map((p) => p.userId)))
    const first = withAccess[0]
    if (first?.accessLevel) setAccessLevel(first.accessLevel)
  }, [query.data])

  if (!open || !meetId) return null

  const participants = query.data?.participants ?? []

  function toggleParticipant(userId: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(userId)) next.delete(userId)
      else next.add(userId)
      return next
    })
  }

  async function handleShare() {
    const grants = [...selected].map((userId) => ({ userId, accessLevel }))
    await mutation.mutateAsync(grants)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="onmeet-card w-full max-w-lg p-6 shadow-xl">
        <h2 className="font-display text-lg font-black text-onmeet-dark">
          Compartir insights de la reunión
        </h2>
        <p className="mt-1 text-sm text-onmeet-body">
          Selecciona participantes y el nivel de acceso.
        </p>

        {query.isLoading ? (
          <p className="mt-4 text-sm text-onmeet-muted">Cargando participantes…</p>
        ) : (
          <>
            <fieldset className="mt-4">
              <legend className="font-display text-sm font-bold text-onmeet-dark">Participantes</legend>
              <div className="mt-2 space-y-2">
                {participants.length === 0 ? (
                  <p className="text-sm text-onmeet-muted">No hay participantes en esta reunión.</p>
                ) : (
                  participants.map((p: PermissionEntry) => (
                    <label key={p.userId} className="flex items-center gap-2 text-sm text-onmeet-body">
                      <input
                        type="checkbox"
                        checked={selected.has(p.userId)}
                        onChange={() => toggleParticipant(p.userId)}
                      />
                      {p.displayName}
                    </label>
                  ))
                )}
              </div>
            </fieldset>

            <fieldset className="mt-4 space-y-2">
              <legend className="font-display text-sm font-bold text-onmeet-dark">Nivel de acceso</legend>
              <label className="flex items-center gap-2 text-sm text-onmeet-body">
                <input
                  type="radio"
                  name="access"
                  checked={accessLevel === 'summary'}
                  onChange={() => setAccessLevel('summary')}
                />
                Solo resumen
              </label>
              <label className="flex items-center gap-2 text-sm text-onmeet-body">
                <input
                  type="radio"
                  name="access"
                  checked={accessLevel === 'full'}
                  onChange={() => setAccessLevel('full')}
                />
                Resumen + transcripción completa
              </label>
            </fieldset>
          </>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="onmeet-btn-ghost px-4 py-2">
            Cancelar
          </button>
          <button
            type="button"
            disabled={mutation.isPending || selected.size === 0}
            onClick={() => void handleShare()}
            className="onmeet-btn-primary"
          >
            Compartir con seleccionados
          </button>
        </div>
      </div>
    </div>
  )
}
