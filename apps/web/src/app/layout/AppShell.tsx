import { Link, Outlet } from 'react-router-dom'

export function AppShell() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/history" className="text-lg font-semibold text-gray-900">
            On-Meet
          </Link>
          <nav className="flex gap-6 text-sm font-medium text-gray-600">
            <Link to="/history" className="hover:text-indigo-600">
              Transcript History
            </Link>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
