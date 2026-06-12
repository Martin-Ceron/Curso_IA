import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { DevSeedIds } from '@/lib/devSeed'

export function AppShell() {
  const { devUserId, switchDevUser, presets } = useAuth()

  return (
    <div className="flex min-h-screen">
      <aside className="fixed top-0 left-0 flex h-screen w-onmeet-sidebar shrink-0 flex-col border-r border-onmeet-border-light bg-white px-5 py-6">
        <Link to="/history" className="font-display text-xl font-black text-onmeet-primary">
          On-Meet
        </Link>
        <p className="mt-6 text-xs font-medium uppercase tracking-wide text-onmeet-tab-inactive">
          Meeting Workspace
        </p>
        <p className="text-sm text-onmeet-muted">Professional Plan</p>
        <Link
          to={`/meets/${DevSeedIds.meetLiveId}`}
          className="onmeet-btn-primary mt-6 block w-full text-center"
        >
          + Reunión en vivo (demo)
        </Link>
        <nav className="mt-8 flex flex-col gap-1">
          <NavLink
            to="/history"
            className={({ isActive }) =>
              isActive ? 'onmeet-sidebar-item-active' : 'onmeet-sidebar-item'
            }
          >
            Historial
          </NavLink>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pl-onmeet-sidebar">
        <header className="flex items-center justify-between border-b border-onmeet-border-light bg-white px-8 py-4">
          <nav className="flex gap-6 text-sm font-medium">
            <NavLink
              to={`/meets/${DevSeedIds.meetLiveId}`}
              className={({ isActive }) =>
                isActive
                  ? 'font-black text-onmeet-dark'
                  : 'text-onmeet-tab-inactive hover:text-onmeet-dark'
              }
            >
              Reuniones
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) =>
                isActive
                  ? 'font-black text-onmeet-dark'
                  : 'text-onmeet-tab-inactive hover:text-onmeet-dark'
              }
            >
              Historial de transcripciones
            </NavLink>
            <span className="cursor-not-allowed text-onmeet-tab-inactive" title="Próximamente">
              Analytics
            </span>
            <span className="cursor-not-allowed text-onmeet-tab-inactive" title="Próximamente">
              Ayuda
            </span>
          </nav>
          <div className="flex items-center gap-4">
            <select
              value={devUserId}
              onChange={(e) => {
                switchDevUser(e.target.value)
                window.location.reload()
              }}
              className="onmeet-input max-w-[140px] py-1 text-xs font-normal"
              title="Cambiar usuario dev (permisos E2E)"
            >
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <span className="text-onmeet-muted" aria-hidden>
              🔔
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-onmeet-primary-subtle font-display text-sm font-black text-onmeet-primary">
              H
            </div>
          </div>
        </header>
        <main className="flex-1 bg-onmeet-surface">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
