import type { ReactNode } from 'react'

type SummarySectionProps = {
  title: string
  children: ReactNode
}

export function SummarySection({ title, children }: SummarySectionProps) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}
