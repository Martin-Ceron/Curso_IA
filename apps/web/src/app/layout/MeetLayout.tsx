import type { ReactNode } from 'react'

type MeetLayoutProps = {
  children: ReactNode
  sidebar?: ReactNode
}

export function MeetLayout({ children, sidebar }: MeetLayoutProps) {
  return (
    <div className="flex min-h-[calc(100vh-65px)]">
      <div className="flex-1 bg-gray-900 p-6 text-white">{children}</div>
      {sidebar && (
        <aside className="w-[360px] shrink-0 border-l border-gray-200 bg-white">{sidebar}</aside>
      )}
    </div>
  )
}
