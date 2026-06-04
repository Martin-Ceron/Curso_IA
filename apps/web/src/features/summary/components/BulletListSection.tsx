type BulletListSectionProps = {
  title: string
  items: string[]
  variant?: 'default' | 'decisions'
}

function DecisionItem({ text }: { text: string }) {
  const match = /^\*\*(.+?)\*\*:\s*(.*)$/.exec(text)
  if (!match) return <li>{text}</li>

  return (
    <li>
      <span className="font-semibold text-gray-900">{match[1]}:</span> {match[2]}
    </li>
  )
}

export function BulletListSection({ title, items, variant = 'default' }: BulletListSectionProps) {
  const isDecisions = variant === 'decisions'

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      {variant === 'default' ? (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item} className="flex gap-3 text-sm text-gray-700">
              <span className="mt-0.5 text-indigo-600" aria-hidden>
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-4 space-y-4 border-l-4 border-teal-700 pl-4 text-sm text-gray-700">
          {items.map((item) => (
            <DecisionItem key={item} text={item} />
          ))}
        </ul>
      )}
      {!isDecisions && items.length === 0 && (
        <p className="mt-3 text-sm text-gray-500">Sin contenido.</p>
      )}
    </section>
  )
}
