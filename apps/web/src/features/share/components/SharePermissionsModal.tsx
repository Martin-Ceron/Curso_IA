type SharePermissionsModalProps = {
  open?: boolean
  onClose?: () => void
}

export function SharePermissionsModal({ open = false, onClose: _onClose }: SharePermissionsModalProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
        <span className="text-xs font-medium text-indigo-600">S07</span>
        <h2 className="mt-1 text-lg font-semibold">Share meeting insights</h2>
        <fieldset className="mt-4 space-y-2">
          <legend className="text-sm font-medium">Access level</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="access" defaultChecked />
            Summary only
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="access" />
            Summary + full transcript
          </label>
        </fieldset>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="text-sm text-gray-600">
            Cancel
          </button>
          <button type="button" className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white">
            Share with selected
          </button>
        </div>
      </div>
    </div>
  )
}
