type SummarySectionProps = {
  title: string
  children: React.ReactNode
}

export function SummarySection({ title, children }: SummarySectionProps) {
  return (
    <section className="onmeet-card p-6">
      <h2 className="font-display text-lg font-black text-onmeet-dark">{title}</h2>
      <div className="mt-4 text-sm leading-relaxed text-onmeet-body">{children}</div>
    </section>
  )
}
