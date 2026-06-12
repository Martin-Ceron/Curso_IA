type ScreenPlaceholderProps = {
  screenId: string
  title: string
  description?: string
}

export function ScreenPlaceholder({ screenId, title, description }: ScreenPlaceholderProps) {
  return (
    <div className="mx-auto max-w-3xl p-8">
      <span className="onmeet-chip-primary mb-2 inline-block">{screenId}</span>
      <h1 className="onmeet-page-title">{title}</h1>
      {description && <p className="mt-2 text-onmeet-body">{description}</p>}
    </div>
  )
}
