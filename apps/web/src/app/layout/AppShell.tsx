import { Link, NavLink, Outlet } from 'react-router-dom'
import { DevSeedIds } from '@/lib/devSeed'

export function AppShell() {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white px-4 py-6">
        <Link to={`/meets/${DevSeedIds.meetReadyId}/summary`} className="text-xl font-bold text-indigo-600">
          On-Meet
        </Link>
        <p className="mt-6 text-xs font-medium uppercase tracking-wide text-gray-400">
          Meeting Workspace
        </p>
        <p className="text-sm text-gray-600">Professional Plan</p>
        <button
          type="button"
          disabled
          title="Próximamente en MVP"
          className="mt-6 w-full cursor-not-allowed rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white opacity-60"
        >
          + New Meeting
        </button>
        <nav className="mt-8 flex flex-col gap-1 text-sm font-medium text-gray-600">
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 ${isActive ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-50'}`
            }
          >
            Historial
          </NavLink>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-8 py-4">
          <nav className="flex gap-6 text-sm font-medium">
            <NavLink
              to={`/meets/${DevSeedIds.meetReadyId}/summary`}
              className={({ isActive }) =>
                isActive ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-800'
              }
            >
              Meetings
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) =>
                isActive ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-800'
              }
            >
              Transcript History
            </NavLink>
          </nav>
          <div className="flex items-center gap-4">
            <span className="text-gray-400" aria-hidden>
              🔔
            </span>
            <div className="h-9 w-9 rounded-full bg-indigo-100 text-center text-sm leading-9 text-indigo-700">
              H
            </div>
          </div>
        </header>
        <main className="flex-1 bg-[#F9FAFB]">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
