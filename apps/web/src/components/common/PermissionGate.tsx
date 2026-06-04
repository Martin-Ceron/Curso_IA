import type { ReactNode } from 'react'

type PermissionGateProps = {
  allowed: boolean
  children: ReactNode
}

export function PermissionGate({ allowed, children }: PermissionGateProps) {
  if (!allowed) return null
  return <>{children}</>
}
