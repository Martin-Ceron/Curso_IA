import type { ReactNode } from 'react'

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  // TODO: Firebase AuthProvider, React Query
  return <>{children}</>
}
