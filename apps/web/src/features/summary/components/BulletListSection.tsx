type BulletListSectionProps = {
  title: string
  items: string[]
  variant?: 'default' | 'decisions'
}

export function BulletListSection({ title, items, variant = 'default' }: BulletListSectionProps) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <ul
        className={`mt-3 list-inside list-disc space-y-2 text-sm text-gray-700 ${
          variant === 'decisions' ? 'border-l-4 border-teal-600 pl-4' : ''
        }`}
      >
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}
