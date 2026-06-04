type ScreenPlaceholderProps = {
  screenId: string
  title: string
  description?: string
}

export function ScreenPlaceholder({ screenId, title, description }: ScreenPlaceholderProps) {
  return (
    <div className="mx-auto max-w-3xl p-8">
      <span className="mb-2 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
        {screenId}
      </span>
      <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
      {description && <p className="mt-2 text-gray-600">{description}</p>}
    </div>
  )
}
