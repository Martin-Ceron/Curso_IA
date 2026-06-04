type ActionItemRowProps = {
  text: string
  assigneeName?: string
}

export function ActionItemRow({ text, assigneeName }: ActionItemRowProps) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-gray-100 bg-gray-50 p-3">
      <input type="checkbox" className="mt-1" readOnly />
      <div className="flex-1">
        <p className="text-sm text-gray-900">{text}</p>
        {assigneeName && (
          <span className="mt-1 inline-block rounded-full bg-gray-200 px-2 py-0.5 text-xs">
            {assigneeName}
          </span>
        )}
      </div>
    </div>
  )
}
