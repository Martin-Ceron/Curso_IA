type ActionItemRowProps = {
  text: string
  assigneeName?: string
}

export function ActionItemRow({ text, assigneeName }: ActionItemRowProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50/80 px-4 py-3">
      <span
        className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-gray-300 bg-white"
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-gray-800">{text}</p>
        {assigneeName && (
          <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
            {assigneeName}
          </span>
        )}
      </div>
    </div>
  )
}
