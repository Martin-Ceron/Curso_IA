import { Link } from 'react-router-dom'

type MeetHistoryCardProps = {
  meetId: string
  title: string
  date: string
  duration: string
  to?: string
}

export function MeetHistoryCard({ meetId, title, date, duration, to }: MeetHistoryCardProps) {
  return (
    <Link
      to={to ?? `/meets/${meetId}/summary`}
      className="block rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-indigo-300"
    >
      <h3 className="font-medium text-gray-900">{title}</h3>
      <p className="mt-1 text-sm text-gray-500">
        {date} · {duration}
      </p>
      <div className="mt-3 flex gap-2">
        <span className="rounded bg-green-50 px-2 py-0.5 text-xs text-green-700">Transcript</span>
        <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">Summary</span>
      </div>
    </Link>
  )
}
