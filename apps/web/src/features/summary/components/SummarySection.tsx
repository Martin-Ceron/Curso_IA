type SummarySectionProps = {
  title: string
  children: React.ReactNode
}

export function SummarySection({ title, children }: SummarySectionProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <div className="mt-4 text-sm leading-relaxed text-gray-700">{children}</div>
    </section>
  )
}
