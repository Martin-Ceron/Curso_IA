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
      <span className="font-bold text-onmeet-dark">{match[1]}:</span> {match[2]}
    </li>
  )
}

export function BulletListSection({ title, items, variant = 'default' }: BulletListSectionProps) {
  const isDecisions = variant === 'decisions'

  return (
    <section className="onmeet-card p-6">
      <h2 className="font-display text-lg font-black text-onmeet-dark">{title}</h2>
      {variant === 'default' ? (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item} className="flex gap-3 text-sm text-onmeet-body">
              <span className="mt-0.5 font-bold text-onmeet-primary" aria-hidden>
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-4 space-y-4 border-l-4 border-onmeet-primary pl-4 text-sm text-onmeet-body">
          {items.map((item) => (
            <DecisionItem key={item} text={item} />
          ))}
        </ul>
      )}
      {!isDecisions && items.length === 0 && (
        <p className="mt-3 text-sm text-onmeet-muted">Sin contenido.</p>
      )}
    </section>
  )
}
