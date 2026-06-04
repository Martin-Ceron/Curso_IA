export function AudioMiniPlayer() {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <p className="text-xs font-medium text-gray-500">Recording</p>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" className="text-sm font-medium text-indigo-600">
          Play
        </button>
        <span className="font-mono text-xs text-gray-500">00:00 / 58:00</span>
      </div>
    </div>
  )
}
