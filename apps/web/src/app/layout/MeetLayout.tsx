import type { ReactNode } from 'react'

type MeetLayoutProps = {
  children: ReactNode
  sidebar?: ReactNode
}

export function MeetLayout({ children, sidebar }: MeetLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <div className="flex-1 bg-onmeet-dark-panel p-6 text-white">{children}</div>
      {sidebar && (
        <aside className="w-[360px] shrink-0 border-l border-onmeet-border-light bg-white">{sidebar}</aside>
      )}
    </div>
  )
}
