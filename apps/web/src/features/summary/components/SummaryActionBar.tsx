import { Link, useParams } from 'react-router-dom'

export function SummaryActionBar() {
  const { meetId } = useParams<{ meetId: string }>()
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <Link
        to={`/meets/${meetId}/transcript`}
        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium"
      >
        View full transcript
      </Link>
      <button type="button" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white">
        Share
      </button>
      <button type="button" className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium">
        Download
      </button>
    </div>
  )
}
