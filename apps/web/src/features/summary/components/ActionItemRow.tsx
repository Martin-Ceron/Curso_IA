type ActionItemRowProps = {
  text: string
  assigneeName?: string
}

export function ActionItemRow({ text, assigneeName }: ActionItemRowProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-onmeet-border-light bg-onmeet-surface px-4 py-3">
      <span
        className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-onmeet-tab-inactive bg-white"
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-onmeet-heading">{text}</p>
        {assigneeName && <span className="onmeet-chip-primary mt-1 inline-block">{assigneeName}</span>}
      </div>
    </div>
  )
}
