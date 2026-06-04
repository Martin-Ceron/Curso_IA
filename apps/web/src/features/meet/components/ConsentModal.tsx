export function ConsentModal() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-lg">
      <h2 className="text-lg font-semibold">Enable live transcription</h2>
      <p className="mt-2 text-sm text-gray-600">
        Audio will be converted to text. Participants may be notified.
      </p>
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" />
        Notify participants that transcription is active
      </label>
      <div className="mt-6 flex gap-3">
        <button type="button" className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white">
          Enable transcription
        </button>
        <button type="button" className="text-sm text-gray-600">
          Cancel
        </button>
      </div>
    </div>
  )
}
